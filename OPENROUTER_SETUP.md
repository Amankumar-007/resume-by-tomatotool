# OpenRouter Integration Setup

## Environment Variables

Add the following to your `.env.local` file:

```env
OPENROUTER_API_KEY=your_openrouter_api_key_here
OPENROUTER_MODEL=anthropic/claude-3.5-sonnet
```

## Getting Your OpenRouter API Key

1. Go to [OpenRouter.ai](https://openrouter.ai)
2. Sign up or log in to your account
3. Navigate to the API Keys section
4. Create a new API key
5. Copy the key and add it to your environment variables

## Available Models

You can use any model available on OpenRouter. Some popular options:

- `anthropic/claude-3.5-sonnet` (default)
- `openai/gpt-4o`
- `openai/gpt-4o-mini`
- `google/gemini-pro-1.5`
- `meta-llama/llama-3.1-405b-instruct`

To change the model, update the `OPENROUTER_MODEL` environment variable.

## Features

- **Resume Analysis**: Get detailed feedback on your resume including ATS optimization
- **Content Suggestions**: Get AI-powered suggestions for improving resume sections
- **Error Handling**: Comprehensive error handling for API issues, quota limits, and invalid requests

## Usage

The AI features are automatically integrated into the resume builder:

1. Use the AI suggestion buttons in form fields to get content improvements
2. Click the AI analysis button (robot icon) to get overall resume feedback
3. All requests are handled through the OpenRouter API

## Migration from Gemini

This integration replaces the previous Google Gemini implementation while maintaining the same functionality and user experience.
