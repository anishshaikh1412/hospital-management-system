const { execSync } = require("node:child_process");
const lint = [
  "npm --prefix backend run lint",
  "npm --prefix frontend run lint",
];
const verify = ["npm run check:push", "npm run build"];
for (const command of process.argv.includes("--lint")
  ? lint
  : [...lint, ...verify]) {
  console.log(command);
  try {
    execSync(command, { stdio: "inherit" });
  } catch {
    process.exitCode = 1;
  }
}
