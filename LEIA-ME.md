# Dashboard do Atleta

Garmin → GitHub Actions (2x por dia) → Supabase → a tua página, com login.
Precisas de um computador para a instalação.

## 1. Supabase
1. Cria um projeto em supabase.com (plano gratuito, região na Europa).
2. SQL Editor: cola o conteúdo de `supabase/schema.sql` e carrega em Run.
3. Authentication → Users → Add user: o teu email e uma palavra-passe (confirmado).
   Copia o **User UID**.
4. Nas definições de Authentication, **desliga o registo de novos utilizadores** (sign ups).
5. Em Project Settings → API Keys, copia o URL do projeto, a chave pública (publishable ou anon)
   e a chave secreta (secret ou service_role).

### Leitura de fotos
1. Cria uma chave gratuita em aistudio.google.com.
2. Supabase → Edge Functions → Secrets: `GEMINI_API_KEY` = a chave.
3. Edge Functions → Deploy a new function → Via Editor, com o nome `ler-plano`;
   cola `supabase/functions/ler-plano/index.ts` e faz Deploy.

As fotos são enviadas à Google para leitura. Não envies imagens com dados de outras pessoas.

## 2. Chave do Garmin
connect.garmin.com → Definições → Personal API Key → Create Key. Só aparece uma vez.

## 3. GitHub
1. Cria um repositório **público** chamado `dashboard-atleta` (o GitHub Pages gratuito exige-o).
   O código não tem dados teus: ficam no Supabase, atrás do teu login. As chaves ficam nos Secrets.
   **Não envies o `supabase/plano-semana.sql`**, que tem o teu plano.
2. Edita `web/config.js` com o URL e a chave **pública**.
3. Envia o conteúdo desta pasta, incluindo a pasta escondida `.github`
   (o GitHub Desktop trata disso).
4. Settings → Secrets and variables → Actions → New repository secret:

| Nome | Valor |
|---|---|
| GARMIN_PERSONAL_API_KEY | a chave do Garmin |
| SUPABASE_URL | o URL do projeto |
| SUPABASE_SERVICE_KEY | a chave **secreta** |
| SYNC_USER_ID | o User UID |

5. Actions → Sincronizar Garmin → Run workflow (180 dias na primeira vez).

## 4. Publicar a página (GitHub Pages)
1. Settings → Pages → Source: **GitHub Actions**.
2. Actions → Publicar a página → Run workflow.
3. O endereço é `https://O-TEU-UTILIZADOR.github.io/dashboard-atleta/`.
   Abre-o no telemóvel, entra e adiciona-o ao ecrã principal.

Nota: num repositório público, o GitHub suspende a sincronização automática após 60 dias
sem alterações no código. Basta reativá-la em Actions.

## Manutenção
- A chave do Garmin expira (máximo 1 ano): cria outra e atualiza o segredo.
- O plano do treinador entra por foto ou à mão. Confirma sempre o que foi lido.
- Os alertas são regras simples baseadas no teu limiar (atualiza o ritmo e a FC quando o Garmin mudar). Não substituem o treinador.
- A chave secreta e a do Garmin nunca vão para ficheiros nem para conversas.

## Se algo falhar
Abre o registo em Actions e envia a linha de erro ao Claude (os registos não mostram dados teus).
