# Repository Guidelines

## Project Structure & Module Organization
- Core Bun/TypeScript sources live at repo root: `cli.ts` (entry CLI), `linkedin-parser.ts` (HTML-to-structured posts), `output-formatter.ts`, `types.ts`, and helpers in `utils.ts`.
- Legacy Python workflow remains in `linkedin_parser.py`; keep parity between TS and Python when fixing parsing logic.
- Generated artifacts land under `outputs/`; keep it gitignored and avoid committing run results.
- Prompts and reference content sit in `style_generation_prompt.md` and `README.md`; treat them as documentation assets.

## Build, Test, and Development Commands
- `bun run cli.ts feed.md -u "Your Name" --format markdown`: run the Bun CLI directly; outputs markdown into `outputs/`.
- `bun run cli.ts feed.md --both --style-prompt`: produce text + markdown with the style prompt header for downstream LLM projects.
- `python3 linkedin_parser.py feed.md -u "Your Name" --style-prompt -f markdown -o my_style_guide.md`: parity script for environments without Bun.
- Add a `feed.md` sample under `outputs/fixtures/` when manual testing new parsing rules.

## Coding Style & Naming Conventions
- TypeScript/JavaScript uses 2-space indents, single quotes, trailing semicolons, and Bun APIs (`Bun.file`, `Bun.write`); prefer ES modules.
- Keep parser helpers pure and deterministic; store RegExp patterns in arrays with inline comments explaining intent.
- Name new files in kebab-case for scripts (`something-tool.ts`) and camelCase for internal functions.
- Python fallback follows PEP 8 with snake_case functions; mirror any TypeScript naming changes.

## Testing Guidelines
- No automated suite yet; write targeted Bun scripts or Node snippets to confirm parser behavior on varied LinkedIn exports.
- When adding features, capture before/after diffs from `outputs/` to verify post counts, link extraction, and metadata.
- Prefer example feeds anonymized in `outputs/fixtures/` so regressions are reproducible without exposing real profiles.

## Commit & Pull Request Guidelines
- Existing history favors concise summaries with optional context after a colon (e.g., `Parser: tighten repost filter`); keep first line ≤ 72 chars.
- Break work into logical commits: parser logic, formatter updates, docs, etc., to simplify review.
- Pull requests should include: problem statement, solution notes, testing evidence (commands run, sample files), and any follow-up TODOs.
- Attach redacted output snippets or screenshots if UI/formatting changes affect downstream consumption.
