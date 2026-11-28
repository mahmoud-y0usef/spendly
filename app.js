import { CATEGORIES, totalOf, byCategory, byMonth, validate, toCSV } from "./logic.js";

const KEY = "spendly.items.v1";
const COLORS = ["#7c5cff", "#27d3a2", "#ffb84d", "#ff6b81", "#4dabf7", "#a0a8b8"];
const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

let items = JSON.parse(localStorage.getItem(KEY) || "[]");
const save = () => localStorage.setItem(KEY, JSON.stringify(items));

const form = $("form");
form.category.innerHTML = CATEGORIES.map((c) => `<option>${c}</option>`).join("");
form.date.value = new Date().toISOString().slice(0, 10);

function drawDonut(data) {
  const c = $("donut"), g = c.getContext("2d"), total = Object.values(data).reduce((a, b) => a + b, 0);
  g.clearRect(0, 0, c.width, c.height);
  const cx = c.width / 2, cy = c.height / 2, r = 100;
  g.lineWidth = 36;
  if (!total) { g.strokeStyle = "#262c36"; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke(); return; }
  let a = -Math.PI / 2;
  Object.values(data).forEach((v, i) => {
    if (!v) return;
    const s = (v / total) * Math.PI * 2;
    g.strokeStyle = COLORS[i % COLORS.length];
    g.beginPath(); g.arc(cx, cy, r, a, a + s - 0.03); g.stroke();
    a += s;
  });
}

function drawBars(data) {
  const c = $("bars"), g = c.getContext("2d");
  g.clearRect(0, 0, c.width, c.height);
  const keys = Object.keys(data).slice(-6), max = Math.max(1, ...keys.map((k) => data[k]));
  const w = c.width / Math.max(keys.length, 1);
  g.font = "13px system-ui"; g.textAlign = "center";
  keys.forEach((k, i) => {
    const h = (data[k] / max) * (c.height - 56), x = i * w + w * 0.2, bw = w * 0.6, y = c.height - 28 - h;
    const grad = g.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, "#7c5cff"); grad.addColorStop(1, "#27d3a2");
    g.fillStyle = grad; g.beginPath(); g.roundRect(x, y, bw, h, 6); g.fill();
    g.fillStyle = "#8b95a5"; g.fillText(k.slice(2), x + bw / 2, c.height - 8);
    g.fillStyle = "#e8ecf1"; g.fillText(Math.round(data[k]), x + bw / 2, y - 6);
  });
}

function render() {
  const cats = byCategory(items);
  $("total").textContent = fmt(totalOf(items));
  $("count").textContent = items.length;
  const top = Object.entries(cats).sort((a, b) => b[1] - a[1])[0];
  $("top").textContent = top && top[1] > 0 ? top[0] : "-";
  $("legend").innerHTML = Object.entries(cats).map(([k, v], i) =>
    `<li><i style="background:${COLORS[i % COLORS.length]}"></i>${k} <b>${fmt(v)}</b></li>`).join("");
  drawDonut(cats);
  drawBars(byMonth(items));
  const sorted = [...items].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30);
  $("list").innerHTML = sorted.map((i) =>
    `<li><div>${i.title.replace(/[<>&]/g, "")}<small>${i.category} · ${i.date}</small></div>` +
    `<div>${fmt(i.amount)}<button data-id="${i.id}" aria-label="Delete">x</button></div></li>`).join("")
    || `<li><small>No expenses yet.</small></li>`;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const v = Object.fromEntries(new FormData(form));
  const err = validate(v);
  $("error").textContent = err || "";
  if (err) return;
  items.push({ id: crypto.randomUUID(), title: v.title.trim(), amount: Number(v.amount), category: v.category, date: v.date });
  save(); form.title.value = ""; form.amount.value = ""; render();
});

$("list").addEventListener("click", (e) => {
  const id = e.target.dataset.id;
  if (!id) return;
  items = items.filter((i) => i.id !== id); save(); render();
});

$("demo").addEventListener("click", () => {
  const seed = [
    ["Groceries", 86.4, "Food", "2026-09-04"], ["Metro card", 24, "Transport", "2026-09-09"], ["Internet", 39.9, "Bills", "2026-09-12"],
    ["Cinema", 18, "Fun", "2026-09-20"], ["Dinner out", 54.2, "Food", "2026-10-02"], ["Pharmacy", 21.5, "Health", "2026-10-07"],
    ["Electricity", 62, "Bills", "2026-10-11"], ["Taxi", 15.75, "Transport", "2026-10-18"], ["Concert", 70, "Fun", "2026-10-25"],
    ["Groceries", 98.1, "Food", "2026-11-03"], ["Gym", 30, "Health", "2026-11-05"], ["Phone plan", 22, "Bills", "2026-11-08"],
    ["Books", 35.6, "Other", "2026-11-12"], ["Lunch", 12.4, "Food", "2026-11-15"], ["Bus pass", 28, "Transport", "2026-11-20"],
  ];
  items = seed.map(([title, amount, category, date]) => ({ id: crypto.randomUUID(), title, amount, category, date }));
  save(); render();
});

$("export").addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([toCSV(items)], { type: "text/csv" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "spendly.csv" });
  a.click(); URL.revokeObjectURL(url);
});

if (new URLSearchParams(location.search).has("demo") && !items.length) $("demo").click();
render();
