# How to fix the "Invalid API Key" error

The server is unable to access your global Claude login. To fix this:

1. Create a new file in this folder named `.env.local`
2. Add your Anthropic API Key to it like this:

```
ANTHROPIC_API_KEY=sk-ant-api03-YOUR-KEY-HERE
```

3. Restart the development server (`Ctrl+C` then `npm run dev`)

You can get an API key at: https://console.anthropic.com/settings/keys
