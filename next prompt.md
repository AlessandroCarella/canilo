CAST FIVE AGENTS TO SOLVE THE FOLLOWING PROMPTS, ALWAYS USE OPUS 4.6 WITH EXTRA HIGH EFFORT
AGENT 0 -> PROMPT 0 
AGENT 1 -> PROMPT 1 
AGENT 2 -> PROMPT 2 
AGENT 3 -> PROMPT 3 
AGENT 4 -> PROMPT 4 
MAKE AGENT 0 FINISH ITS WORK, THAN RUN AGENT 1 TO 3 IN PARALLEL, AND THAN, AFTER THAT YOU RUN THE PROMPT 4 AGENT, AND AFTER EVERYTHING ELSE IS DONE YOU RUN AGENT 5

---

Prompt 0 — Extract a reusable per-IP rate limiter (prerequisite for 1–3)


In this Cloudflare Workers + Hono repo, the only rate-limited route is POST /api/auth/login,
via registerLoginAttempt() in src/lib/server/kv.ts and the getClientIp() helper in
src/worker/index.ts. I want to reuse that same fixed-window-per-IP pattern on other routes.

Do the following, without changing login's existing behavior or its 10-attempts/15-min defaults:

1. Move getClientIp() out of src/worker/index.ts into src/worker/middleware.ts (or a new
   src/worker/util.ts) and export it. Update the import in index.ts.
2. In src/lib/server/kv.ts, generalize the fixed-window counter into a parameterized core
   function, e.g. registerRateLimit(kv, bucketKey, maxAttempts, windowSeconds) returning
   { allowed, retryAfterSeconds }. Reimplement registerLoginAttempt() on top of it so login
   behaves exactly as before (including clearLoginAttempts on success). Keep the KV 60s-min-TTL
   clamp and the existing JSDoc/eventual-consistency caveat.
3. Add a Hono middleware factory in src/worker/middleware.ts:
   rateLimit({ name, max, windowS, message }) that derives the IP via getClientIp, builds a
   bucket key like `rl:${name}:${ip}`, calls registerRateLimit, and on block returns HTTP 429
   with a Retry-After header and a JSON body { error: message } (Italian). On allow it calls next().

Constraints: match the existing code style and comment density; keep all user-facing strings in
Italian; don't add new bindings (reuse the KV binding). Verify with `npx tsc -b` and
`npx eslint` — both must pass clean. Do not apply the middleware to any route yet; that's done
in follow-up prompts.

---

Prompt 1 — Lock down POST /api/stats/pageview (unbounded value growth + poisoning)


Vulnerability: POST /api/stats/pageview (src/worker/routes/stats.ts) is unauthenticated and
passes attacker-controlled `page` and `visitorId` straight into incrementPageView() and
recordUniqueVisitor() in src/lib/server/kv.ts. Both store these as KEYS inside a single JSON
object (stats:views:{date} and stats:uniq:{date}), so unlimited distinct values grow that one
KV value without bound until it hits KV's 25 MB ceiling and all writes start failing — and they
let anyone poison the analytics.

Fix:
1. Validate `page` against a bounded allow-list (this is the core fix — rate limiting alone does
   not stop slow unbounded growth):
   - If dogIdFromPageKey(page) (src/shared/pageRoutes.ts) returns non-null, require that dog id to
     exist via getAnimalById(); reject if it doesn't.
   - Otherwise require `page` to be one of the app's known static route paths. Derive that set
     from the SPA's route table (look in src/react-app for the router) and export it from a shared
     module so client and worker agree. Reject anything not in the list.
   - As a backstop, reject any page string longer than 128 chars.
   On invalid page: return 400 and do NOT write.
2. Validate `visitorId`: if present it must match a UUID v4 regex; otherwise ignore it (don't
   write a unique-visitor entry). This bounds per-entry size. Note in a comment that uniq-set
   CARDINALITY is still bounded only by traffic + rate limiting, and leave a TODO suggesting a
   bounded/HyperLogLog structure if abuse continues.
