# HarvestLink Board

**Project: Local Farmgate Price & Post-Harvest Spoilage Reducer.** CS3139 Web Technologies, Question 2.

## Author

Peggy Nana Adjoa Annan - 10022440272 
Academic City University 
CS3139 Web Technologies, 2026/2027

## Project overview

Smallholder farmers and traders in Ghana often lack price information and lose produce to spoilage.
HarvestLink Board lets farmers post what they are selling, with price, quantity, market and freshness. Buyers
search and filter the listings, send reservation inquiries and track the answer. There is also a learning hub to  share practical post-harvest guides, and admins manage both postings and guides to kepp them accurate.

Three roles:
- **Farmer / seller:** posts and manages listings, sets stock levels, replies inquiries from an inbox.
- **Buyer / trader:** browses and filters listings, sends inquiries, edits or withdraws them while pending, and tracks them as Pending, Accepted or Declined.
- **Admin:** reviews, edits and removes listings, manages the guides, and sees summary counts.

Beyond the brief: **automatic stock tracking** (I implemented stock drops when a seller accepts an inquiry, listings become Sold Out at zero, I added low-stock warnings and progress bars), an inbox badge that alerts new requests and answers, and a responsive layout for phones, tablets and desktops.

Design choices are explained in [DECISONS.md](Decisions.md), and the AI contributionis in [AI_LOG.md](AI_Log.md).

## Deployment links

| Part | Host | Link |
|---|---|---|
| Frontend (live site) | GitHub Pages | `https://pegannan.github.io/Havestlink_Frontend/` |
| Backend API | Render | `https://havestlink-backend.onrender.com` |
| Database | Render PostgreSQL | not public |
| Frontend repository | GitHub | `https://github.com/pegannan/Havestlink_Frontend.git` |
| Backend repository | GitHub | `https://github.com/pegannan/Havestlink_Backend.git` |

The Render free plan sleeps when idle, so **the first request can take 30 to 60 seconds**. If the site seems
stuck, open the backend link followed by `/health` once to wake it, then reload the site.

## Login details

| Role | Email | Password |
|---|---|---|
| Admin | `admin@harvestlink.test` | `Admin12345` |
| Farmer | `farmer@harvestlink.test` | `HarvestDemo1` |
| Farmer (second) | `farmer2@harvestlink.test` | `HarvestDemo1` |
| Buyer | `buyer@harvestlink.test` | `HarvestDemo1` |
| Buyer (second) | `buyer2@harvestlink.test` | `HarvestDemo1` |

These are demo accounts for marking. You can also register new farmer and buyer accounts. Admin accounts cannot
be registered through the site

## Feature checklist

### 1. Farmer, buyer and educator accounts
- ✅ Registration and login, with a role picker for Farmer or Buyer
- ✅ Distinct roles: farmer, buyer, admin (admins act as the educators who manage the guides)
- ✅ Profile page shows region, role and contact / preferred market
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

## Sample data

The listings, prices, quantities, names and phone numbers in the demo are **invented sample data**, loaded by
`scripts/seedDemo.js`. They are not real market prices. One tomato listing has a deliberately wrong price so the
admin editing can be demonstrated.

## Known limits and future work

- No photo uploads (free hosting does not keep uploaded files).
- No live chat between buyers and sellers. Phone numbers are shared once an inquiry is accepted.
- Alerts are a number on the inbox icon for inquiry requests, not push notifications.

## AI Accountability & Attribution Log

I used AI tools as assistants and I am responsible for every line I submit. A detailed log is in
[AI_LOG.md](AI_LOG.md). Summary:

| Task | AI tool | What I changed or contributed myself |
|---|---|---|
| Choosing a question and planning the work | - | I chose the question and added the automatic stock idea. |
| Database design | Claude | Drafted the schema, created the tables and read each constraint. |
| Accounts, listings and admin APIs | Claude | Tested the endpoints, including permission and ownership checks. |
| Interface wireframes | - | I supplied the wireframes and decided which parts to adopt or leave out. |
| Deployment | - | I set up the Render service, database and GitHub Pages myself. |

### Personal reflection

Building HarvestLink taught me to read error messages before changing code: my server would not start because the `utils` folder was outside `src`, and moving it fixed the "Cannot find module" crash. I also hit Render's limit of one free database per account while deploying, and I had to sort that out before the app could go live. My biggest design decision was making stock go down when a seller accepts an inquiry rather than when it is sent, so a pending request can never lock up stock that is still available.


## Installation (to run locally)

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
