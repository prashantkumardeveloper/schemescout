"use client";

import { useState } from "react";
import { Bot, Send, Sparkles } from "lucide-react";
import { useApp } from "@/components/providers/LanguageProvider";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";

interface Message {
  role: "user" | "assistant";
  content: string;
  mode?: string;
}

export function AssistantPanel({
  schemeId,
  schemeName,
  householdId,
  isAuthenticated,
}: {
  schemeId?: string;
  schemeName?: string;
  householdId?: string;
  isAuthenticated: boolean;
}) {
  const { lang } = useApp();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        lang === "hi"
          ? `नमस्ते! मैं SchemeScout सहायक हूँ। ${
              schemeName
                ? `आप "${schemeName}" के नियम, लाभ या आवश्यक दस्तावेज़ों के बारे में पूछ सकते हैं।`
                : "सरकारी योजनाओं, दस्तावेज़ों या पात्रता के बारे में कोई भी प्रश्न पूछें।"
            }`
          : `Hello! I am SchemeScout Assistant. ${
              schemeName
                ? `Ask me anything about "${schemeName}", its guidelines, or required documents.`
                : "Ask me to explain any scheme, required documents, or eligibility criteria in English or Hindi."
            }`,
      mode: "ready",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendQuestion(questionText?: string) {
    const q = (questionText ?? input).trim();
    if (!q || loading) return;

    setError(null);
    setMessages((prev) => [...prev, { role: "user", content: q }]);
    if (!questionText) setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: q,
          language: lang,
          schemeId: schemeId ?? null,
          householdId: householdId ?? null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Assistant request failed.");
      } else {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.reply, mode: data.mode },
        ]);
      }
    } catch {
      setError("Network error while reaching SchemeScout Assistant.");
    } finally {
      setLoading(false);
    }
  }

  const quickPrompts =
    lang === "hi"
      ? [
          "इस योजना के मुख्य लाभ सरल भाषा में समझाएं",
          "कौन से दस्तावेज़ जरूरी हैं और कहाँ से बनवाएं?",
          "पात्रता नियम कैसे जांचे जाते हैं?",
        ]
      : [
          "Summarize this scheme in simple language",
          "What documents are required and where do I obtain them?",
          "How does deterministic eligibility work?",
        ];

  return (
    <Card className="flex flex-col overflow-hidden border-slate-200">
      <div className="flex items-center justify-between border-b border-slate-200 bg-[#0F2942] px-5 py-3.5 text-white">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold">SchemeScout Assistant</h3>
            <p className="text-[11px] text-slate-300">
              {lang === "hi"
                ? "सरल हिंदी और अंग्रेज़ी योजना मार्गदर्शक"
                : "Bilingual Scheme Explainer (Never overrides rules)"}
            </p>
          </div>
        </div>
        <Badge variant="success" className="bg-emerald-500/20 text-emerald-200 border-emerald-400/30">
          <Sparkles className="h-3 w-3" />
          {lang === "hi" ? "हिंदी / EN" : "EN / हिंदी"}
        </Badge>
      </div>

      {!isAuthenticated ? (
        <div className="p-6 text-center text-sm text-slate-600">
          Please{" "}
          <a href="/login" className="font-semibold text-[#059669] underline">
            sign in
          </a>{" "}
          to chat with SchemeScout Assistant about your household eligibility and scheme guidelines.
        </div>
      ) : (
        <>
          <div className="max-h-96 space-y-3 overflow-y-auto bg-slate-50/70 p-4">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[#0F2942] text-white"
                      : "border border-slate-200 bg-white text-slate-800 shadow-xs"
                  }`}
                >
                  {msg.content}
                  {msg.mode && msg.mode !== "ready" && (
                    <span className="mt-1.5 block text-[10px] uppercase tracking-wider text-slate-400">
                      Mode: {msg.mode}
                    </span>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-500">
                  Thinking...
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 bg-white p-3">
            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {quickPrompts.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => sendQuestion(p)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-[#059669] hover:bg-emerald-50"
                >
                  {p}
                </button>
              ))}
            </div>
            {error && <p className="mb-2 text-xs text-red-600">{error}</p>}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuestion();
              }}
              className="flex gap-2"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  lang === "hi"
                    ? "अपना प्रश्न हिंदी या अंग्रेज़ी में लिखें..."
                    : "Ask a question in English or Hindi..."
                }
              />
              <Button type="submit" variant="secondary" disabled={loading || !input.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </>
      )}
    </Card>
  );
}
