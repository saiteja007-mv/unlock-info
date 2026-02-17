#!/usr/bin/env node
/**
 * Windows Diagnostic Tool
 * Diagnoses common Windows file/folder deletion issues
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class WindowsDiagnostic {
  constructor(targetPath) {
    this.targetPath = path.resolve(targetPath);
    this.issues = [];
    this.warnings = [];
    this.fixes = [];
  }

  /**
   * Run all diagnostic checks
   */
  async diagnose() {
    console.log('🔍 Windows Diagnostic Tool\n');
    console.log(`Target: ${this.targetPath}\n`);

    // Check if path exists
    if (!fs.existsSync(this.targetPath)) {
      console.log('❌ Path does not exist!\n');
      return;
    }

    const stats = fs.statSync(this.targetPath);
    const isDirectory = stats.isDirectory();

    console.log(`Type: ${isDirectory ? 'Directory' : 'File'}\n`);

    // Run checks
    this.checkPathLength();
    this.checkSpecialCharacters();
    this.checkHiddenFiles();
    this.checkSystemFiles();
    this.checkFileAttributes();
    this.checkReservedNames();
    
    if (isDirectory) {
      this.checkDeepNesting();
      this.checkLongFilenames();
    }

    // Display results
    this.displayResults();
  }

  /**
   * Check if path is too long (MAX_PATH issue)
   */
  checkPathLength() {
    const pathLength = this.targetPath.length;
    
    if (pathLength > 260) {
      this.issues.push({
        type: 'PATH_TOO_LONG',
        severity: 'ERROR',
        message: `Path is ${pathLength} characters (Windows MAX_PATH limit is 260)`,
        fix: 'Use shorter folder names or enable long path support'
      });
      
      this.fixes.push({
        title: 'Enable Long Path Support (Windows 10+)',
        commands: [
          'Run as Administrator:',
          'reg add HKLM\\SYSTEM\\CurrentControlSet\\Control\\FileSystem /v LongPathsEnabled /t REG_DWORD /d 1 /f',
          '',
          'Or use Group Policy:',
          'gpedit.msc → Computer Configuration → Administrative Templates',
          '→ System → Filesystem → Enable Win32 long paths'
        ]
      });
    } else if (pathLength > 200) {
      this.warnings.push(`Path is ${pathLength} characters - getting close to Windows limit (260)`);
    }
  }

  /**
   * Check for special characters that cause issues
   */
  checkSpecialCharacters() {
    const problematicChars = /[<>:"|?*\x00-\x1f]/g;
    const basename = path.basename(this.targetPath);
    
    if (problematicChars.test(basename)) {
      this.issues.push({
        type: 'SPECIAL_CHARACTERS',
        severity: 'ERROR',
        message: 'Path contains invalid characters: < > : " | ? * or control characters',
        fix: 'Rename the file/folder to remove special characters'
      });
    }

    // Check for trailing spaces or periods
    if (basename.endsWith(' ') || basename.endsWith('.')) {
      this.issues.push({
        type: 'TRAILING_CHARS',
        severity: 'ERROR',
        message: 'Name ends with space or period (not allowed in Windows)',
        fix: 'Rename to remove trailing spaces or periods'
      });
    }
  }

  /**
   * Check for hidden/system files in directory
   */
  checkHiddenFiles() {
    if (!fs.statSync(this.targetPath).isDirectory()) return;

    try {
      const output = execSync(`attrib "${this.targetPath}\\*" /S /D`, {
        encoding: 'utf8',
        windowsHide: true
      });

      const hiddenCount = (output.match(/H /g) || []).length;
      const systemCount = (output.match(/S /g) || []).length;

      if (hiddenCount > 0 || systemCount > 0) {
        this.warnings.push(`Found ${hiddenCount} hidden and ${systemCount} system files`);
        this.fixes.push({
          title: 'Remove Hidden/System Attributes',
          commands: [
            `attrib -h -s "${this.targetPath}\\*" /S /D`,
            `rd /S /Q "${this.targetPath}"`
          ]
        });
      }
    } catch (err) {
      // attrib might fail
    }
  }

  /**
   * Check file attributes
   */
  checkFileAttributes() {
    try {
      const output = execSync(`attrib "${this.targetPath}"`, {
        encoding: 'utf8',
        windowsHide: true
      });

      const attrs = [];
      if (output.includes('R ')) attrs.push('Read-only');
      if (output.includes('H ')) attrs.push('Hidden');
      if (output.includes('S ')) attrs.push('System');
      if (output.includes('A ')) attrs.push('Archive');

      if (attrs.includes('Read-only') || attrs.includes('System')) {
        this.issues.push({
          type: 'FILE_ATTRIBUTES',
          severity: 'WARNING',
          message: `File has attributes: ${attrs.join(', ')}`,
          fix: 'Remove read-only or system attributes'
        });

        this.fixes.push({
          title: 'Remove Problematic Attributes',
          commands: [
            `attrib -r -s -h "${this.targetPath}"`,
            `del "${this.targetPath}"`
          ]
        });
      }
    } catch (err) {
      // Ignore
    }
  }

  /**
   * Check for reserved device names
   */
  checkReservedNames() {
    const reserved = ['CON', 'PRN', 'AUX', 'NUL', 'COM1', 'COM2', 'COM3', 'COM4',
                      'COM5', 'COM6', 'COM7', 'COM8', 'COM9', 'LPT1', 'LPT2',
                      'LPT3', 'LPT4', 'LPT5', 'LPT6', 'LPT7', 'LPT8', 'LPT9'];
    
    const basename = path.basename(this.targetPath).toUpperCase();
    const nameWithoutExt = basename.split('.')[0];

    if (reserved.includes(nameWithoutExt)) {
      this.issues.push({
        type: 'RESERVED_NAME',
        severity: 'ERROR',
        message: `"${nameWithoutExt}" is a reserved device name in Windows`,
        fix: 'Use \\\\?\\ prefix or delete from Linux/WSL'
      });

      this.fixes.push({
        title: 'Delete Reserved Name File',
        commands: [
          `del "\\\\.\\${this.targetPath.replace(/\\/g, '\\\\')}"`,
          '',
          'Or use WSL/Linux:',
          `wsl rm -rf "${this.targetPath}"`
        ]
      });
    }
  }

  /**
   * Check for deep nesting in directories
   */
  checkDeepNesting() {
    const depth = this.targetPath.split('\\').length;
    
    if (depth > 20) {
      this.warnings.push(`Directory is nested ${depth} levels deep - may cause issues`);
    }
  }

  /**
   * Check for long filenames inside directory
   */
  checkLongFilenames() {
    try {
      const files = this.getAllFiles(this.targetPath);
      const longFiles = files.filter(f => f.length > 260);

      if (longFiles.length > 0) {
        this.issues.push({
          type: 'LONG_FILENAMES',
          severity: 'ERROR',
          message: `${longFiles.length} files exceed Windows path limit`,
          fix: 'Move to shorter path or enable long path support'
        });
      }
    } catch (err) {
      // Ignore
    }
  }

  /**
   * Get all files recursively
   */
  getAllFiles(dir, files = []) {
    try {
      const items = fs.readdirSync(dir);
      for (const item of items) {
        const fullPath = path.join(dir, item);
        try {
          if (fs.statSync(fullPath).isDirectory()) {
            this.getAllFiles(fullPath, files);
          } else {
            files.push(fullPath);
          }
        } catch (err) {
          // Skip inaccessible files
        }
      }
    } catch (err) {
      // Skip inaccessible directories
    }
    return files;
  }

  /**
   * Check for system files
   */
  checkSystemFiles() {
    // This is already covered in checkHiddenFiles
  }

  /**
   * Display diagnostic results
   */
  displayResults() {
    console.log('═'.repeat(60));
    console.log('DIAGNOSTIC RESULTS');
    console.log('═'.repeat(60));
    console.log('');

    // Show issues
    if (this.issues.length > 0) {
      console.log('❌ ISSUES FOUND:\n');
      this.issues.forEach((issue, i) => {
        console.log(`${i + 1}. ${issue.message}`);
        console.log(`   Type: ${issue.type}`);
        console.log(`   Fix: ${issue.fix}`);
        console.log('');
      });
    }

    // Show warnings
    if (this.warnings.length > 0) {
      console.log('⚠️  WARNINGS:\n');
      this.warnings.forEach((warning, i) => {
        console.log(`${i + 1}. ${warning}`);
      });
      console.log('');
    }

    // Show fixes
    if (this.fixes.length > 0) {
      console.log('💡 SUGGESTED FIXES:\n');
      this.fixes.forEach((fix, i) => {
        console.log(`${i + 1}. ${fix.title}:`);
        fix.commands.forEach(cmd => {
          console.log(`   ${cmd}`);
        });
        console.log('');
      });
    }

    // All clear
    if (this.issues.length === 0 && this.warnings.length === 0) {
      console.log('✅ No obvious issues detected\n');
      console.log('The "Invalid MS-DOS function" error might be caused by:');
      console.log('  • File system corruption - run: chkdsk /f');
      console.log('  • Antivirus interference - temporarily disable');
      console.log('  • Cloud sync (OneDrive, Dropbox) - pause sync');
      console.log('  • Windows Search indexing - exclude folder');
      console.log('');
    }

    // Universal fixes
    console.log('═'.repeat(60));
    console.log('UNIVERSAL FIXES FOR "Invalid MS-DOS function":');
    console.log('═'.repeat(60));
    console.log('');
    console.log('1. Use Command Prompt with /Q flag:');
    console.log(`   rd /S /Q "${this.targetPath}"`);
    console.log('');
    console.log('2. Use Robocopy to empty then delete:');
    console.log(`   mkdir "%TEMP%\\empty"`);
    console.log(`   robocopy "%TEMP%\\empty" "${this.targetPath}" /MIR`);
    console.log(`   rd "${this.targetPath}"`);
    console.log('');
    console.log('3. Delete from Safe Mode:');
    console.log('   • Restart → F8 → Safe Mode');
    console.log(`   • Delete "${this.targetPath}"`);
    console.log('');
    console.log('4. Use third-party tools:');
    console.log('   • Unlocker (https://www.iobit.com/en/iobit-unlocker.php)');
    console.log('   • LockHunter (https://lockhunter.com/)');
    console.log('');
  }
}

// Run if called directly
if (require.main === module) {
  const targetPath = process.argv[2];
  
  if (!targetPath) {
    console.log('Usage: node windows-diagnostic.js <path>');
    console.log('Example: node windows-diagnostic.js "D:\\Apps\\Data Generator"');
    process.exit(1);
  }

  const diagnostic = new WindowsDiagnostic(targetPath);
  diagnostic.diagnose().catch(err => {
    console.error('Error:', err.message);
    process.exit(1);
  });
}

module.exports = WindowsDiagnostic;
