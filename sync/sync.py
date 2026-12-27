"""Dashboard do Atleta: copia os teus dados do Garmin (Personal API, só leitura) para o Supabase.
Os registos do GitHub mostram apenas contagens, nunca os dados."""
import os, sys, tempfile
from datetime import date, timedelta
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
    return {"id": str(a["activityId"]), "date": a["startTimeLocal"][:10], "sport": sport(key),
            "name": a.get("activityName"), "minutes": mins(a.get("duration")) or 0,
            "moving": mins(a.get("movingDuration")) if sport(key) == "swim" else None,
            "km": round((a.get("distance") or 0) / 1000, 3),
            "hr": round(a["averageHR"]) if a.get("averageHR") else None,
            "indoor": "indoor" in key or "virtual" in key}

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
                found = next((x[n] for x in walk(o) if isinstance(x.get(n), (int, float, str))), None)
                if found is not None:
                    days.setdefault(d[:10], {})[column] = found
                    break

def windows(start, end, size=28):
    while start <= end:
        stop = min(start + timedelta(days=size - 1), end)
        yield start, stop
        start = stop + timedelta(days=1)

METRICS = {
    "hrv": ("get_daily_hrv_summaries", {"hrv": ["lastNightAvg"], "hrv_week": ["weeklyAvg"], "hrv_status": ["status"]}),
    "vo2": ("get_daily_vo2_max", {"vo2": ["vo2MaxPreciseValue", "vo2MaxValue"]}),
    "resumo": ("get_daily_summaries", {"rhr": ["restingHeartRate"]}),
    "sono": ("get_daily_sleep_summaries", {"sleep_s": ["sleepTimeSeconds"], "sleep_score": ["sleepScore", "overallScore"]}),
}

def upsert(table, rows, conflict):
    groups = {}                      # o PostgREST exige as mesmas colunas em cada pedido
    for r in rows: groups.setdefault(tuple(sorted(r)), []).append(r)
    key = os.environ["SUPABASE_SERVICE_KEY"]
    headers = {"apikey": key, "Prefer": "resolution=merge-duplicates,return=minimal"}
    if key.startswith("eyJ"): headers["Authorization"] = f"Bearer {key}"
    for group in groups.values():
        r = requests.post(f"{os.environ['SUPABASE_URL'].rstrip('/')}/rest/v1/{table}", params={"on_conflict": conflict},
                          headers=headers, json=group, timeout=60)
        if not r.ok: sys.exit(f"Supabase recusou '{table}': HTTP {r.status_code}")

def collect(client, start, end, user):
    acts, page = [], 0
    while True:
        batch = client.search_activities(start=page, limit=50, start_date=start, end_date=end) or []
        acts += [{**activity(a), "user_id": user} for a in batch]
        if len(batch) < 50: break
        page += 50
    days = {}
    for label, (method, fields) in METRICS.items():
        try:
            for a, b in windows(start, end):
                pick(getattr(client, method)(a, b), fields, days)
        except Exception as e:       # uma métrica em falta não trava o resto
            print(f"Aviso: {label} indisponível ({type(e).__name__}, {getattr(e, 'status_code', '-')})")
    rows = []
    for d, v in days.items():
        if "sleep_s" in v: v["sleep_h"] = round(float(v.pop("sleep_s")) / 3600, 2)
        for k in ("rhr", "sleep_score"):
            if k in v: v[k] = round(float(v[k]))
        rows.append({"user_id": user, "date": d, **v})
    return acts, rows

def main():
    end = date.today()
    start = end - timedelta(days=int(os.environ.get("DAYS") or 14))
    with tempfile.TemporaryDirectory() as tmp:
        with PersonalApiAuthenticator(bearer_token_cache_file=f"{tmp}/token.json") as auth:
            token = auth.obtain_token(os.environ["GARMIN_PERSONAL_API_KEY"]).access_token
    with GarminPersonalApiClient(token) as client:
        acts, rows = collect(client, start, end, os.environ["SYNC_USER_ID"])
    upsert("activities", acts, "user_id,id")
    upsert("daily", rows, "user_id,date")
    print(f"Sincronizado: {len(acts)} atividades, {len(rows)} dias.")

if __name__ == "__main__":
    main()
