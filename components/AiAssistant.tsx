"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { FaPaperPlane, FaWhatsapp } from "react-icons/fa";
import { HiOutlineChatBubbleLeftRight, HiOutlineXMark } from "react-icons/hi2";

type Message = { role: "user" | "assistant"; content: string };

const suggestions = [
  "Umrah transport options",
  "Makkah hotel assistance",
  "Plan an Umrah Ziyarat tour",
  "Dubai & UAE tours",
];

export default function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Welcome to Nexora Journeys. I can assist you with Umrah transport, hotels, Ziyarat, and UAE travel services. How may I help you?",
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  async function sendMessage(text = input) {
    const message = text.trim();
    if (!message || loading) return;

    setInput("");
    setLoading(true);
    const nextMessages: Message[] = [...messages, { role: "user", content: message }];
    setMessages(nextMessages);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          history: nextMessages.slice(-8, -1).map(({ role, content }) => ({ role, content })),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Unable to reach the assistant.");
      setMessages((current) => [...current, { role: "assistant", content: data.reply }]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "The assistant is temporarily unavailable. Please try WhatsApp concierge.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void sendMessage();
  }

  return (
    <>
      {open && (
        <section
          className="fixed bottom-24 right-3 sm:right-6 z-[70] flex h-[min(620px,calc(100vh-120px))] w-[calc(100vw-24px)] sm:w-[390px] flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl"
          aria-label="Nexora AI concierge"
        >
          <header className="flex items-center justify-between border-b border-white/10 bg-zinc-950 px-4 py-3.5 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#c5a059] text-white">
                <HiOutlineChatBubbleLeftRight className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold">Nexora AI Concierge</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-zinc-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Online assistant
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-2 text-zinc-300 transition hover:bg-white/10 hover:text-white"
              aria-label="Close assistant"
            >
              <HiOutlineXMark className="h-5 w-5" />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto bg-[#f7f6f2] px-3 py-4">
            <div className="space-y-3">
              {messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-sm ${
                      message.role === "user"
                        ? "rounded-br-md bg-[#c5a059] text-white"
                        : "rounded-bl-md border border-zinc-200 bg-white text-zinc-800"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="flex gap-1 rounded-2xl rounded-bl-md border border-zinc-200 bg-white px-4 py-3 shadow-sm">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#c5a059]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#c5a059] [animation-delay:150ms]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#c5a059] [animation-delay:300ms]" />
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {messages.length === 1 && !loading && (
              <div className="mt-4 flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => void sendMessage(suggestion)}
                    className="rounded-full border border-[#d9c58d] bg-white px-3 py-2 text-[11px] font-semibold text-zinc-700 transition hover:border-[#c5a059] hover:bg-[#faf6ed]"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="border-t border-zinc-200 bg-white p-3">
            <div className="flex items-end gap-2 rounded-xl border border-zinc-300 bg-white px-2 py-1.5 focus-within:border-[#c5a059]">
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value.slice(0, 2000))}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void sendMessage();
                  }
                }}
                placeholder="Ask about your journey..."
                rows={1}
                className="max-h-24 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none"
                aria-label="Message"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#c5a059] text-white transition hover:bg-[#b08c47] disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Send message"
              >
                <FaPaperPlane className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-2 flex items-center justify-between px-1">
              <span className="text-[9px] text-zinc-400">AI may need to confirm live availability</span>
              <a
                href="https://wa.me/447882749006"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-[10px] font-bold text-emerald-600"
              >
                <FaWhatsapp /> WhatsApp
              </a>
            </div>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="fixed bottom-5 right-3 sm:right-6 z-[70] flex h-14 w-14 items-center justify-center rounded-full border border-white/20 bg-zinc-950 text-[#c5a059] shadow-xl transition hover:scale-105 hover:bg-black sm:h-16 sm:w-16"
        aria-label={open ? "Close Nexora AI concierge" : "Open Nexora AI concierge"}
      >
        {open ? <HiOutlineXMark className="h-6 w-6" /> : <HiOutlineChatBubbleLeftRight className="h-7 w-7" />}
      </button>
    </>
  );
}
