# Dashboard do Atleta

Garmin → GitHub Actions (2x por dia) → Supabase → a tua página, com login.
Precisas de um computador para a instalação.

## Atualizações automáticas do Supabase
1. supabase.com → foto de perfil → Account preferences → Access Tokens → gera uma chave.
2. GitHub → Settings → Secrets and variables → Actions → New repository secret:
   nome `SUPABASE_ACCESS_TOKEN`, valor = essa chave. **Não a escrevas em mais lado nenhum.**
3. Actions → Atualizar Supabase → Run workflow.

A partir daí, cada alteração em `supabase/` é aplicada sozinha.

## 1. Supabase
1. Cria um projeto em supabase.com (plano gratuito, região na Europa).
2. SQL Editor: cola o conteúdo de `supabase/schema.sql` e carrega em Run.
3. Authentication → Users → Add user: o teu email e uma palavra-passe (confirmado).
4. Nas definições de Authentication, **desliga o registo de novos utilizadores** (sign ups).
5. Em Project Settings → API Keys, copia o URL do projeto, a chave pública (publishable ou anon)
   e a chave secreta (secret ou service_role).

### Botão Sincronizar
Edge Functions → Deploy a new function → Via Editor, com o nome `sincronizar`; cola
`supabase/functions/sincronizar/index.ts` e faz Deploy. Nas definições da função, desliga
"Verify JWT with legacy secret": a própria função confirma a sessão. Não precisa de Secrets.

### Leitura de fotos
1. Cria uma chave gratuita em aistudio.google.com.
2. Supabase → Edge Functions → Secrets: `GEMINI_API_KEY` = a chave.
3. Edge Functions → Deploy a new function → Via Editor, com o nome `ler-plano`;
   cola `supabase/functions/ler-plano/index.ts` e faz Deploy.

As fotos são enviadas à Google para leitura. Não envies imagens com dados de outras pessoas.

## 2. Chave do Garmin
connect.garmin.com → Definições → Personal API Key → Create Key. Só aparece uma vez.
Não vai para o GitHub: cola-se na própria página, depois de entrares.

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
| SUPABASE_URL | o URL do projeto |
| SUPABASE_SERVICE_KEY | a chave **secreta** |

5. Depois de publicar a página (ponto 4), entra, guarda a tua chave em **Ligação ao Garmin**
   e corre Actions → Sincronizar Garmin → Run workflow.

## 4. Publicar a página (GitHub Pages)
1. Settings → Pages → Source: **GitHub Actions**.
2. Actions → Publicar a página → Run workflow.
3. O endereço é `https://O-TEU-UTILIZADOR.github.io/dashboard-atleta/`.
   Abre-o no telemóvel, entra e adiciona-o ao ecrã principal.

Nota: num repositório público, o GitHub suspende a sincronização automática após 60 dias
sem alterações no código. Basta reativá-la em Actions.

## Outros utilizadores
- Cria cada conta em Authentication → Users (o registo livre continua desligado).
- Cada pessoa entra e guarda a sua própria chave. Só vê os seus dados.
- Como administrador, tens acesso técnico aos dados e às chaves de todos. São dados de saúde:
  pede consentimento por escrito e informa o que guardas (RGPD).
- A leitura de fotos usa a tua chave da Google, partilhada por todos.

## Manutenção
- A chave do Garmin expira (máximo 1 ano): cria outra e guarda-a na página.
- O plano do treinador entra por foto ou à mão. Confirma sempre o que foi lido.
- Os alertas são regras simples baseadas no teu limiar (atualiza o ritmo e a FC quando o Garmin mudar). Não substituem o treinador.
- A chave secreta e a do Garmin nunca vão para ficheiros nem para conversas.

## Se algo falhar
Abre o registo em Actions e envia a linha de erro ao Claude (os registos não mostram dados teus).

## Registo de novas contas
O botão **Criar conta** só funciona com Authentication → Sign In / Providers → *Allow new users to sign up* ligado.
Em Authentication → URL Configuration, põe em *Site URL* o endereço da página. Com o registo aberto, qualquer
pessoa que encontre a página pode criar conta e gasta a tua quota da leitura de fotos.
