# 🔓 File Unlock Info

> **Stop wondering why files won't delete. Know exactly what's blocking them.**

A cross-platform CLI tool that tells you which processes are using a file or folder, preventing deletion. Works on **Windows**, **macOS**, and **Linux**.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen)](https://nodejs.org/)

---

## 🎯 The Problem It Solves

Ever seen these frustrating errors?

**Windows:**
```
The action can't be completed because the folder is open in another program
```

**Linux:**
```
rm: cannot remove 'folder': Directory not empty
Device or resource busy
```

**macOS:**
```
The item "folder" is in use
```

**This tool tells you exactly what's using it and how to fix it!**

---

## ✨ Features

- 🖥️ **Cross-platform** - Works on Windows, Linux, and macOS
- 🔍 **Multiple detection methods** - Uses lsof, fuser, procfs, PowerShell, and more
- 📊 **Detailed information** - Shows PID, process name, user, and file descriptors
- 💡 **Actionable suggestions** - Provides exact commands to close blocking processes
- 🎨 **Beautiful output** - Color-coded and easy to read
- ⚡ **Fast** - Instant results
- 📄 **JSON output** - Perfect for scripting and automation

---

## 📦 Installation

### Prerequisites

**All platforms require Node.js (v14 or higher)**

Check if you have Node.js:
```bash
node --version
```

If not installed, download from: https://nodejs.org/

---

### 🐧 Linux Installation

#### Option 1: Quick Install (Recommended)

```bash
# Clone the repository
git clone https://github.com/saiteja007-mv/unlock-info.git
cd unlock-info

# Run the installer
chmod +x install.sh
./install.sh
```

#### Option 2: Manual Install

```bash
# Clone the repository
git clone https://github.com/saiteja007-mv/unlock-info.git
cd unlock-info

# Install dependencies
npm install

# Link globally
npm link
```

#### Optional: Install detection tools

For best results, install these optional tools:

**Debian/Ubuntu:**
```bash
sudo apt update
sudo apt install lsof psmisc
```

**Fedora/RHEL:**
```bash
sudo dnf install lsof psmisc
```

**Arch Linux:**
```bash
sudo pacman -S lsof psmisc
```

#### Verify Installation

```bash
unlock-info --version
whatsopen --help
```

---

### 🪟 Windows Installation

#### Option 1: Using Git Bash (Recommended)

1. **Install Git for Windows** (includes Git Bash)
   - Download from: https://git-scm.com/download/win
   - During installation, select "Git Bash" option

2. **Open Git Bash** and run:
```bash
# Clone the repository
git clone https://github.com/saiteja007-mv/unlock-info.git
cd unlock-info

# Install dependencies
npm install

# Link globally
npm link
```

#### Option 2: Using PowerShell

1. **Open PowerShell as Administrator**

2. **Run:**
```powershell
# Clone the repository
git clone https://github.com/saiteja007-mv/unlock-info.git
cd unlock-info

# Install dependencies
npm install

# Link globally (may require admin)
npm link
```

#### Option 3: Using Command Prompt

```cmd
# Clone the repository
git clone https://github.com/saiteja007-mv/unlock-info.git
cd unlock-info

# Install dependencies
npm install

# Link globally
npm link
```

#### Windows-Specific Notes

- For full detection capabilities, run PowerShell as **Administrator**
- The `openfiles` command (used for advanced detection) requires admin privileges
- Basic detection works without admin rights

#### Verify Installation

```cmd
unlock-info --version
```

---

### 🍎 macOS Installation

#### Option 1: Quick Install (Terminal)

```bash
# Clone the repository
git clone https://github.com/saiteja007-mv/unlock-info.git
cd unlock-info

# Run the installer
chmod +x install.sh
./install.sh
```

#### Option 2: Using Homebrew (if you have it)

```bash
# Clone first
git clone https://github.com/saiteja007-mv/unlock-info.git
cd unlock-info

# Install dependencies
npm install

# Link globally
npm link
```

#### macOS-Specific Notes

- macOS includes `lsof` by default - no additional tools needed!
- Works out of the box on all macOS versions (10.12+)

#### Verify Installation

```bash
unlock-info --version
whatsopen --help
```

---

## 🚀 Usage

### Basic Usage

```bash
unlock-info <path-to-file-or-folder>
```

or use the shorter alias:

```bash
whatsopen <path-to-file-or-folder>
```

---

### Examples

#### Example 1: Check a locked folder

```bash
unlock-info ~/Documents/MyProject
```

**Output:**
```
🔍 Analyzing file locks...

📂 Target Path: /home/user/Documents/MyProject
💻 Platform: linux
🔧 Detection Methods: lsof, fuser

⚠️  2 process(es) using this file/folder:

1. Process Details:
   ─────────────────────────────
   Command:    code /home/user/Documents/MyProject
   PID:        12345
   User:       username
   FD:         cwd
   Type:       DIR

2. Process Details:
   ─────────────────────────────
   Command:    node server.js
   PID:        12346
   User:       username
   FD:         4r
   Type:       REG

💡 Suggested Actions:

   1. Close the process:
      kill 12345
      (or force: kill -9 12345)

   2. Close the process:
      kill 12346
      (or force: kill -9 12346)

   Or close the applications manually.
```

#### Example 2: Check a specific file

```bash
unlock-info /var/log/myapp.log
```

#### Example 3: Check current directory

```bash
unlock-info .
```

#### Example 4: Windows path

```bash
unlock-info "C:\Users\YourName\Documents\MyFolder"
```

#### Example 5: JSON output (for scripting)

```bash
unlock-info ~/file.txt --json
```

**Output:**
```json
{
  "success": true,
  "platform": "linux",
  "targetPath": "/home/user/file.txt",
  "methods": ["lsof", "procfs"],
  "processes": [
    {
      "command": "nano",
      "pid": "54321",
      "user": "username",
      "fd": "4w",
      "type": "REG"
    }
  ]
}
```

#### Example 6: Verbose mode

```bash
unlock-info ~/folder -v
```

---

## 📋 Command-Line Options

| Option | Alias | Description |
|--------|-------|-------------|
| `<path>` | - | Path to file or folder (required) |
| `--json` | `-j` | Output results as JSON |
| `--verbose` | `-v` | Show detailed information |
| `--version` | `-V` | Show version number |
| `--help` | `-h` | Show help information |

---

## 🛠️ How It Works

### Linux
- **lsof** (List Open Files) - Most reliable method
- **fuser** (File User) - Identifies processes using files
- **/proc filesystem** - Directly inspects kernel file descriptors

### Windows
- **PowerShell** - Analyzes process modules
- **openfiles** - Windows built-in utility (requires admin)

### macOS
- **lsof** (built-in) - Native macOS tool

---

## 💻 Platform-Specific Usage

### Linux Commands

```bash
# Basic check
unlock-info /path/to/folder

# With sudo for system processes
sudo unlock-info /var/log/system.log

# Pipe to grep for specific process
unlock-info . | grep node
```

### Windows Commands

```powershell
# PowerShell
unlock-info "C:\Program Files\MyApp"

# Check with admin privileges (PowerShell as Admin)
unlock-info "C:\Windows\System32\drivers"

# Using in scripts
$result = unlock-info "C:\temp\file.txt" --json | ConvertFrom-Json
```

### macOS Commands

```bash
# Check application support folder
unlock-info ~/Library/Application\ Support/MyApp

# Check mounted volumes
unlock-info /Volumes/ExternalDrive
```

---

## 🎓 Common Use Cases

### 1. **Can't Delete a Folder**

**Problem:**
```bash
rm -rf ~/old-project
# Error: Directory not empty
```

**Solution:**
```bash
unlock-info ~/old-project
# See which process is using it
# Close the process or kill it
```

---

### 2. **USB Drive Won't Eject**

**Problem:**
```
umount: target is busy
```

**Solution:**
```bash
unlock-info /media/usb
# Close any terminals or programs using the drive
```

---

### 3. **Log File Won't Rotate**

**Problem:**
```
mv: cannot move '/var/log/app.log': Text file busy
```

**Solution:**
```bash
sudo unlock-info /var/log/app.log
# See which process has the file open
# Restart the service or send SIGHUP
```

---

### 4. **Docker Volume Won't Remove**

**Problem:**
```
docker volume rm myvolume
# Error: volume is in use
```

**Solution:**
```bash
unlock-info /var/lib/docker/volumes/myvolume
```

---

## 🔧 Advanced Usage

### Scripting Example (Bash)

```bash
#!/bin/bash
# Auto-check and kill processes

TARGET="/path/to/folder"

# Get process IDs
PIDS=$(unlock-info "$TARGET" --json | jq -r '.processes[].pid')

if [ -z "$PIDS" ]; then
    echo "✅ No processes using $TARGET"
    rm -rf "$TARGET"
else
    echo "⚠️  Processes found. Killing..."
    for pid in $PIDS; do
        kill $pid
    done
    rm -rf "$TARGET"
fi
```

### Scripting Example (Node.js)

```javascript
const FileLockDetector = require('file-unlock-info/lib/detector');

async function safeDelete(path) {
  const detector = new FileLockDetector(path);
  const results = await detector.detect();
  
  if (results.processes.length === 0) {
    console.log('✅ Safe to delete');
    return true;
  }
  
  console.log(`⚠️  ${results.processes.length} processes blocking deletion:`);
  results.processes.forEach(p => {
    console.log(`  - ${p.command} (PID: ${p.pid})`);
  });
  
  return false;
}

safeDelete('/tmp/my-folder');
```

### Scripting Example (Python)

```python
import subprocess
import json

def check_file_locks(path):
    result = subprocess.run(
        ['unlock-info', path, '--json'],
        capture_output=True,
        text=True
    )
    
    data = json.loads(result.stdout)
    return data['processes']

locks = check_file_locks('/home/user/file.txt')
print(f"Found {len(locks)} blocking processes")
```

---

## 🐛 Troubleshooting

### "Command not found" after installation

**Linux/macOS:**
```bash
# Re-link the package
cd ~/unlock-info
npm link

# Or add to PATH
export PATH="$PATH:$HOME/unlock-info"
```

**Windows:**
```powershell
# Run as Administrator and re-link
npm link
```

---

### "No processes found" but file won't delete

**Check file permissions:**
```bash
# Linux/macOS
ls -la /path/to/file

# Windows
icacls "C:\path\to\file"
```

**Check if file is immutable (Linux):**
```bash
lsattr /path/to/file
# Remove immutable flag
sudo chattr -i /path/to/file
```

**Windows - Check file attributes:**
```cmd
attrib C:\path\to\file
# Remove read-only
attrib -r C:\path\to\file
```

---

### Permission denied errors

**Linux/macOS:**
```bash
# Run with sudo for system files
sudo unlock-info /var/log/system.log
```

**Windows:**
```powershell
# Run PowerShell as Administrator
# Right-click PowerShell -> Run as Administrator
unlock-info "C:\Windows\System32\file"
```

---

## 🤝 Contributing

Contributions are welcome! Feel free to:

- 🐛 Report bugs
- 💡 Suggest features
- 🔧 Submit pull requests
- 📖 Improve documentation

---

## 📄 License

MIT License - Free to use, modify, and distribute.

---

## 🌟 Star the Project

If this tool helped you, please consider giving it a ⭐ on GitHub!

---

## 📞 Support

- **Issues:** https://github.com/saiteja007-mv/unlock-info/issues
- **Documentation:** See [USAGE.md](USAGE.md) for more examples
- **Demo:** See [DEMO.md](DEMO.md) for live examples

---

## 🎉 Why Use This Tool?

✅ **Save Time** - No more guessing which app has your file open  
✅ **Cross-Platform** - One tool for all operating systems  
✅ **Developer-Friendly** - JSON output for automation  
✅ **Open Source** - Free and transparent  
✅ **Well-Documented** - Clear examples for every scenario  

---

**Made with ❤️ for everyone who's ever screamed at "file in use" errors**

---

## 📚 Additional Resources

- [Detailed Usage Guide](USAGE.md)
- [Live Demo Examples](DEMO.md)
- [Technical Documentation](PROJECT_SUMMARY.md)

---

## 🔗 Quick Links

- **GitHub:** https://github.com/saiteja007-mv/unlock-info
- **NPM:** *(Coming soon)*
- **Issues:** https://github.com/saiteja007-mv/unlock-info/issues

---

### ⚡ Quick Start Summary

```bash
# 1. Clone
git clone https://github.com/saiteja007-mv/unlock-info.git

# 2. Install
cd unlock-info && npm install && npm link

# 3. Use
unlock-info /path/to/locked/folder

# Done! 🎉
```
