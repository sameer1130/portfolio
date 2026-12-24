"use client";

import { useState, type FormEvent } from "react";
import WindText from "./WindText";
import { site } from "@/lib/data";

type State = "idle" | "sending" | "sent" | "failed";

export default function Contact() {
  const [state, setState] = useState<State>("idle");

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState("sending");
    try {
      const res = await fetch("https://formspree.io/f/xvgondzk", {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      setState(res.ok ? "sent" : "failed");
    } catch {
      setState("failed");
    }
  }

  return (
    <footer id="contact" className="contact" data-ground="pink">
      <WindText as="h2" text="Tell me what needs moving." flex={26} />
      <div className="contact-grid">
        <div>
          <p className="contact-mail"><a href={`mailto:${site.email}`}>{site.email}</a></p>
          <p>
            A question, an opportunity, or just hello. I read everything and reply within a day or
            two. {site.available && "I'm open to work, full stack or backend."}
          </p>
          <ul className="contact-links">
            <li><a href={site.resume} target="_blank" rel="noopener">Résumé, PDF</a></li>
            <li><a href={site.github} target="_blank" rel="noopener noreferrer">GitHub</a></li>
            <li><a href={site.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
            <li><a href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a></li>
          </ul>
        </div>
        <div className="note-slot">
          <form onSubmit={send} className="note" data-state={state} inert={state === "sent"}>
            <label>Your name<input name="name" type="text" required autoComplete="name" /></label>
            <label>Your email<input name="email" type="email" required autoComplete="email" /></label>
            <label>Message<textarea name="message" required rows={5} /></label>
            <button className="btn" type="submit" disabled={state === "sending"}>
              {state === "sending" ? "Sending" : "Send message"}
            </button>
          </form>
          <p className="note-status" role="status">
            {state === "sent" && "Message sent. It's on the wind, and I'll write back soon."}
            {state === "failed" && `That didn't send. Your message is still here: try again, or email ${site.email}.`}
          </p>
        </div>
      </div>
      <p className="colophon">
        {site.name}, {site.location}. Wind data by{" "}
        <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a>. Set in
        Anek, drawn in Mumbai by Ek Type.
      </p>
    </footer>
  );
}
