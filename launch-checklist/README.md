# Team Launch Checklist

A small, dependency-free web app for tracking a product or feature launch across four sections:

- **Planning** — dates, goals, owners, scope
- **Content** — blog, release notes, social, docs, email
- **Approvals** — product, legal, brand, security, support, exec go/no-go
- **Launch Day** — deploy, verify, publish, monitor, recap

## Features

- Check off tasks with live per-section and overall progress
- Add your own tasks to any section, or remove ones you don't need
- Progress saves automatically to your browser's `localStorage`
- **Export JSON** downloads the full checklist state to share or archive
- **Reset** restores the default task list

## How to open it locally

### Option 1 — just open the file

Clone the repo and open `launch-checklist/index.html` in your browser.

```bash
git clone https://github.com/HY0630/hello02.git
cd hello02
open launch-checklist/index.html        # macOS
# xdg-open launch-checklist/index.html  # Linux
# start launch-checklist\index.html     # Windows
```

That's it — there is no build step, no install, and no dependencies.

### Option 2 — run a local web server

Some browsers restrict features on `file://` URLs, so a tiny static server is a safer bet:

```bash
cd hello02/launch-checklist

# Python 3
python3 -m http.server 8000

# or Node.js
npx serve .
```

Then visit http://localhost:8000 in your browser.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and script/style includes |
| `styles.css` | All styling |
| `app.js` | Default checklist data, rendering, storage, export |

## Customizing the default checklist

Edit the `DEFAULT_SECTIONS` array at the top of `app.js` to change section titles,
descriptions, or the starting tasks. Click **Reset** in the app afterwards to load
your new defaults (the app keeps saved state until you reset).

## Data and privacy

Everything stays in your browser. There is no backend, no network calls, and no
analytics — clearing site data for the page removes your checklist.
