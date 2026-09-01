<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

<!-- BEGIN:delegated-agent-ops -->
# How to verify your work in this repo (read before running anything)

The only gates are:

```
npm run build
npm run lint
npm test
```

A change is "verified" when all three of the above pass.

**Never start a dev or preview server to check your work.** Do NOT run `next dev`,
`next start`, `npm run dev`, or `npm run start`. On this machine those fork a worker
process that fails with `spawn EPERM` under the agent sandbox and will hang your run
for no benefit. Do not attempt any browser/runtime smoke check — if you would want one,
report it as "not run (sandbox)" and rely on `npm run build` + `npm run lint` + `npm test` instead.

**Minimize shell gymnastics on Windows.** Commands run through PowerShell, where quoting
is fragile (e.g. `rg "href=\"...\""` is misparsed). Prefer the editor/file tools over
shell `rg`/`New-Item`; when you must shell out, keep quoting simple.
<!-- END:delegated-agent-ops -->
