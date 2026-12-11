// Layout audit: node scripts/audit.mjs
// At 1440/768/390 it walks every section to its final animation state, then reports
//  - elements wider than the viewport, - text clipped by an overflow-hidden ancestor,
//  - text boxes overlapping other text boxes, - text overflowing its own box.
import { chromium } from "playwright";
const BASE = process.argv[2] ?? "http://localhost:5173";
const SECTIONS = ["about", "skills", "projects", "builds", "experience", "achievements", "contact"];
const b = await chromium.launch();
let total = 0;
for (const [w, h] of [[1440, 900], [768, 1024], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(BASE + "/#about", { waitUntil: "load" });
  await p.waitForTimeout(2500);
  // Scroll everything through so scrubbed compositions reach their end state.
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 200) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 25)); } });
  const issues = [];
  for (const id of [...SECTIONS, "footer"]) {
    await p.evaluate((id) => {
      const el = id === "footer" ? document.querySelector("footer") : document.getElementById(id);
      scrollTo(0, el.getBoundingClientRect().top + scrollY + el.offsetHeight - innerHeight * 0.6);
    }, id);
    await p.waitForTimeout(1500); // scrubbed compositions settle at their final frame here
    const found = await p.evaluate((id) => {
      const root = id === "footer" ? document.querySelector("footer") : document.getElementById(id);
      const out = [];
      const vw = document.documentElement.clientWidth;
      const name = (e) => `${e.tagName.toLowerCase()} "${(e.textContent || "").trim().slice(0, 40)}"`;
      const leaves = [...root.querySelectorAll("*")].filter((e) => {
        // Screen-reader-only text and aria-hidden decoration (e.g. odometer digit reels) are clipped on purpose.
        if (e.closest("svg, .sr-only, [aria-hidden='true'], [aria-hidden]") || getComputedStyle(e).visibility === "hidden" || +getComputedStyle(e).opacity === 0) return false;
        return [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      });
      const R = (e) => e.getBoundingClientRect();
      for (const e of leaves) {
        const r = R(e);
        if (r.width === 0) continue;
        if (r.right > vw + 1 || r.left < -1) out.push(`off-screen x: ${name(e)} [${Math.round(r.left)}, ${Math.round(r.right)}]`);
        if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflowX !== "visible") out.push(`text overflows own box: ${name(e)}`);
        for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
          const cs = getComputedStyle(a);
          if (cs.overflow !== "visible" || cs.clipPath !== "none") {
            const ar = R(a);
            if (r.right > ar.right + 2 || r.left < ar.left - 2 || r.bottom > ar.bottom + 2 || r.top < ar.top - 2)
              out.push(`clipped by ${a.tagName.toLowerCase()}.${String(a.className).slice(0, 30)}: ${name(e)}`);
            break;
          }
        }
      }
      // Text-on-text overlaps
      for (let i = 0; i < leaves.length; i++)
        for (let j = i + 1; j < leaves.length; j++) {
          const A = leaves[i], B = leaves[j];
          if (A.contains(B) || B.contains(A)) continue;
          const a = R(A), c = R(B);
          const ix = Math.min(a.right, c.right) - Math.max(a.left, c.left);
          const iy = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
          if (ix > 3 && iy > 3) out.push(`text overlap: ${name(A)} × ${name(B)}`);
        }
      return out;
    }, id);
    found.forEach((f) => issues.push(`[${w}] #${id} ${f}`));
  }
  // Nav: during a fast scroll the name tips sideways; it must stay inside the pill.
  await p.evaluate(() => scrollTo(0, 400));
  for (let k = 0; k < 6; k++) { await p.mouse.wheel(0, 900); await p.waitForTimeout(16); }
  await p.waitForTimeout(160);
  const nav = await p.evaluate(() => {
    const pill = document.querySelector("header nav > div").getBoundingClientRect();
    const n = document.querySelector('header a[aria-label^="Azwad"] span').getBoundingClientRect();
    return { inside: n.left >= pill.left && n.right <= pill.right && n.top >= pill.top && n.bottom <= pill.bottom, n: [n.left, n.top, n.right, n.bottom].map(Math.round), pill: [pill.left, pill.top, pill.right, pill.bottom].map(Math.round) };
  });
  if (!nav.inside) issues.push(`[${w}] nav name outside pill ${JSON.stringify(nav)}`);
  // Case study panel and chat panel: no text may spill outside them.
  const spill = async (sel, label) =>
    (await p.evaluate((sel) => {
      const box = document.querySelector(sel)?.getBoundingClientRect();
      if (!box) return ["missing"];
      return [...document.querySelector(sel).querySelectorAll("*")]
        .filter((e) => !e.closest("svg, .sr-only, [aria-hidden]") && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
        .filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < box.left - 1 || r.right > box.right + 1); })
        .map((e) => e.textContent.trim().slice(0, 40));
    }, sel)).forEach((t) => issues.push(`[${w}] ${label}: ${t}`));
  await p.evaluate(() => document.getElementById("projects").scrollIntoView());
  await p.getByRole("button", { name: "Open the Premier League Match Predictor case study" }).click();
  await p.waitForTimeout(2500);
  await spill('[role="dialog"][aria-modal="true"]', "case study");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(600);
  await p.getByRole("button", { name: "Ask AI" }).click();
  await p.waitForTimeout(2600);
  await p.getByPlaceholder("Ask about Azwad...").fill("Tell me about the hackathon wins");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(2600);
  await spill("#ask-ai", "chat");
  // Intro: title and labels inside the viewport at the end of the slam-in.
  const q = await b.newPage({ viewport: { width: w, height: h } });
  await q.goto(BASE, { waitUntil: "load" });
  await q.waitForTimeout(3000);
  const intro = await q.evaluate(() =>
    [...document.querySelectorAll('[role="presentation"] [role="heading"], [role="presentation"] div')]
      .filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || e.getAttribute("role") === "heading")
      .map((e) => [e.textContent.trim().slice(0, 30), e.getBoundingClientRect()])
      .filter(([, r]) => r.width && (r.left < -1 || r.right > innerWidth + 1))
      .map(([t]) => t),
  );
  intro.forEach((t) => issues.push(`[${w}] intro off-screen: ${t}`));
  await q.close();
  const uniq = [...new Set(issues)];
  total += uniq.length;
  console.log(uniq.length ? uniq.join("\n") : `[${w}] no layout issues`);
  await p.close();
}
await b.close();
process.exit(total ? 1 : 0);
