// node steps.mjs <url> <out.png|-> '<json steps>' '<js expr>'   steps: [["click",sel],["select",sel,val],["fill",sel,val],["press",sel,key],["wait",ms]]
import { chromium } from "playwright-core";
const [url, out, steps, expr] = process.argv.slice(2);
const b = await chromium.launch({ channel: "chrome" });
const [vw, vh] = (process.env.VP || "1440x900").split("x").map(Number);
const p = await b.newPage({ viewport: { width: vw, height: vh } });
await p.goto(url, { waitUntil: "networkidle", timeout: 60000 }).catch(() => {});
for (const [op, sel, val] of JSON.parse(steps)) {
  if (op === "click") await p.locator(sel).first().click();
  else if (op === "select") await p.locator(sel).first().selectOption(val);
  else if (op === "fill") await p.locator(sel).first().fill(val);
  else if (op === "press") await p.locator(sel).first().press(val);
  else if (op === "type") await p.locator(sel).first().pressSequentially(val);
  else if (op === "hover") await p.locator(sel).first().hover();
  else if (op === "wait") await p.waitForTimeout(+sel);
  await p.waitForTimeout(2500);
}
if (out !== "-") await p.screenshot({ path: out });
if (expr) console.log(JSON.stringify(await p.evaluate(expr)));
await b.close();
