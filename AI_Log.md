# AI Accountability & Attribution Log

I used AI tools as assistants throughout this project, and I am responsible for every line I submit.
This is the detailed log. A shorter version is in the README.

| Stage | Tool | Task the AI helped with | What I decided, changed or contributed myself |
|---|---|---|---|
| Planning | None | Compared the three exam questions and created a schedule | I chose Question 2. The automatic stock tracking feature was my idea. |
| Database | Claude | Drafted `schema.sql`: tables, constraints and indexes | Created the database, ran the schema and confirmed the four tables. Read through each constraint to verify. |
| Accounts backend | Claude | Drafted bcrypt hashing, JWT, validation and role middleware |I contributed the register and login pages, ran enpoint tests with Thunder Client. I checked duplicate email rejects, registering as admin rejected, wrong password rejected. I also verified that a buyer is blocked from farmer-only routes and vice versa|
| Debugging | Claude | Helped read error messages | Fixed a crash by moving the `utils` folder into `src`. Fixed `validate.js`, which held the wrong code after a syntax error. Fixed route order in `app.js`. |
| Listings backend | Claude | Drafted filters and ownership checks | I ran and tested create, filters, edit, sold out, restock and delete, and then checked that a second farmer gets 404 on someone else's listing. |
| Inquiries and stock | Claude | Drafted the transactional accept logic | I ran all the inquiry endpoints and tests|
| Admin | Claude | Drafted the dashboard layout | I tested the listing edit and remove and guide add, edit and delete both locally and on the live site. |
| Sample data | Claude | Wrote the sample data scripts | Loaded them into my databases and cross-checked the demo accounts. |
| Interface wireframes | None | - | I design a few wireframe designs to visualise the layout and user experience. |
| Frontend pages | Claude | Drafted the side menu, bottom bar, filters, and pop-ups | I directed all pages (index, listings, login, etc), and the responsive stylesheet. I also changed the header layout, side menu, buyer search pop-up, and filter tabs and tested the pages in the browser. |
| Guides content | Google | Researched 11 starter guides for post-harvest loss | I checked each guide against FAO, IITA or CSIR sources. |
| Deployment | None | - | I created the accounts and services, set the environment variables and loaded the data myself. |
| Documentation | None | Drafted README.md and Decisions.md | Drafted  and edited README.md and Decisions.md  to match what I built.  |

## Personal reflection

I had a great experience designing and building the Harvestlink web application. I faced some challenges like: my server wouldn't start because a folder was in the wrong root. I also had challenges building the render database. I was also at a crossroad deciding how the logc for stock counting and finally deciding that stock would go down on Accept and not when a request is sent.