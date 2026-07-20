/**
 * System check: unit tests + TypeScript.
 * Storage orphan scan/purge lives in Admin → Storage cleanup (and uses the same helpers).
 *
 * Usage: npm run test:system
 */
import { spawnSync } from "node:child_process";

function run(cmd, args) {
  console.log(`\n> ${cmd} ${args.join(" ")}`);
  const result = spawnSync(cmd, args, { stdio: "inherit", shell: true });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

run("npm", ["test", "--", "--run"]);
run("npx", ["tsc", "--noEmit"]);

console.log("\nSystem check passed (unit tests + TypeScript).");
console.log("Next: open Admin → Storage cleanup to scan/purge orphaned Supabase files.");
