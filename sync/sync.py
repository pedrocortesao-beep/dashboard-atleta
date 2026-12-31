"""Dashboard do Atleta: copia os teus dados do Garmin (Personal API, só leitura) para o Supabase.
Os registos do GitHub mostram apenas contagens, nunca os dados."""
import os, sys, tempfile
from datetime import date, datetime, timedelta, timezone
import requests
from garmin_personal_api import GarminPersonalApiClient, PersonalApiAuthenticator

def sport(key):
    k = (key or "").lower()
    if "swim" in k: return "swim"
    if any(w in k for w in ("cycl", "bik", "ride")): return "bike"
    if "run" in k: return "run"
    if "strength" in k: return "strength"
    return "other"

def activity(a):
    key = (a.get("activityType") or {}).get("typeKey", "")
    mins = lambda v: round(v / 60, 2) if v else None
    zones = [round(a.get(f"hrTimeInZone_{i}") or 0) for i in range(1, 6)]
    return {"zones": zones if any(zones) else None, "id": str(a["activityId"]), "date": a["startTimeLocal"][:10], "sport": sport(key),
            "name": a.get("activityName"), "minutes": mins(a.get("duration")) or 0,
            "moving": mins(a.get("movingDuration")) if sport(key) == "swim" else None,
            "km": round((a.get("distance") or 0) / 1000, 3),
            "hr": round(a["averageHR"]) if a.get("averageHR") else None,
            "indoor": any(w in key for w in ("indoor", "virtual", "treadmill")),
            "max_hr": round(a["maxHR"]) if a.get("maxHR") else None,
            "power": round(a["avgPower"]) if a.get("avgPower") else None,
            "cadence": round(a.get({"run": "averageRunningCadenceInStepsPerMinute", "bike": "averageBikingCadenceInRevPerMinute"}.get(sport(key))) or 0) or None}

def walk(node):
    """Percorre a resposta e devolve todos os objetos (os formatos variam entre métricas)."""
    if isinstance(node, dict):
        yield node
        for v in node.values(): yield from walk(v)
    elif isinstance(node, list):
        for v in node: yield from walk(v)

def pick(payload, fields, days):
    for o in walk(payload):
        d = o.get("calendarDate")
        if not d: continue
        for column, names in fields.items():
            for n in names:
                values = (x[n].get("value") if isinstance(x.get(n), dict) else x.get(n) for x in walk(o))
                found = next((v for v in values if isinstance(v, (int, float, str))), None)
                if found is not None:
                    days.setdefault(d[:10], {})[column] = found
                    break

def field_names(node, prefix="", out=None):
    """Só os nomes dos campos (nunca os valores): os registos do GitHub são públicos."""
    out = set() if out is None else out
    if isinstance(node, dict):
        for k, v in node.items():
            if not str(k)[:1].isdigit():
                out.add(prefix + str(k)); field_names(v, prefix + str(k) + ".", out)
    elif isinstance(node, list):
        for v in node[:5]: field_names(v, prefix, out)
    return out

def battery(payload, days):
    """Máximo e mínimo diários do Body Battery."""
    for o in walk(payload):
        d, values = o.get("calendarDate") or o.get("date"), o.get("bodyBatteryValuesArray")
        if not d or not values: continue
        levels = []
        for row in values:           # [hora, ..., nível, ...]: o nível é o primeiro número entre 0 e 100
            level = next((x for x in row[1:] if isinstance(x, (int, float)) and 0 <= x <= 100), None)
            if level is not None: levels.append(level)
        if levels: days.setdefault(d[:10], {}).update(bb_high=max(levels), bb_low=min(levels))

def windows(start, end, size=28):
    while start <= end:
        stop = min(start + timedelta(days=size - 1), end)
        yield start, stop
        start = stop + timedelta(days=1)

