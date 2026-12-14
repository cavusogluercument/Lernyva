# Security

Owner-only Cloudflare Access is a required part of independent deployment. The production worker verifies signed Access assertions and rejects missing/invalid assertions and other email addresses. The integration test fixture is isolated under tests and must not be exposed. Only web/ is served as static assets.

Do not share API keys, passwords, real tokens, database backups or user course data in issues or commits. Configure Cloudflare secrets outside version control. Browser-local offline data survives logout; use a private device/profile and keep encrypted backups where appropriate.

Report security defects privately to the repository owner. This RC has not completed a third-party security audit or live Cloudflare validation.
