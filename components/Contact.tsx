"use client";

import { useForm, ValidationError } from "@formspree/react";
import { motion } from "framer-motion";
import { site } from "@/lib/data";
import SectionHeading from "./SectionHeading";
import Reveal from "./Reveal";
import { ArrowUpRight, Github, Linkedin, Mail, Phone, Pin, Send } from "./Icons";

const field =
  "w-full rounded-xl border border-line bg-surface px-4 py-3.5 text-sm text-ink placeholder:text-faint transition-colors duration-300 focus:border-accent focus:bg-surface-2 focus:outline-none";

export default function Contact() {
  const [state, handleSubmit] = useForm("xvgondzk");

  return (
    <section id="contact" className="relative mx-auto max-w-shell px-5 py-24 md:py-36">
      <SectionHeading index="05" label="Contact" title="Let's build" accent="something" />

      <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
        {/* direct routes */}
        <div className="lg:col-span-5">
          <Reveal>
            <a
              href={`mailto:${site.email}`}
              className="group block break-words text-2xl font-semibold tracking-tight transition-colors hover:text-accent sm:text-3xl"
            >
              {site.email}
              <ArrowUpRight className="ml-1 inline h-5 w-5 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
            </a>
          </Reveal>

          <Reveal delay={0.06}>
            <p className="mt-6 max-w-md text-pretty leading-relaxed text-muted">
              A question, an opportunity, or just hello — all welcome. I read everything and reply
              within a day or two.
            </p>
          </Reveal>

          <Reveal delay={0.12}>
            <dl className="mt-10 space-y-px overflow-hidden rounded-2xl border border-line">
              <div className="flex items-center gap-4 bg-surface px-5 py-4">
                <Pin className="h-4 w-4 shrink-0 text-accent" />
                <dt className="eyebrow w-24 shrink-0">Based in</dt>
                <dd className="text-sm">{site.location}</dd>
              </div>
              <div className="flex items-center gap-4 border-t border-line bg-surface px-5 py-4">
                <Phone className="h-4 w-4 shrink-0 text-accent" />
                <dt className="eyebrow w-24 shrink-0">Phone</dt>
                <dd className="text-sm">
                  <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="link-wipe">
                    {site.phone}
                  </a>
                </dd>
              </div>
              <div className="flex items-center gap-4 border-t border-line bg-surface px-5 py-4">
                <Mail className="h-4 w-4 shrink-0 text-accent" />
                <dt className="eyebrow w-24 shrink-0">Status</dt>
                <dd className="flex items-center gap-2 text-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  Open to work
                </dd>
              </div>
            </dl>
          </Reveal>

          <Reveal delay={0.18}>
            <div className="mt-8 flex gap-2">
              {[
                { href: site.github, Icon: Github, label: "GitHub" },
                { href: site.linkedin, Icon: Linkedin, label: "LinkedIn" },
              ].map(({ href, Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="grid h-11 w-11 place-items-center rounded-full border border-line text-muted transition-all duration-300 hover:-translate-y-0.5 hover:border-accent hover:text-accent"
                >
                  <Icon className="h-[18px] w-[18px]" />
                </a>
              ))}
            </div>
          </Reveal>
        </div>

        {/* the form */}
        <div className="lg:col-span-7">
          <Reveal>
            {state.succeeded ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className="card grid min-h-[22rem] place-items-center p-10 text-center"
              >
                <div>
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent text-accent-ink">
                    <Send className="h-6 w-6" />
                  </span>
                  <h3 className="display mt-7 text-3xl">Message sent</h3>
                  <p className="mt-4 text-muted">
                    Thanks for reaching out — I&apos;ll get back to you shortly.
                  </p>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="card space-y-5 p-6 md:p-8">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="eyebrow mb-2 block">
                      Name
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="Your name"
                      className={field}
                    />
                    <ValidationError prefix="Name" field="name" errors={state.errors} />
                  </div>
                  <div>
                    <label htmlFor="email" className="eyebrow mb-2 block">
                      Email
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@company.com"
                      className={field}
                    />
                    <ValidationError prefix="Email" field="email" errors={state.errors} />
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className="eyebrow mb-2 block">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={7}
                    placeholder="What are you building?"
                    className={`${field} resize-none`}
                  />
                  <ValidationError prefix="Message" field="message" errors={state.errors} />
                </div>

                <button
                  type="submit"
                  disabled={state.submitting}
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-4 text-sm font-semibold text-accent-ink transition-all duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  <Send className="h-4 w-4" />
                  {state.submitting ? "Sending…" : "Send message"}
                </button>
              </form>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
