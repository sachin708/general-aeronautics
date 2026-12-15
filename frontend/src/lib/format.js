const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

// The API returns decimals as strings, e.g. "899.99".
export const formatMoney = (value) => currency.format(Number(value ?? 0));

export const formatDate = (value) =>
  new Date(value).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });

export const isLowStock = (product) => product.quantity < product.lowStockThreshold;
