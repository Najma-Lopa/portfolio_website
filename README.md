# Najma Akter Lopa · Portfolio

Static portfolio (HTML, CSS, JavaScript). No build step.

Put these in the same folder: `index.html`, `style.css`, `script.js`, `cursor.js`, `story.html`, `story.css`, `story.js`, `my.jpg` (photo), `cv.pdf` (CV for the Download button).

- `index.html` is the full portfolio for recruiters.
- `story.html` is the animated story version (GSAP + ScrollTrigger + Lenis smooth scroll from the jsDelivr CDN). It is linked from the main page ("Watch My Story" and "✦ Story" in the menu).
- `cursor.js` is the custom cursor shared by both pages (mouse devices only).

## Deploy on GitHub Pages
Upload all files to the root of a repository, then
Settings → Pages → Source: "Deploy from a branch" → Branch: `main` / `(root)` → Save.

## Contact form (Formspree, free)
1. Sign up at https://formspree.io and click "New Form", using najmalopa510@gmail.com.
2. Copy the form ID (the part after `/f/` in the endpoint, e.g. `xyzabcde`).
3. In `index.html`, replace `YOUR_FORM_ID` with it.
Until then, the Send button opens the visitor's email app instead.

## Share preview (SEO / Open Graph)
`index.html` uses `https://najma-lopa.github.io/Najma-Lopa/` as the site URL.
If you deploy somewhere else, replace that URL everywhere in the `<head>` of both `index.html` and `story.html`.
Check the preview at https://www.linkedin.com/post-inspector/ after deploying.

## Publication popups
The summaries (`data-summary` on each publication) are short drafts written from the titles.
Replace them with your real abstracts. To show a figure, add `data-img="images/c1.png"` to that `<article>`.
