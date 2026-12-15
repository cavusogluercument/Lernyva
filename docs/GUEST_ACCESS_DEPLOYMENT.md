# Guest access deployment

Public entry candidates: /login.html, /guest.html, /guest-brand.css, /login-brand.css, /bilvion-brand.svg, /guest-session-core.js, /guest-study-store.js, /guest-entry.js, /guest-compare.js. Configure exact public paths at the identity-aware edge only after review. Keep /, /api/* and account assets protected. Never bypass Access for /api/*.

Guest storage is local browser storage, not an authentication boundary. No guest identity grants server permissions. Account access uses the existing verified Cloudflare Access principal; public registration, password reset and social OAuth are not implemented.

Acceptance: unauthenticated entry and guest assets load; guest session starts and ends; unauthenticated API returns denial; authorized account can access its own data; guest data is not uploaded; test mobile and private browsing. Do not enable public access until deployment checks pass.
