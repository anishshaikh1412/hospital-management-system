import assert from "node:assert/strict";
import test from "node:test";

import express from "express";

import {
  buildLabReportPath,
  escapeRegExp,
  isValidPdfBuffer,
} from "../src/controllers/labTestController.js";
import {
  authenticate,
  authorize,
} from "../src/middleware/auth/authMiddleware.js";
import {
  getLabTestsQuerySchema,
  labTestIdParamSchema,
} from "../src/middleware/validations/patientValidation.js";

test("lab test query validation accepts valid filters and defaults", () => {
  const defaults = getLabTestsQuerySchema.parse({});
  assert.equal(defaults.page, 1);
  assert.equal(defaults.limit, 10);

  const custom = getLabTestsQuerySchema.parse({
    page: "2",
    limit: "20",
    status: "Pending",
    search: "  CBC  ",
  });
  assert.equal(custom.page, 2);
  assert.equal(custom.limit, 20);
  assert.equal(custom.status, "Pending");
  assert.equal(custom.search, "CBC");
});

test("lab test validation rejects invalid queries and IDs", () => {
  assert.equal(
    getLabTestsQuerySchema.safeParse({ status: "Done" }).success,
    false,
  );
  assert.equal(
    getLabTestsQuerySchema.safeParse({ limit: "101" }).success,
    false,
  );
  assert.equal(getLabTestsQuerySchema.safeParse({ extra: "1" }).success, false);
  assert.equal(
    labTestIdParamSchema.safeParse({ testId: "not-an-id" }).success,
    false,
  );
  assert.equal(
    labTestIdParamSchema.safeParse({ testId: "6b2cf301aea730f7ecb5d724" })
      .success,
    true,
  );
});

test("PDF buffer and path helpers validate input safely", () => {
  assert.equal(isValidPdfBuffer(Buffer.from("%PDF-1.7 test")), true);
  assert.equal(isValidPdfBuffer(Buffer.from("not a pdf")), false);
  assert.equal(isValidPdfBuffer("not a buffer"), false);
  assert.equal(escapeRegExp("CBC (Blood)+?"), "CBC \\(Blood\\)\\+\\?");
  assert.throws(() => buildLabReportPath("../etc/passwd"));
  assert.equal(
    buildLabReportPath("6b2cf301aea730f7ecb5d724").endsWith(
      "6b2cf301aea730f7ecb5d724.pdf",
    ),
    true,
  );
});

test("lab report upload and download routes enforce role authorization", async (t) => {
  const app = express();
  app.use((req, _res, next) => {
    req.cookies = {};
    next();
  });

  app.get("/anon", authenticate, (_req, res) => res.sendStatus(200));
  for (const role of ["labtechnician", "doctor", "admin", "pharmacist"]) {
    app.get(
      `/download/${role}`,
      (req, _res, next) => {
        req.role = role;
        next();
      },
      authorize("labtechnician", "doctor", "admin"),
      (_req, res) => res.sendStatus(200),
    );
    app.post(
      `/upload/${role}`,
      (req, _res, next) => {
        req.role = role;
        next();
      },
      authorize("labtechnician", "admin"),
      (_req, res) => res.sendStatus(200),
    );
  }

  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await new Promise((resolve, reject) =>
    server.once("listening", resolve).once("error", reject),
  );

  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  for (const [method, route, expected] of [
    ["GET", "/anon", 401],
    ["GET", "/download/labtechnician", 200],
    ["GET", "/download/doctor", 200],
    ["GET", "/download/admin", 200],
    ["GET", "/download/pharmacist", 403],
    ["POST", "/upload/labtechnician", 200],
    ["POST", "/upload/admin", 200],
    ["POST", "/upload/doctor", 403],
  ]) {
    const response = await globalThis.fetch(`${baseUrl}${route}`, { method });
    assert.equal(response.status, expected, `${method} ${route}`);
    await response.text();
  }
});
