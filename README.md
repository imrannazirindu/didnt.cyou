# didnt.cyou

A glowing, 3D, animated one-page site for **didnt.cyou** — "Didn't see you coming."

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and content |
| `styles.css` | Glow system, 3D orb, cards, animations, responsive + reduced-motion rules |
| `script.js` | Custom cursor, particle field, 3D tilt, magnetic buttons, scroll reveals, counters |
| `wrangler.jsonc` | Cloudflare Workers static-assets config bound to `didnt.cyou` |

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## Deploy to Cloudflare (free)

### Option A — GitHub → Cloudflare (recommended, auto-deploys on every push)

1. Create a GitHub repo (e.g. `didnt.cyou`) and push this folder to it.
2. In the Cloudflare dashboard go to **Workers & Pages → Create → Import a repository**.
3. Select the repo. Build command: *(leave empty)*. Output directory: `/`.
4. Deploy. Then open the project's **Settings → Domains & Routes** and add `didnt.cyou` and `www.didnt.cyou`.

Your domain is already on Cloudflare (zone active, Free plan), so DNS and SSL are handled automatically.

### Option B — Wrangler CLI

```bash
npm i -D wrangler
npx wrangler login
npx wrangler deploy
```

`wrangler.jsonc` already contains the custom domain routes.

## Customize the brand

- **Colors:** edit the variables at the top of `styles.css` (`--cyan`, `--violet`, `--pink`).
- **Copy:** edit the text in `index.html`.
- **Contact form:** currently a front-end demo. To receive messages, point the form's submit handler in `script.js` at an endpoint (a Cloudflare Worker or a form service).
