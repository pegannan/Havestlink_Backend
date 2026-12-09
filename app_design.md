# Design Decisions: HarvestLink Board

The exam paper leaves several points open. These are my decisions.

## Roles
- Three roles: `farmer` (seller), `buyer` (buyer/trader), `admin`.
- The paper's title mentions "Educator". Admins fill that role by managing the post-harvest guides.
- Public registration allows only `farmer` or `buyer`. Admin accounts are created directly in the database.

## Listings
- An **active listing** is one that is not removed and not Sold Out.
- A listing's freshness is one of: Fresh Harvest, Sell Soon / Perishable, Sold Out.
- Marking a listing Sold Out manually sets its remaining quantity to 0.
- Quantity 0 always means Sold Out (enforced by a database constraint).

## Inquiries
- Only buyers can send inquiries. The listing's owner (the seller) accepts or declines.
- A buyer cannot inquire on their own listing or on a Sold Out listing.
- A buyer can have one Pending inquiry per listing.
- A request larger than the remaining stock is rejected.

## Automatic stock tracking
- Stock decreases when the seller **accepts** an inquiry, not when it is sent.
- Accepting a request larger than the remaining stock is blocked.
- When stock reaches 0 the listing becomes Sold Out and other pending inquiries on it are auto-declined with a note.
- Low stock: remaining quantity is at or below the low-stock threshold (default 20% of starting quantity, editable by the seller).
- Accepted inquiries cannot be reversed. If a deal falls through, the seller corrects the quantity by editing the listing.
- Restocking a Sold Out listing requires choosing a new freshness status.

## Guides
- Written in my own words from public sources (FAO, IITA, CSIR, MoFA). Sources are listed on each guide.
- Topics: drying, crate handling, storage conditions, reducing spoilage, general.

## Data
- Seeded listings, prices and inquiries are **sample data** for demonstration, not real market prices.