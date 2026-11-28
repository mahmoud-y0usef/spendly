export const CATEGORIES = ["Food", "Transport", "Bills", "Fun", "Health", "Other"];

export function totalOf(items) {
  return Math.round(items.reduce((s, i) => s + Number(i.amount), 0) * 100) / 100;
}

export function byCategory(items) {
  const out = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
  for (const i of items) out[i.category] = (out[i.category] ?? 0) + Number(i.amount);
  for (const k of Object.keys(out)) out[k] = Math.round(out[k] * 100) / 100;
  return out;
}

export function byMonth(items) {
  const out = {};
  for (const i of items) {
    const key = i.date.slice(0, 7);
    out[key] = Math.round(((out[key] ?? 0) + Number(i.amount)) * 100) / 100;
  }
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
}

export function validate({ title, amount, category, date }) {
  if (!title || !title.trim()) return "Title is required";
  const n = Number(amount);
  if (!Number.isFinite(n) || n <= 0) return "Amount must be a positive number";
  if (!CATEGORIES.includes(category)) return "Unknown category";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) return "Date is required";
  return null;
}

export function toCSV(items) {
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = items.map((i) => [i.date, i.title, i.category, i.amount].map(esc).join(","));
  return ["date,title,category,amount", ...rows].join("\n");
}
