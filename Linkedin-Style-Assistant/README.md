# LinkedIn Style Assistant - Create Your AI Writing Twin

**Stop posting generic AI slop. Get a writing assistant that sounds exactly like YOU in 5 minutes.**

---

## 🎯 Why Use This?

- **It's FREE** - No subscriptions, no API costs, no BS  
- **You won't look like a tool** - Posts sound like YOU, not ChatGPT's generic voice  
- **5-minute setup** - Seriously, that's it  
- **Actually works** - Creates content your followers won't immediately flag as AI-generated  

---

## 🔧 What You'll Need

- Bun installed locally (`bun --version` should work)
- A `feed.md` file containing your copied LinkedIn posts
- The TypeScript source files from this repository in the same folder as `feed.md`

---

## 🚀 **Not Technical? Just Paste This Entire README Into Your AI:**

Copy everything below this line and paste it into ChatGPT, Claude, or any AI assistant:

```
I want to create a LinkedIn writing assistant that sounds exactly like me. I have a tool that extracts my LinkedIn posts and creates a style guide. Please guide me through this entire process step by step:

Here are the instructions I need help with:

# LinkedIn Style Assistant - Create Your AI Writing Twin

**Stop posting generic AI slop. Get a writing assistant that sounds exactly like YOU in 5 minutes.**

## 🎯 Why Use This?

- **It's FREE** - No subscriptions, no API costs, no BS
- **You won't look like a tool** - Posts sound like YOU, not ChatGPT's generic voice
- **5-minute setup** - Seriously, that's it
- **Actually works** - Creates content your followers won't immediately flag as AI-generated

## Step 1: Download the Files
1. Download these files to a new folder:
   - `cli.ts`
   - `linkedin-parser.ts`
   - `output-formatter.ts`
   - `types.ts`
   - `style_generation_prompt.md`

2. Install [Bun](https://bun.sh). It's the runtime that executes the TypeScript CLI.
   - **Check:** Open Terminal/Command Prompt and run `bun --version`
   - **If not installed:** Follow the instructions at https://bun.sh/docs/installation

## Step 2: Copy Your LinkedIn Posts
1. Go to your LinkedIn activity page:  
   `https://www.linkedin.com/in/YOURUSERNAME/recent-activity/all/`  
   *(Replace YOURUSERNAME with your actual LinkedIn username)*

2. **Select your posts:**
   - Click and drag your mouse to highlight posts
   - Scroll down while holding to select more posts
   - **Tip:** 20-50 posts work best for good style analysis

3. **Copy the content:** Press `Ctrl+C` (Windows) or `Cmd+C` (Mac)

## Step 3: Create Your Feed File
1. In the same folder as the downloaded files, create a new file named `feed.md`
2. Open `feed.md` in a text editor
3. **Paste everything** you copied from LinkedIn: `Ctrl+V` (Windows) or `Cmd+V` (Mac)
4. Save the file

## Step 4: Run the Bun CLI
1. Open Terminal/Command Prompt
2. Navigate to your folder:
   ```bash
   cd path/to/your/folder
   ```
3. **Run this command** (replace "Your Name" with your actual LinkedIn name):
   ```bash
   bun run cli.ts feed.md -u "Your Name" --format markdown --style-prompt -o my_style_guide.md
   ```

