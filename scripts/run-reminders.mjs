// Convenience CLI to trigger the 6-month reminder scan against a running server.
// Usage:  BASE_URL=http://localhost:3000 npm run reminders
const base = process.env.BASE_URL || "http://localhost:3000";
const token = process.env.REMINDERS_TOKEN;

const res = await fetch(`${base}/api/reminders/run`, {
  method: "POST",
  headers: token ? { "x-reminders-token": token } : {},
});

if (!res.ok) {
  console.error(`Reminder run failed: ${res.status} ${await res.text()}`);
  process.exit(1);
}
console.log(JSON.stringify(await res.json(), null, 2));
