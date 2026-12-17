# Checklist antes de mesclar `feat/interactive-upgrade` na `main`

A `main` provavelmente publica em produção (useaxiom.cloud). Marque cada item antes do merge.

## O que mudou nesta branch

- **Hero novo.** Saiu o vídeo 3D da marca (`hero_animation.mp4` continua em `public/`, sem uso).
  Entrou um fundo sutil do React Bits (Shape Grid, canvas 2D), um `<h1>` real e o diagrama
  AXIOM → Kinetix, Norte Finanças e Arremate AI.
- **Seção nova: Axiom Live Ops** (logo abaixo do hero). Cinco salas, agentes com status
  `working` / `verifying` / `idle`, log em tempo real, contadores e um botão para pausar o feed.
- **Telemetria:** hook `useAgentTelemetryStream`, que aceita SSE ou WebSocket do axiom-agent-harness.
  Sem conexão, roda uma simulação determinística. O contrato é validado com zod.
- **Reduced motion:** suporte completo, em CSS, Framer Motion, canvas e vídeos (ver abaixo).
- **Infra:** `vitest` (testes em `src/lib/telemetry/__tests__`), `components.json` (shadcn/React Bits)
  e `.env.example`. A pasta `src/components/vendor/` fica fora da lint.
- **Analytics (segunda leva, depois do PR #1):** GA4 + Meta Pixel opcionais via env, helper
  `trackEvent` em `src/lib/analytics` e eventos nos CTAs, no footer e no Live Ops (ver seção 8).

Rever o diff: `git log --oneline main..feat/interactive-upgrade` e `git diff main...feat/interactive-upgrade --stat`.

## 1. Build e testes

- [ ] `npx -y pnpm@10.32.0 install` (o `pnpm` global trava neste repo por causa do `packageManager`)
- [ ] `npx tsc --noEmit`
- [ ] `npx -y pnpm@10.32.0 test` (61 testes)
- [ ] `npx eslint src` (o `pnpm lint` sozinho falha por causa da pasta `dev/` versionada desde o primeiro commit)
- [ ] `npx -y pnpm@10.32.0 build`
- [ ] O deploy de preview da branch (Vercel ou similar) sobe sem erro

## 2. Três larguras (Chrome DevTools → modo dispositivo)

- [ ] **1440×900:** o hero ocupa uma tela, e o Live Ops também (log à direita das salas)
- [ ] **768×1024:** os produtos aparecem em linha abaixo do texto do hero; salas em 2 colunas
- [ ] **390×844:** o hero cabe na tela; salas em 1 coluna; log com até 7 linhas
- [ ] Nenhuma largura tem rolagem horizontal

## 3. Reduced motion

Ative em DevTools → ⋮ → More tools → Rendering → *Emulate CSS media feature prefers-reduced-motion: reduce*,
ou no sistema (Windows: Configurações → Acessibilidade → Efeitos visuais → Efeitos de animação desligado;
iOS: Ajustes → Acessibilidade → Movimento → Reduzir movimento).

- [ ] Hero: o grid fica parado e o texto aparece sem subir
- [ ] O botão "Falar com o CTO" não segue o cursor
- [ ] Live Ops: aparece direto, sem wireframe nem skeleton; sem brilho correndo nas tarefas; sem pulso nos avatares
- [ ] About: o vídeo fica parado e nítido (sem blur nem zoom ao rolar); o card não inclina
- [ ] Track Record (Cases): a seção não "prende" a rolagem; os dois cards aparecem normalmente
- [ ] O botão "pausar atualizações" congela o log e os contadores

## 4. Safari / iOS (testar num iPhone real ou no Simulator)

- [ ] O hero usa `svh`: sem salto de altura quando a barra do Safari some ou aparece
- [ ] O grid do hero aparece estático no celular (canvas desenhado uma vez)
- [ ] O texto das tarefas em andamento não fica invisível (shimmer com `background-clip: text`; no celular o shimmer é desligado)
- [ ] O log tem o degradê no rodapé (`mask-image`)
- [ ] Os vídeos de About e Cases tocam mudos e inline (sem abrir em tela cheia)
- [ ] O footer fixo ("cortina") aparece no fim da página sem tremer

## 5. `NEXT_PUBLIC_AGENT_TELEMETRY_URL`

A variável é **lida no build** (`NEXT_PUBLIC_*` vira texto fixo no bundle). Mudar o valor exige um novo build.

- [ ] **Sem a variável em produção (recomendado por enquanto):** o Live Ops roda a simulação
  determinística, com o badge "simulação determinística · seed 0xa710c" e o aviso no rodapé do log.
  Nenhuma requisição de rede é feita. É o comportamento seguro para a `main` hoje.
- [ ] **Não** configure `http://localhost:8000/...` em produção: cada visitante tentaria se conectar
  ao próprio computador, ficaria em "reconectando" para sempre e veria erros no console.
- [ ] Para ligar o harness real em produção:
  - URL pública `https://.../api/v1/telemetry/stream` ou `wss://.../ws/telemetry` (página HTTPS não aceita `http`/`ws`);
  - `CORS_ORIGINS` do harness contendo `https://useaxiom.cloud` (e o domínio do preview, se for testar lá);
  - `GET /api/v1/office/snapshot` acessível no mesmo host.
- [ ] Em desenvolvimento: `.env.local` com `NEXT_PUBLIC_AGENT_TELEMETRY_URL=http://127.0.0.1:8000/api/v1/telemetry/stream`.
  Rode a landing na porta **3000** (o CORS do harness só libera `localhost:3000`) e use `127.0.0.1`, não `localhost`.

## 6. Links

- [ ] "Falar com o CTO" (hero, Problems, footer) abre o WhatsApp certo (`wa.me/5581994532077`)
- [ ] "Ver a operação ao vivo ↓" rola até o Live Ops
- [ ] Links externos do Track Record (Justiça 4.0, SisPreq, Sicredi) abrem em nova aba

## 7. Metadados / OG

Nada disso mudou nesta branch, mas vale decidir antes de divulgar a página nova:

- [ ] O `<title>` e a descrição em `src/app/layout.tsx` ainda falam de consultoria/automação. Confirme se combinam com o novo h1 ("Agentes de IA que operam software em produção.")
- [ ] Falta `openGraph.images` (imagem de compartilhamento) e `openGraph.url` (está comentado)
- [ ] Falta `metadataBase: new URL("https://useaxiom.cloud")` (o Next avisa disso quando há imagem OG relativa)
- [ ] Não há favicon/ícone em `src/app/` (`icon.png` ou `favicon.ico`)
- [ ] Teste o compartilhamento no WhatsApp/LinkedIn (Post Inspector) depois do deploy

## 8. Analytics (GA4 + Meta Pixel)

Os IDs são **lidos no build**. Configure na Vercel (Settings → Environment Variables, ambiente Production)
e faça um novo deploy:

- `NEXT_PUBLIC_GA_MEASUREMENT_ID` = ID de medição do fluxo web do GA4 (`G-XXXXXXXXXX`)
- `NEXT_PUBLIC_META_PIXEL_ID` = ID numérico do pixel

- [ ] **Sem as duas variáveis:** nenhum script de terceiros carrega e os eventos viram no-op (comportamento atual)
- [ ] Um ID com formato inválido é ignorado (o script daquele serviço não carrega)
- [ ] **LGPD:** com os IDs, a barra "Aceitar / Recusar" aparece na primeira visita. Nenhum script de
  terceiros carrega antes do "Aceitar"; "Recusar" fica salvo (`localStorage` `axiom_consent_v1`) e a barra não volta
- [ ] Depois do "Aceitar": o GA4 DebugView e o Meta Events Manager → Test Events recebem `page_view`/`PageView`
- [ ] Clicar "Falar com o CTO" no hero e em Problems gera `cta_founder_click`
  (com `button_location` = `hero` / `problems`) e `InitiateCheckout` no Pixel
- [ ] O link de WhatsApp do footer gera só `social_click` (`network: whatsapp`, `button_location: footer`)
- [ ] "Ver a operação ao vivo ↓" e o botão pausar/retomar do Live Ops geram `simulator_interact`
  (`open_from_hero`, `pause`, `resume`), no máximo 1 por ação a cada 2 s
- [ ] No GA4, registre `button_location`, `plan_type`, `network`, `simulator`, `action` e `app_name`
  como dimensões personalizadas (escopo de evento) para aparecerem nos relatórios

## 9. Depois do merge

- [ ] O deploy de produção terminou e a página abre em useaxiom.cloud
- [ ] Lighthouse mobile: performance e acessibilidade sem regressão em relação à `main` anterior
- [ ] Se quiser o vídeo antigo de volta no hero: `git checkout main -- src/app/components/Hero.tsx`
  (o `BgVideo` e o vídeo continuam no projeto). Um `git revert` do commit do hero daria conflito,
  porque commits posteriores também mexem nesse arquivo.
