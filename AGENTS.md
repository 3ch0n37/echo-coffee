<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Package manager: npm, runtime: node

This project uses npm as its package manager and Node.js as its runtime:

- `npm install` — install dependencies
- `npm run <script>` (e.g. `npm run dev`, `npm run build`, `npm run lint`)
- `npx <tool>` — e.g. `npx tsc --noEmit`, `npx eslint app`
- `npm install <pkg>` / `npm uninstall <pkg>` — add and remove dependencies

The lockfile is `package-lock.json`. Don't run yarn or pnpm.

# Next.js DevTools MCP server

This project ships a `next-devtools` MCP server (configured in `.mcp.json`, run via
`npx -y next-devtools-mcp@latest`). It exposes Next.js documentation and tools, plus
direct interaction with the running dev app.

- When its `mcp__next-devtools__*` tools are available, prefer them for Next.js
  questions and for inspecting the running app — they reflect this installed version,
  which (as noted above) differs from training data.
- For app interaction, the dev server must be running (`npm run dev`).
- It's a project-scoped server, so it needs a one-time approval in Claude Code (run
  `claude` and approve it). Until approved, the tools won't appear; fall back to reading
  `node_modules/next/dist/docs/`.
