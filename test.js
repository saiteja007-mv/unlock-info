#!/usr/bin/env node
/**
 * Test File Unlock Info
 */

const FileLockDetector = require('./lib/detector');
const fs = require('fs');
const path = require('path');

async function runTests() {
  console.log('🧪 Testing File Unlock Info\n');

  // Test 1: Current directory (should show this process)
  console.log('Test 1: Checking current directory...');
  const detector1 = new FileLockDetector(process.cwd());
  const results1 = await detector1.detect();
  
  console.log(`Platform: ${results1.platform}`);
  console.log(`Methods used: ${results1.methods?.join(', ') || 'N/A'}`);
  console.log(`Processes found: ${results1.processes?.length || 0}`);
  
  if (results1.processes && results1.processes.length > 0) {
    console.log('\nFirst process:');
    console.log(JSON.stringify(results1.processes[0], null, 2));
  }

  console.log('\n' + '─'.repeat(50) + '\n');

  // Test 2: This script file itself
  console.log('Test 2: Checking this test file...');
  const detector2 = new FileLockDetector(__filename);
  const results2 = await detector2.detect();
  
  console.log(`Platform: ${results2.platform}`);
  console.log(`Processes found: ${results2.processes?.length || 0}`);

  if (results2.processes && results2.processes.length > 0) {
    console.log('\nProcesses using this file:');
    results2.processes.forEach(p => {
      console.log(`  - PID: ${p.pid}, Command: ${p.command || p.name}`);
    });
  }

  console.log('\n' + '─'.repeat(50) + '\n');

  // Test 3: Create a temporary file and open it
  console.log('Test 3: Creating and testing temp file...');
  const tempFile = path.join(process.cwd(), 'test-temp.txt');
  
  fs.writeFileSync(tempFile, 'Testing file locks...');
  
  // Keep file open
  const fd = fs.openSync(tempFile, 'r');
  
  const detector3 = new FileLockDetector(tempFile);
  const results3 = await detector3.detect();
  
  console.log(`Processes found: ${results3.processes?.length || 0}`);
  
  if (results3.processes && results3.processes.length > 0) {
    console.log('Process holding the file:');
    console.log(JSON.stringify(results3.processes[0], null, 2));
  } else {
    console.log('Note: File is open but might not be detected (platform-specific)');
  }
  
  // Cleanup
  fs.closeSync(fd);
  fs.unlinkSync(tempFile);
  
  console.log('\n✅ Tests completed!\n');
}

runTests().catch(err => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
