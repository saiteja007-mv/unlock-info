#!/usr/bin/env node
/**
 * File Lock Detector - Cross-Platform
 * Detects which processes are using a file/folder
 */

const { exec, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

class FileLockDetector {
  constructor(targetPath) {
    this.targetPath = path.resolve(targetPath);
    this.platform = os.platform();
    this.processes = [];
  }

  /**
   * Main detection method - routes to platform-specific handler
   */
  async detect() {
    try {
      // Verify path exists
      if (!fs.existsSync(this.targetPath)) {
        const suggestion = this.targetPath.includes(' ') 
          ? '\nHint: Path contains spaces. Make sure to wrap it in quotes.'
          : '';
        throw new Error(`Path does not exist: ${this.targetPath}${suggestion}`);
      }

      switch (this.platform) {
        case 'linux':
          return await this.detectLinux();
        case 'win32':
          return await this.detectWindows();
        case 'darwin':
          return await this.detectMacOS();
        default:
          throw new Error(`Unsupported platform: ${this.platform}`);
      }
    } catch (error) {
      return {
        success: false,
        error: error.message,
        platform: this.platform,
        targetPath: this.targetPath
      };
    }
  }

  /**
   * Linux detection using lsof and fuser
   */
  async detectLinux() {
    const results = {
      success: true,
      platform: 'linux',
      targetPath: this.targetPath,
      processes: [],
      methods: []
    };

    // Method 1: lsof (List Open Files)
    try {
      const lsofOutput = execSync(`lsof "${this.targetPath}" 2>/dev/null || true`, {
        encoding: 'utf8',
        maxBuffer: 10 * 1024 * 1024
      });

      if (lsofOutput.trim()) {
        results.methods.push('lsof');
        const processes = this.parseLsof(lsofOutput);
        results.processes.push(...processes);
      }
    } catch (err) {
      // lsof might not be installed or no results
    }

    // Method 2: fuser (File User)
    try {
      const fuserOutput = execSync(`fuser -v "${this.targetPath}" 2>&1 || true`, {
        encoding: 'utf8'
      });

      if (fuserOutput.includes('USER') || fuserOutput.match(/\d+/)) {
        results.methods.push('fuser');
        const processes = this.parseFuser(fuserOutput);
        results.processes.push(...processes);
      }
    } catch (err) {
      // fuser might not be installed
    }

    // Method 3: Check /proc for open file descriptors
    try {
      const procProcesses = this.checkProcFs();
      if (procProcesses.length > 0) {
        results.methods.push('procfs');
        results.processes.push(...procProcesses);
      }
    } catch (err) {
      // Ignore proc errors
    }

    // Remove duplicates
    results.processes = this.deduplicateProcesses(results.processes);

    return results;
  }

  /**
   * Windows detection using handle.exe or PowerShell
   */
  async detectWindows() {
    const results = {
      success: true,
      platform: 'windows',
      targetPath: this.targetPath,
      processes: [],
      methods: [],
      warnings: []
    };

    // Method 1: WMIC (Works without PowerShell)
    try {
      const wmicOutput = execSync(`wmic process where "ExecutablePath is not null" get ProcessId,ExecutablePath,Name /format:csv`, {
        encoding: 'utf8',
        windowsHide: true,
        timeout: 5000
      });

      const targetNormalized = this.targetPath.toLowerCase().replace(/\//g, '\\');
      const lines = wmicOutput.split('\n').filter(l => l.trim());
      
      for (const line of lines) {
        if (line.toLowerCase().includes(targetNormalized)) {
          const parts = line.split(',');
          if (parts.length >= 3) {
            results.methods.push('wmic');
            results.processes.push({
              pid: parts[2],
              name: parts[3],
              path: parts[1],
              type: 'process'
            });
          }
        }
      }
    } catch (err) {
      // WMIC might not be available
      results.warnings.push('WMIC detection unavailable');
    }

    // Method 2: PowerShell Get-Process with file handles (if PowerShell is available)
    try {
      const psScript = `
        $path = "${this.targetPath.replace(/\\/g, '\\\\')}"
        Get-Process | Where-Object {
          try {
            $_.Modules | Where-Object { $_.FileName -like "*$path*" }
          } catch {}
        } | Select-Object Id, ProcessName, Path, StartTime, WorkingSet
      `;

      const psOutput = execSync(`powershell -Command "${psScript}"`, {
        encoding: 'utf8',
        windowsHide: true,
        timeout: 5000
      });

      if (psOutput.trim()) {
        results.methods.push('powershell');
        const processes = this.parsePowerShell(psOutput);
        results.processes.push(...processes);
      }
    } catch (err) {
      // PowerShell might not be available or fail
      results.warnings.push('PowerShell detection unavailable');
    }

    // Method 2: openfiles command (requires admin)
    try {
      const openfilesOutput = execSync(`openfiles /query /fo csv /v 2>nul`, {
        encoding: 'utf8',
        windowsHide: true
      });

      const targetNormalized = this.targetPath.toLowerCase();
      const lines = openfilesOutput.split('\n');
      
      for (const line of lines) {
        if (line.toLowerCase().includes(targetNormalized)) {
          results.methods.push('openfiles');
          // Parse CSV format
          const parts = line.split(',');
          if (parts.length >= 3) {
            results.processes.push({
              pid: 'N/A',
              name: parts[1]?.replace(/"/g, '') || 'Unknown',
              user: parts[0]?.replace(/"/g, '') || 'Unknown',
              path: parts[2]?.replace(/"/g, '') || '',
              type: 'file'
            });
          }
        }
      }
    } catch (err) {
      // openfiles requires admin privileges
    }

    return results;
  }

  /**
   * macOS detection using lsof
   */
  async detectMacOS() {
    const results = {
      success: true,
      platform: 'darwin',
      targetPath: this.targetPath,
      processes: [],
      methods: ['lsof']
    };

    try {
      const lsofOutput = execSync(`lsof "${this.targetPath}" 2>/dev/null || true`, {
        encoding: 'utf8',
        maxBuffer: 10 * 1024 * 1024
      });

      if (lsofOutput.trim()) {
        results.processes = this.parseLsof(lsofOutput);
      }
    } catch (err) {
      results.success = false;
      results.error = err.message;
    }

    return results;
  }

  /**
   * Parse lsof output
   */
  parseLsof(output) {
    const processes = [];
    const lines = output.split('\n').slice(1); // Skip header

    for (const line of lines) {
      if (!line.trim()) continue;

      const parts = line.trim().split(/\s+/);
      if (parts.length >= 9) {
        processes.push({
          command: parts[0],
          pid: parts[1],
          user: parts[2],
          fd: parts[3],
          type: parts[4],
          device: parts[5],
          size: parts[6],
          node: parts[7],
          name: parts.slice(8).join(' ')
        });
      }
    }

    return processes;
  }

  /**
   * Parse fuser output
   */
  parseFuser(output) {
    const processes = [];
    const lines = output.split('\n');

    for (const line of lines) {
      // Parse format: USER PID ACCESS COMMAND
      const match = line.match(/(\S+)\s+(\d+)\s+(\S+)\s+(.+)/);
      if (match) {
        processes.push({
          user: match[1],
          pid: match[2],
          access: match[3],
          command: match[4],
          type: 'fuser'
        });
      }
    }

    return processes;
  }

  /**
   * Parse PowerShell output
   */
  parsePowerShell(output) {
    const processes = [];
    const lines = output.split('\n').filter(l => l.trim());

    // Skip header lines
    const dataLines = lines.filter(l => l.match(/^\d+/));

    for (const line of dataLines) {
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 2) {
        processes.push({
          pid: parts[0],
          name: parts[1],
          path: parts[2] || 'N/A',
          type: 'process'
        });
      }
    }

    return processes;
  }

  /**
   * Check /proc filesystem for open file descriptors (Linux)
   */
  checkProcFs() {
    const processes = [];
    
    try {
      const procDirs = fs.readdirSync('/proc').filter(f => /^\d+$/.test(f));
      
      for (const pid of procDirs) {
        try {
          const fdPath = `/proc/${pid}/fd`;
          if (!fs.existsSync(fdPath)) continue;

          const fds = fs.readdirSync(fdPath);
          
          for (const fd of fds) {
            try {
              const linkPath = fs.readlinkSync(`${fdPath}/${fd}`);
              if (linkPath === this.targetPath || linkPath.startsWith(this.targetPath)) {
                const cmdline = fs.readFileSync(`/proc/${pid}/cmdline`, 'utf8')
                  .replace(/\0/g, ' ')
                  .trim();
                
                processes.push({
                  pid: pid,
                  fd: fd,
                  command: cmdline || 'Unknown',
                  path: linkPath,
                  type: 'procfs'
                });
              }
            } catch (e) {
              // Skip inaccessible FDs
            }
          }
        } catch (e) {
          // Skip inaccessible processes
        }
      }
    } catch (err) {
      // /proc might not be accessible
    }

    return processes;
  }

  /**
   * Remove duplicate process entries
   */
  deduplicateProcesses(processes) {
    const seen = new Set();
    return processes.filter(p => {
      const key = `${p.pid}-${p.command || p.name}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  /**
   * Get additional process details
   */
  async getProcessDetails(pid) {
    try {
      if (this.platform === 'linux' || this.platform === 'darwin') {
        const output = execSync(`ps -p ${pid} -o pid,user,command,%cpu,%mem,etime`, {
          encoding: 'utf8'
        });
        return output;
      } else if (this.platform === 'win32') {
        const output = execSync(`tasklist /FI "PID eq ${pid}" /FO LIST`, {
          encoding: 'utf8',
          windowsHide: true
        });
        return output;
      }
    } catch (err) {
      return null;
    }
  }
}

module.exports = FileLockDetector;
