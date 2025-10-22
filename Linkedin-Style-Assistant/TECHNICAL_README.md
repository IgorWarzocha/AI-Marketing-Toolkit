# LinkedIn Feed Parser (TypeScript/Bun)

High-level reference for maintainers working on the TypeScript/Bun rewrite of the LinkedIn feed parser.

## Features
- **Clean Content Extraction**: Filters UI fluff, alt-text noise, and repost boilerplate.
- **User Filtering**: `-u/--username` keeps original posts for a single author.
- **Multiple Outputs**: Text, markdown, and JSON with engagement + metadata.
- **Style Prompt Injection**: `--style-prompt` prepends `style_generation_prompt.md` to markdown exports.
- **Repost Toggle**: `--include-reposts` reinstates reshared posts when needed.

## Prerequisites
- [Bun](https://bun.sh) ≥ 1.1 (`bun --version` to verify).
- Node-style familiarity with ES modules and async/await.
- Access to LinkedIn export copied into `feed.md`.

## Installation
```bash
git clone <repository>
cd Linkedin-Style-Assistant
# Optional: install deps if we add third-party packages later
bun install
```

## Usage

### Basic Invocations
```bash
# Extract all posts as clean text (stdout)
bun run cli.ts feed.md

# Filter by username and write markdown with style prompt
bun run cli.ts feed.md -u "Igor Warzocha" --format markdown --style-prompt -o igor_style

# Produce JSON payload for downstream tooling
bun run cli.ts feed.md -f json -o posts_snapshot
```

### Style Guide Workflow
```bash
# Create LLM-ready markdown with analysis prompt at the top
bun run cli.ts feed.md -u "Igor Warzocha" --format markdown --style-prompt -o style_guide

# Emit all three formats (text, markdown, json)
bun run cli.ts feed.md -u "Igor Warzocha" --both --style-prompt -o analysis_bundle
```

### Advanced Options
```bash
# Include reposts in the dataset
bun run cli.ts feed.md --include-reposts --format json -o complete_feed

# Quick preview in terminal without writing files
bun run cli.ts feed.md --format text -o -
```

## Command Line Options

| Option | Description |
|--------|-------------|
| `input_file` | Path to LinkedIn feed file |
| `-u, --username` | Filter posts by username (original posts only) |
| `-f, --format` | Output format: `text`, `json`, `markdown` (default: text) |
| `--both` | Output text + markdown (json always written when both is set) |
| `--include-reposts` | Include reposts in output (default: filter out) |
| `--style-prompt` | Add LLM style prompt to markdown output |
| `-o, --output` | Base filename for output files (written to `outputs/`) |

## Output Formats

### JSON
```json
{
  "post_id": "post_1",
  "post_number": 1,
  "type": "original",
  "author": "Igor Warzocha",
  "content": {
    "text": "Post content here...",
    "word_count": 45,
    "hashtags": ["#ai", "#tech"],
    "mentions": ["user"]
  },
  "links": [
    {
      "url": "https://example.com",
      "title": "Article Title"
    }
  ],
  "engagement": {
    "likes": 120,
    "comments": 12
  },
  "performance": {
    "total_engagement": 132,
    "engagement_rate": 0.04
  },
  "raw_line_count": 37
}
```

### Markdown
```markdown
## Post 1 (original)

Post content here...

**Links:**
- [Article Title](https://example.com)

---
```

### Text
```
=== Post 1 (original) ===
Post content here...

Links:
  • Article Title
  https://example.com
```

## Style Prompt Integration
- `OutputFormatter.generateMarkdownOutput` loads `style_generation_prompt.md` when `--style-prompt` is passed.
- Prompt lives alongside the TypeScript modules; keep it updated with voice-analysis expectations.
- Markdown output always terminates posts with `---` for easy parsing in downstream tooling.

## Architecture & File Layout
```
Linkedin-Style-Assistant/
├── cli.ts                 # Commander-based CLI entrypoint
├── linkedin-parser.ts     # Core parser (cleaning, metadata extraction)
├── output-formatter.ts    # Output generation for text/json/markdown
├── types.ts               # Shared type definitions
├── utils.ts               # Helper utilities (string ops, parsing helpers)
├── style_generation_prompt.md
├── README.md
└── outputs/               # Generated artifacts (gitignored)
```

## Development Notes
- Use `bun run cli.ts` while iterating; Bun transpiles TS on the fly.
- Parser heuristics live in `LinkedInParser` (`fluffPatterns`, metadata extraction); keep them pure and unit-testable when tests are added.
- Consider adding fixtures under `outputs/fixtures/` for regression checks—never commit personal LinkedIn data.

## Troubleshooting
- **No output**: Confirm the username string matches LinkedIn exactly; try without `-u` to verify parsing.
- **Malformed links**: Inspect `Post.links` in JSON output; adjust regex patterns in `linkedin-parser.ts`.
- **Prompt missing**: Ensure `--style-prompt` flag is set and `style_generation_prompt.md` exists next to the CLI files.

## Contributing
1. Fork and branch (`feat/parser-tune` style).
2. Update documentation when flags or defaults shift.
3. Provide sample input/output diffs in PR description.

## License
MIT License - see `LICENSE` for details.
