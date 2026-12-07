# WinOrbit — site oficial (projeto)

Site interativo do WinOrbit 6.0.1, feito para sentir o aplicativo na página:
ilha demonstrativa clicável (música, notificações, downloads simulados), laboratório de
CPU/RAM simulado, storytelling com scroll (app se montando em seção fixa), Modo Retrô
demonstrável, personagem pixel construindo o app na seção de downloads e inclinação 3D
nos cartões.

## Estrutura

| Arquivo | O quê |
|---|---|
| `index.html` | Estrutura e conteúdo (3 arquivos no total, sem dependências além da fonte pixel do Google Fonts, com fallback) |
| `style.css` | Design system completo (pixel + vidro futurista), responsivo, `prefers-reduced-motion` |
| `app.js` | Ilha interativa, gráficos simulados, scroll-driven, partículas do canteiro, sons opcionais |

## Publicar no GitHub Pages

1. Suba esta pasta (`index.html`, `style.css`, `app.js`) para um repositório.
2. Settings → Pages → Branch `main` / raiz (ou pasta `/docs` se preferir).
3. O site abre em `https://<usuario>.github.io/<repo>/`.

## Downloads

Os botões de instalador/portátil foram substituídos por cartões **EM BREVE / EM CONSTRUÇÃO**
de propósito: enquanto os binários não forem publicados no GitHub Pages, não há link quebrado
nem botão morto. Quando for publicar os arquivos, basta trocar os dois cartões `.soon` por
links reais para os arquivos (ex.: `href="WinOrbit-Setup-6.0.1.exe"`).

## Notas

- Os dados do monitor (CPU/RAM/temperatura) são **simulados e rotulados** na página.
- Sons de interface são opcionais e desligados por padrão (botão no topo).
- Animações respeitam `prefers-reduced-motion` e só rodam quando visíveis.
