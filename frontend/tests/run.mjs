// node tests/run.mjs [word]   runs the suites whose file name contains the word
import { execSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "dist-tests");
const require = createRequire(import.meta.url);
let playwright;
try { playwright = require("playwright/test"); } catch { playwright = require(join(execSync("npm root -g").toString().trim(), "playwright/test")); }
const { chromium, devices, expect: baseExpect } = playwright;
const expect = baseExpect.configure({ timeout: 3000 });
const { defaultBrowserType: _, ...phone } = devices["iPhone 13"];
// Folders count too, so that deleting a source file also triggers a build.
function newest(path) {
  const info = statSync(path);
  return Math.max(info.mtimeMs, ...(info.isDirectory() ? readdirSync(path).map((name) => newest(join(path, name))) : []));
}
const stamp = join(dist, ".built");
const sources = ["src", "public", "index.html", "vite.config.js", "package.json", "package-lock.json"];
if (!existsSync(stamp) || sources.some((name) => newest(join(root, name)) > statSync(stamp).mtimeMs)) {
  execSync("npm run build -- --outDir dist-tests --emptyOutDir", { cwd: root, stdio: ["ignore", "ignore", "inherit"] });
  writeFileSync(stamp, "");
}
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2" };
const server = createServer((request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  const file = join(dist, pathname.replace(/^\/OPTracker\//, "") || "index.html");
  if (!pathname.startsWith("/OPTracker/") || !file.startsWith(dist) || !existsSync(file)) return response.writeHead(404).end();
  response.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
});
const range = (first, last) => Array.from({ length: last - first + 1 }, (_, i) => first + i);
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("op-tracker")));
let browser, shots;
async function runTest(base, suite, index, test) {
  const contexts = [], errors = [];
  let timer;
  async function open({ seed, hash = "", mobile, time, clock, serviceWorkers = "block", init, timezoneId } = {}) {
    const context = await browser.newContext({ ...(mobile ? phone : { viewport: { width: 1280, height: 900 } }), reducedMotion: "reduce", serviceWorkers, timezoneId });
    contexts.push(context);
    context.setDefaultTimeout(3000);
    context.on("page", (page) => page.on("pageerror", (error) => errors.push(error.message)));
    context.on("console", (message) => message.type() === "error" && errors.push(`${message.text()} ${message.location().url}`));
    await context.route((url) => url.protocol.startsWith("http") && url.origin !== new URL(base).origin, (route) => (errors.push(`outside request blocked: ${route.request().url()}`), route.abort()));
    const text = typeof seed === "string" ? seed : JSON.stringify({ version: 1, watchedByArc: {}, ownedOmnibus: [], ...seed });
    if (seed) await context.addInitScript((text) => {
      if (location.protocol === "about:" || localStorage.getItem("seeded")) return;
      localStorage.setItem("op-tracker", text);
      localStorage.setItem("seeded", "yes");
    }, text);
    if (init) await context.addInitScript(init);
    const page = await context.newPage();
    if (time) await page.clock.setFixedTime(new Date(time));
    else if (clock) await page.clock.install();
    await page.goto(hash ? `${base}#${hash}` : base);
    await page.locator(".tabs").waitFor();
    return page;
  }
  try {
    const late = new Promise((_, reject) => (timer = setTimeout(() => reject(new Error("test took over 15 seconds")), 15000)));
    await Promise.race([test({ open, expect, range, saved, base, errors }), late]);
    if (errors.length) throw new Error("the page reported errors");
  } catch (error) {
    const pictures = [];
    for (const [i, page] of contexts.flatMap((context) => context.pages()).entries()) {
      const path = join((shots ??= mkdtempSync(join(tmpdir(), "optracker-tests-"))), `${suite}-${index}-${i}.png`);
      await page.screenshot({ path, timeout: 3000 }).then(() => pictures.push(path), () => {});
    }
    return { message: String(error.message).replace(/\x1b\[[\d;]*m/g, ""), errors, pictures };
  } finally {
    clearTimeout(timer);
    await Promise.all(contexts.map((context) => context.close().catch(() => {})));
  }
}
async function runSuite(base, file) {
  const started = Date.now(), failures = [];
  let total = 0;
  try {
    const tests = Object.entries((await import(new URL(file, import.meta.url))).default);
    total = tests.length;
    for (const [index, [name, test]] of tests.entries()) {
      const failure = await runTest(base, file.split(".")[0], index, test);
      if (failure) failures.push({ name: `${file} > ${name}`, ...failure });
    }
  } catch (error) {
    failures.push({ name: file, message: error.stack, errors: [], pictures: [] });
  }
  console.log(`${failures.length ? "FAIL" : "pass"}  ${file}  ${total - failures.length}/${total}  ${((Date.now() - started) / 1000).toFixed(1)}s`);
  return failures;
}
const files = readdirSync(new URL(".", import.meta.url)).filter((file) => file.endsWith(".suite.mjs") && file.includes(process.argv[2] ?? ""));
if (!files.length) process.exit(console.error(`no suite file name contains "${process.argv[2]}"`) ?? 1);
try {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  browser = await chromium.launch();
  const base = `http://127.0.0.1:${server.address().port}/OPTracker/`;
  const failures = (await Promise.all(files.map((file) => runSuite(base, file)))).flat();
  for (const { name, message, errors, pictures } of failures) {
    console.log(`\n${name}\n${message}`);
    if (errors.length) console.log(`page errors:\n  ${errors.join("\n  ")}`);
    for (const path of pictures) console.log(`screenshot: ${path}`);
  }
  process.exitCode = failures.length ? 1 : 0;
} finally {
  await browser?.close().finally(() => server.close());
}
