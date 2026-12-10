"use client";

import { useState, type FormEvent } from "react";
import styles from "./contact-form.module.css";

type SubmissionState = "idle" | "sending" | "sent" | "error";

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
    <form className={styles.form} onSubmit={onSubmit}>
      <div className={styles.field}>
        <label htmlFor="contact-name">Your name</label>
        <input
          className={styles.input}
          id="contact-name"
          name="name"
          autoComplete="name"
          required
          maxLength={100}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="contact-email">Email address</label>
        <input
          className={styles.input}
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="contact-phone">Phone number <span>(optional)</span></label>
        <input
          className={styles.input}
          id="contact-phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          maxLength={40}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="contact-message">How can we help?</label>
        <textarea
          className={styles.textarea}
          id="contact-message"
          name="message"
          required
          minLength={10}
          maxLength={3000}
          rows={4}
        />
      </div>
      <input
        className={styles.honeypot}
        type="checkbox"
        name="botcheck"
        tabIndex={-1}
        aria-hidden="true"
      />
      <button
        className={styles.submitButton}
        type="submit"
        disabled={!accessKey || submissionState === "sending"}
      >
        {submissionState === "sending" ? "Sending…" : "Send message"}
        <span aria-hidden="true">↗</span>
      </button>
      <p className={styles.status} role="status" aria-live="polite">
        {statusMessage}
      </p>
    </form>
  );
}
