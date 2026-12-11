import { motion } from "framer-motion";
import { useState } from "react";
import { person } from "../data/profile";
import { ArrowIcon, CopyIcon, GitHubIcon, LinkedInIcon } from "./icons";
import { SplitHeading } from "./motion";

const ease = [0.16, 1, 0.3, 1] as const;

export function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked: the address is still visible and selectable.
    }
  };

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim();
    const from = String(f.get("email") ?? "").trim();
    const msg = String(f.get("message") ?? "").trim();
    const subject = `Portfolio enquiry from ${name}`;
    const body = `${msg}\n\n${name}\n${from}`;
    window.location.href = `mailto:${person.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section id="contact" className="grain scroll-mt-20 py-24 sm:py-32" aria-labelledby="contact-title">
      <div className="wrap grid gap-14 lg:grid-cols-2 lg:gap-20">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease }}>
          <SplitHeading id="contact-title" lines={["Let’s talk."]} className="text-[52px] font-bold leading-[1] tracking-[-0.04em] sm:text-[72px]" />
          <p className="mt-6 max-w-[360px] text-[16px] leading-[1.65] text-grey">
            Whether it’s a 12 month placement from Summer 2027 or a project idea, my inbox is open.
          </p>
          <div className="mt-10 flex items-center gap-4">
            <a href={`mailto:${person.email}`} className="link-u inline-flex items-center gap-2 text-[17px] font-medium sm:text-[19px]">
              {person.email} <ArrowIcon />
            </a>
            <button
              type="button"
              onClick={copy}
              className="relative grid h-10 w-10 place-items-center rounded-[8px] text-[#cfccc9] shadow-[inset_0_0_0_1px_#353333] transition-colors hover:bg-[#232222]"
              aria-label="Copy email address"
            >
              <CopyIcon />
              <span role="status" className={`absolute -top-9 whitespace-nowrap rounded bg-ink px-2 py-1 text-[11px] text-[#111] transition-opacity ${copied ? "opacity-100" : "opacity-0"}`}>
                {copied ? "Copied" : ""}
              </span>
            </button>
          </div>
          <ul className="mt-10 flex gap-6 text-[14px] text-[#cfccc9]">
            <li>
              <a href={person.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-ink">
                <LinkedInIcon /> LinkedIn <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a href={person.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-ink">
                <GitHubIcon /> GitHub <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </motion.div>
        <motion.form
          onSubmit={submit}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.1, ease }}
          className="grid gap-8 self-end"
        >
          <div className="grid gap-8 sm:grid-cols-2">
            <label className="block">
              <span className="text-[13px] font-bold text-[#e7e5e3]">Your name</span>
              <input name="name" required autoComplete="name" placeholder="What should I call you?" className="u-input" />
            </label>
            <label className="block">
              <span className="text-[13px] font-bold text-[#e7e5e3]">Email address</span>
              <input name="email" type="email" required autoComplete="email" placeholder="you@company.com" className="u-input" />
            </label>
          </div>
          <label className="block">
            <span className="text-[13px] font-bold text-[#e7e5e3]">What do you have in mind?</span>
            <textarea name="message" required rows={4} placeholder="A little about your opportunity or project…" className="u-input" />
          </label>
          <div>
            <button type="submit" className="hero-cta inline-flex items-center gap-8 rounded-[7px] bg-ink px-5 py-4 text-[15px] font-medium text-[#141414]">
              Create email draft <ArrowIcon />
            </button>
            <p className="mt-3 text-[12px] text-dim">Opens your mail app with a prefilled message.</p>
          </div>
        </motion.form>
      </div>
    </section>
  );
}
