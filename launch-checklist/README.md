# Team Launch Checklist

A small, dependency-free web app for tracking everything a team needs to do before and during a launch.

## Sections

- **Planning** — goals, dates, owners, risks
- **Content** — announcement, release notes, docs, assets
- **Approvals** — product, legal, security, support sign-off
- **Launch Day** — deploy, verify, announce, monitor

## Features

- Check items off; per-section counts and an overall progress bar update instantly
- Add your own tasks to any section, or remove ones you don't need
- Progress is saved in your browser's `localStorage`, so it survives a refresh
- **Export JSON** to share a checklist with a teammate, **Import JSON** to load theirs
- **Reset** restores the default task list

## Open it locally

Clone the repo, then pick either option.

```bash
git clone https://github.com/HY0630/hello02.git
cd hello02/launch-checklist
```

**Option 1 — open the file directly (simplest)**

```bash
open index.html        # macOS
xdg-open index.html    # Linux
start index.html       # Windows
```

**Option 2 — serve it over HTTP** (recommended if your browser restricts `file://` pages)

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>. Press `Ctrl+C` to stop the server.

Any static server works — for example `npx serve .` if you prefer Node.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell and toolbar |
| `app.js` | Checklist data, rendering, storage, import/export |
| `styles.css` | Styling and layout |

No build step and no dependencies — edit the files and refresh the page.

## Customizing the default checklist

Edit the `DEFAULT_SECTIONS` array at the top of `app.js` to change section titles,
descriptions, or the starter tasks. Click **Reset** in the app to pick up your new defaults
(this clears saved progress).
