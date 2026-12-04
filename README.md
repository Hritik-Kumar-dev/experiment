# Simple Calculator

A clean, responsive calculator built with **HTML, CSS, and JavaScript** — no frameworks or dependencies.

## Features

- Addition, subtraction, multiplication, and division
- Decimal numbers, percentages, and sign toggle
- Clear, chained calculations, and repeated equals
- Keyboard support
- Accessible buttons and live result display
- Responsive dark interface
- Safe calculation logic without `eval()`

## Run locally

Open `index.html` in your browser, or use VS Code's Live Server extension.

To serve it with Python instead:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `0`–`9`, `.` | Enter numbers |
| `+`, `-`, `*`, `/` | Choose an operator |
| `Enter` or `=` | Calculate |
| `Esc`, `Delete`, or `C` | Clear |
| `%` | Percentage |
| `Backspace` | Delete the last digit |

## Files

- `index.html` — Calculator structure
- `styles.css` — Layout, colors, and responsive design
- `script.js` — Calculator behavior and keyboard support

Created with Eva.