**What happens:** The CLI will:
- ✅ Remove all the LinkedIn junk (buttons, ads, other people's posts)
- ✅ Extract only YOUR original posts
- ✅ Add special instructions for AI to analyze your writing style
- ✅ Save a clean file to `outputs/my_style_guide.md`

## Step 5: Set Up Your AI Writing Assistant
1. **Open your preferred AI:** ChatGPT, Claude, or similar
2. **Create a NEW project/chat** (very important!)
   - This keeps your style guide separate from other conversations
   - In ChatGPT: Use "Projects" feature or start a completely new chat
   - In Claude: Start a new conversation

3. **Add your style guide:**
   - **If you have "Projects" or "System Instructions":** Paste the entire content of `my_style_guide.md` in the system instructions area
   - **If you don't have that feature:** Paste the entire content of `my_style_guide.md` as your first message

4. **Start with this instruction:** 
   ```
   Please analyze my writing style and create a comprehensive style guide. Then, help me write new posts in my voice.
   ```

## Step 6: Start Writing!
Now you can:
- Ask the AI to write posts in your style
- Get suggestions for topics you typically cover
- Maintain your consistent voice across all content
- Generate hashtags that match your usual patterns

Please guide me through each step and help me troubleshoot any issues I encounter.
```

*(Then follow the AI's guidance through the process)*

---

## 🚀 Quick Start (5 Minutes)

### Step 1: Download the Files
1. Download the TypeScript files plus this README into a new folder.
2. Install Bun if you have not already:
   ```bash
   curl -fsSL https://bun.sh/install | bash
   ```
3. **Verify Bun:** `bun --version`

### Step 2: Copy Your LinkedIn Posts
1. Go to your LinkedIn activity page:  
   `https://www.linkedin.com/in/YOURUSERNAME/recent-activity/all/`
2. Highlight 20-50 of your posts and copy them.

### Step 3: Create Your Feed File
1. Create a file named `feed.md`
2. Paste your copied posts into `feed.md`
3. Save the file

### Step 4: Run the Bun CLI
```bash
bun run cli.ts feed.md -u "Your Name" --format markdown --style-prompt -o my_style_guide.md
```

**What happens:** 
- ✅ Filters out reposts and UI fluff  
- ✅ Keeps only your content with metadata  
- ✅ Prepends the style prompt if requested  
- ✅ Writes outputs to the `outputs/` folder (`my_style_guide.md`, plus `.txt`/`.json` if you use `--both`)  

### Step 5: Set Up Your AI Writing Assistant
1. Open ChatGPT, Claude, etc.
2. Start a fresh project or chat
3. Paste the contents of `outputs/my_style_guide.md`
4. Ask the AI to learn your style and co-write new posts

### Step 6: Start Writing!
Use the AI to brainstorm hooks, draft full posts, or generate hashtag sets that sound like you.

Best practice? Draft a skeleton yourself and let the AI refine it—this framework keeps you in charge while the AI does the heavy lifting.

---

## 🎯 Pro Tips

### For Best Results:
- **Use 20-50 posts** for good style analysis
- **Include recent posts** (your style may have evolved)
- **Mix different post types** (insights, questions, announcements)

### Common Issues:
- **"bun: command not found"** → Install Bun or reload your shell after installation
- **"File not found"** → Make sure `feed.md` is in the same folder as the CLI files
- **Empty output** → Confirm the `-u` name exactly matches your LinkedIn display name

### Advanced Options:
```bash
# Include reposts in analysis
bun run cli.ts feed.md -u "Your Name" --include-reposts --format markdown --style-prompt -o complete_style.md

# Generate text + markdown + json in one go
bun run cli.ts feed.md -u "Your Name" --both --style-prompt -o my_analysis

# Quick preview in the terminal without saving new files
bun run cli.ts feed.md --format text
```

---

## 📁 What You'll Get

After running the CLI, you'll have:
- `outputs/my_style_guide.md` - **Your complete style guide** (paste into your AI)
- `outputs/my_style_guide.txt` / `.json` if you used `--both`
- Clean, structured content ready for AI analysis

---

## 🤔 Why This Works

The AI learns:
- **Your tone** (formal, casual, humorous, serious?)
- **Your sentence patterns** (short & punchy vs. long & thoughtful?)
- **Your favorite topics** and how you approach them
- **Your formatting style** (emojis, hashtags, line breaks)
- **Your unique phrases** and expressions

**Result:** An AI that writes LinkedIn posts indistinguishable from your own voice.

---

## 🆘 Need Help?

**Quick fixes:**
- Ensure all TypeScript files, `feed.md`, and `style_generation_prompt.md` are in the same folder
- Double-check your exact LinkedIn name spelling
- Rerun the CLI with `--format text` to inspect raw output quickly
- Copy more posts if you get "no posts found"

**Still stuck?** Open an issue and include the command you ran plus a redacted snippet of your feed so maintainers can reproduce bugs quickly.

---

**🎉 You're ready to create your AI writing twin!**

Your LinkedIn content creation is about to get a whole lot easier.
