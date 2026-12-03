// node shot.mjs <url> <out.png> [width] [height] [fullPage]
import { chromium } from "playwright-core";
const [url, out, w = "1440", h = "900", full = "1"] = process.argv.slice(2);
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
await p.goto(url, { waitUntil: "networkidle", timeout: 60000 }).catch(() => {});
await p.waitForTimeout(1500);
await p.screenshot({ path: out, fullPage: full === "1" });
await b.close();
