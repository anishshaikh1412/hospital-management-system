# How a request moves through One-Healthcare

React and Vite in frontend/src call the Express routes under /api/v1 in backend/src. Middleware checks cookies, role and Zod schemas before controllers access MongoDB models. Check record ownership as well as role. Preserve appointment, visit and billing consistency and prevent duplicate writes on retries.

## Trace your first change

Start with a visible user action. Find its handler, follow the call to the server, and record the input schema, allowed role, record filter and persistence operation. Locate a nearby test. Check both the successful response and what an unauthorized user sees.

Use project-documentation/ for product context. Treat the running code and its tests as the source for current contracts. Clarify discrepancies with the mentor before expanding scope.

Document any changed API with request, response, error status, sample synthetic data and compatibility notes. For a database change include migration order, backup assumptions and rollback strategy.
