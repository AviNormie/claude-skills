// node multishot.mjs <outdir> <width> name=url ...
import { chromium } from "playwright-core";
const [out, w, ...pairs] = process.argv.slice(2);
const b = await chromium.launch({ channel: "chrome" });
await Promise.all(pairs.map(async (pr) => {
  const i = pr.indexOf("="); const name = pr.slice(0, i), url = pr.slice(i + 1);
  const p = await b.newPage({ viewport: { width: +w, height: 900 } });
  await p.goto(url, { waitUntil: "networkidle", timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(2500);
  await p.screenshot({ path: `${out}/${name}.png`, fullPage: true });
  await p.close();
}));
await b.close();
