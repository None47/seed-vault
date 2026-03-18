"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { timeAgo } from "@/lib/utils";

type Notification = {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
};

export function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const [pulse, setPulse] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        if ((data.notifications || []).some((item: Notification) => !item.isRead)) {
          setPulse(true);
        }
        setNotifications(data.notifications || []);
      }
    };

    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const unread = notifications.filter((item) => !item.isRead).length;
  const markAllRead = async () => {
    await fetch("/api/notifications", { method: "PATCH" });
    setNotifications((current) => current.map((item) => ({ ...item, isRead: true })));
    setPulse(false);
  };

  return (
    <div className="relative" ref={rootRef}>
      <button
        className={`relative rounded-full border border-[color:var(--border)] bg-white px-3 py-2 ${pulse && unread ? "animate-pulse" : ""}`}
        onClick={() => setOpen((current) => !current)}
        type="button"
      >
        🔔
        {unread > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[10px] text-white">{unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-40 w-[360px] overflow-hidden rounded-2xl border border-[color:var(--border)] bg-white shadow-xl">
          <div className="mb-3 flex items-center justify-between">
            <p className="px-4 pt-4 font-medium">Notifications</p>
            <button className="px-4 pt-4 text-xs text-primary" onClick={markAllRead} type="button">
              Mark all read
            </button>
          </div>
          <div className="soft-scrollbar max-h-[400px] overflow-y-auto">
            {notifications.slice(0, 10).map((notification) => (
              <div key={notification.id} className="flex cursor-pointer gap-3 border-b border-[color:var(--border)] px-4 py-3 text-sm hover:bg-[var(--bg-alt)]">
                <span className="mt-0.5 text-base">{notification.title.toLowerCase().includes("kyc") ? "✅" : notification.title.toLowerCase().includes("order") ? "📦" : "⚠"}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{notification.title}</p>
                  <p className="mt-1 line-clamp-2 text-[var(--ink-muted)]">{notification.message}</p>
                  <p className="mt-1 text-xs text-[var(--ink-muted)]">{timeAgo(notification.createdAt)}</p>
                </div>
                {!notification.isRead ? <span className="mt-1 h-2 w-2 rounded-full bg-blue-500" /> : null}
              </div>
            ))}
            {notifications.length === 0 && <p className="px-4 py-6 text-sm text-[var(--ink-muted)]">No notifications yet</p>}
          </div>
          <Link className="block border-t border-[color:var(--border)] px-4 py-3 text-center text-sm font-medium text-[var(--primary)]" href="#">
            View all
          </Link>
        </div>
      )}
    </div>
  );
}
