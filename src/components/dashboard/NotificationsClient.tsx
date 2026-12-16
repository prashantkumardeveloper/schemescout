"use client";

import Link from "next/link";
import { useState } from "react";
import { Bell, CheckCheck, Mail } from "lucide-react";
import { useApp } from "@/components/providers/LanguageProvider";
import { Badge, Button, Card, EmptyState } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  titleHi: string;
  message: string;
  messageHi: string;
  isRead: boolean;
  actionUrl: string | null;
  createdAt: string;
}

export function NotificationsClient({
  initialNotifications,
}: {
  initialNotifications: NotificationItem[];
}) {
  const { lang, toast } = useApp();
  const [notifications, setNotifications] = useState(initialNotifications);

  async function markAllRead() {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAllRead: true }),
    });
    if (res.ok) {
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast({ title: "All notifications marked as read", variant: "success" });
    }
  }

  async function markOneRead(id: string) {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notificationId: id }),
    });
    if (res.ok) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2942]">Notifications &amp; Alerts</h1>
          <p className="mt-1 text-sm text-slate-600">
            Deadlines, missing document reminders, renewal alerts, and newly eligible schemes after rule updates.
          </p>
        </div>
        {notifications.some((n) => !n.isRead) && (
          <Button variant="outline" size="sm" onClick={markAllRead}>
            <CheckCheck className="h-4 w-4 text-[#059669]" />
            Mark All Read
          </Button>
        )}
      </div>

      <Card className="flex items-center gap-3 border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-600">
        <Mail className="h-4 w-4 shrink-0 text-[#059669]" />
        <span>
          <strong>Delivery Channels:</strong> In-app notifications are active immediately. Email
          alert architecture (Resend / SMTP outbox) and Web Push hooks are configured for activation
          via environment variables. SMS/WhatsApp delivery is not enabled.
        </span>
      </Card>

      {notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="You're all caught up"
          description="Alerts for deadlines, missing certificates, and rule updates will appear here."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Card
              key={n.id}
              className={`p-5 transition-colors ${
                n.isRead ? "bg-white" : "border-emerald-200 bg-emerald-50/30"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant={n.isRead ? "neutral" : "success"}>
                      {n.type.replaceAll("_", " ")}
                    </Badge>
                    <span className="text-xs text-slate-400">{formatDate(n.createdAt)}</span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-[#0F2942]">
                    {lang === "hi" ? n.titleHi : n.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {lang === "hi" ? n.messageHi : n.message}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {n.actionUrl && (
                    <Link href={n.actionUrl}>
                      <Button variant="outline" size="sm">
                        Open
                      </Button>
                    </Link>
                  )}
                  {!n.isRead && (
                    <Button variant="ghost" size="sm" onClick={() => markOneRead(n.id)}>
                      Mark read
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
