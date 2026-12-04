export function formatEuro(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return `${amount.toLocaleString("bg-BG", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} €`;
}

// Цена без мерна единица: "от 110 €". С мерна единица: "22 € / колонка".
export function formatPrice(value, unit) {
  if (value === null || value === undefined || value === "" || Number(value) <= 0) {
    return "Цена по запитване";
  }
  return unit ? `${formatEuro(value)} / ${unit}` : `от ${formatEuro(value)}`;
}

// Множествено число за мерна единица: колонка → колонки.
export function pluralizeUnit(unit) {
  const label = (unit || "").trim();
  if (!label) return "";
  return /а$/.test(label) ? `${label.slice(0, -1)}и` : label;
}

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("bg-BG", { day: "2-digit", month: "long", year: "numeric" });
}

export function formatDateShort(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("bg-BG", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export const STATUS_META = {
  new: { label: "Нова заявка", tone: "gold" },
  pending: { label: "Очаква потвърждение", tone: "amber" },
  approved: { label: "Одобрена", tone: "green" },
  in_progress: { label: "В процес на изпълнение", tone: "blue" },
  completed: { label: "Завършена", tone: "green" },
  cancelled: { label: "Отказана", tone: "red" },
};

export const STATUS_OPTIONS = Object.entries(STATUS_META).map(([value, meta]) => ({
  value,
  label: meta.label,
}));

export function statusLabel(status) {
  return STATUS_META[status]?.label || "Нова заявка";
}