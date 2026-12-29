# AI Customer Complaint Triage & Routing System

A **100% static HTML, CSS, and vanilla JavaScript** web application with a sleek **navy blue & black** theme.

- **No Flask, no Python, no backend server, no Docker, no API keys needed.**
- Works directly by opening `index.html` in any browser OR deploying straight to **GitHub Pages** in seconds!

## File Structure

```text
complaint-triage-system/
├── index.html          # Main entry point (hash-routed single-page app)
├── style.css           # Responsive navy blue & black theme
├── js/
│   ├── ml_engine.js    # In-browser TF-IDF + Naive Bayes NLP triage, priority rules, routing & draft replies
│   ├── storage.js      # Browser localStorage database, demo accounts & 5 seeded tickets
│   └── app.js          # Login/Register, Customer Portal, Admin Dashboard & Ticket Detail UI
├── .nojekyll           # Ensures GitHub Pages serves files directly
├── .gitignore
└── README.md
```

## Run Locally (Two Easy Options)
1. Double-click **`index.html`** — it runs immediately in Chrome/Edge/Firefox!
2. Or use **VS Code Live Server** (`Right-click index.html → Open with Live Server`).

## Demo Accounts (Shown on Login Screen)

| Role | Email | Password |
| --- | --- | --- |
| Customer | `customer@demo.com` | `1234` |
| Admin / Support Agent | `admin@demo.com` | `admin123` |

## Deploy Free on GitHub Pages (30 Seconds)
1. Create a new repository on **GitHub**.
2. Upload all files from this folder (including `index.html`, `style.css`, `.nojekyll`, and the `js/` folder) — **or** push with Git:
   ```powershell
   git init
   git add .
   git commit -m "Deploy static HTML/CSS/JS complaint triage app"
   git branch -M main
   git remote add origin https://github.com/<YOUR-USERNAME>/<YOUR-REPO>.git
   git push -u origin main
   ```
3. On GitHub, go to **Settings → Pages**.
4. Under **Source**, choose **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.
5. After ~1 minute, your live URL will appear at:
   `https://<YOUR-USERNAME>.github.io/<YOUR-REPO>/`

## Features
- **Role-Based Login & Customer Registration** (stored in `localStorage`)
- **Customer Portal** with 3 clickable *"Try Sample Complaint"* buttons, live in-browser AI Triage Preview, and *"My Submitted Tickets"* tracker
- **Client-Side NLP Classification** across 5 categories (`Payment Issue`, `Damaged Product`, `Refund Request`, `Technical Issue`, `General Inquiry`) trained in-memory on 60 labeled complaints
- **Priority Detection** (`High`, `Medium`, `Low`) with red/amber/green badges and keyword signal explanation
- **Automatic Department Routing & Manual Reassignment** (`Finance`, `Quality & Logistics`, `Billing & Refunds`, `Tech Support`, `Customer Care`)
- **Auto Draft Reply Generation** — edit and click **Approve & Send Reply** to publish directly to the customer view
- **Admin Dashboard** with KPI cards, multi-filter bar, and **Reset Demo Data** button
