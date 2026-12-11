# The Gentle Hours: website

A static promo site for *The Gentle Hours*, a cozy game about mending and cleaning broken objects.
It's plain HTML, CSS and JS with no build step, so it deploys to Vercel as-is.

```
index.html     page content
styles.css     all styling
script.js      scroll reveals, the "wipe the dust" demo, gallery lightbox, signup form
favicon.svg    tab icon
og-image.jpg   social share image
images/        gallery screenshots (WebP); originals/ holds the full-size PNGs
vercel.json    Vercel settings (clean URLs)
```

## Preview locally

```bash
npx serve .
```
Then open http://localhost:3000.

## Deploy to Vercel

**Option A: GitHub (recommended, auto-deploys on every push)**
1. Push this folder to a GitHub repo.
2. On vercel.com, choose **Add New → Project**, then import the repo.
3. Framework Preset: **Other**. Leave the build command empty and the output directory as the default. Click **Deploy**.

**Option B: CLI**
```bash
npm i -g vercel
vercel          # first deploy (preview)
vercel --prod   # production
```

## Things to fill in (search for `TODO` in index.html)

- **Store links:** the Wishlist / itch.io buttons in the `#wishlist` section.
- **Socials & contact:** footer links, plus the `hello@example.com` address.
- **Email signup:** the form needs a service to store the emails. Make a form on Formspree, Buttondown,
  ConvertKit or similar, then add its endpoint to the form:
  `<form class="signup" id="signup" data-endpoint="https://formspree.io/f/xxxx" novalidate>`.
  Until you do, the form tells visitors that signups open soon. It does **not** pretend to save their email.
- **Social preview image:** `og-image.jpg` (1200×630, made from the temple screenshot). Once you have a domain,
  change the `og:image` tag to the full URL, e.g. `https://thegentlehours.com/og-image.jpg`.

## Screenshots

The gallery uses compressed WebP files in `images/`, two sizes each: `NAME-sm.webp` (760px wide) and
`NAME.webp` (1380px wide). The bottom strip with the on-screen control hints is cropped off.
The full-size PNGs are kept in `images/originals/`, which `.vercelignore` leaves out of the deploy.

To add a screenshot, export both sizes as WebP, then copy one of the `<button class="tile">` blocks in the
`#gallery` section and change its file names and alt text. It's picked up by the full-screen viewer automatically.

## Demo video

The gameplay demo is a YouTube embed in the `#trailer` section. To swap it, change the video ID in the
`<iframe src="https://www.youtube-nocookie.com/embed/VIDEO_ID?rel=0">` URL.
