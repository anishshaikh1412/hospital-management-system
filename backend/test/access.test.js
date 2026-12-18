import assert from "node:assert/strict";
import test from "node:test";

import express from "express";
import { z } from "zod";

import {
  authenticate,
  authorize,
} from "../src/middleware/auth/authMiddleware.js";
import notFound from "../src/middleware/error/notFound.js";
import { loginSchema } from "../src/middleware/validations/authValidation.js";
import {
  validateBody,
  validateParams,
  validateHeaders,
  validateCookies,
  validateQuery,
} from "../src/middleware/validations/zodValidator.js";

test("login normalizes email and rejects unexpected privileges", () => {
  const data = { email: "User@example.org", password: "synthetic-only" };
  assert.equal(loginSchema.parse(data).email, "user@example.org");
  assert.equal(
    loginSchema.safeParse({ ...data, role: "admin" }).success,
    false,
  );
  assert.equal(
    loginSchema.safeParse({ ...data, email: "invalid" }).success,
    false,
  );
});

test("protected API rejects anonymous and unauthorized requests", async (t) => {
  const app = express();
  app.use((req, res, next) => {
    req.cookies = {};
    next();
  });
  app.get("/private", authenticate, (req, res) => res.sendStatus(200));
  for (const role of ["doctor", "admin"]) {
    app.get(
      "/" + role,
      (req, res, next) => {
        req.role = role;
        next();
      },
      authorize("admin"),
      (req, res) => res.sendStatus(204),
    );
  }
  app.use(notFound);
  app.use((error, req, res, _next) => res.sendStatus(error.statusCode || 500));
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await new Promise((resolve, reject) =>
    server.once("listening", resolve).once("error", reject),
  );
  for (const [route, expected] of Object.entries({
    private: 401,
    doctor: 403,
    admin: 204,
    missing: 404,
  })) {
    const response = await globalThis.fetch(
      "http://127.0.0.1:" + server.address().port + "/" + route,
    );
    assert.equal(response.status, expected, route);
    await response.text();
  }
});

test("validation transforms each supported request field and calls next", () => {
  const schema = z.object({ value: z.string().trim() });
  const req = {
    body: { value: " body " },
    params: { value: " params " },
    query: { value: " query " },
    headers: { value: " headers " },
    cookies: { value: " cookies " },
  };
  let calls = 0;
  for (const validate of [
    validateBody,
    validateHeaders,
    validateQuery,
    validateCookies,
    validateParams,
  ]) {
    validate(schema)(req, {}, () => {
      calls += 1;
    });
  }
  assert.equal(calls, 5);
  for (const [name, field] of Object.entries(req))
    assert.equal(field.value, name);
});
