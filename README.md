# I build the app your business runs on

I'm Mubarak Tobi Oyewole (tobithedev), a freelance full-stack developer in Abuja, Nigeria. I handle the payments, the logins, the admin and the pages your customers see. This is the code for my portfolio.

**[See the site](https://tobithedev.vercel.app)** · **[Message me on WhatsApp](https://wa.me/2348102877413)** · [LinkedIn](https://www.linkedin.com/in/mubarak-oyewole-529b6a191/) · [X](https://x.com/tobithedev_)

[![The home page of tobithedev.vercel.app](docs/home.webp)](https://tobithedev.vercel.app)

## Work

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://tobithedev.vercel.app/projects/oyacode"><img src="public/projects/oyacode-home.webp" alt="OyaCode home page"></a>
      <h3>OyaCode</h3>
      <p>Virtual numbers for verification codes, paid from a naira wallet.</p>
      <p><b>In development</b> · Next.js, TypeScript, MongoDB, Tailwind CSS</p>
      <p><a href="https://tobithedev.vercel.app/projects/oyacode">Read the story</a></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://tobithedev.vercel.app/projects/healthseeker"><img src="public/projects/healthseeker-home.webp" alt="HealthSeeker home page"></a>
      <h3>HealthSeeker</h3>
      <p>Text a doctor, nurse or dietitian from your phone.</p>
      <p><b>Private testing</b> · React, TypeScript, Node.js, Express, PostgreSQL</p>
      <p><a href="https://tobithedev.vercel.app/projects/healthseeker">Read the story</a></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://tobithedev.vercel.app/projects/vmc"><img src="public/projects/vmc-home.webp" alt="VMC home page"></a>
      <h3>VMC</h3>
      <p>Movies, series and anime in one place, sent to your Telegram.</p>
      <p><b>Live</b> · Next.js, TypeScript, MongoDB, Telegram Bot API</p>
      <p><a href="https://tobithedev.vercel.app/projects/vmc">Read the story</a></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://tobithedev.vercel.app/projects/justhome"><img src="public/projects/justhome-home.webp" alt="JustHome home page"></a>
      <h3>JustHome</h3>
      <p>Find, save and arrange to view homes for rent.</p>
      <p><b>Live</b> · JavaScript, Firebase, HTML, CSS</p>
      <p><a href="https://tobithedev.vercel.app/projects/justhome">Read the story</a> · <a href="https://justhome-estate.vercel.app">Visit site</a></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://tobithedev.vercel.app/projects/babavee-studio"><img src="public/projects/babavee-home.webp" alt="BabaVee Studio home page"></a>
      <h3>BabaVee Studio</h3>
      <p>Brand and website for my own studio.</p>
      <p><b>Live</b> · React, Vite, Tailwind CSS, Framer Motion</p>
      <p><a href="https://tobithedev.vercel.app/projects/babavee-studio">Read the story</a> · <a href="https://babaveestudio.vercel.app">Visit site</a></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://tobithedev.vercel.app/projects/track-progress"><img src="public/projects/track-progress-home.webp" alt="Track Progress home page"></a>
      <h3>Track Progress</h3>
      <p>Landing page for a goal-tracking product.</p>
      <p><b>Live</b> · React, Framer Motion, Tailwind CSS</p>
      <p><a href="https://tobithedev.vercel.app/projects/track-progress">Read the story</a> · <a href="https://trackprogress-ten.vercel.app">Visit site</a></p>
    </td>
  </tr>
</table>

## What I can build for you

- **Web app:** accounts, payments and an admin, from sign-up to receipt
- **Business website:** brings people to your WhatsApp
- **Online shop:** takes the order and the money
- **Crypto website:** a token, community or service, explained in plain words
- **Payments:** payments and wallets that add up
- **Admin dashboard:** change products, check payments and manage users yourself
- **Redesign:** a fresh version of the site you have

Have something in mind? [Tell me about it on WhatsApp](https://wa.me/2348102877413). A rough idea is fine.

## What's in this project

- **An admin page** to add and edit projects and blog posts, with drafts and picture uploads, without touching code
- **A blog built for search engines:** each post is sent as a complete page with its own title, description and address, and added to the sitemap
- **A site that stays up:** if the back end cannot be reached, visitors still see the projects from a saved copy
- **Motion that respects the visitor:** it turns off for people who ask their device for less movement

| Part | Made with |
| --- | --- |
| Site | React, Vite, React Router, plain CSS |
| Back end | Cloudflare Workers, D1 (database), KV (pictures) |
| Hosting | Vercel for the site, Cloudflare for the back end |
| Details | [Hairline](https://github.com/lucasmarkes/hairline) line drawings, [Astryx](https://github.com/meta/astryx) admin controls, EmailJS contact form |

`vercel.json` passes `/api/*`, `/sitemap.xml`, project pages, blog posts and uploaded pictures to the Cloudflare Worker in `worker/`.

## Run it

```bash
npm install
cp .env.example .env.local
npm run dev
```

The back end runs too, with an empty database each time. Set a local password at `/admin#setup=local`.

`npm test` checks sign-in, publishing and the content rules. `npm run lint` and `npm run build` check the rest.

## Where things are

- `src/pages`, `src/components`: the public site
- `src/admin`: the admin page, loaded only at `/admin`
- `worker`: sign-in, publishing, pictures and the pages sent to search engines. Settings are in `wrangler.jsonc`
- `shared`: the rules for projects and posts, used by both sides
- `content/projects.json`: the starting projects, and the copy shown if the back end is down
- `public/projects`, `public/blog`: project pictures and blog covers
- `tests`: checks for the back end and blog formatting

## Look after it

**Add a project or post:** open `/admin`, sign in, fill in the form and publish. It shows on the site straight away.

**Deploy:** pushing to `main` updates the site on Vercel. To deploy the back end after changing `worker/`, `shared/` or `content/`:

```bash
npx wrangler deploy
```

<details>
<summary><b>Forgot the admin password</b></summary>

Make a random code, save its SHA-256 hash as a one-time setup link, then open `/admin#setup=THE_CODE` to choose a new password. The link stops working after a day.

```bash
CODE=$(openssl rand -hex 24); HASH=$(printf %s "$CODE" | openssl dgst -sha256 -r | cut -d' ' -f1)
npx wrangler d1 execute tobithedev --remote --command "INSERT OR REPLACE INTO settings VALUES ('setup', json_object('hash', '$HASH', 'expires', unixepoch() + 86400))"
echo "https://tobithedev.vercel.app/admin#setup=$CODE"
```

</details>