3. Apply the rateLimit() middleware from src/worker/middleware.ts to this route with a generous
   limit (e.g. name:"pageview", max ~60, windowS 60).

Constraints: keep messages in Italian; don't break the frontend caller in src/lib/client/api.ts
(recordPageView) — confirm the valid pages it sends still pass. Verify `npx tsc -b` and
`npx eslint` pass clean.

---

Prompt 2 — Lock down POST /api/stats/contact (unbounded key creation + poisoning)


Vulnerability: POST /api/stats/contact (src/worker/routes/stats.ts) is unauthenticated and calls
incrementContact(kv, dog_id) with an attacker-controlled dog_id. incrementContact() in
src/lib/server/kv.ts writes KV key `stats:contacts:{dog_id}` for ANY value, so an attacker can
create unlimited distinct KV keys (storage growth + slows the backup's kvScan) and poison contact
counts.

Fix:
1. Validate dog_id before writing: accept it only if it equals the literal "general" OR
   getAnimalById() returns a real animal. Otherwise return 400 and do not write.
2. Apply the rateLimit() middleware (name:"contact", e.g. max ~30, windowS 60) to this route.

Keep the "general" sentinel working (the contact page uses it — see recordGeneralContact in
src/lib/client/api.ts). Keep messages in Italian. Verify `npx tsc -b` and `npx eslint` pass clean.
This shares the dog_id validation idea with the POST /api/dogs/:id/contact fix — factor the
"is this a real dog id or 'general'" check into one helper if convenient.

---

Prompt 3 — Lock down POST /api/dogs/:id/contact (key creation + data mutation)


Vulnerability: POST /api/dogs/:id/contact (src/worker/routes/dogs.ts) is unauthenticated and does
incrementContact(kv, id) BEFORE checking whether the dog exists, then on first contact flips
isContacted and calls saveAnimal() which rewrites the ENTIRE dogs list. So an attacker can (a)
create unlimited `stats:contacts:{id}` KV keys for bogus ids, and (b) trigger whole-list rewrites.

Fix:
1. Reorder: fetch the dog with getAnimalById() FIRST. If it doesn't exist, return 404 and write
   nothing.
2. Only after confirming the dog exists, call incrementContact and (if !isContacted) the
   saveAnimal update — same behavior as today, just gated behind existence.
3. Apply the rateLimit() middleware (name:"contact" to share the bucket with /api/stats/contact,
   or a dedicated one; e.g. max ~30, windowS 60) to this route.

Keep messages in Italian; keep the response shape { ok: true } unchanged for the success path so
the frontend (recordContact in src/lib/client/api.ts) still works. Verify `npx tsc -b` and
`npx eslint` pass clean.

---

Prompt 4 — Add edge caching to GET /r2/:key (egress amplification)


Vulnerability: GET /r2/:key in src/worker/index.ts serves R2 objects publicly but sets only an
etag — no Cache-Control. Every repeat fetch bypasses Cloudflare's CDN cache and bills an R2 GET +
full egress, so a loop over a large media file amplifies bandwidth/op cost.

Fix:
1. On the 200 response, set Cache-Control to a long immutable TTL — keys are random UUIDs and
   objects are never mutated in place, so `public, max-age=31536000, immutable` is safe. This lets
   Cloudflare's CDN serve repeats without hitting R2 or the Worker.
2. For the 404 (object not found) path, set a short/no cache (e.g. `no-store` or a small max-age)
   so missing keys aren't cached long.
3. Optional but recommended: also apply the rateLimit() middleware (from middleware.ts, if Prompt 0
   has been done) to this route as a backstop, name:"r2", a generous per-IP limit.

Don't change the existing etag / writeHttpMetadata behavior. Verify `npx tsc -b` and
`npx eslint` pass clean. Note: the bigger lever for this one is a Cloudflare dashboard Cache Rule
for /r2/*, but the Cache-Control header is the in-code prerequisite that makes caching work.

---

This Cloudflare Workers + Hono repo currently has NO test setup (no `test` script, no vitest, no
config). Add one and write tests that lock in the security changes from the previous prompts
(reusable per-IP rate limiter; validation on POST /api/stats/pageview, POST /api/stats/contact,
POST /api/dogs/:id/contact; Cache-Control on GET /r2/:key).

SETUP
- Add dev deps: vitest and @cloudflare/vitest-pool-workers, choosing versions compatible with the
  installed wrangler (4.56.x) — let npm resolve rather than hardcoding a guess.
- Create vitest.config.ts using defineWorkersConfig from @cloudflare/vitest-pool-workers/config,
  pointing at the existing wrangler.json (wrangler: { configPath: "./wrangler.json" }) so tests get
  the real KV and MEDIA (R2) bindings via Miniflare. Keep the default isolated per-test storage.
- Add scripts: "test": "vitest run" and "test:watch": "vitest".
- Put tests in a top-level test/ directory. Drive the app with Hono's app.request(path, init, env),
  importing the default export from src/worker/index.ts and `env` from "cloudflare:test".
- Make sure `npx tsc -b` and `npx eslint .` STILL pass: give the test files their own tsconfig
  that references @cloudflare/vitest-pool-workers types and the "cloudflare:test" module (declare
  ProvidedEnv = Env), and make sure they're either included in the build graph or covered by lint —
  don't leave new files untyped/unlinted.

TESTS TO WRITE (assert behavior, not implementation):

Rate limiter (test/rate-limit.test.ts)
- The generalized core (registerRateLimit) allows up to max, blocks max+1 with retryAfterSeconds>0,
  and opens a fresh window once the window has elapsed (use vi.useFakeTimers to advance past it).
- Two different IPs (different CF-Connecting-IP) have independent buckets.
- The rateLimit() middleware returns 429 with a Retry-After header and an Italian { error } body
  when exhausted, and passes through (calls next) when allowed.
- Regression: POST /api/auth/login still allows 10 attempts / blocks the 11th with 429+Retry-After,
  and a successful admin/admin login (bootstrapped on first call) clears the counter.

pageview validation (test/stats-pageview.test.ts)
- A known static page → 200 and the stats:views:{today} counter increments.
- /adotta/{id} for a SEEDED real dog → 200; for a nonexistent id → 400 with NO KV write.
- A garbage/unknown page → 400; assert the stats:views:{today} JSON object did NOT gain a key
  (this is the unbounded-growth guard — the key assertion).
- page longer than 128 chars → 400.
- A non-UUID visitorId is ignored (no stats:uniq entry) while the request still 200s; a valid UUID
  visitorId IS recorded.
- Exceeding the per-IP limit → 429.

stats/contact validation (test/stats-contact.test.ts)
- dog_id "general" → 200 and stats:contacts:general increments.
- dog_id of a seeded real dog → 200.
- bogus dog_id → 400; assert KV key stats:contacts:{bogus} was NOT created (unbounded-key guard).
- Exceeding the per-IP limit → 429.

dogs/:id/contact (test/dogs-contact.test.ts)
- Seeded real dog → 200, contact count incremented, isContacted set true.
- Nonexistent id → 404; assert NO stats:contacts:{id} key created and the dogs list was not
  rewritten (existence is checked before any write).
- Exceeding the per-IP limit → 429.

r2 caching (test/r2.test.ts)
- Seed an object into the MEDIA bucket; GET /r2/{key} → 200 with
  Cache-Control: public, max-age=31536000, immutable and the etag still present.
- GET /r2/{missing} → 404 with a no-store / short-cache Cache-Control (not the long immutable one).

Seed test data through the bindings (env.KV.put / env.MEDIA.put) or via the app's own admin
endpoints. Note in a comment that Miniflare KV is locally strongly consistent, so concurrency/race
exactness of the counters is NOT faithfully testable here — these tests cover the deterministic
validation, status codes, headers, and key-creation guarantees only.

ACCEPTANCE: `npm test` is green, and `npx tsc -b` and `npx eslint .` still pass clean. If a test
reveals a real bug in the prompt 0–4 changes, fix the source (not the test) and note what you fixed.
