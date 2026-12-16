"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiMessageSquare, FiSend, FiX } from "react-icons/fi";
import { postJson } from "@/lib/api";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const DISCLAIMER =
  "I am an AI assistant, not a doctor. Always consult a qualified healthcare professional about your eligibility and donation.";

const SUGGESTIONS = [
  "Who can donate blood?",
  "How often can I donate?",
  "What should I eat before donating?",
];

/**
 * Floating AI blood-donation assistant.
 * Answers come from POST /api/chatbot/chat (LLM when AI_API_KEY is set,
 * curated knowledge base otherwise) and always carry a healthcare disclaimer.
 */
export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi! I am the LifeLink assistant. Ask me anything about blood donation – eligibility, preparation, the process or aftercare.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || sending) return;

    setInput("");
    setMessages((current) => [...current, { role: "user", content: message }]);
    setSending(true);

    try {
      const result = await postJson<{ reply: string; disclaimer?: string }>(
        "/chatbot/chat",
        { message, history: messages.slice(-6) }
      );
      setMessages((current) => [
        ...current,
        { role: "assistant", content: result.reply },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "I could not reach the assistant – please try again.",
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void send(input);
  }

  return (
    <>
      {/* launcher */}
      <motion.button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close blood donation assistant" : "Open blood donation assistant"}
        aria-expanded={open}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-content shadow-lift transition-colors hover:bg-primary/90 sm:bottom-6 sm:right-6"
      >
        {open ? <FiX size={24} aria-hidden /> : <FiMessageSquare size={24} aria-hidden />}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            role="dialog"
            aria-label="Blood donation assistant"
            className="fixed bottom-24 right-3 z-50 flex h-[70vh] max-h-[560px] w-[calc(100vw-1.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-lift sm:right-6 sm:w-[23rem]"
          >
            {/* header */}
            <div className="flex items-center gap-3 bg-primary px-4 py-3.5 text-primary-content">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-content/20 text-lg font-black">
                <span aria-hidden>🩸</span>
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold leading-tight">LifeLink Assistant</p>
                <p className="text-xs text-primary-content/80">
                  Ask about blood donation
                </p>
              </div>
              <span className="h-2 w-2 shrink-0 rounded-full bg-success" aria-hidden />
            </div>

            {/* messages */}
            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-3.5">
              {messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <p
                    className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      message.role === "user"
                        ? "rounded-br-md bg-primary text-primary-content"
                        : "rounded-bl-md bg-base-200 text-base-content"
                    }`}
                  >
                    {message.content}
                  </p>
                </div>
              ))}

              {sending && (
                <div className="flex justify-start">
                  <span className="loading loading-dots loading-sm text-primary" />
                </div>
              )}

              {messages.length <= 1 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => void send(suggestion)}
                      className="rounded-full border border-primary/30 bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* disclaimer + composer */}
            <div className="border-t border-base-300 bg-base-200/70 px-3.5 pb-3 pt-2.5">
              <p className="mb-2 text-[0.65rem] leading-snug text-base-content/55">
                <strong className="text-base-content/70">Disclaimer:</strong>{" "}
                {DISCLAIMER}
              </p>
              <form onSubmit={handleSubmit} className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Ask a question…"
                  aria-label="Message"
                  className="input input-sm input-bordered h-10 flex-1"
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  aria-label="Send message"
                  className="btn btn-primary btn-sm h-10 w-10 px-0"
                >
                  <FiSend aria-hidden />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
