const { createServer } = require("node:http");
const { readFile, readdirSync } = require("node:fs");
const path = require("node:path");

// Serve only public portfolio files, even when private documents are nearby.
const routes = new Map([
  ["/assets/images/jaipur.png", "image/png"],
  ["/assets/js/navigation.js", "text/javascript"],
  ["/assets/js/certificates.js", "text/javascript"],
  ["/assets/js/network.js", "text/javascript"],
  ["/index.html", "text/html"],
  ["/assets/css/styles.css", "text/css"],
  ["/assets/js/kite.js", "text/javascript"],
]);
for (const name of readdirSync(path.join(__dirname, "../assets/projects"))) {
  if (name.endsWith(".svg")) routes.set("/assets/projects/" + name, "image/svg+xml");
}
const formats = {
  ".pdf": "application/pdf",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
};
for (const name of readdirSync(path.join(__dirname, "../assets/icons"))) {
  if (name.endsWith(".svg")) routes.set("/assets/icons/" + name, "image/svg+xml");
}
for (const name of readdirSync(
  path.join(__dirname, "../assets/certificates"),
)) {
  const type = formats[path.extname(name)];
  if (type) routes.set("/assets/certificates/" + name, type);
}
const host = "127.0.0.1";
const port = 8080;

createServer((request, response) => {
  const pathname = request.url.split("?")[0];
  const file = pathname === "/" ? "/index.html" : pathname;
  if (!routes.has(file)) return response.writeHead(404).end();

  readFile(path.join(__dirname, "..", file), (error, data) => {
    if (error) return response.writeHead(500).end();
    response.writeHead(200, {
      "Content-Type": routes.get(file),
      "Cache-Control": "no-store",
    });
    response.end(data);
  });
}).listen(port, host, () => console.log(`http://${host}:${port}/`));
