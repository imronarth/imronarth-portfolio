# Imron Athoriq Firjatulloh · Portfolio

Personal site of a backend engineer, built with **React Native + Expo Router** and exported as a **static website**.
The same code also runs as an iOS and Android app.

- Home: hero, about, impact, numbered case studies, experience timeline, education & skills, publications, writing,
  a **live API playground** and contact.
- `/projects/<slug>`: ten case studies. `/articles/<slug>`: six articles on backend and full-stack engineering.
- Every page is pre-rendered HTML with its own title, description, canonical URL and Open Graph tags.
- Résumé: `public/Imron-Athoriq-Firjatulloh-CV.pdf`, generated from [`cv/cv.html`](cv/cv.html).

The playground calls the [Auction Platform API](https://github.com/artysficial/auction-platform-api). When that API
is not configured or is asleep, it switches to an in-browser simulator with the same data and bidding rules, and
labels the responses as simulated.

## Contact form

Messages are sent straight to `imronarth@gmail.com` through [FormSubmit](https://formsubmit.co) (no account or
server needed; see [`src/lib/contact.ts`](src/lib/contact.ts)). Replying to the notification email answers the
visitor directly. **One-time step:** the first message triggers an activation email from FormSubmit to that inbox;
click its link once, or messages are not delivered. If the service is unreachable, the visitor is offered their own
email app instead. To use another service, set `EXPO_PUBLIC_CONTACT_ENDPOINT`.

## Develop

```bash
npm install
npm run web          # dev server in the browser
npm start            # dev server; open on a phone with Expo Go
npm run typecheck
npm run build        # static site in dist/
npx expo serve       # preview dist/ locally
npm run cv           # re-print the CV PDF (needs Chrome or Edge)
```

## Where things live

| Path | What |
| --- | --- |
| `src/content/` | All text: profile, resume, projects, publications, articles (typed TypeScript) |
| `src/app/` | Routes: `index`, `articles/[slug]`, `projects/[slug]`, `+html` (document), `+not-found` |
| `src/components/` | Sections and UI primitives |
| `src/lib/api.ts`, `simulator.ts` | Playground client and its offline fallback |
| `src/lib/markdown.ts` | Small Markdown subset for article bodies, rendered with native components |

To add an article, create `src/content/articles/<name>.ts` and add it to the list in `index.ts`. It gets a static
page, metadata and a card on the home page automatically.

## Deploy (Cloudflare Pages)

Live at **https://imronarth.my.id**.

The project is imported into Cloudflare Pages from this repo, with build command `npm run build` and output
directory `dist`; every push to `main` triggers a build and deploy automatically. The custom domain
`imronarth.my.id` is attached to the Pages project and its DNS is managed in Cloudflare. The site is served from
the domain root, so no `experiments.baseUrl` is needed in `app.json`.

To point the API playground at a deployed API, set the `EXPO_PUBLIC_API_URL` environment variable in the
Cloudflare Pages project's settings, and set the API's `CORS_ORIGINS` to `https://imronarth.my.id`.

## License

Code: MIT. Written content and CV: © Imron Athoriq Firjatulloh.
