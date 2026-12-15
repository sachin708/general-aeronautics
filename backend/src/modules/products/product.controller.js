import * as productService from "./product.service.js";

export async function list(req, res) {
  const { products, meta } = await productService.listProducts(req.valid.query);
  res.json({ success: true, data: products, meta });
}

export async function categories(req, res) {
  const data = await productService.listCategories();
  res.json({ success: true, data });
}

export async function getOne(req, res) {
  const data = await productService.getProduct(req.valid.params.id);
  res.json({ success: true, data });
}

export async function create(req, res) {
  const data = await productService.createProduct(req.valid.body);
  res.status(201).json({ success: true, message: "Product created", data });
}

export async function update(req, res) {
  const data = await productService.updateProduct(req.valid.params.id, req.valid.body);
  res.json({ success: true, message: "Product updated", data });
}

export async function remove(req, res) {
  await productService.deleteProduct(req.valid.params.id);
  res.json({ success: true, message: "Product deleted" });
}
