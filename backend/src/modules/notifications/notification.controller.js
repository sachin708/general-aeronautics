import * as notificationService from "./notification.service.js";

export async function list(req, res) {
  const data = await notificationService.listNotifications({
    unreadOnly: req.query.unread === "true",
  });
  res.json({ success: true, data });
}

export async function markRead(req, res) {
  const data = await notificationService.markAsRead(req.valid.params.id);
  res.json({ success: true, data });
}

export async function markAllRead(req, res) {
  await notificationService.markAllAsRead();
  res.json({ success: true, message: "All notifications marked as read" });
}
