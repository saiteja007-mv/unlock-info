# 🪟 Windows Usage Guide

## Common Windows Issues & Solutions

### Issue 1: Path Contains Spaces

**❌ Wrong:**
```cmd
unlock-info D:\Apps\Data Generator
```

**✅ Correct:**
```cmd
unlock-info "D:\Apps\Data Generator"
```

or using forward slashes:
```cmd
unlock-info "D:/Apps/Data Generator"
```

---

### Issue 2: Backslash Escaping

Windows uses backslashes (`\`) in paths, which can cause issues in some shells.

**Best Practice - Use quotes:**
```cmd
unlock-info "C:\Program Files\MyApp"
```

**Alternative - Use forward slashes:**
```cmd
unlock-info "C:/Program Files/MyApp"
```

---

### Issue 3: Running from Different Shells

#### Command Prompt (CMD)
```cmd
unlock-info "D:\Apps\Data Generator"
```

#### PowerShell
```powershell
unlock-info "D:\Apps\Data Generator"
```

#### Git Bash
```bash
unlock-info "D:\Apps\Data Generator"
# or Unix-style
unlock-info "/d/Apps/Data Generator"
```

---

## Windows Path Examples

### Spaces in Path
```cmd
✅ unlock-info "C:\Users\John Doe\Documents"
✅ unlock-info "D:\My Projects\App"
✅ unlock-info "C:\Program Files\MyApp"
```

### Drive Letters
```cmd
✅ unlock-info "C:\Windows"
✅ unlock-info "D:\Data"
✅ unlock-info "E:\Backup\Files"
```

### Relative Paths
```cmd
✅ unlock-info "."
✅ unlock-info "..\OtherFolder"
✅ unlock-info "subfolder\file.txt"
```

### UNC Paths (Network)
```cmd
✅ unlock-info "\\server\share\folder"
```

---

## Windows-Specific Commands

### Check a Folder
```cmd
unlock-info "D:\Apps\Data Generator"
```

### Check a File
```cmd
unlock-info "C:\Users\YourName\Documents\file.txt"
```

### Check Current Directory
```cmd
unlock-info .
```

### JSON Output
```cmd
unlock-info "D:\Apps\Data Generator" --json
```

### Verbose Mode
```cmd
unlock-info "D:\Apps\Data Generator" -v
```

---

## Administrator Privileges

For full detection capabilities on Windows:

1. **Open PowerShell as Administrator**
   - Press `Win + X`
   - Select "Windows PowerShell (Admin)"

2. **Navigate to your folder**
   ```powershell
   cd D:\Apps
   ```

3. **Run the command**
   ```powershell
   unlock-info "Data Generator"
   ```

---

## Common Windows Error Messages

### "Path does not exist"

**Cause:** Path has spaces and wasn't quoted, or path is incorrect

**Solution:**
```cmd
# Check if path exists
dir "D:\Apps\Data Generator"

# If it exists, use quotes
unlock-info "D:\Apps\Data Generator"
```

### "Command not found"

**Cause:** Tool not installed globally or not in PATH

**Solution:**
```cmd
# Reinstall globally
cd path\to\unlock-info
npm link

# Or use full path
node "C:\path\to\unlock-info\cli.js" "D:\Apps\Data Generator"
```

### "Access Denied"

**Cause:** Checking system files or admin-only folders

**Solution:**
- Run PowerShell as Administrator
- Or check a different folder you have access to

---

## Windows Detection Methods

### Method 1: PowerShell (Default)
- Works without admin
- Shows most common processes
- Fast and reliable

### Method 2: openfiles (Requires Admin)
- More comprehensive
- Shows all open files system-wide
- Run PowerShell as Administrator

---

## PowerShell Scripting

### Check and Kill Processes

```powershell
# Get JSON output
$result = unlock-info "D:\Apps\Data Generator" --json | ConvertFrom-Json

# Check if any processes found
if ($result.processes.Count -gt 0) {
    Write-Host "⚠️  $($result.processes.Count) processes found"
    
    # Kill each process
    foreach ($proc in $result.processes) {
        if ($proc.pid -ne "N/A") {
            Write-Host "Killing PID: $($proc.pid)"
            taskkill /PID $proc.pid /F
        }
    }
} else {
    Write-Host "✅ No processes using the folder"
}
```

### Batch Delete

```powershell
# Safe delete with check
$folder = "D:\Apps\Data Generator"

$result = unlock-info $folder --json | ConvertFrom-Json

if ($result.processes.Count -eq 0) {
    Remove-Item -Path $folder -Recurse -Force
    Write-Host "✅ Deleted successfully"
} else {
    Write-Host "❌ Cannot delete - folder is in use"
}
```

---

## Command Prompt (CMD) Scripting

```batch
@echo off
REM Check folder locks

set FOLDER="D:\Apps\Data Generator"

echo Checking %FOLDER%...
unlock-info %FOLDER%

pause
```

---

## Windows Explorer Integration (Optional)

You can add a context menu item:

1. Create a file `unlock-info-context.reg`:

```reg
Windows Registry Editor Version 5.00

[HKEY_CLASSES_ROOT\Directory\shell\unlock-info]
@="Check File Locks"

[HKEY_CLASSES_ROOT\Directory\shell\unlock-info\command]
@="cmd.exe /k unlock-info \"%1\""
```

2. Double-click to add to registry
3. Right-click any folder → "Check File Locks"

---

## Troubleshooting Windows Issues

### Issue: PowerShell Execution Policy

**Error:**
```
unlock-info : File cannot be loaded because running scripts is disabled
```

**Solution:**
```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

### Issue: Node.js Not Found

**Error:**
```
'node' is not recognized as an internal or external command
```

**Solution:**
1. Install Node.js from https://nodejs.org/
2. Restart your terminal
3. Verify: `node --version`

### Issue: npm link Failed

**Error:**
```
EPERM: operation not permitted
```

**Solution:**
- Run as Administrator
- Or use global install: `npm install -g .`

---

## Quick Reference Card

```
╔════════════════════════════════════════════════════════╗
║           UNLOCK-INFO WINDOWS QUICK GUIDE              ║
╠════════════════════════════════════════════════════════╣
║                                                        ║
║  Basic Usage:                                          ║
║    unlock-info "D:\Apps\Data Generator"               ║
║                                                        ║
║  Current Folder:                                       ║
║    unlock-info .                                       ║
║                                                        ║
║  JSON Output:                                          ║
║    unlock-info "path" --json                          ║
║                                                        ║
║  Kill Process:                                         ║
║    taskkill /PID <pid> /F                             ║
║                                                        ║
║  Pro Tips:                                             ║
║    • Always use quotes for paths with spaces          ║
║    • Run as Admin for full detection                  ║
║    • Use forward slashes if backslashes fail          ║
║                                                        ║
╚════════════════════════════════════════════════════════╝
```

---

## Examples from Real Users

### Example 1: Can't Delete Download Folder
```cmd
C:\Users\John> unlock-info "C:\Users\John\Downloads\Old Files"

⚠️  1 process(es) using this file/folder:

1. Process Details:
   Name:       explorer.exe
   PID:        5432

💡 Suggested Actions:
   taskkill /PID 5432 /F
```

### Example 2: Log File In Use
```cmd
C:\> unlock-info "C:\Logs\app.log"

⚠️  1 process(es) using this file/folder:

1. Process Details:
   Name:       MyApp.exe
   PID:        8765

💡 Close MyApp.exe or run:
   taskkill /PID 8765 /F
```

### Example 3: Multiple Processes
```cmd
C:\> unlock-info "D:\Projects\MyApp"

⚠️  3 process(es) using this file/folder:

1. VSCode.exe (PID: 1234)
2. node.exe (PID: 5678)
3. cmd.exe (PID: 9012)
```

---

**Need more help? Check the main README.md or open an issue on GitHub!**
