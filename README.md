# Divyanshu Sharma’s portfolio

Open `index.html` directly in a browser. No installation or build is required.

For a local preview, run `node scripts/serve.cjs` from this directory and open
[the portfolio](http://127.0.0.1:8080/). Stop the server with Ctrl+C.

Run `node test.cjs` to check the kite duel’s scoring, cuts and win/loss conditions.

## Contributing

1. [Fork the repository](https://github.com/Divyanshu157/portfolio/fork) and clone your fork.
2. Create a branch with `git switch -c feature/your-change`.
3. Make your changes, run `node test.cjs`, and check the page at phone and desktop widths.
4. Commit and push your branch to your fork. Open a pull request against
   `Divyanshu157/portfolio:main` with a summary and screenshots for visual changes.

Keep private documents, credentials and local configuration out of commits.

## Jaipur kite duel

Move the mouse or use the arrow keys to steer the gold kite across the
teal kite’s string. Click or press Space when the crossing ring appears.
On touchscreens, drag to steer and lift your finger to pull.
Cut eight rival kites before losing three of your own. Press Escape to exit.

## Project layout

- `index.html` contains the portfolio content, credentials and SVG scene.
- `assets/css/styles.css` controls layout, typography and responsive styles.
- `assets/icons/` stores toolkit SVGs locally. Logos come from [Devicon](https://github.com/devicons/devicon)
  and [Simple Icons](https://simpleicons.org/) via Iconify, with contrast adjustments for dark backgrounds.
- `assets/js/kite.js` draws the scene and handles game input and scoring.
- `assets/certificates/` contains public originals and WebP previews. Restart
  the server after adding files here. Keep private documents outside this folder.
- `tests/kite.test.cjs` contains the game checks loaded by `test.cjs`.
- `scripts/serve.cjs` serves the public files on the local computer. Add new
  public asset paths to its routes when extending the site.
