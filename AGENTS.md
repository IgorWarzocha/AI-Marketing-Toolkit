# AI Marketing Toolkit - Agent Guidelines

## Build/Test Commands
- **Run LinkedIn parser**: `python3 "Linkedin Style Assistant/linkedin_parser.py" feed.md -u "Your Name" --style-prompt -f markdown -o my_style_guide.md`
- **Test single post**: `python3 "Linkedin Style Assistant/linkedin_parser.py" feed.md -u "Your Name" -f json | head -50`
- **Debug mode**: Use JSON output to see metadata and extraction details
- **No linting/testing framework** - single-file Python script

## Code Style Guidelines
- **Python 3.6+** with type hints using `typing` module
- **Imports**: Standard library first (re, json, argparse, typing, pathlib)
- **Naming**: snake_case for variables/functions, PascalCase for classes
- **Error handling**: Try/except blocks with descriptive error messages
- **Docstrings**: Triple quotes for module/class documentation
- **Line length**: Not strictly enforced, aim for readability
- **Functions**: Keep focused, single responsibility, return structured data
- **Regex patterns**: Use raw strings (r'pattern') for readability
- **File paths**: Use `pathlib.Path` for path operations
- **JSON output**: Use `ensure_ascii=False` for proper encoding

## Project Structure
- Single-file script (`linkedin_parser.py`) with embedded classes
- Configuration via command-line arguments (argparse)
- Output formats: text, json, markdown
- Style prompt loaded from external `style_generation_prompt.md`