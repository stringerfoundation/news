# Hosting and deployment

GitHub Actions checks pull requests and pushes. Successful CI on `main` updates production at https://stringerfoundation.github.io/news/. Successful same-repository PR builds are published alongside production at `/news/pr-preview/<number>/`. Each PR receives one bot comment linking to its deployed preview and the checked commit.

The Cloudflare Worker in `deploy/homepage-worker/` serves `/` and `/news-assets/` from that Pages site. GET and HEAD requests to `/donate` (with or without a trailing slash) redirect to `https://stringerjournalism.org/get-involved`, preserving query attribution. Other paths and non-read requests continue to Hostinger. The separate news-subdomain Worker redirects visitors to the main homepage. GitHub Pages has no custom domain; the public website domains stay on Cloudflare and Hostinger.

The private collector and dashboard continue running independently on the operator's server. This repository contains only the public reader, public relay protocol and configuration, public assets, Worker code, and tests. Never add credentials, private keys, journalist CSV files, or databases.

## Worker configuration

Keep Wrangler configuration and Cloudflare account/zone details outside tracked source. Set `PAGES_ORIGIN=https://stringerfoundation.github.io/news/`, `PUBLIC_HOST=stringerjournalism.org`, and `PUBLIC_INDEXING=true`. Deploy as a Worker Route over the existing Hostinger DNS origin. Hostinger passthrough preserves methods, headers, bodies and queries. Pages requests omit visitor cookies and credentials. The Worker preserves the repository path in the Pages origin.

The Worker serves the apex Nostr identity endpoint directly. The existing news-subdomain redirect and identity handling remain independent. The GitHub Pages publisher uses its GitHub credentials.

### Homepage Worker CI

The homepage Worker workflow runs its routing tests and publishes a new `stringer-homepage` version when a push to `main` changes `deploy/homepage-worker/worker.ts`, `public-assets.ts`, or `relay-config.ts`. Update its trigger and diff checks when the Worker gains another local runtime import. The version upload uses the existing Worker variables and the release uses the existing route.

Allow `main` in the GitHub `cloudflare-homepage-worker` environment. Set `CLOUDFLARE_ACCOUNT_ID` to the account that owns the Worker and `CLOUDFLARE_API_TOKEN` to a token with Editor access to `stringer-homepage`. Keep production bindings and routing in private operator configuration.

To roll back the Pages origin, restore the previous `PAGES_ORIGIN` in private operator configuration and redeploy the Worker. Disabling the homepage route restores Hostinger's original homepage.

### Cloudflare Pages Direct Upload

