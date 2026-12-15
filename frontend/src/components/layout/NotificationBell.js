"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { formatDate } from "@/lib/format";
import { notificationService } from "@/services";

// Bell icon in the header. Shows low-stock alerts and refreshes every 30 seconds.
export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);
  const unread = notifications.filter((n) => !n.isRead);

  useEffect(() => {
    async function load() {
      try {
        const { data } = await notificationService.list();
        setNotifications(data);
      } catch {
        // The bell is non-essential, so a failed refresh is ignored.
      }
    }
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);

  // Close the popup when the user clicks anywhere outside it, or presses Escape.
  useEffect(() => {
    if (!open) return;

    const closeOnOutsideClick = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  async function markAllRead() {
    await notificationService.markAllRead();
    setNotifications((current) => current.map((n) => ({ ...n, isRead: true })));
  }

  return (
    <div className="relative" ref={wrapperRef}>
      <button
        onClick={() => setOpen(!open)}
        className="relative rounded-full p-2.5 text-slate-500 hover:bg-slate-100"
        aria-label="Notifications"
      >
        <Icon name="bell" />
        {unread.length > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
            {unread.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-40 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <span className="text-sm font-semibold">Low stock alerts</span>
            {unread.length > 0 && (
              <button onClick={markAllRead} className="text-xs font-medium text-brand-600 hover:underline">
                Mark all read
              </button>
            )}
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {notifications.length === 0 && <li className="px-4 py-8 text-center text-sm text-slate-400">All stocked up!</li>}
            {notifications.map((n) => (
              <li key={n.id} className={`border-b border-slate-50 px-4 py-3 text-sm ${n.isRead ? "text-slate-400" : "bg-amber-50/50 text-slate-700"}`}>
                <p>{n.message}</p>
                <p className="mt-0.5 text-xs text-slate-400">{formatDate(n.createdAt)}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
