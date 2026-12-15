import * as userService from "./user.service.js";

export async function list(req, res) {
  const data = await userService.listUsers();
  res.json({ success: true, data });
}

export async function changeRole(req, res) {
  const data = await userService.updateRole(req.valid.params.id, req.valid.body.role, req.user);
  res.json({ success: true, message: `${data.name} is now ${data.role}`, data });
}
