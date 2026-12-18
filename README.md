# HarvestLink Board

**Local Farmgate Price & Post-Harvest Spoilage Reducer.** CS3139 Web Technologies project (Question 2).

*This same README is in both repositories (frontend and backend).*

## Project overview

Smallholder farmers and traders in Ghana often lack price information and lose produce to spoilage.
HarvestLink Board lets farmers post what they are selling, with price, quantity, market and freshness. Buyers
can search and filter listings, send reservation inquiries and track the answer. A learning hub shares
practical post-harvest guides, and admins keep the data accurate.

Three roles:
- **Farmer / seller:** posts and manages listings, answers inquiries from an inbox.
- **Buyer / trader:** browses and filters listings, sends inquiries, tracks them as Pending, Accepted or Declined.
- **Admin:** moderates listings, manages guides, sees summary counts.

Extra features beyond the brief: automatic stock tracking (stock falls when a seller accepts an inquiry,
listings flip to Sold Out at zero, low-stock warnings) and a layout that works on phones, tablets and desktops.

Design choices are explained in [DECISIONS.md](DECISIONS.md).

## Deployment links

| Part | Host | Link |
|---|---|---|
| Frontend | GitHub Pages | `TODO` |
| Backend API | Render | `TODO` |
| Frontend repo | GitHub | `TODO` |
| Backend repo | GitHub | `TODO` |

The Render free plan sleeps when idle, so **the first request can take 30 to 60 seconds**. Open the backend
link's `/health` page first to wake it, then use the frontend.

## Login details

| Role | Email | Password |
|---|---|---|
| Admin | `TODO` | `TODO` |
| Farmer | `TODO` | `TODO` |
| Buyer | `TODO` | `TODO` |

These are demo accounts for marking. You can also register new farmer and buyer accounts.

## Feature checklist

### 1. Accounts
- ✅ Registration and login
- ✅ Distinct roles (farmer, buyer, admin)
- ✅ Profile showing region, role and contact / preferred market
- ✅ Users can update their profile

### 2. Produce and price listings
- ✅ Farmers post listings: produce name and variety, quantity, unit price, market / location
- ✅ Freshness status: Fresh Harvest, Sell Soon / Perishable, Sold Out, plus an availability window
- ✅ Search and filter by produce type, location / market and freshness (also price range and sorting)

### 3. Buyer inquiries and learning hub
- ✅ Logged-in buyers send an inquiry on a listing and track Pending, Accepted or Declined
- ✅ Post-harvest and storage guide (drying, crate handling, storage conditions, reducing spoilage)
- ✅ Guide search and filter by crop or topic

### 4. Admin oversight and market summary
- ❌ Admins review, edit or remove inaccurate listings
- ❌ Admins add or update guides
- ❌ Summary counts: active listings, inquiries placed, users by role

### Extras
- ✅ Automatic stock tracking and low-stock warnings
- ✅ Responsive layout for phone, tablet and desktop

### Deployment
- ❌ Backend on Render
- ❌ Frontend on GitHub Pages

*(Update every ❌ to ✅ as each part is finished and tested on the live site.)*

## Tech stack

- Frontend: HTML, CSS and JavaScript (ES modules, no framework)
- Backend: Node.js, Express
- Database: PostgreSQL
- Auth: bcrypt password hashing, JSON Web Tokens

## Installation (run locally)

You need Node.js 20 or newer, Git and PostgreSQL.

### Backend

```bash
git clone <backend-repo-url>
cd <backend-folder>
npm install
```

1. Copy `.env.example` to `.env` and fill it in:

```
PORT=3000
DATABASE_URL=postgres://postgres:YOUR_PASSWORD@localhost:5432/harvestlink
JWT_SECRET=a-long-random-string
CLIENT_ORIGIN=http://127.0.0.1:5500,http://localhost:5500
```

2. Create the database, then load the tables and starter guides:

```bash
psql -U postgres -c "CREATE DATABASE harvestlink;"
psql -U postgres -d harvestlink -f sql/schema.sql
psql -U postgres -d harvestlink -f sql/seed_guides.sql
```

3. Create an admin account:

```bash
node scripts/createAdmin.js "postgres://postgres:YOUR_PASSWORD@localhost:5432/harvestlink" admin@example.com "ChangeMe123" "Admin"
```

4. Start the server with `npm run dev`. Check `http://localhost:3000/health`.

### Frontend

```bash
git clone <frontend-repo-url>
cd <frontend-folder>
```

Open the folder in VS Code and run `login.html` or `listings.html` with the **Live Server** extension. The
page address must match `CLIENT_ORIGIN` in the backend `.env`. The backend address is set in one place,
`js/config.js`.

## Sample data and limits

- Demo listings, prices and inquiries are **sample data**, not real market prices.
- The Render free database expires about 30 days after it was created (see DECISIONS.md for the date).
- Photo uploads are not included (see DECISIONS.md).

## AI Accountability & Attribution Log

I used **Claude (Anthropic)** as an assistant. I am responsible for every line I submit. The full log with
details is in [AI_LOG.md](AI_LOG.md). Summary:

| Task | AI tool | What I changed or verified myself |
|---|---|---|
| Planning and choosing a question | Claude | I chose the question and added the automatic stock idea. |
| Database schema | Claude | Ran it, checked the tables and read every constraint. |
| Accounts, listings and inquiry APIs | Claude | Tested every endpoint, including permission and ownership checks. |
| Debugging | Claude | Fixed a misplaced folder, a mixed-up file and route order myself. |
| Frontend pages and responsive styling | Claude | `TODO: describe what you tested and changed.` |
| Guide text | Claude | `TODO: describe how you checked it against sources.` |
| Admin dashboard | Claude | `TODO` |

### Personal reflection

`TODO: write 2 to 3 sentences in your own words about a bug or design choice you resolved yourself.`

## Author

`TODO: your name and student number` · Academic City University · CS3139 Web Technologies, 2026/2027