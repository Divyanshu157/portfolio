# Divyanshu Sharma’s portfolio

Open `index.html` directly in a browser. No installation or build is required.

For a local preview, run `npm run preview` from this directory with Node.js 22
and open [the portfolio](http://127.0.0.1:8080/). Stop the server with Ctrl+C.
After pulling updates, stop any older preview process before starting this
command. Watch mode reloads the server when its route list changes. Refresh
the browser after pulling to load the new assets.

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

## Portfolio features

Press Ctrl+K or Command+K to search the portfolio, jump to a section, change the theme, or toggle developer mode. The command bar retrieves matching text locally. When a compatible browser already has its built-in language model available, it can also summarize relevant excerpts on device. No model download or external AI service is required.

The eight case studies in assets/js/studies.js follow the order of the project cards. The system diagrams illustrate user-facing workflows. Design considerations describe possible failure scenarios and tests. They do not document private deployment details.

The GitHub section loads public events and repositories on approach. GitHub may limit public requests. The timeline shows sampled events over 28 days, not total contributions. The LeetCode snapshot comes from the linked public profile. Update the figure in both the impact and community sections when refreshing the snapshot.

The CV is a print-friendly HTML page assembled from the portfolio. Use the print button to save a PDF. The visual themes use locally hosted fonts. The globe uses Natural Earth 1:110m map data.

## Testing and deployment

Run these commands from the project root with Node.js 22 and npm.

1. Run `npm ci` for development dependencies.
2. Run `node test.cjs` for game checks.
3. On Linux or macOS, run `npx playwright install chromium`. Windows tests use installed Chrome.
4. Run `node tests/browser.cjs` for responsive layout, accessibility and interaction tests. This starts its own local server on port 8189 and uses sample GitHub responses.
5. Run `node scripts/build.cjs` to prepare the public files in dist. Use a fresh output directory for release builds.

The GitHub Actions workflow checks pull requests and pushes to main. Publishing is disabled by default. To publish, select GitHub Actions as the Pages source and set the repository variable PUBLISH_PORTFOLIO to true. Run the workflow on main. If you configure a custom domain, update the absolute Open Graph image URL. Only approved public material should be included in the HTML and build list.
