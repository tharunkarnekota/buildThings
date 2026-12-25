---
name: tkk-run-steps
description: Use when the user wants to do something themselves and asks for the exact commands - what to type, where to type it, which terminal (PowerShell or Command Prompt), and in what order. Covers local setup, running apps, migrations, installs and deploy steps. Triggers - "tkk-run-steps", "give me the commands", "I want to do it myself", "what should I type and where", "step by step commands", "which terminal", "how do I run this", "commands and paths".
---

# TKK Run Steps
## Overview

Hand the user a numbered runbook they can follow alone. Each step says which terminal window to use, which folder to be in, the exact command, and what success looks like.

**Core principle:** the user runs the commands themselves. You only run read-only checks, and every command you write must work as-is on their machine.

## Step 1: Check before you write

Run read-only checks so that no command you write will fail. Check whatever applies:
- **Shell:** which one is available (PowerShell 5.1 or 7, Git Bash, cmd). Pick **one** shell for the whole runbook, usually PowerShell on Windows.
- **Script policy:** `Get-ExecutionPolicy -List`, if you'll tell them to run `.ps1` scripts. If they're blocked, add a fix step.
- **Script parameters:** read the `param(...)` block of any script you'll call, and use its real parameter names.
- **Ports and containers:** check that the ports and container names you'll use are free (`Get-NetTCPConnection`, `docker ps -a`).
- **Tools:** check the SDK, runtime and Node versions the steps rely on.

If something conflicts, stop and tell the user before you give the steps.

## Step 2: Write the runbook

Write in clear, full sentences, even if a terse or caveman mode is active. The user has to follow the order exactly.

Use this structure:

````markdown
Use **PowerShell** for everything, not Command Prompt. <why, e.g. scripts are already allowed on your machine>

To open PowerShell: Start menu → type **PowerShell** → open **Windows PowerShell**. The VS Code terminal (`` Ctrl+` ``) also works.

You'll use N windows:
- **Window 1:** setup steps 1–X. You can close it afterwards.
- **Window 2:** <long-running thing>. Leave it open.

---

## Window 1: <purpose>

### Step 1: <action>
Path: anywhere.   (or: `cd D:\full\path` as the first line of the code block)
```powershell
<exact command>
```
Then check:
```powershell
<verify command>
```
You should see `<exact expected output>`.

### Step 2: ...

---

## Window 2: <purpose> (open a new PowerShell and leave it open)

### Step N
...It's ready when you see `<exact log line>`. To check, open `<url>` in a browser.

---

## Next time: restart everything
<the short set of commands to bring it all back up, and which steps don't need repeating>

If any step fails, paste the error here.
````

## Rules for each step

- **Heading:** `### Step N: <verb> <thing>`. Number the steps straight through all windows.
- **Location:** give the full absolute path with `cd` inside the code block, or write "Path: anywhere".
- **Commands:** one command per line, copy-paste ready, no prompt prefixes (`PS>`, `$`).
- **Success check:** after each step, say what success looks like, quoting the exact text, log line or URL.
- **Wait times:** say so when a step is slow ("the first build takes a few minutes") or needs a pause ("wait about 10 seconds").
- **Values only the user knows:** passwords, emails and usernames go in as `<your nuget password>`. Say "Replace the `<...>` values" right before that block.
- **Popups and prompts:** tell them what to click ("A popup asks whether to install the certificate. Click **Yes**.").
- **Long-running processes** (servers, `npm run dev`, `dotnet run`) each get their own window with "leave it open".
- **Results they need later:** state them plainly after the step that produces them ("Your login is **your email** with password **`Random@123`**").

## File edits

Don't ask them to edit a file blind. Give:
1. The open command: `notepad <full path>`
2. Either the exact lines to set:
   ```
   KEY=value
   ```
   or a find/replace table for Notepad (`Ctrl+H` → **Replace All**):

   | Find what | Replace with |
   |---|---|
   | `old` | `new` |
3. "Save and close."

## Command pitfalls (Windows)

- PowerShell 5.1 mangles embedded double quotes passed to native programs (`docker exec ... psql -c "... \"Name\" ..."`). Use tools that avoid quoting instead. For example, `createdb` keeps mixed-case database names, and `psql -d MixedCaseDb` needs no quotes.
- Don't use `&&` in PowerShell 5.1. Put commands on separate lines, or join them with `;`.
- To set an environment variable for later commands in the same window, use `$env:NAME="value"`, not `set NAME=value`.
- If a command only works in cmd (or only in PowerShell), say so on that step.

## Don't

- Don't run the steps yourself when the user said they want to do it. Read-only checks are fine.
- Don't mix shells without saying so.
- Don't leave a step without a success check.
- Don't cram several windows' worth of work into one section.
