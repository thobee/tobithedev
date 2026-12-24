# tobithedev

The portfolio of Mubarak Tobi Oyewole, freelance full-stack developer in Abuja: https://tobithedev.vercel.app

Built with React, Vite and plain CSS. Line drawings by [Hairline](https://github.com/lucasmarkes/hairline), admin controls by [Astryx](https://github.com/meta/astryx).

## Add a project

Open `/admin` on the site, sign in, fill in the form and press **Publish project**. The page saves one commit to this repository and Vercel rebuilds the site, usually in about a minute.

This repository is public, so everything you publish can be read here too, including older versions.

### First-time setup

1. On GitHub, open **Settings > Developer settings > Personal access tokens > Fine-grained tokens** and create a token. Give it access to **only this repository**, with **Contents: Read and write**.
2. In Vercel, open the project's **Settings > Environment Variables** and add:
   - `ADMIN_PASSWORD`: a password of 12 characters or more, used nowhere else
   - `GITHUB_TOKEN`: the token from step 1
3. Redeploy. When the token expires, make a new one and replace the value.

Changing either value signs every browser out.

## Run it

```bash
npm install
cp .env.example .env.local
npm run dev
```

`npm test` checks sign-in, publishing and the content rules. `npm run lint` and `npm run build` check the rest.

## Where things are

- `content/projects.json`: every project, written by the admin page
- `public/projects/`: project pictures
- `src/pages`, `src/components`: the public site
- `src/admin`: the admin page, loaded only at `/admin`
- `api/admin`, `server`: sign-in and publishing, run by Vercel
- `shared/projects.js`: the rules for a project, used by both sides
