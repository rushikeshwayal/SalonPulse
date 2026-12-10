"use client";

import { useState, type FormEvent } from "react";

type SubmissionState = "idle" | "sending" | "sent" | "error";

const inputClass =
  "w-full rounded-lg border border-[#ddd9e8] bg-white/80 px-3 py-2.5 text-xs text-[#292438] outline-none transition placeholder:text-[#9a95a5] focus:border-[#6956d8] focus:ring-4 focus:ring-[#6956d8]/15";

export default function ContactForm() {
  const [submissionState, setSubmissionState] = useState<SubmissionState>("idle");
  const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?.trim();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accessKey || submissionState === "sending") return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    formData.append("access_key", accessKey);
    formData.append("subject", "New SalonPulse enquiry");
    formData.append("from_name", "SalonPulse by XRS");

    setSubmissionState("sending");
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        setSubmissionState("error");
        return;
      }
      form.reset();
      setSubmissionState("sent");
    } catch {
      setSubmissionState("error");
    }
  }

  const statusMessage = !accessKey
    ? "Email delivery is not configured yet. Please try again later."
    : submissionState === "sending"
      ? "Sending your message…"
      : submissionState === "sent"
        ? "Thanks. Your message has been sent to the XRS team."
        : submissionState === "error"
          ? "We could not send your message. Please try again in a moment."
          : "Your message will be sent to the XRS team through Web3Forms.";

  return (
    <form className="grid w-full max-w-xl gap-3.5" onSubmit={onSubmit}>
      <div className="grid gap-1.5">
        <label className="text-[10px] font-semibold text-[#494456]" htmlFor="contact-name">Your name</label>
        <input
          className={inputClass}
          id="contact-name"
          name="name"
          autoComplete="name"
          required
          maxLength={100}
        />
      </div>
      <div className="grid gap-1.5">
        <label className="text-[10px] font-semibold text-[#494456]" htmlFor="contact-email">Email address</label>
        <input
          className={inputClass}
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
        />
      </div>
      <div className="grid gap-1.5">
        <label className="text-[10px] font-semibold text-[#494456]" htmlFor="contact-phone">Phone number <span className="font-normal text-[#777281]">(optional)</span></label>
        <input
          className={inputClass}
          id="contact-phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          maxLength={40}
        />
      </div>
      <div className="grid gap-1.5">
        <label className="text-[10px] font-semibold text-[#494456]" htmlFor="contact-message">How can we help?</label>
        <textarea
          className={`${inputClass} min-h-28 resize-y`}
          id="contact-message"
          name="message"
          required
          minLength={10}
          maxLength={3000}
          rows={4}
        />
      </div>
      <input
        className="sr-only"
        type="checkbox"
        name="botcheck"
        tabIndex={-1}
        aria-hidden="true"
      />
      <button
        className="flex min-h-11 items-center justify-between rounded-lg bg-[#6956d8] px-4 text-[11px] font-semibold text-white shadow-[0_8px_18px_rgba(84,64,190,0.16)] transition hover:-translate-y-0.5 hover:bg-[#5844c5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6956d8] disabled:cursor-not-allowed disabled:opacity-60"
        type="submit"
        disabled={!accessKey || submissionState === "sending"}
      >
        {submissionState === "sending" ? "Sending…" : "Send message"}
        <span aria-hidden="true" className="text-base font-normal">↗</span>
      </button>
      <p className="min-h-7 text-[9px] leading-relaxed text-[#625d70]" role="status" aria-live="polite">
        {statusMessage}
      </p>
    </form>
  );
}