METRICS = {
    "hrv": ("get_daily_hrv_summaries", {"hrv": ["lastNightAvg"], "hrv_week": ["weeklyAvg"], "hrv_status": ["status"]}),
    "vo2": ("get_daily_vo2_max", {"vo2": ["vo2MaxPreciseValue", "vo2MaxValue"]}),
    "resumo": ("get_daily_summaries", {"rhr": ["restingHeartRate", "restingValue"]}),
    "sono": ("get_daily_sleep_summaries", {"sleep_s": ["sleepTimeSeconds"], "sleep_score": ["sleepScore", "overallScore", "overall"],
                                         "deep_s": ["deepSleepSeconds"], "rem_s": ["remSleepSeconds"], "light_s": ["lightSleepSeconds"]}),
    "stress": ("get_daily_stress", {"stress": ["overallStressLevel", "avgStressLevel"]}),
}

def supabase(method, path, extra=None, **kw):
    key = os.environ["SUPABASE_SERVICE_KEY"]
    headers = {"apikey": key, **(extra or {})}
    if key.startswith("eyJ"): headers["Authorization"] = f"Bearer {key}"
    r = requests.request(method, f"{os.environ['SUPABASE_URL'].rstrip('/')}/rest/v1/{path}", headers=headers, timeout=60, **kw)
    if not r.ok: raise RuntimeError(f"Supabase HTTP {r.status_code} em {path}")
    return r

def upsert(table, rows, conflict):
    groups = {}                      # o PostgREST exige as mesmas colunas em cada pedido
    for r in rows: groups.setdefault(tuple(sorted(r)), []).append(r)
    for group in groups.values():
        supabase("POST", table, {"Prefer": "resolution=merge-duplicates,return=minimal"}, params={"on_conflict": conflict}, json=group)

def collect(client, start, end, user):
    acts, page = [], 0
    # na importação completa: desde 1 de janeiro do ano anterior, para comparar anos e meses homólogos
    first = date(end.year - 1, 1, 1) if (end - start).days >= 180 else start
    while True:
        batch = client.search_activities(start=page, limit=50, start_date=first, end_date=end) or []
        acts += [{**activity(a), "user_id": user} for a in batch]
        if len(batch) < 50: break
        page += 50
    days = {}
    for label, (method, fields) in METRICS.items():
        try:
            payload = None
            for a, b in windows(start, end):
                payload = getattr(client, method)(a, b)
                pick(payload, fields, days)
            missing = [c for c in fields if not any(c in v for v in days.values())]
            if missing:
                names = sorted(n for n in field_names(payload) if any(w in n.lower() for w in ("date", "rest", "heart", "score", "quality")))
                print(f"Sem dados em {label}: {', '.join(missing)}. Campos recebidos: {', '.join(names)[:1500]}")
        except Exception as e:       # uma métrica em falta não trava o resto
            print(f"Aviso: {label} indisponível ({type(e).__name__}, {getattr(e, 'status_code', '-')})")
    try:
        for a, b in windows(start, end):
            battery(client.get_daily_body_battery(a, b), days)
    except Exception as e:
        print(f"Aviso: body battery indisponível ({type(e).__name__}, {getattr(e, 'status_code', '-')})")
    rows = []
    for d, v in days.items():
        for k in ("sleep", "deep", "rem", "light"):
            if f"{k}_s" in v: v[f"{k}_h"] = round(float(v.pop(f"{k}_s")) / 3600, 2)
        if v.get("stress", 0) and float(v["stress"]) < 0: del v["stress"]
        for k in ("rhr", "sleep_score", "stress", "bb_high", "bb_low"):
            if k in v: v[k] = round(float(v[k]))
        rows.append({"user_id": user, "date": d, **v})
    return acts, rows

def find(payload, *names):
    for n in names:
        for o in walk(payload):
            if o.get(n) is not None and not isinstance(o[n], (dict, list)): return o[n]

