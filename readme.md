# One-Healthcare

Patient appointments, clinical visits and administration. Check the assigned issue and the current implementation with your mentor before changing behavior.

**First contribution** · [Onboarding](docs/intern-onboarding.md) · [Setup](docs/getting-started.md) · [Architecture](docs/architecture.md) · [Testing](docs/testing.md)

**Working agreements** · [Contributing](CONTRIBUTING.md) · [Code](CODING-STANDARD.md) · [Git](GIT-STANDARD.md) · [Agents](AGENTS.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Rights](docs/rights.md)

## Local development

React and Vite in frontend/src call the Express routes under /api/v1 in backend/src. Middleware checks cookies, role and Zod schemas before controllers access MongoDB models. Check record ownership as well as role. Preserve appointment, visit and billing consistency and prevent duplicate writes on retries.

Install Node.js 24 and npm. Start with [environment setup](docs/getting-started.md) before running the app. From the repository root:

```sh
npm ci
npm ci --prefix backend
npm ci --prefix frontend
npm run dev
```

Use `npm run check:push` for fast checks and `npm run verify` for the [full suite](docs/testing.md). Reviewers should read the [maintainer guide](docs/maintainer-guide.md).

A full-stack MERN (MongoDB, Express, React, Node.js) application that allows patients to book appointments with doctors and allows doctors to manage their appointments.

Frontend link : [Frontend](https://theone-healthcare.vercel.app/) </br>
Backend link : [Backend](https://one-healthcare-backend.onrender.com)

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
