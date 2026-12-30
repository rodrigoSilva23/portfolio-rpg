# Portfólio RPG

Portfólio de Rodrigo dos Santos Silva em forma de RPG: cada trabalho é uma região do mapa e cada tecnologia, um boss. O currículo tradicional continua a um clique.

## Rodar

Requer Node.js 20.9 ou mais recente.

```bash
npm install
npm run dev
```

Abra http://localhost:3000. Para a versão de produção: `npm run build` e `npm start`.

## Editar o conteúdo

Tudo fica em `src/content`, com textos em `pt` e `en`:

| Arquivo | Conteúdo |
| --- | --- |
| `profile.json` | Nome, cargo, resumo, e-mail, links e endereço do site. `mainSkills` são as tecnologias do resumo para recrutadores |
| `projects.json` | Projetos. `jobId` liga o projeto a uma experiência; `links` aceita `{ "label", "url" }` |
| `jobs.json` | Experiências. `skills` são as tecnologias usadas; `topics` e `aliases` alimentam o assistente |
| `skills.json` | Tecnologias, com `aliases` (outros nomes reconhecidos pelo assistente) |
| `topics.json` | Temas que o assistente entende, como "banco de dados" |
| `education.json` | Formação |
| `story.json` | Resumo de cada trabalho em primeira pessoa. `via` é a tecnologia trazida do trabalho anterior |
| `bosses.json` | Boss de cada região: falas, golpes (o que foi feito no trabalho) e respostas. `fx` é a animação do golpe, uma das de `src/game/effects.ts`. `oraculo` é o boss final (IA), que não é um trabalho: usa `place` e `story`. `reward` é o item ganho na vitória: `item` é um id de `src/game/items.ts` |

Os textos da interface ficam em `src/messages/pt.json` e `en.json`. As cores dos temas são variáveis no início de `src/app/globals.css`.

## Como funciona

- `src/components/game`: a jornada. `journey.tsx` é o mapa e `battle.tsx`, a batalha por turnos.
- `src/game`: personagens em pixel art (`hero.ts`, que também veste os itens ganhos, `dragon.ts`, `bosses.ts`), animações dos golpes (`effects.ts`), itens do inventário (`items.ts`), geografia (`map.ts`), partes do mapa que se mexem (`scenery.ts`), segredos escondidos (`secrets.ts`) e progresso salvo no navegador. `pixels.ts` é o motor de desenho, com luz, volume e textura.
- `scripts/draw-journey.mjs`: gera o mapa, os cenários, os personagens animados, os itens, a estrada e a prévia de links. Rode `npm run art` depois de mudar o desenho (Node 24).
- `src/components/sprite.tsx`: cenários, personagens e itens usados nas páginas, animados só com CSS. Uma tecnologia nova sem boss precisa de um desenho em `items.ts` com o mesmo id.
- `src/lib/assistant.ts`: interpreta as perguntas (Ctrl+K) no navegador, sem API e sem custo.
- `src/i18n`: rotas em português (`/projetos`) e inglês (`/en/projects`), com next-intl.

## Publicar

Na Vercel, importe o repositório e publique; não há variáveis de ambiente. Se o domínio mudar, atualize `siteUrl` em `profile.json`, usado no sitemap e nas prévias de links.
