// Self-check for the local assistant: run with `npm run test:kb`.
import assert from "node:assert/strict";
import { answer } from "./assistant.ts";

const cases: Array<[string, RegExp | null]> = [
  ["How accurate is the match predictor?", /47\.3%/],
  ["what is memchat", /notes app/i],
  ["tell me about hillingdn assist", /RAG pipeline/],
  ["Is he looking for a placement?", /Summer 2027/],
  ["hackathon wins", /Hackathon/],
  ["What AI projects has he built?", /MemChat/],
  ["what tech does memchat use", /Qdrant Cloud, Groq/],
  ["what's his strongest language", /Java/],
  ["How do I contact him?", /azwadtahmid24@gmail\.com/],
  ["What is his phone number?", /isn't something/],
  ["Does he know Kubernetes?", null],
  ["What car does he drive?", null],
];
for (const [q, re] of cases) {
  const a = answer(q);
  if (re) assert.match(a.text, re, `"${q}" -> ${a.text.slice(0, 80)}`);
  else assert.equal(a.grounded, false, `"${q}" should fall back but got: ${a.text.slice(0, 80)}`);
  console.log("ok  ", q, "->", a.sources[0]?.title ?? "(fallback)");
}
