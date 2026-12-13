const INR_NUMBER_FORMATTER = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatPrice(amount: number | string): string {
  const numeric = Number(amount);
  const safe = Number.isFinite(numeric) ? numeric : 0;
  const absFormatted = INR_NUMBER_FORMATTER.format(Math.abs(safe));
  return safe < 0 ? `-₹${absFormatted}` : `₹${absFormatted}`;
}

export function formatConciseDate(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const sameYear = date.getFullYear() === now.getFullYear();

  const datePart = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  }).format(date);

  const timePart = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);

  return `${datePart} · ${timePart}`;
}
