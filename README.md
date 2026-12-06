# Make It Funny

I DJ and produce tekno and acidcore in Barcelona as Make It Funny. This is my artist site. You can listen to a set, find the technical rider for a booking, or turn the front page into a playable acid studio. [Visit makeitfunny.es](https://makeitfunny.es)

![Make It Funny home page with the orange smiley and the entrance to the acid studio](docs/preview-home.png)

| Route       | What you'll find                                                           |
| ----------- | -------------------------------------------------------------------------- |
| `/`         | A WebGL smiley, the studio, music, bio, photos, dates and booking details. |
| `/presskit` | An A4 electronic press kit for promoters, ready to print or save as a PDF. |
| `/links`    | A compact link-in-bio page for Instagram.                                  |

The old `/music`, `/bio`, `/events` and `/contact` URLs redirect to their sections on the home page.

## Play the 303 and 909

Press **Dale al acid** on the home page, or type `acid`. A 16-step sequencer opens with a 303 bassline and a 909 drum machine. Tone.js synthesizes every sound without samples. Change a note, add a slide or mute the kick, then turn the filter while the loop plays.

![The open acid studio with its 303 bassline, 909 drum sequencer and performance controls](docs/preview-studio.png)

**Compartir** copies a `/#acid=…` link that opens the studio with your pattern. The browser remembers your last loop, and a mini player takes over when you close the studio. On narrow phones the sequencer shows eight steps at a time. Tap or swipe to switch halves and expand the knobs to adjust them by dragging sideways.

The studio loads on demand. Its pattern format, synths and controls live in [the studio directory](src/components/fx/studio/). The home page smiley is drawn by a [WebGL shader](src/components/fx/shader.ts).

## Run locally

Use Node.js 22 and Yarn Classic. The site runs with bundled artist content, example tracks and sets, and empty event and pre-save lists. A local checkout needs no credentials.

```sh
yarn install --frozen-lockfile
yarn dev
```

Open [localhost:3000](http://localhost:3000). Run `yarn lint` to check the code or `yarn build && yarn start` for a production preview. `yarn format` formats the project with Prettier.

## Connect a Strapi CMS

Next.js 15 statically renders the pages with the App Router, React 19 and TypeScript. A Strapi Profile supplies artist copy, social links, photos, the press kit and the rider. Tracks, sets, events and pre-saves are separate collections. Copy supports `**bold**`, `*italic*` and blank lines between paragraphs.

Missing profile fields fall back to bundled values. The press kit tries its own bio first, then the CMS artist bio, then the bundled press bio. Rider entries need both a Spanish label and body. English is optional, and the bundled rider appears when no valid entries remain. Empty collections stay empty. See [the content loader](src/lib/content/load.ts) and [bundled defaults](src/lib/content/defaults.ts).

Pages refresh on a five-minute interval or when the webhook runs. Each CMS request has a ten-second timeout. If a refresh fails, the server serves its last successful data. A build with a configured, unreachable CMS and no previous data fails.

### Environment

For a CMS-backed checkout, set the relevant values in `.env.local`. Leave the CMS URL unset to use the local defaults. See [.env.example](.env.example).

| Variable                           | When              | Purpose                                                    |
| ---------------------------------- | ----------------- | ---------------------------------------------------------- |
| `NEXT_PUBLIC_CMS_API_URL`          | Build             | Strapi base URL, without `/api`.                           |
| `CMS_API_TOKEN`                    | Build and runtime | Read-only Strapi API token for fetching content.           |
| `REVALIDATE_SECRET`                | Runtime           | Shared secret for the Strapi webhook.                      |
| `NEXT_PUBLIC_ANALYTICS_URL`        | Build, optional   | Full URL of the analytics script.                          |
| `NEXT_PUBLIC_ANALYTICS_WEBSITE_ID` | Build, optional   | Site identifier passed to the script as `data-website-id`. |

Production pages load analytics after the page loads, and only when both public analytics values are set at build time.

### Refresh from a webhook

In Strapi, open **Settings → Webhooks** and add a webhook for Entry and Media events. Point it at `https://<your-site>/api/revalidate` and set its `Authorization` header to `Bearer <REVALIDATE_SECRET>`.

```sh
curl -X POST http://localhost:3000/api/revalidate \
  -H "Authorization: Bearer ${REVALIDATE_SECRET}"
```

A successful refresh returns `200`. The endpoint returns `401` for invalid credentials, `501` when the shared secret is unset and `503` if the CMS read fails. It reads the CMS before invalidating cached pages.

### Docker

For a CMS-backed image, export the CMS URL and token in your shell. BuildKit mounts the token as a build secret. Pass the token again at runtime so the server can refresh content, along with the shared webhook secret. Export both optional analytics variables before building to enable tracking.

```sh
docker build \
  --build-arg NEXT_PUBLIC_CMS_API_URL \
  --build-arg NEXT_PUBLIC_ANALYTICS_URL \
  --build-arg NEXT_PUBLIC_ANALYTICS_WEBSITE_ID \
  --secret id=cms_api_token,env=CMS_API_TOKEN \
  -t makeitfunny-web .

docker run -p 3000:3000 \
  -e CMS_API_TOKEN -e REVALIDATE_SECRET \
  makeitfunny-web
```

## Generate the press kit PDF

Open `/presskit` in Chrome and choose **Print → Save as PDF**. Select **A4**, set margins to **None** and enable **Background graphics**. Upload the PDF to the Strapi Profile. The site's **No pulses esto** button downloads that file, falling back to [the bundled press kit](public/presskit-make-it-funny.pdf).

## License

The source code uses the MIT License. All rights are reserved for the Make It Funny brand, personal texts, press kit and photographs. [License and asset scope](LICENSE)
