# 🔓 File Unlock Info

> **Never wonder why a file won't delete again!**

A cross-platform CLI tool that shows exactly which processes are using a file or folder, preventing deletion.

## 🎯 The Problem

Ever tried to delete a folder and got:
- **Windows:** *"The action can't be completed because the folder is open in another program"*
- **Linux:** *"Directory not empty"* or *"Device or resource busy"*
- **macOS:** *"The item is in use"*

This tool tells you **exactly** what's using it and how to fix it!

## ✨ Features

- 🖥️ **Cross-platform:** Works on Windows, Linux, and macOS
- 🔍 **Multiple detection methods:** Uses lsof, fuser, procfs, PowerShell, etc.
- 📊 **Detailed info:** Shows PID, process name, user, file descriptors
- 💡 **Actionable:** Suggests exact commands to kill blocking processes
- 🎨 **Pretty output:** Color-coded, easy to read
- ⚡ **Fast:** Instant results

## 📦 Installation

### Global Install (Recommended)

\`\`\`bash
npm install -g file-unlock-info
\`\`\`

### Local Install

\`\`\`bash
git clone https://github.com/yourusername/file-unlock-info.git
cd file-unlock-info
npm install
npm link
\`\`\`

## 🚀 Usage

### Basic Usage

\`\`\`bash
unlock-info /path/to/file-or-folder
\`\`\`

or use the shorter alias:

\`\`\`bash
whatsopen /path/to/file-or-folder
\`\`\`

### Examples

**Check a folder:**
\`\`\`bash
unlock-info ~/Documents/MyFolder
\`\`\`

**Check a file:**
\`\`\`bash
unlock-info /var/log/myapp.log
\`\`\`

**JSON output (for scripts):**
\`\`\`bash
unlock-info ~/file.txt --json
\`\`\`

**Verbose mode:**
\`\`\`bash
unlock-info ~/folder -v
\`\`\`

## 📸 Example Output

\`\`\`
🔍 Analyzing file locks...

📂 Target Path: /home/user/project
💻 Platform: linux
🔧 Detection Methods: lsof, procfs

⚠️  2 process(es) using this file/folder:

1. Process Details:
   ─────────────────────────────
   Command:    code /home/user/project
   PID:        12345
   User:       saiteja
   FD:         cwd
   Type:       DIR

2. Process Details:
   ─────────────────────────────
   Command:    node server.js
   PID:        12346
   User:       saiteja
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
\`\`\`

## 🛠️ How It Works

### Linux
- **lsof** - List Open Files
- **fuser** - File User identification
- **/proc/*/fd** - Process file descriptors

### Windows
- **PowerShell** - Get-Process with module analysis
- **openfiles** - Windows open files utility (requires admin)

### macOS
- **lsof** - List Open Files (built-in)

## 🔧 Platform-Specific Notes

### Linux
- Most features work without root
- Install `lsof` for best results: `sudo apt install lsof`
- Install `psmisc` for fuser: `sudo apt install psmisc`

### Windows
- Basic features work without admin
- Run as Administrator for `openfiles` support
- PowerShell 5.1+ recommended

### macOS
- Works out of the box
- `lsof` is built into macOS

## 📋 Options

| Option | Description |
|--------|-------------|
| `<path>` | Path to file or folder (required) |
| `-j, --json` | Output results as JSON |
| `-v, --verbose` | Show detailed information |
| `-V, --version` | Show version number |
| `-h, --help` | Show help |

## 🤝 Contributing

Contributions welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

## 📄 License

MIT License - feel free to use this in your projects!

## 🌟 Use Cases

- **Developers:** Find what's locking your build output
- **DevOps:** Debug why containers can't unmount volumes
- **Sysadmins:** Identify processes holding log files
- **Everyone:** Stop guessing why files won't delete!

## 💻 API Usage (Node.js)

You can also use it programmatically:

\`\`\`javascript
const FileLockDetector = require('file-unlock-info/lib/detector');

async function checkFile(path) {
  const detector = new FileLockDetector(path);
  const results = await detector.detect();
  
  console.log(\`Found \${results.processes.length} processes\`);
  return results;
}

checkFile('/path/to/file');
\`\`\`

## 🐛 Troubleshooting

**Command not found**
- Run `npm link` in the project directory
- Or install globally with `npm install -g .`

**No processes found but file won't delete**
- Try running with sudo/admin privileges
- Check file permissions: `ls -la <path>`
- On Windows, check if file is system-protected

**Permission denied**
- Some process info requires elevated privileges
- On Linux: try `sudo unlock-info <path>`
- On Windows: run PowerShell as Administrator

## 🚧 Roadmap

- [ ] GUI version (Electron app)
- [ ] Real-time monitoring mode
- [ ] Auto-kill option with confirmation
- [ ] Process tree visualization
- [ ] Network file locks detection
- [ ] Integration with file managers

---

**Made with ❤️ for everyone who's ever screamed at "file in use" errors**
