"use client";

import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { FiMail, FiMapPin, FiPhone, FiSend } from "react-icons/fi";
import SectionHeading from "@/components/SectionHeading";
import { postJson } from "@/lib/api";
import { site } from "@/lib/site";

const CONTACTS = [
  { icon: FiPhone, label: "Phone", value: site.phone, href: `tel:${site.phone.replace(/\s/g, "")}` },
  { icon: FiMail, label: "Email", value: site.email, href: `mailto:${site.email}` },
  { icon: FiMapPin, label: "Address", value: site.address, href: undefined },
];

/** Contact-us section on the home page – posts to POST /api/contact. */
export default function ContactSection() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    if (!form.name.trim() || !form.email.trim() || form.message.trim().length < 10) {
      toast.error("Please fill in your name, a valid email and a message.");
      return;
    }

    setSending(true);
    try {
      await postJson("/contact", form);
      toast.success("Thanks for reaching out – we will get back to you shortly.");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not send your message."
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="contact" className="container-page py-16 md:py-24">
      <SectionHeading
        eyebrow="Contact us"
        title="Questions, partnerships or feedback?"
        description="Whether you are a hospital looking for donors, a company planning a drive, or just curious – drop us a line."
      />

      <div className="mt-12 grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
        {/* contact details */}
        <div
          data-aos="fade-right"
          className="flex flex-col gap-4 rounded-2xl border border-base-300 bg-base-200/60 p-6 sm:p-7"
        >
          {CONTACTS.map(({ icon: Icon, label, value, href }) => (
            <div key={label} className="flex items-start gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <Icon size={20} aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-base-content/50">
                  {label}
                </p>
                {href ? (
                  <a href={href} className="break-words text-sm font-medium hover:text-primary">
                    {value}
                  </a>
                ) : (
                  <p className="break-words text-sm font-medium">{value}</p>
                )}
              </div>
            </div>
          ))}

          <div className="mt-2 rounded-xl border border-primary/25 bg-primary/5 p-4">
            <p className="text-sm font-semibold text-primary">Emergency need?</p>
            <p className="mt-1 text-sm leading-relaxed text-base-content/65">
              LifeLink is a coordination platform, not a blood bank. For a
              medical emergency call your local emergency number or go to the
              nearest hospital first.
            </p>
          </div>
        </div>

        {/* form */}
        <form
          data-aos="fade-left"
          onSubmit={handleSubmit}
          className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-soft sm:p-7"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="form-control">
              <span className="label-text mb-1.5 font-medium">
                Your name <span className="text-error">*</span>
              </span>
              <input
                type="text"
                className="input input-bordered w-full"
                placeholder="Jane Doe"
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
                required
              />
            </label>

            <label className="form-control">
              <span className="label-text mb-1.5 font-medium">
                Email <span className="text-error">*</span>
              </span>
              <input
                type="email"
                className="input input-bordered w-full"
                placeholder="jane@example.com"
                value={form.email}
                onChange={(event) => update("email", event.target.value)}
                required
              />
            </label>
          </div>

          <label className="form-control mt-4">
            <span className="label-text mb-1.5 font-medium">Subject</span>
            <input
              type="text"
              className="input input-bordered w-full"
              placeholder="Hosting a donation camp"
              value={form.subject}
              onChange={(event) => update("subject", event.target.value)}
            />
          </label>

          <label className="form-control mt-4">
            <span className="label-text mb-1.5 font-medium">
              Message <span className="text-error">*</span>
            </span>
            <textarea
              className="textarea textarea-bordered h-36 w-full resize-y"
              placeholder="Tell us how we can help…"
              value={form.message}
              onChange={(event) => update("message", event.target.value)}
              required
            />
          </label>

          <button
            type="submit"
            disabled={sending}
            className="btn btn-primary mt-5 w-full sm:w-auto"
          >
            {sending ? (
              <span className="loading loading-spinner loading-sm" />
            ) : (
              <FiSend aria-hidden />
            )}
            {sending ? "Sending…" : "Send message"}
          </button>
        </form>
      </div>
    </section>
  );
}
