"""Configura o registo de utilizadores no Supabase. O registo desta execução é público:
nunca imprimir a configuração completa nem os valores dos secrets."""
import json, os, re, smtplib, ssl, sys, urllib.error, urllib.request


def fail(msg):
    print("::error::" + msg)
    sys.exit(1)


env = os.environ.get
mode, app, token = env("MODO"), env("APP"), env("SUPABASE_ACCESS_TOKEN")
user = (env("SMTP_USER") or "").strip()
password = re.sub(r"\s", "", env("SMTP_PASS") or "")  # o Google mostra-a com espaços
if mode not in ("sem-confirmacao", "gmail"):
    fail("Modo desconhecido. Nada foi alterado.")
if not token:
    fail("Falta o secret SUPABASE_ACCESS_TOKEN. Nada foi alterado.")
ref = re.search(r"https://([a-z0-9]+)\.supabase\.co", open("web/config.js").read())
if not ref:
    fail("Não encontrei o projeto em web/config.js")
url = f"https://api.supabase.com/v1/projects/{ref[1]}/config/auth"


def api(method, body=None):
    req = urllib.request.Request(url, method=method, data=json.dumps(body).encode() if body else None, headers={
        "Authorization": "Bearer " + token, "Content-Type": "application/json", "User-Agent": "dashboard-atleta"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        try:
            why = str(json.loads(e.read()).get("message", ""))[:200]
        except Exception:
            why = ""
        for secret in (password, user):
            if secret:
                why = why.replace(secret, "***")
        fail(f"O Supabase recusou o pedido (HTTP {e.code}). {why}")


allow = [u.strip() for u in (api("GET").get("uri_allow_list") or "").split(",") if u.strip()]
if app not in allow:
    allow.append(app)
body = {"disable_signup": False, "external_email_enabled": True, "site_url": app, "uri_allow_list": ",".join(allow),
        "mailer_autoconfirm": mode == "sem-confirmacao"}

if mode == "gmail":
    if not user or not password:
        fail("Faltam os secrets SMTP_USER e SMTP_PASS. Nada foi alterado.")
    try:  # experimenta a entrada antes de exigir confirmação por email
        with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=30, context=ssl.create_default_context()) as s:
            s.login(user, password)
    except Exception as e:
        fail(f"O Gmail recusou a entrada ({type(e).__name__}). Confirma a palavra-passe de aplicação. Nada foi alterado.")
    body.update(smtp_admin_email=user, smtp_host="smtp.gmail.com", smtp_port="465", smtp_user=user,
                smtp_pass=password, smtp_sender_name="Dashboard do Atleta", rate_limit_email_sent=30)

api("PATCH", body)
now = api("GET")
print("Registo aberto:", "não" if now.get("disable_signup") else "sim")
print("Confirmação por email:", "não" if now.get("mailer_autoconfirm") else "sim")
print("Endereço da app:", now.get("site_url"))
print("Envio por email próprio:", "configurado" if now.get("smtp_host") else "por configurar")
if now.get("disable_signup") or bool(now.get("mailer_autoconfirm")) != (mode == "sem-confirmacao"):
    fail("O Supabase não ficou como pedido.")
