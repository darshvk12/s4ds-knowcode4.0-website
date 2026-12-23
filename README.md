# KnowCode 4.0 website

- `npm install`, then `npm run dev` to work on it (http://localhost:5174)
- `npm run build` writes the finished site to `dist/`. Upload that folder to any static host, at the root of the domain.
- **Dates, prize pool, registration link, WhatsApp link, schedule:** `src/config.js`
- **The three tracks:** `tracks` in `src/config.js`. Domains and pairing ideas: `src/tracks.js`. Rules and other text: `index.html`
- **Prize split and address:** `src/config.js`. Set `prizeSplitConfirmed` to true once the split is final. Travel directions: `routes` in `src/content.js`
- Season 3 results: `teams` in `src/main.js`
- Past seasons and FAQ: `src/content.js`
- Scroll effects and transitions: `src/motion.js` and `src/motion.css`. They switch off for visitors who ask their system for reduced motion.
- Loading screen: the first script in the body of `index.html`. It follows real loading, any key or tap skips it, and it never lasts more than about 7 seconds.
- Once the domain is known, make `og:image` in `index.html` a full `https://…` URL so link previews work.
