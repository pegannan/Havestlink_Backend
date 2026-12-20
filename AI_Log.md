# AI Accountability & Attribution Log

I used AI tools as assistants throughout this project, and I am responsible for every line I submit.
This is the detailed log. A shorter version is in the README. Rows marked **TODO** are things only I can fill in,
so edit them to say what is true before submitting. Remove any claim here that is not true.

| Stage | Tool | Task the AI helped with | What I decided, changed or verified myself |
|---|---|---|---|
| Planning | Claude | Compared the three exam questions and suggested a schedule | I chose Question 2. The automatic stock tracking feature was my idea. |
| Database | Claude | Drafted `schema.sql`: tables, constraints and indexes | Created the database, ran the schema and confirmed the four tables. Read through each constraint. |
| Accounts backend | Claude | Drafted register and login, bcrypt hashing, JWT, validation and role middleware | Tested with Thunder Client: duplicate email rejected, registering as admin rejected, wrong password rejected, token required for `/me`, a buyer blocked from farmer-only routes. |
| Debugging | Claude | Helped read error messages | Fixed a crash by moving the `utils` folder into `src`. Fixed `validate.js`, which held the wrong code after a copy and paste mix-up. Fixed route order in `app.js`. |
| Listings backend | Claude | Drafted create, edit, delete, filters and ownership checks | Tested create, filters, edit, sold out, restock and delete, and that a second farmer gets 404 on someone else's listing. |
| Inquiries and stock | Claude | Drafted the inquiry endpoints and the transactional accept logic | **TODO: write which tests you ran (accept, over-request, sell-out, edit, delete) and what happened.** |
| Admin | Claude | Drafted the summary, listing moderation and guide management endpoints and dashboard | **TODO: confirm you tested listing edit and remove and guide add, edit and delete on the live site.** |
| Sample data | Claude | Wrote the sample data scripts | Loaded them into my databases and checked the demo accounts. |
| Interface wireframes | Gemini | Generated the wireframe images I used as a visual reference | I supplied them, decided which parts to adopt, and rejected the Educator sign-up, views counter, price chart and flagging. |
| Frontend pages | Claude | Drafted all pages, the responsive stylesheet, the side menu, bottom bar, filters, cards, pop-ups and pagination | I directed each design change (header layout, side menu, buyer search pop-up, filter tabs, three-number pagination, colours) and tested the pages in the browser. **TODO: add what you tested on phone and tablet.** |
| Guides content | Claude | Drafted 11 starter guides | **TODO: write how you checked each guide against FAO, IITA or CSIR sources and what you changed.** |
| Hardening | Claude | Drafted rate limiting, error handling and the test checklist | **TODO: write which break-it tests from TESTING.md you ran.** |
| Deployment | Claude | Explained the steps for Render, the database and GitHub Pages | I created the accounts and services, set the environment variables and loaded the data myself. |
| Documentation | Claude | Drafted README.md and Decisions.md | I edited them to match what I built. **TODO: fill in links, passwords and the checklist.** |

## Personal reflection (2 to 3 sentences, in my own words)

**TODO: write this yourself.** Describe one real bug or design choice you worked through, and only write what
really happened to you. True candidates from this project: the server that would not start because a folder was in
the wrong place, why stock goes down on Accept and not when a request is sent, why a farmer editing another
farmer's listing gets a 404, or the database limit on the free plan and how you got round it.