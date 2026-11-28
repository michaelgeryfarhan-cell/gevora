"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { Bot, ChevronDown, MessageCircle, Send, Sparkles, X } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { useExperience } from "./experience-provider";

type ChatMessage = {
  id: number;
  from: "assistant" | "visitor";
  text: string;
  link?: { href: string; label: string; external?: boolean };
};

type ReplyKind = "pricing" | "services" | "process" | "contact" | "brief";

export function AutoChatbot({ settings }: { settings: SiteSettings }) {
  const { locale } = useExperience();
  const isId = locale === "id";
  const [open, setOpen] = useState(false);
  const [showGreeting, setShowGreeting] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const messageId = useRef(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const phone = (settings.whatsapp_number || "").replace(/\D/g, "");
  const whatsappHref = phone
    ? `https://wa.me/${phone}?text=${encodeURIComponent(isId ? "Halo, saya ingin bertanya mengenai layanan pembuatan website." : "Hello, I would like to ask about your website services.")}`
    : "/chat";
  const whatsappLabel = phone ? (isId ? "Lanjut ke WhatsApp" : "Continue on WhatsApp") : (isId ? "Isi brief proyek" : "Create a project brief");

  useEffect(() => {
    if (open) {
      setShowGreeting(false);
      return;
    }
    const timer = window.setTimeout(() => setShowGreeting(true), 5200);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, open]);

  useEffect(() => {
    if (open) {
      setShowGreeting(false);
      if (messages.length === 0) {
        setMessages([{
          id: ++messageId.current,
          from: "assistant",
          text: isId
            ? `Halo! Saya asisten ${settings.site_name}. 👋\nAda yang ingin Anda ketahui tentang layanan website?`
            : `Hi! I'm the ${settings.site_name} assistant. 👋\nWhat would you like to know about the website services?`,
        }]);
      }
      const timer = window.setTimeout(() => inputRef.current?.focus(), 220);
      return () => window.clearTimeout(timer);
    }
  }, [open, isId, settings.site_name, messages.length]);

  function addVisitorMessage(text: string) {
    setMessages((current) => [...current, { id: ++messageId.current, from: "visitor", text }]);
  }

  function addAssistantMessage(text: string, link?: ChatMessage["link"]) {
    setMessages((current) => [...current, { id: ++messageId.current, from: "assistant", text, link }]);
  }

  function answer(kind: ReplyKind, visitorText?: string) {
    const prompts: Record<ReplyKind, string> = {
      pricing: isId ? "Estimasi proyek" : "Project estimate",
      services: isId ? "Layanan yang tersedia" : "Available services",
      process: isId ? "Bagaimana proses pengerjaannya?" : "How does the process work?",
      contact: isId ? "Saya ingin menghubungi Anda" : "I'd like to contact you",
      brief: isId ? "Saya ingin mulai proyek" : "I'd like to start a project",
    };
    addVisitorMessage(visitorText || prompts[kind]);

    if (kind === "pricing") {
      addAssistantMessage(
        isId
          ? "Saya menyusun penawaran berdasarkan kebutuhan, fitur, dan ruang lingkup setiap proyek. Ceritakan gambaran website yang Anda inginkan agar saya bisa menyiapkan estimasi yang sesuai."
          : "Every proposal is tailored to the project's requirements, features, and scope. Tell me a little about the website you have in mind so I can prepare a suitable estimate.",
        { href: "/chat", label: isId ? "Minta penawaran proyek" : "Request a project quote" },
      );
    } else if (kind === "services") {
      addAssistantMessage(
        isId
          ? "Saya membantu membuat landing page untuk promosi, company profile untuk bisnis, serta website full-stack dengan database, login, dan dashboard admin."
          : "I build promotional landing pages, company profile websites, and full-stack websites with databases, authentication, and admin dashboards.",
        { href: "/#services", label: isId ? "Lihat layanan" : "Explore services" },
      );
    } else if (kind === "process") {
      addAssistantMessage(
        isId
          ? "Alurnya sederhana: 1) Diskusi kebutuhan dan tujuan. 2) Penentuan fitur, harga, dan timeline. 3) Desain dan pengembangan. 4) Testing, revisi sesuai paket, lalu serah terima. Anda akan mendapat update selama proses pengerjaan."
          : "The process is simple: 1) Discuss your goals and needs. 2) Agree on features, pricing, and timeline. 3) Design and development. 4) Testing, included revisions, and handover. You'll receive updates along the way.",
      );
    } else if (kind === "contact") {
      addAssistantMessage(
        isId ? "Siap! Tekan tombol di bawah untuk melanjutkan percakapan melalui WhatsApp." : "Absolutely! Use the button below to continue the conversation on WhatsApp.",
        { href: whatsappHref, label: whatsappLabel, external: Boolean(phone) },
      );
    } else {
      addAssistantMessage(
        isId ? "Ceritakan kebutuhan singkat Anda. Saya siapkan formulir brief agar detail proyek lebih mudah dibahas." : "Tell me a little about your needs. I'll open a short project brief so we can discuss the details more easily.",
        { href: "/chat", label: isId ? "Buat brief proyek" : "Create project brief" },
      );
    }
  }

  function replyToText(rawText: string) {
    const text = rawText.trim();
    if (!text) return;
    const lower = text.toLocaleLowerCase();
    if (/harga|biaya|budget|paket|price|cost|pricing/.test(lower)) answer("pricing", text);
    else if (/layanan|jasa|service|website apa|bisa buat|bikin website|buat website/.test(lower)) answer("services", text);
    else if (/proses|timeline|berapa lama|waktu|durasi|how long|process|workflow/.test(lower)) answer("process", text);
    else if (/wa|whatsapp|hubungi|kontak|contact|nomor/.test(lower)) answer("contact", text);
    else if (/mulai|pesan|order|project|proyek|brief/.test(lower)) answer("brief", text);
    else {
      addVisitorMessage(text);
      addAssistantMessage(
        isId
          ? "Terima kasih! Saya bisa bantu menjelaskan paket harga, layanan, dan proses pengerjaan. Pilih topik di bawah atau lanjutkan ke WhatsApp agar kebutuhan khusus Anda bisa dibahas langsung."
          : "Thanks! I can help with packages, services, and the project process. Choose a topic below or continue to WhatsApp to discuss your specific needs.",
        { href: whatsappHref, label: whatsappLabel, external: Boolean(phone) },
      );
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    replyToText(text);
  }

  const quickReplies: { kind: ReplyKind; label: string }[] = [
    { kind: "pricing", label: isId ? "Estimasi" : "Get a quote" },
    { kind: "services", label: isId ? "Layanan" : "Services" },
    { kind: "process", label: isId ? "Proses" : "Process" },
    { kind: "contact", label: "WhatsApp" },
  ];

  return (
    <div className="auto-chatbot-root">
      <AnimatePresence>
        {showGreeting && !open ? (
          <motion.div className="auto-chatbot-greeting" initial={{ opacity: 0, y: 8, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 5 }}>
            <span>{isId ? "Ada yang bisa saya bantu?" : "Can I help with anything?"}</span>
            <button type="button" onClick={() => setShowGreeting(false)} aria-label={isId ? "Tutup sapaan" : "Dismiss greeting"}><X size={12} /></button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {open ? (
          <motion.section className="auto-chatbot-panel" role="dialog" aria-modal="false" aria-label={isId ? "Asisten website" : "Website assistant"} initial={{ opacity: 0, y: 18, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: .98 }} transition={{ duration: .2, ease: "easeOut" }}>
            <header className="auto-chatbot-head">
              <span className="auto-chatbot-avatar"><Bot size={18} /></span>
              <span className="auto-chatbot-title"><strong>{isId ? `Asisten ${settings.site_name}` : `${settings.site_name} Assistant`}<small><i /> {isId ? "Online · Balasan otomatis" : "Online · Automated replies"}</small></strong></span>
              <button type="button" className="auto-chatbot-close" onClick={() => setOpen(false)} aria-label={isId ? "Tutup chat" : "Close chat"}><ChevronDown size={18} /></button>
            </header>

            <div className="auto-chatbot-messages" aria-live="polite">
              <div className="auto-chatbot-date">{isId ? "ASISTEN VIRTUAL" : "VIRTUAL ASSISTANT"}</div>
              {messages.map((message) => (
                <div className={`auto-chatbot-message ${message.from === "visitor" ? "is-visitor" : "is-assistant"}`} key={message.id}>
                  <p>{message.text}</p>
                  {message.link ? (
                    message.link.external ? <a href={message.link.href} target="_blank" rel="noreferrer" className="auto-chatbot-link">{message.link.label} <Send size={12} /></a>
                      : <Link href={message.link.href} className="auto-chatbot-link">{message.link.label} <Send size={12} /></Link>
                  ) : null}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="auto-chatbot-quick-replies">
              {quickReplies.map((reply) => <button type="button" key={reply.kind} onClick={() => answer(reply.kind)}>{reply.label}</button>)}
              <button type="button" onClick={() => answer("brief")}><Sparkles size={11} /> {isId ? "Mulai proyek" : "Start a project"}</button>
            </div>

            <form className="auto-chatbot-input" onSubmit={submit}>
              <input ref={inputRef} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={isId ? "Tulis pertanyaan..." : "Type a question..."} maxLength={350} aria-label={isId ? "Tulis pertanyaan" : "Type a question"} />
              <button type="submit" disabled={!draft.trim()} aria-label={isId ? "Kirim pesan" : "Send message"}><Send size={15} /></button>
            </form>
            <div className="auto-chatbot-disclaimer">{isId ? "Asisten otomatis · Untuk jawaban khusus, lanjutkan ke WhatsApp." : "Automated assistant · Continue on WhatsApp for personal support."}</div>
          </motion.section>
        ) : null}
      </AnimatePresence>

      <motion.button type="button" className="auto-chatbot-trigger" onClick={() => setOpen((current) => !current)} whileTap={{ scale: .94 }} aria-label={open ? (isId ? "Tutup asisten chat" : "Close chat assistant") : (isId ? "Buka asisten chat" : "Open chat assistant")} aria-expanded={open}>
        {open ? <X size={21} /> : <MessageCircle size={21} />}
        {!open ? <span className="auto-chatbot-trigger-label">{isId ? "Chat" : "Chat"}</span> : null}
        {!open ? <span className="auto-chatbot-unread" /> : null}
      </motion.button>
    </div>
  );
}
