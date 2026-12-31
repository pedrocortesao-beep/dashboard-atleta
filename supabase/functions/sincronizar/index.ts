// Botão "Sincronizar": copia os dados recentes do Garmin de quem tem sessão iniciada para o Supabase.
// Mesma lógica de sync/sync.py. Não precisa de chaves novas: o Supabase fornece as dele à função.
const GARMIN = "https://personal.connectapi.garmin.com";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const URL_ = Deno.env.get("SUPABASE_URL")!;
function secret(): string {
  try { const all = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? ""); const k = all.default ?? Object.values(all)[0]; if (k) return k as string; } catch { /* projetos antigos */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
}
const KEY = secret();
async function db(method: string, path: string, body?: unknown, prefer?: string) {
  const headers: Record<string, string> = { apikey: KEY, "Content-Type": "application/json" };
  if (KEY.startsWith("eyJ")) headers.Authorization = `Bearer ${KEY}`;
  if (prefer) headers.Prefer = prefer;
  const r = await fetch(`${URL_}/rest/v1/${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  if (!r.ok) throw new Error(`base de dados HTTP ${r.status}`);
  return method === "GET" ? r.json() : null;
}
// Uma linha por conjunto de colunas: o PostgREST exige colunas iguais em cada pedido. As notas não são tocadas.
async function upsert(table: string, rows: any[], conflict: string) {
  const groups = new Map<string, any[]>();
  for (const r of rows) { const k = Object.keys(r).sort().join(); groups.set(k, [...(groups.get(k) ?? []), r]); }
  for (const g of groups.values()) await db("POST", `${table}?on_conflict=${conflict}`, g, "resolution=merge-duplicates,return=minimal");
}
function sport(key: string) {
  const k = (key ?? "").toLowerCase();
  if (k.includes("swim")) return "swim";
  if (["cycl", "bik", "ride"].some((w) => k.includes(w))) return "bike";
  if (k.includes("run")) return "run";
  return k.includes("strength") ? "strength" : "other";
}
const r2 = (v: number) => Math.round(v * 100) / 100;
function activity(a: any, user: string) {
  const key = a.activityType?.typeKey ?? "", s = sport(key), z = [1, 2, 3, 4, 5].map((i) => Math.round(a[`hrTimeInZone_${i}`] ?? 0));
  return { user_id: user, id: String(a.activityId), date: a.startTimeLocal.slice(0, 10), sport: s, name: a.activityName ?? null,
    minutes: a.duration ? r2(a.duration / 60) : 0, moving: s === "swim" && a.movingDuration ? r2(a.movingDuration / 60) : null,
    km: Math.round(a.distance ?? 0) / 1000, hr: a.averageHR ? Math.round(a.averageHR) : null,
    indoor: /indoor|virtual|treadmill/.test(key), zones: z.some(Boolean) ? z : null,
    max_hr: a.maxHR ? Math.round(a.maxHR) : null, power: a.avgPower ? Math.round(a.avgPower) : null,
    cadence: Math.round((s === "run" ? a.averageRunningCadenceInStepsPerMinute : s === "bike" ? a.averageBikingCadenceInRevPerMinute : 0) ?? 0) || null };
}
function* walk(n: any): Generator<any> {
  if (Array.isArray(n)) for (const v of n) yield* walk(v);
  else if (n && typeof n === "object") { yield n; for (const v of Object.values(n)) yield* walk(v); }
}
type Days = Record<string, any>;
function pick(payload: any, fields: Record<string, string[]>, days: Days) {
  for (const o of walk(payload)) {
    if (!o.calendarDate) continue;
    for (const [col, names] of Object.entries(fields)) name: for (const n of names) for (const x of walk(o)) {
      const v = x[n] && typeof x[n] === "object" ? x[n].value : x[n];
      if (typeof v === "number" || typeof v === "string") { (days[o.calendarDate.slice(0, 10)] ??= {})[col] = v; break name; }
    }
  }
}
function battery(payload: any, days: Days) {
  for (const o of walk(payload)) {
    const d = o.calendarDate ?? o.date;
    if (!d || !Array.isArray(o.bodyBatteryValuesArray)) continue;
    const levels = o.bodyBatteryValuesArray.map((row: any[]) => row.slice(1).find((x) => typeof x === "number" && x >= 0 && x <= 100)).filter((x: any) => x != null);
    if (levels.length) Object.assign(days[d.slice(0, 10)] ??= {}, { bb_high: Math.max(...levels), bb_low: Math.min(...levels) });
  }
}
const iso = (t: number) => new Date(t).toISOString().slice(0, 10), DAY = 864e5;
const METRICS: [string, (a: string, b: string) => string, Record<string, string[]> | null][] = [
  ["VRC", (a, b) => `/hrv-service/hrv/daily/${a}/${b}`, { hrv: ["lastNightAvg"], hrv_week: ["weeklyAvg"], hrv_status: ["status"] }],
  ["VO2", (a, b) => `/metrics-service/metrics/maxmet/daily/${a}/${b}`, { vo2: ["vo2MaxPreciseValue", "vo2MaxValue"] }],
  ["FC em repouso", (a, b) => `/usersummary-service/v2/dailysummaries?startDate=${a}&endDate=${b}`, { rhr: ["restingHeartRate", "restingValue"] }],
  ["sono", (a, b) => `/sleep-service/sleep/dailySleepSummariesByDate?startDate=${a}&endDate=${b}`,
    { sleep_s: ["sleepTimeSeconds"], sleep_score: ["sleepScore", "overallScore", "overall"], deep_s: ["deepSleepSeconds"], rem_s: ["remSleepSeconds"], light_s: ["lightSleepSeconds"] }],
  ["stress", (a, b) => `/usersummary-service/stats/stress/daily/${a}/${b}`, { stress: ["overallStressLevel", "avgStressLevel"] }],
  ["Body Battery", (a, b) => `/wellness-service/wellness/bodyBattery/reports/daily?startDate=${a}&endDate=${b}`, null],
];
// Ficha do atleta. Os nomes dos campos variam, por isso procura-os em toda a resposta.
function find(payload: any, names: string[]) {
  for (const n of names) for (const o of walk(payload)) if (o[n] != null && typeof o[n] !== "object") return o[n];
}
async function athlete(get: (p: string) => Promise<any>, user: string, missing: string[]) {
  const row: any = { user_id: user, updated_at: new Date().toISOString() }, today = iso(Date.now());
  const tryGet = async (label: string, path: string, read: (p: any) => void) => { try { read(await get(path)); } catch { missing.push(label); } };
  await tryGet("perfil", "/userprofile-service/userprofile/settings", (p) => {
    const name = find(p, ["fullName", "displayName"]), birth = find(p, ["birthDate"]), h = Number(find(p, ["height"])), w = Number(find(p, ["weight"]));
    if (typeof name === "string" && /\s/.test(name)) row.full_name = name;
    if (/^\d{4}-\d\d-\d\d/.test(birth ?? "")) row.birth_date = birth.slice(0, 10);
    if (h > 100) row.height_cm = Math.round(h);
    if (w > 0) row.weight_kg = r2(w > 500 ? w / 1000 : w);
  });
  await tryGet("peso", `/weight-service/weight/range/${iso(Date.now() - 90 * DAY)}/${today}?includeAll=true`, (p) => {
    const all = [...walk(p)].filter((o) => Number(o.weight) > 0 && o.calendarDate).sort((a, b) => String(a.calendarDate).localeCompare(String(b.calendarDate)));
    const w = Number(all.at(-1)?.weight);
    if (w > 0) row.weight_kg = r2(w > 500 ? w / 1000 : w);
  });
  await tryGet("idade fitness", `/fitnessage-service/fitnessage/v2/${today}`, (p) => { const f = Number(find(p, ["fitnessAge"])); if (f > 0) row.fitness_age = r2(f); });
  try { await db("POST", "athlete?on_conflict=user_id", [row], "resolution=merge-duplicates,return=minimal"); } catch { missing.push("ficha (corre o schema.sql)"); }
}
export async function sync(user: string, apiKey: string, daysBack: number) {
  const t = await fetch(`${GARMIN}/personalapitoken-service/personal-api/personal-api-key/token`, { method: "POST", headers: { Accept: "*/*", Authorization: `ApiKey ${apiKey}` } });
  if (!t.ok) throw new Error(`Garmin HTTP ${t.status}`);
  const token = (await t.text()).trim();
  const get = async (path: string) => {
    const r = await fetch(GARMIN + path, { headers: { Accept: "application/json", Authorization: `Bearer ${token}` } });
    if (!r.ok) throw new Error(`Garmin HTTP ${r.status}`);
    const s = await r.text(); return s ? JSON.parse(s) : null;
  };
  const end = Date.now(), start = end - daysBack * DAY, acts: any[] = [], days: Days = {}, missing: string[] = [];
  // Na importação completa trazem-se os treinos desde 1 de janeiro do ano anterior, para comparar anos e meses homólogos.
  const actStart = daysBack >= 180 ? Date.UTC(new Date(end).getUTCFullYear() - 1, 0, 1) : start;
  for (let page = 0; ; page += 50) {
    const b = (await get(`/activitylist-service/activities/search/activities?start=${page}&limit=50&startDate=${iso(actStart)}&endDate=${iso(end)}`)) ?? [];
    acts.push(...b.map((a: any) => activity(a, user))); if (b.length < 50) break;
  }
  await Promise.all(METRICS.map(async ([label, path, fields]) => {   // uma métrica em falta não trava o resto
    try { for (let a = start; a <= end; a += 28 * DAY) { const p = await get(path(iso(a), iso(Math.min(a + 27 * DAY, end)))); fields ? pick(p, fields, days) : battery(p, days); } }
    catch { missing.push(label); }
  }));
  const rows = Object.entries(days).map(([date, v]) => {
    for (const k of ["sleep", "deep", "rem", "light"]) if (`${k}_s` in v) { v[`${k}_h`] = r2(Number(v[`${k}_s`]) / 3600); delete v[`${k}_s`]; }
    if (Number(v.stress) < 0) delete v.stress;
    for (const k of ["rhr", "sleep_score", "stress", "bb_high", "bb_low"]) if (k in v) v[k] = Math.round(Number(v[k]));
    return { user_id: user, date, ...v };
  });
  try { await upsert("activities", acts, "user_id,id"); }
  catch { // base de dados ainda sem as colunas novas
    await upsert("activities", acts.map(({ max_hr, power, cadence, ...a }) => a), "user_id,id"); missing.push("potência e cadência (corre o schema.sql)");
  }
  await upsert("daily", rows, "user_id,date");
  try {
    const w: any = {};
    for (const o of walk(await get(`/weight-service/weight/range/${iso(start)}/${iso(end)}?includeAll=true`))) {
      const v = Number(o.weight); if (v > 0 && o.calendarDate) w[String(o.calendarDate).slice(0, 10)] = r2(v > 500 ? v / 1000 : v);
    }
    await upsert("daily", Object.entries(w).map(([date, weight]) => ({ user_id: user, date, weight })), "user_id,date");
  } catch { missing.push("histórico de peso"); }
  await athlete(get, user, missing);
  return { activities: acts.length, days: rows.length, missing };
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const auth = req.headers.get("Authorization") ?? "";
  const who = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: KEY, Authorization: auth } });
  const user = who.ok ? (await who.json()).id : null;
  if (!user) return reply({ error: "Sessão inválida. Sai e volta a entrar." }, 401);
  const path = `garmin_keys?user_id=eq.${user}`;
  try {
    const [k] = await db("GET", `${path}&select=api_key,last_sync`);
    if (!k) return reply({ error: "Guarda primeiro a tua chave do Garmin, no Perfil." });
    if (k.last_sync && Date.now() - Date.parse(k.last_sync) < 12e4) return reply({ error: "Acabaste de sincronizar. Espera 2 minutos." });
    try {
      const full = (await req.json().catch(() => ({})))?.full === true;
      const out = await sync(user, k.api_key, k.last_sync && !full ? 14 : 180);
      await db("PATCH", path, { last_sync: new Date().toISOString(), last_error: null });
      return reply(out);
    } catch (e) {
      const m = (e as Error).message.startsWith("Garmin HTTP") || (e as Error).message.startsWith("base de dados") ? (e as Error).message : "erro inesperado";
      await db("PATCH", path, { last_error: m });
      return reply({ error: /40[13]/.test(m) ? "O Garmin recusou a chave. Cria uma nova e guarda-a no Perfil." : `A sincronização falhou (${m}).` });
    }
  } catch { return reply({ error: "Não foi possível ligar à base de dados." }, 500); }
});
