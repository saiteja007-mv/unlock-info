# 📖 Usage Examples & Guide

## Common Scenarios

### Scenario 1: Can't Delete a Folder

**Problem:**
```
rm -rf ~/old-project
rm: cannot remove 'old-project': Directory not empty
```

**Solution:**
```bash
unlock-info ~/old-project
```

**Output:**
```
⚠️  1 process(es) using this file/folder:

1. Process Details:
   Command:    code /home/user/old-project
   PID:        5432
   User:       yourname

💡 Suggested Actions:
   kill 5432
```

**Fix:** Close VS Code or run `kill 5432`

---

### Scenario 2: Log File Won't Rotate

**Problem:**
```
mv /var/log/app.log /var/log/app.log.1
mv: cannot move '/var/log/app.log': Text file busy
```

**Solution:**
```bash
sudo unlock-info /var/log/app.log
```

**Output:**
```
⚠️  1 process(es) using this file/folder:

1. Process Details:
   Command:    node /opt/myapp/server.js
   PID:        1234
   FD:         3w  (write mode)
```

**Fix:** Restart the app or send SIGHUP to reopen logs

---

### Scenario 3: USB Drive Won't Eject

**Problem:**
```
umount /media/usb
umount: /media/usb: target is busy
```

**Solution:**
```bash
unlock-info /media/usb
```

**Output:**
```
⚠️  2 process(es) using this file/folder:

1. Process Details:
   Command:    nautilus
   PID:        9876
   
2. Process Details:
   Command:    bash
   PID:        9877
```

**Fix:** Close file manager and any terminals with `cd` to that drive

---

### Scenario 4: Docker Container Won't Remove Volume

**Problem:**
```
docker volume rm myvolume
Error: remove myvolume: volume is in use
```

**Solution:**
```bash
unlock-info /var/lib/docker/volumes/myvolume
```

---

## Command-Line Options

### Basic Usage
```bash
unlock-info <path>
```

### With Aliases
```bash
whatsopen <path>        # Same as unlock-info
```

### JSON Output (for scripts)
```bash
unlock-info ~/file.txt --json | jq '.processes[] | .pid'
```

### Verbose Mode
```bash
unlock-info ~/folder -v
# Shows full paths, additional details
```

---

## Platform-Specific Tips

### Linux

**Install dependencies for best results:**
```bash
# Debian/Ubuntu
sudo apt install lsof psmisc

# Red Hat/Fedora
sudo yum install lsof psmisc

# Arch
sudo pacman -S lsof psmisc
```

**Common file descriptors:**
- `cwd` = Current working directory
- `rtd` = Root directory
- `txt` = Program text (executable)
- `mem` = Memory-mapped file
- `#r` = File opened for read
- `#w` = File opened for write
- `#u` = File opened for read/write

### Windows

**Run as Administrator for full detection:**
```powershell
# PowerShell as Admin
unlock-info "C:\My Folder"
```

**Alternative Windows tools:**
```cmd
# Built-in Windows alternative
openfiles /query | findstr "filename"

# Process Explorer (if installed)
procexp.exe
```

### macOS

**Works out of the box with lsof:**
```bash
unlock-info /Users/you/Documents/locked-file
```

---

## Scripting Examples

### Bash: Auto-kill blocking processes

```bash
#!/bin/bash
TARGET="/path/to/folder"

# Get PIDs as JSON
PIDS=$(unlock-info "$TARGET" --json | jq -r '.processes[].pid')

# Kill each process
for pid in $PIDS; do
  echo "Killing PID: $pid"
  kill $pid
done

# Now safe to delete
rm -rf "$TARGET"
```

### Node.js: Programmatic usage

```javascript
const FileLockDetector = require('file-unlock-info/lib/detector');

async function safeDelete(path) {
  const detector = new FileLockDetector(path);
  const results = await detector.detect();
  
  if (results.processes.length > 0) {
    console.log(`⚠️  Can't delete: ${results.processes.length} processes using it`);
    results.processes.forEach(p => {
      console.log(`  - ${p.command} (PID: ${p.pid})`);
    });
    return false;
  }
  
  // Safe to delete
  await fs.promises.rm(path, { recursive: true });
  console.log('✅ Deleted successfully');
  return true;
}

safeDelete('/tmp/myFolder');
```

### Python: Call as subprocess

```python
import subprocess
import json

def check_locks(path):
    result = subprocess.run(
        ['unlock-info', path, '--json'],
        capture_output=True,
        text=True
    )
    
    data = json.loads(result.stdout)
    return data['processes']

locks = check_locks('/home/user/file.txt')
print(f"Found {len(locks)} blocking processes")
```

---

## Troubleshooting

### "Command not found"

**Solution 1: Link the package**
```bash
cd ~/Projects/file-unlock-info
npm link
```

**Solution 2: Add to PATH**
```bash
export PATH="$PATH:$HOME/Projects/file-unlock-info"
```

**Solution 3: Use full path**
```bash
node ~/Projects/file-unlock-info/cli.js <path>
```

### "No processes found" but file won't delete

**Check permissions:**
```bash
ls -la /path/to/file
```

**Check if file is immutable (Linux):**
```bash
lsattr /path/to/file
# Remove immutable: sudo chattr -i /path/to/file
```

**Check for kernel locks:**
```bash
sudo lsof | grep <filename>
```

### Windows-specific issues

**"Access denied"**
- Run PowerShell as Administrator
- Check if file is system-protected
- Use `attrib` to check file attributes

```cmd
attrib C:\path\to\file
# Remove read-only: attrib -r C:\path\to\file
```

---

## Advanced Usage

### Monitor in real-time (Linux)

```bash
# Watch for changes every 2 seconds
watch -n 2 unlock-info /path/to/folder
```

### Find all locked files in directory

```bash
#!/bin/bash
for file in /path/to/dir/*; do
  RESULT=$(unlock-info "$file" --json)
  COUNT=$(echo "$RESULT" | jq '.processes | length')
  
  if [ "$COUNT" -gt 0 ]; then
    echo "🔒 $file - $COUNT processes"
  fi
done
```

### Integration with CI/CD

```yaml
# GitHub Actions example
- name: Check for locked files
  run: |
    if ! unlock-info ./build --json | jq -e '.processes | length == 0'; then
      echo "Build directory is locked!"
      unlock-info ./build
      exit 1
    fi
```

---

## FAQ

**Q: Does this require root/admin?**  
A: Most features work without elevated privileges. Some system processes may require sudo/admin.

**Q: Will this work on network drives?**  
A: Yes, but it shows local processes. Network locks are platform-specific.

**Q: Can it kill processes automatically?**  
A: Not yet - showing processes is safer. You can script auto-kill if needed.

**Q: How is this different from `lsof`?**  
A: It's cross-platform, prettier, and provides actionable suggestions. On Windows, it uses native tools.

**Q: Does it work with Docker containers?**  
A: Yes, run it on the host to see what's using Docker volumes.

---

**💡 Pro Tip:** Add an alias to your shell:

```bash
# Add to ~/.bashrc or ~/.zshrc
alias whohas='unlock-info'
alias whatlocks='unlock-info'
```

Then use:
```bash
whohas ~/my-folder
whatlocks /var/log/app.log
```
