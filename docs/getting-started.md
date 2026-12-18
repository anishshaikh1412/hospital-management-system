# Set up One-Healthcare

1. Install Git, Node.js 24 (includes npm). Check versions in a new terminal. Use a short path such as C:/dev on Windows. Use PowerShell, Git Bash or a POSIX shell.
2. Clone your fork using the [workflow](development-workflow.md). Run the installation commands below from the root. Keep the committed lockfiles. Install dev dependencies so the root prepare script can set up Husky.

```sh
npm ci
npm ci --prefix backend
npm ci --prefix frontend
```

3. Copy each of `backend/.env.example` and `frontend/.env.example` to a file named `.env` in the same folder using your editor without overwriting existing values. Run `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` separately for each local signing secret. Never paste results into issues.
4. Set MONGO_URL to mongodb://127.0.0.1:27017/healthcare_dev, PORT to 5000, FRONTEND_URL to http://localhost:5173 and VITE_BACKEND_URL to http://localhost:5000/api/v1. Generate independent ACCESS_SECRET_KEY and REFRESH_SECRET_KEY values. Use synthetic patients with local mail capture and a sandbox upload preset. Request a seeded test account from your mentor if needed.
5. Run `npm run dev` and open the URL printed by the client. Check the sign-in page and confirm network requests go to your sandbox. Use synthetic accounts only.
6. Run `npm run check:push`. Verify `git config --get core.hooksPath` shows .husky/_. See [troubleshooting](troubleshooting.md) before reporting an error.
