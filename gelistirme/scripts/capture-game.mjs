import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const [rawUrl, output = "out/capture", selector] = process.argv.slice(2);
if (!rawUrl) throw Error("Usage: npm run capture -- http://127.0.0.1:8000 out/capture [ready-selector]");
const url = new URL(rawUrl);
if (!["http:", "https:"].includes(url.protocol) || !["127.0.0.1","localhost","[::1]"].includes(url.hostname) || url.username || url.password)
  throw Error("Use a local game server (loopback only).");
await mkdir(output, {recursive:true});
const errors = [], requestFailures = [];
const options = {headless: true};
if (process.env.KOR_CHROMIUM) options.executablePath = process.env.KOR_CHROMIUM;
const browser = await chromium.launch(options);
try {
  const page = await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
  // Prevent any external calls from the local page or its subresources.
  await page.route("**/*", route => {
    const u = new URL(route.request().url());
    return u.origin === url.origin || ["data:","blob:"].includes(u.protocol) ? route.continue() : route.abort();
  });
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type()==="error") errors.push(m.text()); });
  page.on("requestfailed", r => requestFailures.push({url:r.url(),error:r.failure()?.errorText}));
  const response = await page.goto(url.href, {waitUntil:"domcontentloaded", timeout:60000});
  if (selector) await page.locator(selector).first().waitFor({state:"visible",timeout:60000});
  await page.waitForTimeout(2000);
  await page.screenshot({path:path.join(output,"screen.png")});
  const check = await page.evaluate(() => ({title:document.title, canvasCount:document.querySelectorAll("canvas").length,
    readyState:document.readyState}));
  const report = {url:url.href, status:response?.status(), errors, requestFailures, ...check,
    scope:"fresh browser context; visual capture only, not FPS or multiplayer validation"};
  await writeFile(path.join(output,"report.json"), JSON.stringify(report,null,2)+"\n");
  console.log(JSON.stringify(report,null,2));
  if (!response?.ok() || errors.length || requestFailures.length) process.exitCode = 1;
} finally { await browser.close(); }
