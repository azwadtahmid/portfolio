// Dev helper: node scripts/shot.mjs <width> <height> <out.png> [sectionId] [offsetPx] [waitMs]
import { chromium } from "playwright";
const [w, h, out, id, off = "0", wait = "1500"] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +w, height: +h } });
const errs = [];
p.on("console", (m) => ["error", "warning"].includes(m.type()) && errs.push(m.text().slice(0, 200)));
await p.goto("http://localhost:5173/#about", { waitUntil: "load" });
await p.waitForTimeout(2200);
if (id) {
  await p.evaluate(async ([id, off]) => {
    const el = document.getElementById(id);
    const target = el.getBoundingClientRect().top + scrollY + off;
    for (let y = 0; y <= target; y += 300) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); }
    scrollTo(0, target);
  }, [id, +off]);
}
await p.waitForTimeout(+wait);
await p.screenshot({ path: out });
if (errs.length) console.log("console:", errs.join("\n"));
await b.close();
