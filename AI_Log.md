# AI Accountability & Attribution Log

I used an AI assistant (Claude, by Anthropic) throughout this project. This is the detailed log.
A shorter version is in the README. Rows marked **TODO** are things I still have to do or
confirm myself, so edit or remove them before submitting. Do not leave a claim in this file
that is not true.

| Stage | Task the AI helped with | What I decided, changed or verified myself |
|---|---|---|
| Planning | Compared the three exam questions and suggested a 10-day plan | I chose Question 2 (HarvestLink). The automatic stock tracking feature was my idea. |
| Database | Drafted `schema.sql`: tables, constraints and indexes | Created the local database and ran the schema. Confirmed the four tables exist. Read through each constraint. |
| Accounts backend | Drafted register and login, bcrypt hashing, JWT, validation, role middleware | Tested in Thunder Client: duplicate email rejected, registering as admin rejected, wrong password rejected, token required for `/me`, a buyer blocked from farmer-only routes. |
| Debugging | Helped read error messages | Fixed a crash by moving the `utils` folder into `src`. Fixed `validate.js`, which contained the wrong code after a copy and paste mix-up. Fixed route order in `app.js`. |
| Listings backend | Drafted create, edit, delete, filters and ownership checks | Tested create, filters, edit, Sold Out, restock and delete. Tested that a second farmer gets 404 on someone else's listing. |
| Inquiries and stock | Drafted the inquiry endpoints and the transactional accept logic | **TODO: confirm your own test results for accept, over-request and sell-out.** |
| Frontend pages | Drafted login, register, profile, listings, listing detail, my listings, listing form, inbox, my inquiries and guides pages | Ran each page against my backend and tested the flows in the browser. **TODO: confirm the inquiry flow in the browser.** |
| Interface | Drafted the responsive stylesheet, navigation and filter layout | **TODO: test on phone and tablet sizes.** |
| Guides content | Drafted 11 starter guides | **TODO: check each guide against FAO / IITA / CSIR sources and replace the generic sources line.** |
| Admin | **TODO: fill in once built** | |
| Documentation | Drafted DECISIONS.md and the README structure | Edited to match what I actually built. **TODO: fill in links, logins and the checklist.** |

## Personal reflection (2 to 3 sentences, in my own words)

**TODO: write this yourself.** Describe one real bug or design choice you worked through. Only
write what really happened to you. Some true candidates from this project: the server that
would not start because a folder was in the wrong place, why stock goes down on Accept and not
when a request is sent, or why a farmer editing another farmer's listing gets a 404.