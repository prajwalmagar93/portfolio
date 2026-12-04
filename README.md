# Prajwal Thapa portfolio (plain HTML, CSS and JavaScript)

No framework, no build step to host. Open `index.html` in a browser, or upload this folder to any static host (Vercel, Netlify, GitHub Pages, cPanel).

- `index.html`, `work/`, `about/`, `contact/`, `work/<project>/index.html`: the pages
- `css/styles.css`: all styling, mobile first, breakpoints at 720px and 1100px
- `js/main.js`: menu, scroll reveal, work filter, image viewer, Nepal clock, contact form
- `media/projects/`, `cv/`, `fonts/`: images, videos, CV PDF, font

Notes
- The contact form opens the visitor's email app with the message filled in (a static site has no server to send mail). It never claims a message was sent.
- To change text or projects, edit `tools/content.json` and run `node tools/build.mjs` (needs Node). Or edit the HTML files directly.
- Set the final address in each page's head if you want canonical and social tags later.
