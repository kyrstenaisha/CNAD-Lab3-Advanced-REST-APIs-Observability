# ET0745 Cloud Native Applications — Lab 3 Cheatsheet
**Lab 3: Advanced REST APIs & Observability (`product-service`)**

Quick-reference cheatsheet for refactoring routes with `express.Router()`, completing full CRUD (`GET`, `POST`, `PUT`, `DELETE`), adding Correlation ID tracing middleware, using Git feature branches, testing with Postman on port `3002`, and answering Lab 3 theory questions.

---

## 1. Folder Structure, Git Branching & Postman Commands

| Command / Path | Purpose / What It Does |
| :--- | :--- |
| `routes/products.js` | Houses product data and CRUD route handlers (`GET`, `POST`, `PUT`, `DELETE`) using `express.Router()`. |
| `middleware/logger.js` | Generates a UUID `requestId` (`crypto.randomUUID()`), logs request details, attaches `req.requestId`, and sets the `X-Request-Id` response header. |
| `git checkout -b feature/product-crud` | Creates a new branch with the `feature/` prefix and switches to it so `master`/`main` stays isolated. |
| `git add .` | Stages all changes (respecting `.gitignore`) for commit. |
| `git commit -m "Refactored routes and added PUT/DELETE"` | Saves a commit snapshot on the current branch. |
| `git push -u origin feature/product-crud` | Pushes the `feature/product-crud` branch to GitHub (`origin`) and sets upstream tracking. |
| `git checkout master` | Switches back to the `master` branch (or `main` depending on repo default). |
| `git merge feature/product-crud` | Merges changes from `feature/product-crud` into the current branch (`master`/`main`). |
| `git push origin master` | Pushes the updated `master` branch to GitHub. |
| `sudo snap install postman` | Installs the Postman API client via Snap on Ubuntu. |
| `postman` | Launches Postman (choose *"Continue without an account"* and *"Open Lightweight API Client"* if not signing in). |

---

## 2. CRUD & Observability Endpoints (`http://localhost:3002`)

| Method & Endpoint | Purpose / Status Codes |
| :--- | :--- |
| `GET /api/products` | Returns all products as JSON (`200 OK`). |
| `GET /api/products/:id` | Returns a single product by ID (`200 OK`), or `404 Not Found` if missing. |
| `POST /api/products` | Creates a product from JSON body (`201 Created`), or `400 Bad Request` if `name` or `price` is missing. |
| `PUT /api/products/:id` | Updates an existing product (`200 OK`), `404 Not Found` if ID doesn't exist, or `400 Bad Request` on invalid/missing `name`, `price`, or `category`. |
| `DELETE /api/products/:id` | Deletes a product by ID and returns `204 No Content` (empty body), or `404 Not Found` if ID doesn't exist. |

```bash
# 1. GET all products
curl http://localhost:3002/api/products

# 2. POST create a product (201 Created)
curl -X POST http://localhost:3002/api/products \
  -H "Content-Type: application/json" \
  -d '{"name": "Gaming Monitor", "price": 299.00, "category": "Electronics"}'

# 3. PUT update product ID 1 (200 OK)
curl -X PUT http://localhost:3002/api/products/1 \
  -H "Content-Type: application/json" \
  -d '{"name": "Gaming Monitor", "price": 899.99, "category": "Electronics"}'

# 4. DELETE product ID 1 (204 No Content)
curl -X DELETE http://localhost:3002/api/products/1
```

---

## 3. Key Concepts & Status Codes

| Concept / Status | What It Means in This Lab |
| :--- | :--- |
| Modularity vs. "God Object" | Splitting routes into `routes/products.js` and middleware into `middleware/logger.js` avoids cramming everything into `app.js`, reducing merge conflicts, cognitive load, and coupling while improving testability. |
| `express.Router()` | Creates a mini, mountable router instance that can be mounted at `/api/products` in `app.js` and given router-level middleware. |
| Correlation ID (`X-Request-Id`) | Unique UUID generated per request (`crypto.randomUUID()`) to trace a single request across logs, response headers, and downstream microservices. |
| Three Pillars of Observability | **Logs** (discrete events like request logs), **Metrics** (numeric measurements like response time), and **Traces** (end-to-end request path via correlation/trace IDs). |
| Error-Handling Middleware `(err, req, res, next)` | Four-argument Express middleware placed **after** all routes to catch unhandled errors and return `500 Internal Server Error`. |
| `204 No Content` | Standard HTTP status for a successful `DELETE` (or update) where the server intentionally returns no response body. |

---

## 4. Exam Theory Checkpoints (Q1–Q6)

| Question | Answer |
| :--- | :--- |
| Q1: How does express. Router() help when working in a team where one person works on "Products" and another works on "Reviews"? | Each developer can work in their own dedicated router module (`routes/products.js` vs. `routes/reviews.js`) with isolated logic and scoped middleware, minimizing merge conflicts on `app.js` and making code ownership and testing clearer. |
| Q2: What is the difference between PUT and POST? | `POST` typically creates a new resource (often letting the server assign the ID) and is generally non-idempotent, whereas `PUT` replaces/updates a target resource at a known URI (such as `/api/products/:id`) and is intended to be idempotent when repeated with the same payload. |
| Q3: Why do we need to validate the inputs again in the PUT method? | Clients can send malformed, missing, or invalid update payloads (e.g., empty name, negative/non-numeric price, or missing required fields) even when updating an existing resource; re-validating protects state integrity and prevents bad data from overwriting valid records. |
| Q4: If you were searching logs in AWS CloudWatch for a specific failed user action, how would the requestId help you? | You can filter/search CloudWatch Logs by that exact `requestId` (`X-Request-Id` / `[ID: ...]`) to pull every log line tied to that single request—even across multiple microservices or concurrent traffic—pinpointing where the failure happened. |
| Q5: Technically, you can merge your feature branch into main using the command line locally (git merge). However, in professional teams, this is often disabled in favor of a 'Pull Request' (PR) or 'Merge Request' on GitHub. Evaluate the benefits of this restriction. What crucial 'Human Layer' does a Pull Request add that a command-line merge lacks? | PRs enforce **peer code review** ("Human Layer"), catching logic bugs, security issues, and style problems early, sharing knowledge across the team, creating a documented audit trail, and gating merges on automated CI checks and approvals rather than unreviewed local merges. |
| Q6: Imagine you are testing a secure Order Service. To create an order, you first need to login to get an ID, and then use that ID in the 'Create Order' request. Hardcoding the ID into the second request is tedious and error-prone. Propose a feature in Postman that allows you to automate this data flow so that running the 'Login' request automatically prepares the 'Create Order' request without manual copying and pasting? | Use **Postman Scripts** (Post-response/Tests script on the Login request) together with **Environment or Collection Variables** (`pm.environment.set(...)` / `pm.collectionVariables.set(...)`) to extract the returned ID from the Login response JSON and reference `{{variableName}}` automatically in the Create Order request. |
````[cite: 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 38]