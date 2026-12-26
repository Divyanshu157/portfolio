// Copy only referenced portfolio assets and their licenses into a fresh directory.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const output = path.join(root, "dist");
fs.mkdirSync(output, { recursive: true });
const pages = ["index.html", "cv.html"];
const files = new Set(pages);
for (const name of pages) {
  const html = fs.readFileSync(path.join(root, name), "utf8");
  for (const [, file] of html.matchAll(/(?:href|src)="\.\/(assets\/[^"]+)"/g))
    files.add(file);
}
for (const name of fs.readdirSync(path.join(root, "assets/fonts"))) {
  if (/\.(woff2|txt)$/.test(name)) files.add("assets/fonts/" + name);
}
files.add("assets/icons/LICENSE-devicon.txt");
files.add("assets/images/jaipur-768.jpg");
files.add("assets/images/jaipur.jpg");
for (const file of files) {
  const dest = path.resolve(output, file);
  if (!dest.startsWith(output + path.sep)) throw Error(file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(root, file), dest);
}
if (process.env.GITHUB_REPOSITORY) {
  const [owner, repo] = process.env.GITHUB_REPOSITORY.split("/");
  const url =
    "https://" +
    owner.toLowerCase() +
    ".github.io/" +
    (repo.toLowerCase() === owner.toLowerCase() + ".github.io"
      ? ""
      : repo + "/");
  const page = path.join(output, "index.html");
  fs.writeFileSync(
    page,
    fs
      .readFileSync(page, "utf8")
      .replace("https://divyanshu157.github.io/portfolio/", url),
  );
}
console.log(files.size, "public files prepared");
