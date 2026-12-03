// node eval.mjs <url> <js-expression>
import { chromium } from "playwright-core";
const [url, expr] = process.argv.slice(2);
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const fails = [];
p.on("requestfailed", (r) => fails.push(r.url()));
p.on("response", (r) => { if (r.status() >= 400) fails.push(r.status() + " " + r.url()); });
await p.goto(url, { waitUntil: "networkidle", timeout: 60000 }).catch(() => {});
await p.waitForTimeout(1000);
console.log(JSON.stringify(await p.evaluate(expr), null, 1));
console.log("FAILED:", fails.slice(0, 20).join("\n"));
await b.close();