def athlete(client, user, end):
    """Ficha do atleta; o que o Garmin não devolver fica como está."""
    row = {"user_id": user, "updated_at": datetime.now(timezone.utc).isoformat()}
    kg = lambda w: round(w / 1000 if w > 500 else w, 2)
    try:
        p = client.get_user_profile_settings()
        name, birth = find(p, "fullName", "displayName"), find(p, "birthDate")
        height, weight = find(p, "height"), find(p, "weight")
        if name and " " in str(name): row["full_name"] = name
        if birth: row["birth_date"] = str(birth)[:10]
        if height and float(height) > 100: row["height_cm"] = round(float(height))
        if weight: row["weight_kg"] = kg(float(weight))
    except Exception as e: print(f"Aviso: perfil indisponível ({type(e).__name__})")
    try:
        found = [o for o in walk(client.get_weight_measurements(end - timedelta(days=90), end)) if o.get("weight") and o.get("calendarDate")]
        if found: row["weight_kg"] = kg(float(max(found, key=lambda o: str(o["calendarDate"]))["weight"]))
    except Exception as e: print(f"Aviso: peso indisponível ({type(e).__name__})")
    try:
        age = find(client.get_fitness_age(end), "fitnessAge")
        if age: row["fitness_age"] = round(float(age), 1)
    except Exception as e: print(f"Aviso: idade fitness indisponível ({type(e).__name__})")
    try: upsert("athlete", [row], "user_id")
    except Exception: print("Aviso: ficha não guardada (corre o schema.sql).")

def weight_days(client, start, end, user):
    days = {}
    try:
        for o in walk(client.get_weight_measurements(start, end)):
            w, d = o.get("weight"), o.get("calendarDate")
            if w and d: days[str(d)[:10]] = round(w / 1000 if w > 500 else w, 2)
    except Exception as e: print(f"Aviso: histórico de peso indisponível ({type(e).__name__})")
    return [{"user_id": user, "date": d, "weight": w} for d, w in days.items()]

def sync_user(user, api_key, start, end):
    with tempfile.TemporaryDirectory() as tmp:
        with PersonalApiAuthenticator(bearer_token_cache_file=f"{tmp}/token.json") as auth:
            token = auth.obtain_token(api_key).access_token
    with GarminPersonalApiClient(token) as client:
        acts, rows = collect(client, start, end, user)
        athlete(client, user, end)
        weights = weight_days(client, start, end, user)
    try: upsert("activities", acts, "user_id,id")
    except RuntimeError:             # base de dados ainda sem as colunas novas
        upsert("activities", [{k: v for k, v in a.items() if k not in ("max_hr", "power", "cadence")} for a in acts], "user_id,id")
        print("Aviso: corre o schema.sql para guardar potência e cadência.")
    upsert("daily", rows, "user_id,date")
    try: upsert("daily", weights, "user_id,date")
    except RuntimeError: print("Aviso: peso não guardado (corre o schema.sql).")
    return len(acts), len(rows)

def main():
    end = date.today()
    accounts = supabase("GET", "garmin_keys", params={"select": "user_id,api_key,last_sync"}).json()
    failed = 0
    for n, account in enumerate(accounts, 1):
        user = account["user_id"]
        # a primeira sincronização de cada conta traz 6 meses; as seguintes, 14 dias
        days = int(os.environ.get("DAYS") or (14 if account.get("last_sync") else 180))
        try:
            a, d = sync_user(user, account["api_key"], end - timedelta(days=days), end)
            status = {"last_sync": datetime.now(timezone.utc).isoformat(), "last_error": None}
            print(f"Conta {n}: {a} atividades, {d} dias.")
        except Exception as e:      # a falha de uma conta não trava as outras
            failed += 1
            code = getattr(e, "status_code", None)
            status = {"last_error": f"{type(e).__name__}" + (f" (HTTP {code})" if code else "")}
            print(f"Conta {n}: falhou, {status['last_error']}")
        supabase("PATCH", "garmin_keys", params={"user_id": f"eq.{user}"}, json=status)
    print(f"Contas: {len(accounts)}, com falhas: {failed}.")
    if accounts and failed == len(accounts): sys.exit(1)

if __name__ == "__main__":
    main()
