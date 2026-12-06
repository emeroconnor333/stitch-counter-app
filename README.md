# Stitch Counter

A one-screen iPhone stitch counter built with Expo / React Native.

- **Swipe up** anywhere on the number to add a stitch, **swipe down** to undo one.
- Sounds: a soft tick for each stitch, a chime every 10, a rising arpeggio every 100, a falling blip when undoing, and a celebration when you reach your total. Toggle with **Sound on/off** (sounds play even with the ringer switch off, and mix with music/podcasts).
- **Set total** shows `count / total`, a progress bar and how many stitches are left.
- **Reset** asks for confirmation before setting the count back to 0.
- The count, total and sound setting are saved, and the screen stays awake while the app is open.

## Install on your own iPhone (no App Store needed)

You only need a Mac with Xcode and a free Apple ID.

1. Install [Xcode](https://apps.apple.com/app/xcode/id497799835) from the Mac App Store, open it once, and sign in to your Apple ID under **Xcode → Settings → Accounts**.
2. Install [Node.js](https://nodejs.org) (LTS).
3. On the iPhone, turn on **Settings → Privacy & Security → Developer Mode** (the phone restarts). If you don't see it yet, it appears after step 5 tries to install.
4. Plug the iPhone into the Mac with a cable and tap **Trust** on the phone.
5. In this folder run:

   ```bash
   npm install
   npx expo run:ios --device --configuration Release
   ```

   Pick your iPhone from the list. The first time, Xcode may ask you to choose a signing team: open `ios/StitchCounter.xcworkspace`, select the **StitchCounter** target → **Signing & Capabilities**, tick **Automatically manage signing** and pick your **Personal Team**, then run the command again. If `com.emeroconnor.stitchcounter` is reported as taken, change `ios.bundleIdentifier` in `app.json` to something unique and run again.
6. On the phone, go to **Settings → General → VPN & Device Management**, tap your Apple ID and **Trust** it. Then open Stitch Counter.

The `Release` build has everything bundled, so the app works on its own without the Mac running.

**Free Apple ID note:** apps signed with a free account expire after 7 days. Just plug in and run step 5 again (your saved count is kept). A paid Apple Developer account ($99/year) extends this to a year.

## Website version (stitch-counter.emeroconnor.com)

The same app also runs as a website, deployed on Vercel using `vercel.json` (it runs `npx expo export --platform web` and serves `dist/`).

One-time setup:

1. In Vercel, **Add New → Project**, import `emeroconnor333/stitch-counter-app`, and deploy (leave the build settings as they are; `vercel.json` provides them).
2. In the project, **Settings → Domains → Add** `stitch-counter.emeroconnor.com`. Vercel shows the DNS record to create.
3. In Porkbun (DNS for emeroconnor.com), add that record: type **CNAME**, host **stitch-counter**, answer the value Vercel shows (e.g. `cname.vercel-dns.com` or a `…vercel-dns-017.com` address). Vercel issues the HTTPS certificate automatically once DNS resolves.

Every push to `main` redeploys.

On the iPhone, open the site in Safari and use **Share → Add to Home Screen**. It then opens full-screen like an app and keeps its count. (In a plain Safari tab, Safari may delete saved data after 7 days of using Safari without visiting the site.) Compared with the installed app, the website can't play sounds when the ringer switch is off, can't vibrate, and may let the screen go dark.

## Development

```bash
npm start            # dev server
npx tsc --noEmit     # typecheck
npx expo lint        # lint
```

Sounds and the icon are generated: `python3 scripts/generate-sounds.py` (stdlib only) and `python3 scripts/generate-icon.py` (needs Pillow).