The Cloudflare Pages workflow uploads the checked public artifact after the website CI workflow succeeds on `main`. Set `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, and `CLOUDFLARE_PAGES_PROJECT` as secrets in the GitHub `cloudflare-pages` environment. Allow the `main` branch in that environment and grant the token Cloudflare Pages Edit access to the account that owns the Direct Upload project. Pushes, manual runs, and the hourly schedule on `main` deploy the checked build. The publisher reads the configured relays and writes static news files for visitors.

### Independent headline updates

The hourly feed workflow runs at seven minutes past the hour. It starts with the reader saved by the last verified Cloudflare deployment on the generated `published-site` branch. It collects headline data independently of browser CI and deploys the checked reader with validated editions and their thumbnail assets. A failed collection retains its previous stories and collection time. A reader release takes its executable assets from the new checked build and reconciles its data with the same publication state.

The GitHub Pages publisher overlays the latest published feeds on its production reader before uploading production and PR previews. After a feed-only run it verifies all public edition URLs through the homepage Worker. The monitor checks those URLs hourly and maintains one GitHub issue after two missed updates for an edition. Readers see a dated delay notice once their verified collection is six hours old.

For rollout, the first successful reader release seeds `published-site`. Run **Publish hourly feeds on the checked reader** and confirm the **Verify the independently refreshed public editions** step passes with a newer collection timestamp at the public URL. Keep the existing scheduled website CI through that check. Its schedule can then be removed while push, PR, and manual website checks continue. For recovery, rerun the hourly workflow after correcting the collector or connection problem.

### Linux publisher and Workers KV feed delivery

The optional Linux publisher uses direct public sources and the existing verified localized mirrors. It runs in its own container, separate from the private dashboard and its data. It checks English every 30 minutes and the other editions once per six-hour UTC window. A failed publication can retry on the next timer tick. It writes editions when their content or source status changes and periodically records newer verification timestamps for quiet editions. With up to six credited, content-addressed thumbnails per run, the scheduled maximum on a day without retries is 376 writes against the 1,000-write Workers Free allowance. Edition data persists if Linux is offline. Thumbnails expire after 30 days and the reader can look up an illustration when a published thumbnail is absent.

Create a `stringer-public-feeds` Workers KV namespace. Deploy `deploy/linux-feed/upload.ts` as a dedicated `stringer-news-feed-upload` Worker with that namespace bound as `NEWS_FEEDS`. Set `NEWS_FEED_UPLOAD_TOKEN` as a Worker secret using a 32-byte random value encoded as hex. The Worker accepts writes only for the public feed and thumbnail paths. Save `NEWS_FEED_UPLOAD_URL` (the HTTPS workers.dev origin, without a trailing slash) and the same `NEWS_FEED_UPLOAD_TOKEN` on Linux in `/etc/stringer-public-feed/kv.env`, owned by root with mode `0600`. The hourly GitHub workflow can remain available during the cutover.

From the public news checkout, build with `docker build -f deploy/linux-feed/Dockerfile -t stringer-public-feed:local .`. Install the two `deploy/linux-feed/` systemd units under `/etc/systemd/system`, reload systemd, then run `systemctl start stringer-public-feed.service` with the timer disabled. Confirm the journal reports all editions published. Set the GitHub environment variable `NEWS_FEEDS_KV_ID` in `cloudflare-homepage-worker` to the namespace ID so the Worker deployment binds it as `NEWS_FEEDS`. Manually run **Deploy homepage Worker** on `main`, then check all 11 ordinary public feed URLs for the `x-news-feed-origin: kv` response header and fresh collection timestamps. Allow for KV and edge cache propagation. Confirm desktop and mobile readers show current headlines. Enable `stringer-public-feed.timer` with `systemctl enable --now` and verify one subsequent automatic run before removing the redundant GitHub schedule.

The Worker falls back to Pages for missing or unavailable KV keys, and for feed JSON that fails validation or has reached the reader’s snapshot age limit. Remove `NEWS_FEEDS_KV_ID` and deploy the Worker again to switch fully to Pages. Stop the Linux timer if rolling back upload behavior.

## Continuous integration

Every pull request and push to `main` runs syntax and lint checks, strict TypeScript checks for all maintained source, unit tests on Node 24 and 26, signed-event security tests, workflow lint, a redacted Git history secret scan, dependency auditing, and CodeQL security analysis. A separate browser job builds the public artifact and verifies its exact allowlist, relative assets, content versions, and production indexing metadata before running desktop/mobile browser regressions, including relay streaming, a silent relay, missing notes, and offline cache recovery. Test fixtures are synthetic and never publish events.

The browser job uploads its checked public assets as a `checked-site` artifact. A separate publisher (`previews.yml`) runs only trusted `main` code, verifies successful CI provenance and current commit heads, and treats PR archives as data. It rejects unknown files, traversal, links, oversized archives, and incomplete builds. PR builds have no deployment permissions; fork PRs are tested but are not automatically published on the production origin. Actions use immutable commit pins and checkout does not persist credentials. Worker deployment remains a separate operator action.

The publication build renders the current Courageous Stories collection as HTML in each edition. An inline script shuffles the cards on every page load before they become visible. The reader keeps that order when the live feed arrives and reuses already loaded thumbnails. If the editorial page is unavailable at publication time, the build can proceed and the reader loads the collection through the live feed.

Dependabot opens weekly pnpm and GitHub Action update pull requests. A weekly audit checks for newly disclosed dependency vulnerabilities even without source changes. Repository admins can require the CI jobs in a branch protection rule; workflows alone do not prevent direct pushes.

## PR previews

The generated `pages-state` branch in this same repository holds the last checked production build, active previews, and deployment metadata. Only its `site/` directory is uploaded to Pages. A PR update replaces its own preview; a production update preserves all active previews. Closing or merging a PR removes its preview and updates the bot comment after the combined Pages deployment succeeds. Failed or pending CI retains the previous preview, whose comment identifies the actual checked commit. Generated state survives CI artifact expiry. Adding public asset names requires updating both the artifact-test and trusted publisher allowlists.

Automated mobile, tablet, and desktop screenshots are published only for PRs whose full diff changes reader HTML/CSS, browser JavaScript/TypeScript, or visual assets. Documentation, tests, tooling, and CI-only PRs still run browser checks but do not publish screenshots. Images are shown directly in the PR comment, without collapsible sections, and use synthetic test data. They are stored separately at `pr-screenshots/<number>/<commit>/` and remain embedded in the same bot comment after merge or closure. Production deployments and preview cleanup preserve these images. Retention has no automatic expiry; an operator can explicitly clean up stored screenshots later. Past closed PRs are not backfilled.

PR previews display the build date and use it to check the age of the published headline snapshots. Production checks snapshot age against the current time.

The publisher reconciles all current PR heads on every successful CI run or PR-close event, so concurrent events cannot discard another preview. Run the **Publish production and PR previews** workflow manually to retry a publication. Initial activation requires merging these workflows into `main` and a successful main CI run. Existing PRs need a new CI run using the updated workflow to upload their first `checked-site` artifact.

GitHub Pages production and previews carry `noindex, nofollow, noarchive, noimageindex` metadata and a project-level `robots.txt` with `Disallow: /`. Crawlers read `/robots.txt` at the hostname root, which is controlled by the organization’s GitHub Pages site. The homepage Worker strips the upstream robots metadata when `PUBLIC_INDEXING=true` on the public hostname. The homepage and its language editions use same-origin links and share assets under `/news-assets/`.

Preview publishing and archive tests use Python 3.10+ from the GitHub Ubuntu runner, with only standard-library modules. `pnpm run test:previews` also exercises generated-branch persistence and cleanup using a local temporary Git repository. Browser checks exercise the real combined production/preview build at desktop and mobile sizes.
