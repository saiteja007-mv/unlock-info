# 🎬 File Unlock Info - Live Demo

## Quick Installation & Demo

### Step 1: Install
```bash
cd ~/Projects/file-unlock-info
./install.sh
```

### Step 2: Test with Current Directory
```bash
unlock-info .
```

**Expected Output:**
```
🔍 Analyzing file locks...

📂 Target Path: /home/saiteja/Projects/file-unlock-info
💻 Platform: linux
🔧 Detection Methods: lsof, fuser

⚠️  Multiple process(es) using this file/folder:
...
```

---

## 🧪 Real-World Demo Scenarios

### Demo 1: File in Use by Text Editor

**Setup:**
```bash
# Terminal 1: Open a file
nano /tmp/test-file.txt
# (Keep it open)
```

**Test:**
```bash
# Terminal 2: Check what's using it
unlock-info /tmp/test-file.txt
```

**Result:**
```
⚠️  1 process(es) using this file/folder:

1. Process Details:
   Command:    nano
   PID:        12345
   User:       saiteja
   
💡 Suggested Actions:
   kill 12345
```

---

### Demo 2: Log File in Use

**Setup:**
```bash
# Terminal 1: Tail a log file
tail -f /var/log/syslog
# (Keep it running)
```

**Test:**
```bash
# Terminal 2: Check it
unlock-info /var/log/syslog
```

**Result:**
```
⚠️  1 process(es) using this file/folder:

1. Process Details:
   Command:    tail -f /var/log/syslog
   PID:        54321
   FD:         3r  (read mode)
```

---

### Demo 3: Directory with Running Process

**Setup:**
```bash
# Terminal 1: Start a Node.js server
cd ~/Projects/some-app
node server.js
# (Keep it running)
```

**Test:**
```bash
# Terminal 2: Try to delete and diagnose
rm -rf ~/Projects/some-app
# Error: Directory not empty or in use

unlock-info ~/Projects/some-app
```

**Result:**
```
⚠️  1 process(es) using this file/folder:

1. Process Details:
   Command:    node server.js
   PID:        9999
   User:       saiteja
   FD:         cwd  (current working directory)
```

---

### Demo 4: JSON Output for Scripting

**Test:**
```bash
unlock-info /tmp/test-file.txt --json
```

**Result:**
```json
{
  "success": true,
  "platform": "linux",
  "targetPath": "/tmp/test-file.txt",
  "methods": ["lsof", "fuser"],
  "processes": [
    {
      "command": "nano",
      "pid": "12345",
      "user": "saiteja",
      "fd": "4w",
      "type": "REG",
      "device": "8,1",
      "size": "1024",
      "node": "123456",
      "name": "/tmp/test-file.txt"
    }
  ]
}
```

---

### Demo 5: No Locks (Safe to Delete)

**Test:**
```bash
# Create and close a file
echo "test" > /tmp/safe-file.txt

# Check it
unlock-info /tmp/safe-file.txt
```

**Result:**
```
✅ No processes are using this file/folder
   The file should be safe to delete.
```

---

## 🎯 Interactive Demo Script

Save this as `demo.sh` and run it:

```bash
#!/bin/bash

echo "🎬 File Unlock Info - Interactive Demo"
echo "======================================"
echo ""

# Demo 1
echo "📝 Demo 1: Creating a locked file..."
echo "Test content" > /tmp/demo-file.txt
tail -f /tmp/demo-file.txt &
TAIL_PID=$!
sleep 1

echo ""
echo "Running: unlock-info /tmp/demo-file.txt"
unlock-info /tmp/demo-file.txt

# Cleanup
kill $TAIL_PID 2>/dev/null
rm /tmp/demo-file.txt

echo ""
echo "Press Enter to continue..."
read

# Demo 2
echo ""
echo "📁 Demo 2: Checking current directory..."
echo "Running: unlock-info ."
unlock-info .

echo ""
echo "Press Enter to continue..."
read

# Demo 3
echo ""
echo "📊 Demo 3: JSON output..."
echo "Running: unlock-info . --json | jq '.processes | length'"
PROCESS_COUNT=$(unlock-info . --json | jq '.processes | length')
echo "Found $PROCESS_COUNT processes using current directory"

echo ""
echo "✅ Demo complete!"
```

---

## 📸 Screenshot Examples

### Example 1: VS Code Locking a Folder
```
🔍 Analyzing file locks...

📂 Target Path: /home/user/my-project
💻 Platform: linux

⚠️  1 process(es) using this file/folder:

1. Process Details:
   ─────────────────────────────
   Command:    code /home/user/my-project
   PID:        12345
   User:       user
   FD:         cwd
   Type:       DIR

💡 Suggested Actions:
   1. Close the process:
      kill 12345
```

### Example 2: Multiple Processes
```
⚠️  3 process(es) using this file/folder:

1. Process Details:
   Command:    node server.js
   PID:        1001
   
2. Process Details:
   Command:    npm run dev
   PID:        1002
   
3. Process Details:
   Command:    bash
   PID:        1003
```

---

## 🎓 Video Tutorial Outline

If creating a video demo:

1. **Introduction** (30s)
   - Show the frustrating "can't delete" error
   - Introduce the tool

2. **Installation** (1min)
   - Clone/download
   - Run install script
   - Verify with `--version`

3. **Basic Usage** (2min)
   - Check a folder
   - Check a file
   - Interpret the output

4. **Real Scenarios** (3min)
   - Text editor locking file
   - Log file in use
   - Directory with running process

5. **Advanced Features** (2min)
   - JSON output
   - Verbose mode
   - Scripting integration

6. **Cross-Platform** (1min)
   - Show on Linux
   - Show on Windows
   - Show on macOS

7. **Wrap-up** (30s)
   - Key benefits
   - Where to get it
   - Call to action

---

## 🚀 Quick Start Commands

Copy-paste these to try it out:

```bash
# Install
cd ~/Projects/file-unlock-info && ./install.sh

# Test current directory
unlock-info .

# Create a test scenario
echo "test" > /tmp/test.txt && tail -f /tmp/test.txt &
unlock-info /tmp/test.txt
killall tail && rm /tmp/test.txt

# JSON output
unlock-info . --json | jq

# Help
unlock-info --help
```

---

## 📝 Demo Checklist

Before presenting:

- [ ] Install the tool
- [ ] Test basic functionality
- [ ] Prepare example files
- [ ] Check platform-specific features
- [ ] Test JSON output
- [ ] Have backup demo scenarios ready
- [ ] Verify all dependencies installed

---

## 💬 Demo Script (Presentation)

> "Ever tried to delete a file and got 'file is open in another program'? Frustrating, right?"
>
> "File Unlock Info solves this. Just run:"
>
> `unlock-info /path/to/locked-file`
>
> "And it tells you exactly what's using it - the process name, PID, everything."
>
> "Works on Windows, Linux, and Mac. Let me show you..."
>
> [Live demo]
>
> "See? Now you know it's VS Code. Just close it, or:"
>
> `kill 12345`
>
> "Problem solved. No more guessing."

---

**End of Demo Guide** 🎬
