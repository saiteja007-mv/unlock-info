#!/usr/bin/env node
/**
 * File Unlock Info - CLI
 * Shows what's blocking file/folder deletion
 */

const { program } = require('commander');
const chalk = require('chalk');
const FileLockDetector = require('./lib/detector');
const path = require('path');
const os = require('os');

program
  .name('unlock-info')
  .description('Show what processes are using a file/folder')
  .version('1.0.0')
  .argument('<path>', 'Path to file or folder (use quotes if path contains spaces)')
  .option('-j, --json', 'Output as JSON')
  .option('-v, --verbose', 'Show detailed information')
  .action(async (targetPath, options) => {
    try {
      console.log(chalk.cyan('\n🔍 Analyzing file locks...\n'));
      
      const detector = new FileLockDetector(targetPath);
      const results = await detector.detect();

      if (options.json) {
        console.log(JSON.stringify(results, null, 2));
        return;
      }

      displayResults(results, options.verbose);

    } catch (error) {
      console.error(chalk.red(`\n❌ Error: ${error.message}\n`));
      
      // Check if it might be a space issue
      if (error.message.includes('does not exist') && process.argv.length > 4) {
        console.error(chalk.yellow('💡 Hint: If your path contains spaces, wrap it in quotes:'));
        console.error(chalk.gray(`   Example: unlock-info "D:\\Apps\\Data Generator"\n`));
      }
      
      process.exit(1);
    }
  });

/**
 * Display results in human-readable format
 */
function displayResults(results, verbose = false) {
  console.log(chalk.bold('📂 Target Path:'), chalk.yellow(results.targetPath));
  console.log(chalk.bold('💻 Platform:'), chalk.yellow(results.platform));
  
  if (results.methods && results.methods.length > 0) {
    console.log(chalk.bold('🔧 Detection Methods:'), chalk.yellow(results.methods.join(', ')));
  }

  console.log('');

  if (!results.success) {
    console.log(chalk.red(`\n❌ Detection Failed: ${results.error}\n`));
    return;
  }

  if (!results.processes || results.processes.length === 0) {
    console.log(chalk.green('✅ No processes are using this file/folder'));
    console.log(chalk.gray('   The file should be safe to delete.\n'));
    return;
  }

  console.log(chalk.red.bold(`⚠️  ${results.processes.length} process(es) using this file/folder:\n`));

  results.processes.forEach((proc, index) => {
    console.log(chalk.bold(`${index + 1}. Process Details:`));
    console.log(chalk.gray('   ─────────────────────────────'));
    
    if (proc.command) {
      console.log(chalk.bold('   Command:   '), chalk.cyan(proc.command));
    }
    if (proc.name) {
      console.log(chalk.bold('   Name:      '), chalk.cyan(proc.name));
    }
    if (proc.pid) {
      console.log(chalk.bold('   PID:       '), chalk.yellow(proc.pid));
    }
    if (proc.user) {
      console.log(chalk.bold('   User:      '), chalk.magenta(proc.user));
    }
    if (proc.fd) {
      console.log(chalk.bold('   FD:        '), chalk.gray(proc.fd));
    }
    if (proc.type) {
      console.log(chalk.bold('   Type:      '), chalk.gray(proc.type));
    }
    if (proc.access) {
      console.log(chalk.bold('   Access:    '), chalk.gray(proc.access));
    }
    if (proc.path && verbose) {
      console.log(chalk.bold('   Path:      '), chalk.gray(proc.path));
    }
    
    console.log('');
  });

  // Show suggestions
  console.log(chalk.bold.cyan('💡 Suggested Actions:\n'));
  
  results.processes.forEach((proc, index) => {
    if (proc.pid && proc.pid !== 'N/A') {
      console.log(chalk.gray(`   ${index + 1}. Close the process:`));
      
      if (os.platform() === 'win32') {
        console.log(chalk.yellow(`      taskkill /PID ${proc.pid} /F`));
      } else {
        console.log(chalk.yellow(`      kill ${proc.pid}`));
        console.log(chalk.gray(`      (or force: kill -9 ${proc.pid})`));
      }
    }
  });

  console.log('\n' + chalk.gray('   Or close the applications manually.\n'));
}

// Parse arguments
program.parse();
