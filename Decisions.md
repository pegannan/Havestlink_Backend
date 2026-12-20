# Design Decisions: HarvestLink Board

The exam paper leaves several points open. This file records how I resolved each one and why.

## Roles
- Three roles: `farmer` (seller), `buyer` (buyer/trader) and `admin`.
- Each account has exactly one role. A farmer cannot send inquiries and a buyer cannot post listings. A farmer who also wants to buy registers a separate buyer account.
- The paper's heading mentions "Educator". Admins fill that role by managing the post-harvest guides. I did not add a self-registered Educator role, because anyone could then publish farming advice.
- Public registration allows only `farmer` or `buyer`. Admin accounts are created directly in the database with `scripts/createAdmin.js`.

## Pages and access
- Everyone, including logged-out visitors, can browse all listings and the guides. This supports the project goal of price visibility: a farmer can compare what others charge across markets.
- Only a listing's owner (or an admin) can edit, delete or mark it Sold Out. Only buyers can send inquiries.
- The front page sends signed-in people to their own home page (farmers to My listings, admins to the dashboard, buyers to the marketplace) and everyone else to the marketplace.
- All permission rules are enforced on the server. Hiding a button is only a convenience.

## Authentication and security
- Passwords are hashed with bcrypt and are never stored or returned in plain text.
- Login uses a JWT sent in the `Authorization: Bearer` header (cookies are awkward across GitHub Pages and Render, which are different domains). Tokens expire after 7 days.
- The server re-reads the user's role from the database on every request instead of trusting the role inside the token.
- A failed login always says "Invalid email or password", so it never reveals which emails exist.
- Emails are stored and compared in lowercase.
- All database queries use parameters. User text is shown with `textContent`, never `innerHTML`.
- Editing a listing that belongs to someone else returns 404, so its existence is not revealed.
- Rate limits: 20 failed logins per 15 minutes, 30 sign-ups per hour and 1,500 requests per 15 minutes, per IP address. Request bodies are capped at 20 KB.
- Known database errors (a number too large, text too long, a duplicate) come back as clear 4xx messages instead of a generic server error.

## Listings
- An **active listing** is one that is not removed and not Sold Out.
- Freshness is one of: Fresh Harvest, Sell Soon / Perishable, Sold Out.
- Quantity 0 always means Sold Out, and Sold Out always means quantity 0. A database constraint enforces this.
- A new listing cannot start as Sold Out. Restocking a Sold Out listing needs a quantity above 0 and a new freshness status in the same edit.
- Deleting a listing is a soft delete (hidden but kept), so inquiry history is preserved. Pending inquiries on it are declined with a note.
- Browsing shows 12 listings per page with three page numbers and arrows. Sold Out listings are shown last and greyed out.
- Filters: search text, crop, location (market or region), price range and freshness, with sorting by newest or price.
- Prices are in Ghana cedis (GH₵).
- The farmer's home page shows three summary tiles (out of stock, running low, deals closed) and filter tabs for All, Active and Removed listings.

## Inquiries
- Only buyers can send inquiries. The listing's owner accepts or declines.
- A buyer cannot inquire on a Sold Out listing or ask for more than the stock left. One Pending inquiry per buyer per listing (enforced by a database index).
- Statuses are exactly Pending, Accepted and Declined.
- A buyer can edit a **pending** inquiry. Once it is answered it cannot be edited.
- A buyer can delete a pending or declined inquiry. An accepted inquiry cannot be deleted, because the stock has already been set aside.
- Phone numbers are shared only once an inquiry is **Accepted**. The buyer then sees the seller's phone and the seller sees the buyer's.
- Progress is shown in a Track pop-up: sent, waiting, then accepted (with date) or declined (with the seller's note).

## Automatic stock tracking (my addition beyond the paper)
- Stock goes down when the seller **accepts** an inquiry, not when it is sent, so pending requests do not lock stock.
- Accepting runs inside a database transaction with row locks, so two accepts at the same moment cannot sell the same stock twice.
- Accepting a request larger than the remaining stock is refused. The seller can decline instead.
- When stock reaches 0 the listing becomes Sold Out and all other pending inquiries on it are declined automatically.
- Low stock means the remaining quantity is at or below the threshold (default 20% of the starting quantity, editable by the seller).
- Accepted inquiries cannot be reversed. If a deal falls through, the seller corrects the quantity by editing the listing.

## Post-harvest guides
- Written as general guidance in plain words for common Ghanaian crops, grouped into sections by topic: drying, crate handling, storage conditions and reducing spoilage.
- Guides can be searched and filtered by crop and topic. Only admins can add or change them.
- `TODO: state which sources (FAO, IITA, CSIR, MoFA) you checked the guides against.`

## Admin
- Admins can review, edit and remove any listing, and add, edit and delete guides.
- Summary counts: **active listings** (not removed, not Sold Out), **inquiries placed** (all ever sent) and **users by role**. The dashboard also shows pending inquiries and low-stock listings.

## Interface
- Mobile first. Tablets and desktops get a top bar with a side menu. Phones get a bottom bar, with a round button in the middle (post produce for farmers, a "what are you looking for?" search for buyers).
- The inbox icon carries a number: a farmer's pending requests, or a buyer's new answers since they last opened My inquiries. I used this instead of a separate notification bell, because both would show the same events and the backend has no "seen" tracking.
- Crop pictures were left out, and the stock bar and tags carry the information instead.
- The interface follows wireframes I generated with an AI tool. I adopted the layout and left out features that need extra data or are outside the brief (views counter, price trend chart, flagged listings, video guides, learning progress, pickup date, an Educator sign-up role).

## Left out on purpose
- Photo uploads: free hosting does not keep uploaded files, and images are not required.
- Live chat between buyers and sellers: out of scope and risky to build in the time available.
- A "report this listing" feature: it needs its own table and an admin review screen.

## Hosting and data
- Frontend on GitHub Pages and backend on Render's free plan. The free web service sleeps after a while, so the first request can take 30 to 60 seconds.
- `TODO: Database. Render's free PostgreSQL expires 30 days after creation (created on <date>, expires about <date>). Neon's free plan has no expiry. Keep ONE of these sentences and delete the other.`
- The demo listings, prices and inquiries are **sample data**, not real market prices.