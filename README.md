# Spendly

A zero-dependency expense tracker dashboard. Add expenses, see them by category and by month on canvas charts, export to CSV. Data stays in your browser (localStorage).

**Live demo:** https://mahmoud-y0usef.github.io/spendly/ (add `?demo` to the URL to load sample data)

## Screenshots

| Desktop | Phone |
|---|---|
| ![Desktop](screenshot-desktop.png) | ![Phone](screenshot-mobile.png) |

## Stack

Plain HTML, CSS and JavaScript (ES modules). Charts are drawn with the Canvas API, no libraries. Business logic lives in `logic.js` and is covered by tests using Node's built-in test runner.

## Features

- Add and delete expenses with validation
- Donut chart by category and bar chart by month
- Totals, entry count and top category
- CSV export
- Responsive layout for desktop and phone

## Run it

```bash
npm start      # serves on http://localhost:8080
npm test       # runs the logic tests (Node 20+)
```

## Files

- `index.html`, `style.css`, `app.js`: the UI
- `logic.js`: totals, grouping, validation, CSV (pure functions)
- `logic.test.js`: tests
