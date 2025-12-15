const { spawn } = require('child_process');

console.log('Spawning claude without CI=true...');
// Try with input redirection or specific flags
const child = spawn('claude', ['-p', 'hi', '--dangerously-skip-permissions'], {
    shell: true,
    // env: { ...process.env, CI: 'true' } // REMOVED CI=true
});

child.stdout.on('data', (data) => console.log(`stdout: ${data.toString()}`));
child.stderr.on('data', (data) => console.log(`stderr: ${data.toString()}`));

child.on('close', (code) => console.log(`child process exited with code ${code}`));
child.on('error', (err) => console.error('Failed to start subprocess.', err));

// Timeout to kill it if it hangs
setTimeout(() => {
    console.log('Timeout reached, killing process...');
    child.kill();
}, 10000);
