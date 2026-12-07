"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import Image from "next/image";
import { MessageCircle, X } from "lucide-react";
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
  const whatsappLabel = phone
    ? settings.public_content.contact.whatsappCta[locale]
    : settings.public_content.contact.briefCta[locale];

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
            ? `Halo! Saya asisten ${settings.site_name}.\nAda yang ingin Anda ketahui tentang layanan website?`
            : `Hi! I'm the ${settings.site_name} assistant.\nWhat would you like to know about the website services?`,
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
        { href: "/chat", label: settings.public_content.contact.briefCta[locale] },
      );
    } else if (kind === "services") {
      const serviceSummary = settings.public_content.services.items
        .map((service) => `• ${service.title[locale]} — ${service.description[locale]}`)
        .join("\n");
      addAssistantMessage(
        serviceSummary || (isId ? "Daftar layanan sedang diperbarui. Silakan siapkan brief proyek agar kebutuhan Anda bisa dibahas." : "The service list is being updated. Prepare a project brief so we can discuss your requirements."),
        { href: "/#services", label: isId ? "Lihat layanan" : "Explore services" },
      );
    } else if (kind === "process") {
      const processSummary = settings.public_content.process.steps
        .map((step, index) => `${index + 1}. ${step.title[locale]} — ${step.description[locale]}`)
        .join("\n");
      addAssistantMessage(
        processSummary || (isId ? "Proses kerja akan dijelaskan saat konsultasi awal." : "The working process will be discussed during the first consultation."),
      );
    } else if (kind === "contact") {
      addAssistantMessage(
        phone
          ? (isId ? "Siap! Tekan tombol di bawah untuk melanjutkan percakapan melalui WhatsApp." : "Absolutely! Use the button below to continue the conversation on WhatsApp.")
          : (isId ? "Nomor WhatsApp belum diatur. Anda bisa menyiapkan brief proyek melalui formulir berikut." : "WhatsApp is not configured yet. You can prepare a project brief using the form below."),
        { href: whatsappHref, label: whatsappLabel, external: Boolean(phone) },
      );
    } else {
      addAssistantMessage(
        isId ? "Ceritakan kebutuhan singkat Anda. Saya siapkan formulir brief agar detail proyek lebih mudah dibahas." : "Tell me a little about your needs. I'll open a short project brief so we can discuss the details more easily.",
        { href: "/chat", label: settings.public_content.contact.briefCta[locale] },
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
          ? (phone ? "Terima kasih! Saya bisa bantu menjelaskan layanan dan proses pengerjaan. Pilih topik di bawah atau lanjutkan ke WhatsApp untuk membahas kebutuhan khusus Anda." : "Terima kasih! Saya bisa bantu menjelaskan layanan dan proses pengerjaan. Pilih topik di bawah atau siapkan brief proyek untuk dibahas lebih lanjut.")
          : (phone ? "Thanks! I can help with services and the project process. Choose a topic below or continue to WhatsApp to discuss your needs." : "Thanks! I can help with services and the project process. Choose a topic below or prepare a project brief to discuss your needs."),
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
              <span className="auto-chatbot-avatar" aria-hidden="true">
                <Image src="/images/gevora-assistant-avatar.svg" alt="" width={46} height={46} priority />
              </span>
              <span className="auto-chatbot-title">
                <strong>{isId ? `Asisten ${settings.site_name}` : `${settings.site_name} Assistant`}</strong>
                <small><i aria-hidden="true" />{isId ? "Asisten otomatis" : "Automated assistant"}</small>
              </span>
              <button type="button" className="auto-chatbot-close" onClick={() => setOpen(false)} aria-label={isId ? "Tutup chat" : "Close chat"}><X size={18} /></button>
            </header>

            <div className="auto-chatbot-messages" aria-live="polite">
              <div className="auto-chatbot-date">{isId ? "ASISTEN VIRTUAL" : "VIRTUAL ASSISTANT"}</div>
              {messages.map((message) => (
                <div className={`auto-chatbot-message-row ${message.from === "visitor" ? "is-visitor" : "is-assistant"}`} key={message.id}>
                  {message.from === "assistant" ? (
                    <Image
                      src="/images/gevora-assistant-avatar.svg"
                      alt=""
                      width={26}
                      height={26}
                      className="auto-chatbot-message-avatar"
                    />
                  ) : null}
                  <div className={`auto-chatbot-message ${message.from === "visitor" ? "is-visitor" : "is-assistant"}`}>
                    <p>{message.text}</p>
                    {message.link ? (
                      message.link.external ? <a href={message.link.href} target="_blank" rel="noreferrer" className="auto-chatbot-link">{message.link.label}</a>
                        : <Link href={message.link.href} className="auto-chatbot-link">{message.link.label}</Link>
                    ) : null}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="auto-chatbot-quick-replies">
              {quickReplies.map((reply) => <button type="button" key={reply.kind} onClick={() => answer(reply.kind)}>{reply.label}</button>)}
              <button type="button" onClick={() => answer("brief")}>{isId ? "Mulai proyek" : "Start a project"}</button>
            </div>

            <form className="auto-chatbot-input" onSubmit={submit}>
              <input
                ref={inputRef}
                type="text"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder={isId ? "Tulis pertanyaan..." : "Type a question..."}
                maxLength={350}
                autoComplete="off"
                aria-label={isId ? "Tulis pertanyaan" : "Type a question"}
              />
              <button type="submit" className="auto-chatbot-send" disabled={!draft.trim()} aria-label={isId ? "Kirim pesan" : "Send message"}>
                <span>{isId ? "Kirim" : "Send"}</span>
              </button>
            </form>
            <div className="auto-chatbot-disclaimer">{isId ? "Asisten otomatis · Untuk jawaban khusus, lanjutkan ke WhatsApp." : "Automated assistant · Continue on WhatsApp for personal support."}</div>
          </motion.section>
        ) : null}
      </AnimatePresence>

      <motion.button type="button" className="auto-chatbot-trigger" onClick={() => setOpen((current) => !current)} whileTap={{ scale: .94 }} aria-label={open ? (isId ? "Tutup asisten chat" : "Close chat assistant") : (isId ? "Buka asisten chat" : "Open chat assistant")} aria-expanded={open}>
        {open ? <X size={21} /> : <MessageCircle size={21} />}
        {!open ? <span className="auto-chatbot-trigger-label">{isId ? "Chat" : "Chat"}</span> : null}
      </motion.button>
    </div>
  );
}
