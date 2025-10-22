# Repository Guidelines

## Project Structure & Module Organization
The toolkit centers on `Linkedin-Style-Assistant/`, which houses the Bun CLI (`cli.ts`), feed parser (`linkedin-parser.ts`), formatter utilities, shared types, and an `outputs/` directory ignored by git except for `.gitkeep`. `index.ts` re-exports the parser and formatter for library consumers. Compiled artifacts land in `dist/` after a build; do not edit them directly. Keep auxiliary docs (`README.md`, `TECHNICAL_README.md`) in sync with behavior changes.

## Build, Test, and Development Commands
Run `bun install` once to sync dependencies. Use `bun run dev` for a hot-reloading CLI during parser work, or `bun run start feed.md -- --username "Your Name"` to execute the tool against a sample file (arguments after `--` pass through to the CLI). Ship binaries with `bun run build`, which emits Bun-targeted output into `dist/`. Execute the growing test suite with `bun test`; scope a run with `bun test Linkedin-Style-Assistant/parser.test.ts` when focusing on one module.

## Coding Style & Naming Conventions
Write modern TypeScript with ES modules and 2-space indentation, mirroring the existing files. Begin new files with a brief header comment as modeled in `index.ts`. Favor named exports, PascalCase for classes, camelCase for functions and variables, and kebab-case for filenames. Follow `CODING.MD`: eliminate dead code, keep logic single-responsibility, and limit `console` usage to CLI output that end users must see.

## Testing Guidelines
Use Bun’s built-in test runner (`bun:test`) to cover parsing edge cases, formatter output, and CLI option wiring. Co-locate specs next to their sources as `*.test.ts` or group them under `Linkedin-Style-Assistant/__tests__/`. Mock filesystem writes via `Bun.write` helpers so tests stay deterministic. Exercise both happy paths and malformed feed fragments before submitting a PR.

## Commit & Pull Request Guidelines
Write concise, imperative commit subjects (e.g., “Add hashtag normalization guard”) similar to the existing history. Each PR should describe motivation, key changes, manual test steps, and link any related issues. Attach CLI output snippets or generated artifacts when they illustrate the impact. Confirm `bun test` and, when relevant, a real feed run before requesting review.

## Security & Data Handling
Never commit personal feed exports or generated style guides; the root `.gitignore` already excludes `feed.md`, `*_style_guide.md`, and analyzer outputs—update that list if new sensitive files appear. Treat LinkedIn data as sensitive: scrub names in test fixtures, and prefer synthetic example posts in documentation.
