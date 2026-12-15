import * as dashboardService from "./dashboard.service.js";

export async function summary(req, res) {
  const data = await dashboardService.getSummary();
  res.json({ success: true, data });
}
