# DK Parcel Rate (PostNord & DAO)

A fast, offline-capable Denmark domestic parcel weight, dimension, and rate matcher for iPhone, iPad, Android phones and tablets, and desktop browsers. Compare **PostNord**, **DAO**, and **GLS** across Pakkeshop/Locker and Home delivery tiers (0–1 kg, 2 kg, 5 kg, 10 kg, 15 kg, 20 kg), automatic dimension sorting (`length + girth`), PostNord's `+95 DKK` volume surcharge (`120–150 cm`), DAO Brev (`≤ 250 g`), and optional 25% Danish VAT (*moms*) breakdown. All inputs and preferences stay 100% local in your browser (`localStorage`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/dk-postnord-size/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it. If you have work in progress, reopen the app after finishing. Both modes can use their last complete copy offline. Clearing site data can remove cached versions.

To keep a version, download its offline HTML before updating. The saved file stays on that version even when connected to the internet. Keep the old file and download a new copy after updating the website.

With the page focused, use Ctrl+S, ⌘S or **? → Download offline HTML**. Open the saved file in a browser with JavaScript enabled. Download it again for updates.

For iPhone and iPad, use Safari’s Share menu and Add to Home Screen. For Android phones and tablets, open Chrome’s menu and choose Install or Add to Home screen. Launch once online to cache the app.

Automatic uses the browser’s primary language (`da` Danish or `en` English) and falls back to English if unsupported (region-locked `(A)` Beta release). Only the language preference and parcel inputs are saved locally.

## Version history

Open Help (?) and expand **Version history** while online. The three most recent older releases appear first. Choose **Open** to try a fixed version in a separate tab or **Download** to keep its standalone HTML. Each release has separate preferences. Your current tab and installed version stay in place.

On an authorized release, `node tools/publish.mjs` archives the previous published build and keeps the preview number. Verify the previous deployment first. To backfill a reviewed release, run `node tools/history.mjs <full-commit-id>` with its confirmed Git ID on the history of `origin/main`. Check the resulting `history/index.json`, matching HTML, license and isolated storage. Exclude unsafe versions in `tools/blocked-versions.json` and remove their files and index entries.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root.

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

Check that origin/main reflects the last push. The first preview uses v001. Changes after a release use its next number. Starting the preview server also prepares the version and offline build. Repeat the preparation command after edits to regenerate the download without advancing the number. An unchanged published checkout keeps its original version.

Open [the preview](http://127.0.0.1:4173/). A different port can be passed as the last argument. After release authorization, use `node tools/publish.mjs` on clean main with the confirmed origin. Fill all 18 localized display names in `tools/directory-names.json` before publishing. Both Chinese entries need Chinese text. The initial test skips an entirely blank map. The publisher always checks the names before archiving or pushing and verifies the preview number against the remote. The publisher uses the sibling webapp-kit and webApps checkouts and authenticated GitHub CLI to verify the public deployment and update the shared directory. Retry the same command after fixing a failed sync. Check the live UI separately.

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
