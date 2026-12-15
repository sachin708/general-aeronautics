import * as orderService from "./order.service.js";

export async function create(req, res) {
  const data = await orderService.createOrder(req.valid.body, req.user.id);
  res.status(201).json({ success: true, message: "Order placed", data });
}

export async function list(req, res) {
  const { orders, meta } = await orderService.listOrders(req.valid.query, req.user);
  res.json({ success: true, data: orders, meta });
}

export async function getOne(req, res) {
  const data = await orderService.getOrder(req.valid.params.id, req.user);
  res.json({ success: true, data });
}

export async function complete(req, res) {
  const data = await orderService.completeOrder(req.valid.params.id, req.user);
  res.json({ success: true, message: "Order completed", data });
}

export async function cancel(req, res) {
  const data = await orderService.cancelOrder(req.valid.params.id, req.user);
  res.json({ success: true, message: "Order cancelled and stock restored", data });
}
