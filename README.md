# tobithedev

The portfolio of Mubarak Tobi Oyewole, freelance full-stack developer in Abuja: https://tobithedev.vercel.app

Built with React, Vite and plain CSS. Line drawings by [Hairline](https://github.com/lucasmarkes/hairline), admin controls by [Astryx](https://github.com/meta/astryx).

## Add a project

Open `/admin` on the site, sign in, fill in the form and press **Publish project**. It shows on the site straight away.

The **Blog** tab works the same way. Save a post as a draft, or press **Publish post**. Cloudflare sends each post to visitors and search engines as a complete page with its own title, description and address (`worker/pages.js`), and adds it to `/sitemap.xml`.

### How it works

The site is on Vercel. Its back end is a Cloudflare Worker (`worker/`), with projects in a D1 database and pictures in KV storage, both on the free plan. `vercel.json` passes `/api/*`, `/sitemap.xml` and uploaded pictures to it. If Cloudflare cannot be reached, the site shows the copy in `content/projects.json`.

To deploy the back end after changing `worker/`, `shared/` or `content/`:

```bash
npx wrangler deploy
```

### Forgot the password

Make a random code, save its SHA-256 hash as a one-time setup link, then open `/admin#setup=THE_CODE` to choose a new password. The link stops working after a day.

```bash
CODE=$(openssl rand -hex 24); HASH=$(printf %s "$CODE" | openssl dgst -sha256 -r | cut -d' ' -f1)
npx wrangler d1 execute tobithedev --remote --command "INSERT OR REPLACE INTO settings VALUES ('setup', json_object('hash', '$HASH', 'expires', unixepoch() + 86400))"
echo "https://tobithedev.vercel.app/admin#setup=$CODE"
```

## Run it

```bash
npm install
cp .env.example .env.local
npm run dev
```

The back end runs too, with an empty database each time. Set a local password at `/admin#setup=local`.

`npm test` checks sign-in, publishing and the content rules. `npm run lint` and `npm run build` check the rest.

## Where things are

- `content/projects.json`: the starting projects, and the copy shown if the back end is down
- `public/projects/`: project pictures
- `src/pages`, `src/components`: the public site
- `src/admin`: the admin page, loaded only at `/admin`
- `worker`: sign-in, publishing and pictures, run by Cloudflare. Settings are in `wrangler.jsonc`
- `shared/projects.js`: the rules for a project, used by both sides
