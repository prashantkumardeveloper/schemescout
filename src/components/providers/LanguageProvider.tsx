"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getTranslations, type Lang } from "@/lib/i18n/translations";

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: "success" | "error" | "info";
}

interface AppContextValue {
  lang: Lang;
  setLang: (next: Lang) => void;
  t: ReturnType<typeof getTranslations>;
  toast: (item: Omit<ToastItem, "id">) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({
  children,
  initialLang = "en",
}: {
  children: React.ReactNode;
  initialLang?: Lang;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const saved = window.localStorage.getItem("schemescout_lang");
    if (saved === "hi" || saved === "en") {
      setLangState(saved);
    }
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    window.localStorage.setItem("schemescout_lang", next);
    document.cookie = `schemescout_lang=${next}; path=/; max-age=31536000; samesite=lax`;
    fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ preferredLanguage: next }),
    }).catch(() => {});
  }, []);

  const toast = useCallback((item: Omit<ToastItem, "id">) => {
    const id = Math.random().toString(36).slice(2, 9);
    setToasts((prev) => [...prev, { ...item, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  return (
    <AppContext.Provider value={{ lang, setLang, t: getTranslations(lang), toast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2"
      >
        {toasts.map((item) => (
          <div
            key={item.id}
            className={`rounded-xl border px-4 py-3 shadow-lg backdrop-blur transition-all ${
              item.variant === "error"
                ? "border-red-200 bg-red-50 text-red-900"
                : item.variant === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                : "border-slate-200 bg-white text-slate-900"
            }`}
          >
            <p className="text-sm font-semibold">{item.title}</p>
            {item.description && (
              <p className="mt-0.5 text-xs opacity-85">{item.description}</p>
            )}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
