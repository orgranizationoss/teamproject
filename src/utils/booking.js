export function clampQuantity(quantity, availableTickets) {
  const maximum = Math.max(0, Number(availableTickets) || 0);

  if (maximum === 0) {
    return 0;
  }

  const numericQuantity = Number(quantity);
  const safeQuantity = Number.isFinite(numericQuantity) ? numericQuantity : 1;

  return Math.min(Math.max(Math.trunc(safeQuantity), 1), maximum);
}

export function calculateTotal(unitPrice, quantity) {
  const numericPrice = Number(unitPrice);
  const numericQuantity = Number(quantity);

  if (
    !Number.isFinite(numericPrice) ||
    !Number.isFinite(numericQuantity) ||
    numericPrice < 0 ||
    numericQuantity < 0
  ) {
    return 0;
  }

  return numericPrice * numericQuantity;
}

export function formatCurrency(amount) {
  const safeAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;

  return new Intl.NumberFormat("ko-KR", {
    style: "currency",
    currency: "KRW",
    maximumFractionDigits: 0,
  }).format(safeAmount);
}
