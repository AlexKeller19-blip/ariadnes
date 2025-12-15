const fs = require('fs');
const path = require('path');
const Anthropic = require('@anthropic-ai/sdk');

// Manually parse .env.local because dotenv might not be available/configured exactly like Next.js
try {
    const envPath = path.resolve(process.cwd(), '.env.local');
    if (fs.existsSync(envPath)) {
        console.log('Found .env.local at:', envPath);
        const envContent = fs.readFileSync(envPath, 'utf8');
        const match = envContent.match(/ANTHROPIC_API_KEY=(sk-ant-api03-[a-zA-Z0-9\-_]+)/);
        if (match) {
            process.env.ANTHROPIC_API_KEY = match[1];
            console.log('Successfully loaded API Key from .env.local');
        } else {
            console.error('Could not find ANTHROPIC_API_KEY pattern in .env.local');
            console.log('File content (first 20 chars):', envContent.substring(0, 20));
        }
    } else {
        console.error('.env.local file not found!');
    }
} catch (error) {
    console.error('Error reading .env.local:', error);
}

if (!process.env.ANTHROPIC_API_KEY) {
    console.error('No API Key found. Exiting.');
    process.exit(1);
}

const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
});

async function test() {
    console.log('Testing Anthropic API connection...');
    try {
        const msg = await anthropic.messages.create({
            model: "claude-sonnet-4-20250514",
            max_tokens: 100,
            messages: [{ role: "user", content: "Hello, valid key?" }],
        });
        console.log('SUCCESS! API responded:', msg.content[0].text);
    } catch (error) {
        console.error('API Call Failed:', error.message);
    }
}

test();
