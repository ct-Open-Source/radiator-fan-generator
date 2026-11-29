# Claude-specific notes

Shared rules live in [AGENTS.md](AGENTS.md); current state in [HANDOVER.md](HANDOVER.md). Read both first.

- Prefer the dedicated file tools over shell for reading/editing. Run `npm run typecheck && npm run lint && npm test` before committing.
- Do not run formatters over the whole repo without `.prettierignore` (protects the user's `task.md`).
- When verifying UI or diagrams, build (`npm run build`), serve with `npx vite preview --port 4173 --strictPort`, and look at a Playwright screenshot; passing tests do not prove a diagram or model looks right.
- Don't kill processes with `pkill -f` patterns that match your own command line; use `fuser -k <port>/tcp`.
- Report failures faithfully: say which tests failed and why; never describe an unrun test as passing.
