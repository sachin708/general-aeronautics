import * as authService from "./auth.service.js";

export async function register(req, res) {
  const data = await authService.register(req.valid.body);
  res.status(201).json({ success: true, message: "Account created", data });
}

export async function login(req, res) {
  const data = await authService.login(req.valid.body);
  res.json({ success: true, message: "Logged in", data });
}

export function me(req, res) {
  res.json({ success: true, data: { user: req.user } });
}
