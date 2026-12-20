# HarvestLink Board

**Local Farmgate Price & Post-Harvest Spoilage Reducer.** CS3139 Web Technologies, Question 2.

*This same README is in both repositories (frontend and backend).*

## Project overview

Smallholder farmers and traders in Ghana often lack price information and lose produce to spoilage.
HarvestLink Board lets farmers post what they are selling, with price, quantity, market and freshness. Buyers
search and filter the listings, send reservation inquiries and track the answer. A learning hub shares practical
post-harvest guides, and admins keep the data accurate.

Three roles:
- **Farmer / seller:** posts and manages listings, sees stock levels, answers inquiries from an inbox.
- **Buyer / trader:** browses and filters listings, sends inquiries, edits or withdraws them while pending, and tracks them as Pending, Accepted or Declined.
- **Admin:** reviews, edits and removes listings, manages the guides, and sees summary counts.

Beyond the brief: **automatic stock tracking** (stock drops when a seller accepts an inquiry, listings become
Sold Out at zero, low-stock warnings and progress bars), an inbox badge that flags new requests and answers,
and a layout built for phones, tablets and desktops.

Design choices are explained in [Decisions.md](Decisions.md), and the test checklist is in [TESTING.md](TESTING.md).

## Deployment links

| Part | Host | Link |
|---|---|---|
| Frontend (live site) | GitHub Pages | `TODO` |
| Backend API | Render | `TODO` |
| Database | `TODO: Render PostgreSQL or Neon` | not public |
| Frontend repository | GitHub | `TODO` |
| Backend repository | GitHub | `TODO` |

The Render free plan sleeps when idle, so **the first request can take 30 to 60 seconds**. If the site seems
stuck, open the backend link followed by `/health` once to wake it, then reload the site.

## Login details

| Role | Email | Password |
|---|---|---|
| Admin | `admin@harvestlink.test` | `TODO` |
| Farmer | `farmer@harvestlink.test` | `HarvestDemo1` |
| Farmer (second) | `farmer2@harvestlink.test` | `HarvestDemo1` |
| Buyer | `buyer@harvestlink.test` | `HarvestDemo1` |
| Buyer (second) | `buyer2@harvestlink.test` | `HarvestDemo1` |

These are demo accounts for marking. You can also register new farmer and buyer accounts. Admin accounts cannot
be registered through the site, only created with a script.

## Feature checklist

### 1. Farmer, buyer and educator accounts
- ✅ Registration and login, with a role picker for Farmer or Buyer
- ✅ Distinct roles: farmer, buyer, admin (admins act as the educators who manage the guides)
- ✅ Profile page showing region, role and contact / preferred market
- ✅ Users can update their profile

### 2. Produce and price listings
- ✅ Farmers post listings: produce name and variety, quantity, unit price, market / location
- ✅ Freshness status (Fresh Harvest, Sell Soon / Perishable, Sold Out) and an availability window
- ✅ Search and filter by produce type, location / market and freshness (also price range, sorting and pages)

### 3. Buyer inquiries and post-harvest learning hub
- ✅ Logged-in buyers send an inquiry on a listing and track Pending, Accepted or Declined
- ✅ Buyers can edit a pending inquiry, delete it, and follow its progress
- ✅ Post-harvest and storage guide covering drying, crate handling, storage conditions and reducing spoilage
- ✅ Guide search and filter by crop or topic

### 4. Admin oversight and market summary
- ✅ Admins review, edit or remove inaccurate listings
- ✅ Admins add, update or delete guides
- ✅ Summary counts: active listings, inquiries placed, users by role

### Extras
- ✅ Automatic stock tracking, low-stock warnings and stock progress bars
- ✅ Responsive layout with a side menu, a phone bottom bar and a back button
- ✅ Rate limiting, friendly error handling and server-side permission checks

### Deployment
- ✅ Backend on Render
- ✅ Frontend on GitHub Pages

## Security and reliability

- Passwords are hashed with bcrypt. Logins use signed tokens that expire after 7 days.
- Every permission is checked on the server, so changing the page or calling the API directly cannot bypass it.
- All database queries use parameters, so typed text cannot change a query.
- Text from users is shown with `textContent`, never as HTML, so it cannot run as a script.
- Stock changes happen inside database transactions, so two accepts at the same moment cannot sell the same stock twice.
- Wrong-password attempts, sign-ups and general requests are rate limited. Request size is capped.
- Database and validation errors come back as clear messages instead of crashes.

## Tech stack

- Frontend: HTML, CSS and JavaScript (ES modules, no framework), Font Awesome icons, Nunito font
- Backend: Node.js and Express
- Database: PostgreSQL
- Auth: bcrypt and JSON Web Tokens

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

2. Create the database and load the tables and starter guides:

```bash
psql -U postgres -c "CREATE DATABASE harvestlink;"
psql -U postgres -d harvestlink -f sql/schema.sql
psql -U postgres -d harvestlink -f sql/seed_guides.sql
```

3. Create an admin account, and optionally load the sample data:

```bash
node scripts/createAdmin.js "postgres://postgres:YOUR_PASSWORD@localhost:5432/harvestlink" admin@example.com "ChangeMe123" "Admin"
node scripts/seedDemo.js "postgres://postgres:YOUR_PASSWORD@localhost:5432/harvestlink"
```

4. Start the server with `npm run dev` and check `http://localhost:3000/health`.

### Frontend

```bash
git clone <frontend-repo-url>
cd <frontend-folder>
```

Open the folder in VS Code and run `listings.html` with the **Live Server** extension. The page address must
appear in `CLIENT_ORIGIN` in the backend `.env`. The backend address is set in one place, `js/config.js`.

## Sample data

The listings, prices, quantities, names and phone numbers in the demo are **invented sample data**, loaded by
`scripts/seedDemo.js`. They are not real market prices. One tomato listing has a deliberately wrong price so the
admin editing can be demonstrated.

## Known limits and future work

- No photo uploads (free hosting does not keep uploaded files).
- No live chat between buyers and sellers. Phone numbers are shared once an inquiry is accepted.
- No "report a listing" button yet. Admins review listings from their dashboard.
- Alerts are a number on the inbox icon, not push notifications.

## AI Accountability & Attribution Log

I used AI tools as assistants and I am responsible for every line I submit. A detailed log is in
[AI_Log.md](AI_Log.md). Summary:

| Task | AI tool | What I changed or verified myself |
|---|---|---|
| Choosing a question and planning the work | Claude | I chose the question and added the automatic stock idea. |
| Database design | Claude | Ran the schema, checked every table and read each constraint. |
| Accounts, listings, inquiries and admin APIs | Claude | Tested the endpoints, including permission and ownership checks. `TODO: add what you tested` |
| Interface wireframes | Gemini | I supplied the wireframes and decided which parts to adopt or leave out. |
| Frontend pages and styling | Claude | `TODO: describe what you tested and changed` |
| Guide text | Claude | `TODO: describe how you checked it against sources` |
| Debugging | Claude | I fixed a misplaced folder, a mixed-up file and route order myself. |
| Deployment | Claude | I set up the Render service, database and GitHub Pages myself. |

### Personal reflection

`TODO: write 2 to 3 sentences in your own words about a bug or design choice you resolved yourself.`

## Author

`TODO: your name and student number` · Academic City University · CS3139 Web Technologies, 2026/2027