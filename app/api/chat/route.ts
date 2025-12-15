import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import fs from 'fs';
import path from 'path';

// Initialize the client
// The SDK automatically looks for ANTHROPIC_API_KEY in process.env
// but we can pass it explicitly to be sure.
const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT_PATH = path.join(process.cwd(), 'prompts', 'SYSTEM_PROMPT.md');


export async function POST(req: NextRequest) {
    try {
        const { messages } = await req.json();

        if (!messages || !Array.isArray(messages)) {
            return NextResponse.json(
                { error: 'Messages array is required' },
                { status: 400 }
            );
        }

        if (!process.env.ANTHROPIC_API_KEY) {
            return NextResponse.json(
                { error: 'Server authentication API Key missing. Please check .env.local' },
                { status: 500 }
            );
        }

        // Read system prompt from file
        let systemPrompt = "";
        try {
            systemPrompt = fs.readFileSync(SYSTEM_PROMPT_PATH, 'utf8');
        } catch (e) {
            console.error("Failed to read system prompt:", e);
            // Fallback or leave empty
            systemPrompt = "You are a helpful coding assistant.";
        }

        const response = await anthropic.messages.create({
            model: "claude-sonnet-4-20250514",
            max_tokens: 4096, // Increasing tokens for code generation
            system: systemPrompt,
            messages: messages.map((m: any) => ({
                role: m.role,
                content: m.content
            })),
        });

        const content = response.content[0];
        const text = content.type === 'text' ? content.text : '';

        return NextResponse.json({ response: text });

    } catch (error: any) {
        console.error('Error calling Anthropic API:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to process request' },
            { status: 500 }
        );
    }
}
