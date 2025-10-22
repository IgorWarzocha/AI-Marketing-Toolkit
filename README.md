# AI Marketing Toolkit

> **Free tools that shouldn't cost money in 2025**

A collection of open-source tools for marketing, content creation, and AI-powered workflows. No subscriptions, no API costs, no bullshit.

## 🚀 What's Included

### LinkedIn Style Assistant
Create your AI writing twin that sounds exactly like you. Extract your LinkedIn posts and generate a personalized style guide for AI assistants. Built with TypeScript for modern development.

**Stop paying for:**
- AI writing assistants with monthly fees
- Style analysis tools
- Content generation platforms

**Get instead:**
- Your exact writing voice captured in minutes
- Free AI posts that sound like YOU
- No recurring costs

## 🛠️ Quick Start

### LinkedIn Style Assistant
```bash
# 1. Install dependencies
bun install

# 2. Copy your LinkedIn posts to feed.md
# 3. Run the parser
bun run start feed.md -u "Your Name" --style-prompt -f markdown

# 4. Find your style guide in Linkedin-Style-Assistant/outputs/
# 5. Paste the output into any AI assistant
# 6. Start writing posts in your voice
```

## 📁 Project Structure

```
AI Marketing Toolkit/
├── Linkedin-Style-Assistant/        # LinkedIn post parser (TypeScript)
│   ├── cli.ts                      # Command-line interface
│   ├── linkedin-parser.ts          # Core parsing logic
│   ├── output-formatter.ts         # Output handlers
│   ├── types.ts                    # TypeScript interfaces
│   ├── utils.ts                    # Utility functions
│   ├── outputs/                    # Generated style guides
│   └── README.md                   # Detailed instructions
├── AGENTS.md                        # Development guidelines
├── CODING.MD                       # Coding standards
└── README.md                       # This file
```

## 🎯 Why This Exists

Marketing tools have become ridiculously expensive. Companies charge monthly fees for simple AI integrations that should be free. This toolkit democratizes access to essential marketing tools.

**Our principles:**
- ✅ Free forever
- ✅ No API dependencies
- ✅ Privacy-focused (local processing)
- ✅ Open source
- ✅ Community driven

## 🤝 Contributing

Found a tool that shouldn't cost money? Add it! See [AGENTS.md](AGENTS.md) for development guidelines.

**What we're looking for:**
- Tools that solve common marketing problems
- Scripts that replace expensive SaaS products
- AI workflows that don't require paid APIs
- Privacy-focused alternatives to data-harvesting tools

## 📄 License

MIT License - do whatever you want with this code.

---

**Stop paying for things that should be free.** 🚀