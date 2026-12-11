// End-to-end check: node scripts/verify.mjs [baseUrl]
// Loads the site at three widths, scrolls every section, opens a project folder and the AI chat,
// asks three questions, screenshots each step into shots/, and fails on console errors/warnings or bad links.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = process.argv[2] ?? "http://localhost:5173";
const OUT = "shots";
mkdirSync(OUT, { recursive: true });

const EXPECTED_LINKS = new Set([
  "mailto:azwadtahmid24@gmail.com",
  "https://www.linkedin.com/in/azwad-tahmid-a676a33b7",
  "https://github.com/azwadtahmid",
  "https://azwadtahmid.github.io/PremierLeaguePredictor",
  "https://github.com/azwadtahmid/PremierLeaguePredictor",
  "https://mem-chat.vercel.app",
  "https://github.com/azwadtahmid/MemChat",
  "https://github.com/Synthetiq-HQ/hillingdon-assist-chatbot",
  "https://github.com/azwadtahmid/eDoctorsBD",
  "https://github.com/Synthetiq-HQ/synthetiq-redact",
  "https://github.com/azwadtahmid/Velmora-Orders",
  "https://brunel-blockchain-society.pages.dev",
]);
const SECTIONS = ["about", "skills", "projects", "builds", "experience", "achievements", "contact"];
const QUESTIONS = ["How accurate is the match predictor?", "what did he build at hillingdn?", "Does he know Kubernetes?"];

const problems = [];
const browser = await chromium.launch();

for (const [name, width, height] of [
  ["desktop", 1440, 900],
  ["tablet", 768, 1024],
  ["mobile", 390, 844],
]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  page.on("console", (m) => {
    // Chrome logs a GPU "ReadPixels" note whenever Playwright screenshots a WebGL canvas; that's the test, not the site.
    if (/GL Driver Message .*GPU stall due to ReadPixels/.test(m.text())) return;
    if (["error", "warning"].includes(m.type())) problems.push(`[${name}] console ${m.type()}: ${m.text()}`);
  });
  page.on("pageerror", (e) => problems.push(`[${name}] page error: ${e.message}`));
  const shot = (s) => page.screenshot({ path: `${OUT}/${name}-${s}.png` });

  await page.goto(BASE, { waitUntil: "load" });
  await page.waitForTimeout(1600);
  await shot("00-intro");
  await page.waitForTimeout(3200); // intro finishes and hands over to the hero
  await page.waitForTimeout(1800);
  await shot("01-hero");

  // Scroll the page in steps so every scroll-scrubbed composition plays through.
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += Math.round(height * 0.5)) {
    await page.mouse.wheel(0, Math.round(height * 0.5));
    await page.waitForTimeout(140);
  }
  for (const id of SECTIONS.slice(1)) {
    await page.evaluate((id) => {
      const el = document.getElementById(id);
      window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 20, behavior: "instant" });
    }, id);
    await page.waitForTimeout(1100);
    await shot(`02-${id}`);
    const h = await page.evaluate((id) => document.getElementById(id).getBoundingClientRect().height, id);
    if (h > height * 1.3) {
      await page.evaluate(() => window.scrollBy({ top: innerHeight * 0.8, behavior: "instant" }));
      await page.waitForTimeout(1100);
      await shot(`02-${id}-b`);
    }
  }
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await page.waitForTimeout(2200);
  await shot("03-footer");

  // Project folder -> case study
  await page.evaluate(() => document.getElementById("projects").scrollIntoView({ behavior: "instant" }));
  await page.waitForTimeout(600);
  await page.getByRole("button", { name: "Open the MemChat case study" }).click();
  await page.waitForTimeout(3500);
  await shot("04-case-study");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(700);

  // AI chat
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await page.waitForTimeout(800);
  await page.getByRole("button", { name: "Ask AI" }).click();
  await page.waitForTimeout(700);
  await shot("05-chat-splash");
  await page.waitForTimeout(1800);
  for (const [i, q] of QUESTIONS.entries()) {
    await page.getByPlaceholder("Ask about Azwad...").fill(q);
    await page.keyboard.press("Enter");
    await page.waitForTimeout(2600);
    await shot(`06-chat-q${i + 1}`);
  }
  const transcript = await page.locator("#ask-ai").innerText();
  if (!transcript.includes("47.3%")) problems.push(`[${name}] chat: accuracy answer missing 47.3%`);
  if (!transcript.includes("RAG pipeline")) problems.push(`[${name}] chat: Hillingdon answer missing`);
  if (!transcript.includes("won't guess")) problems.push(`[${name}] chat: unknown question did not fall back`);

  // Horizontal overflow
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 1) problems.push(`[${name}] horizontal overflow ${overflow}px`);

  if (name === "desktop") {
    const links = await page.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")));
    for (const l of new Set(links)) {
      if (l.startsWith("#")) {
        const ok = await page.evaluate((id) => id === "#top" || id === "#main" || !!document.querySelector(id), l);
        if (!ok) problems.push(`broken anchor ${l}`);
      } else if (!EXPECTED_LINKS.has(l.replace(/\/$/, ""))) problems.push(`unexpected link ${l}`);
    }
    const seen = new Set(links.map((l) => l.replace(/\/$/, "")));
    for (const l of EXPECTED_LINKS) if (!seen.has(l) && !l.includes("PremierLeague") && !l.includes("MemChat") && !l.includes("mem-chat"))
      problems.push(`missing link ${l}`);
    const text = await page.evaluate(() => document.body.innerText);
    // Only email, LinkedIn and GitHub may appear as contact details: fail on anything that looks like a UK phone number.
    if (/\b(?:\+44\s?|0)7\d{3}\s?\d{6}\b/.test(text)) problems.push("phone number on page");
    for (const banned of ["Lattice Scan repo", "owned"]) if (text.includes(banned)) problems.push(`banned text on page: ${banned}`);
  }
  await page.close();
}
await browser.close();

if (problems.length) {
  console.log("PROBLEMS:\n" + problems.join("\n"));
  process.exit(1);
}
console.log("All checks passed. Screenshots in shots/");
