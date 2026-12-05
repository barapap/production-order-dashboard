## AI Usage Log

**Tool:** Claude (Anthropic), used through the Claude Code desktop app, in one conversation from 2 to 6 Dec 2026.

**Summary.** I used Claude as a tutor and a guide. Vue was new to me (my background is React/Next.js and NestJS), so I asked it to explain concepts and to write a step-by-step build guide. The guide included working code for every file. I typed the code in part by part rather than pasting whole files. I ran and tested each part, and committed after each one (13 small commits include this README.md...). Where I understood a piece, I changed it to fit how I work. I made my own call on scope questions, such as whether to normalise products. When something broke, I asked for help debugging it and then applied the fix myself.

Claude was the only AI tool I used. Apart from it, I used normal Google searches to read documentation and learning material.

Prompts are copied word for word, typos included. Responses are shortened to the relevant part.

---

### 1. Asking for a guide instead of finished code

**Prompt:**

> Attached is the requirement of a of a technical pre-task interview, generate a detailed guide that I get the hands on experience, learn remember and understand better since Vue framework is new for me.  
> Its suppose to look roughly like with detailed steps,
>
> 1. scaffold the project
> 2. create a set of CRUD function for ABC module
> 3. ...
>
> with example, step 2, i dont know how, then you break it down by one level, if i dont understand any part again, you help me break down more.

**Response (relevant part):** An 11-step outline (set up → scaffold → database → orders module as repository / service / routes → validation and error handling → backend tests → API client and Pinia store → screens → frontend test → bonus → docs → final check), each with a "done when" check, a 5-day schedule, and a format for this log (prompt / key part of the response / what I did).

**How I used it:** I used the outline as my checklist and started the log file in the repo.

### 2. Vue vs Next.js vs TypeScript

**Prompt:**

> what is vuejs? Nextjs uses React.. then vue?

**Response (relevant part):** It explained three layers: language (JS/TS), UI framework (React, Vue), and meta-framework (Next.js on React, Nuxt on Vue). It showed the same counter in React and in Vue, plus a React → Vue cheat sheet (`useState` → `ref`, `useMemo` → `computed`, Context/Redux → Pinia, `v-model` for forms).

**How I used it:** I used the cheat sheet to read the Vue code in terms of React, which I already know. In my own comments I wrote the mapping down, e.g. "Pinia in Vue is Redux in React" in the store.

### 3. Naming folders client/server

**Prompt:**

> is it a practice to name FE as client and backend as server in the project file for vue?

**Response (relevant part):** It isn't a Vue rule. It's a common monorepo convention (also `frontend/backend`, `web/api`). It isn't needed for Next.js alone or for separate repos. Be consistent and explain it in the README.

**How I used it:** I kept `client/` and `server/` and used the same names in the package names and scripts.

### 4. Vite vs Express, and the Express scaffold

**Prompt:**

> Explain the scaffold and setup for server express? and if vue is frontend framework, what is vite? its server framework? then what is express then?

**Response (relevant part):** Vue builds the UI in the browser. Vite is a dev server and build tool that only runs while developing and building. Express is the backend framework on Node; NestJS runs on Express underneath. Then the Express setup: `"type": "module"`, `dev`/`build`/`start` scripts, a `tsconfig.json` with `NodeNext`, `app.ts` + `server.ts`, and the gotcha that imports use `./app.js` even though the file is `app.ts`.

**How I used it:** I set up the server this way (commit `chore: scaffold Express server`). Knowing NestJS helped: I treated routes as Nest controllers and the service as a Nest service, and wrote that in my comments.

### 5. The full build guide (the main use of AI in this project)

**Prompt:**

> Can you regenerate everything, and guide me from the top in such a detail level? So that I understand better by your explaination not just blindly copy-paste

**Response (relevant part):** A written guide in 17 parts (0–16): concepts, project fix-ups (Node 22 via `.nvmrc`, `.gitignore`), the database schema and indexes, the orders module (types, repository, priority score, service with the status rules, Zod schemas, routes), the central error handler, sample data, backend tests (Vitest + Supertest), the Vue client (API client, Pinia store, form, table, pagination, accessibility), frontend tests, root scripts, deployment, a README outline, and interview questions. It included complete code for each file with a "why" note, and said the code had been built and tested before the guide was written.

**How I used it:**

- I built the project from it **part by part**, running each step and committing as I went: database (2 Dec), orders module and API wiring (4 Dec), backend tests and the whole client (5 Dec), root scripts (6 Dec).
- **Rewrote the comments in my own words** across the server and client, so each one says how I understand that line (e.g. "Routes for Express 5 is like controller in nestjs").
- **Renamed the repository method** `list` **to** `findAll`, the naming I'm used to from NestJS, and updated the service to match.
- **Replaced the sample data** (factory parts) with tea products, e.g. "Aged Pu-erh Tea Cake (357g)", and **pulled the number of demo orders into a** `NUMBER_OF_DEMOS` **constant** instead of a hard-coded number. I updated the tests to use the new product names, just because tea is my interest, so why not `😏`
- Changed `toThrowError` to `toThrow` in the service tests because toThrowError was deprecated
- I checked my work by running the tests (`npm test`), the type-check, and curl calls against the API.

### 6. Should products be their own table?

**Prompt:**

> For schema.ts, isn't the product name can be normalise into its own product table? then use product is in production orders?

**Response (relevant part):** It agreed that a real ERP would have a product master table with orders storing `product_id`. But the brief's form takes a free-text product name. Doing it properly would mean a products table, an endpoint, a dropdown, a check that the product exists and a JOIN: about 2 extra hours outside the scope. A half-way "find or create by name" would create duplicates ("Steel Shaft" vs "Steel Shaft "). Orders usually keep a snapshot of the product name anyway, so history survives a rename. In microservices, products would belong to their own service.

**How I used it:** This was my idea. After weighing it and also revising the pre-task requirement ("quality over quantity"), I kept `product_name` as text for this scope and recorded the decision in the README (Assumptions and Next steps): a product master plus a name snapshot in the full system. 
