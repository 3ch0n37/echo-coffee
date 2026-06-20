<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Package manager: bun, not node

This project uses [bun](https://bun.sh). Use bun in place of node/npm:

- `bun install` — not `npm install`
- `bun run <script>` (or `bun dev`, `bun run build`, `bun lint`) — not `npm run <script>`
- `bunx <tool>` (or `bun x <tool>`) — not `npx <tool>`, e.g. `bunx tsc --noEmit`, `bunx eslint app`
- `bun add` / `bun remove` — not `npm install` / `npm uninstall`

The lockfile is `bun.lock`. Don't introduce `package-lock.json` or run npm/yarn/pnpm.
