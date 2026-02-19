// OpenRouter API integration for AI resume suggestions

export function parseSuggestions(response) {
  // Parse the AI response to extract structured options
  const lines = response.split('\n').filter(line => line.trim());
  const options = [];
  
  let currentOption = null;
  
  for (const line of lines) {
    if (line.toLowerCase().includes('option 1:')) {
      if (currentOption) options.push(currentOption);
      currentOption = { id: 1, text: line.replace(/option\s*1:/i, '').trim() };
    } else if (line.toLowerCase().includes('option 2:')) {
      if (currentOption) options.push(currentOption);
      currentOption = { id: 2, text: line.replace(/option\s*2:/i, '').trim() };
    } else if (currentOption && line.trim()) {
      // Continue the current option text
      currentOption.text += ' ' + line.trim();
    }
  }
  
  if (currentOption) options.push(currentOption);
  
  // If no structured options found, treat the whole response as one option
  if (options.length === 0 && response.trim()) {
    options.push({ id: 1, text: response.trim() });
  }
  
  return options;
}

export async function analyzeResume(resumeData) {
  if (!process.env.OPENROUTER_API_KEY) {
    throw new Error("Missing OpenRouter API key");
  }

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || "anthropic/claude-3.5-sonnet",
      messages: [
        {
          role: "user",
          content: `Analyze this resume data and provide feedback on:
  1. Overall strength and weaknesses
  2. ATS optimization suggestions
  3. Content improvement recommendations
  
  Resume Data:
  ${JSON.stringify(resumeData, null, 2)}`
        }
      ]
    })
  });

  if (!response.ok) {
    throw new Error(`OpenRouter API error: ${response.statusText}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

export async function getSuggestions(section, currentContent) {
  // Check for API key first
  if (!process.env.OPENROUTER_API_KEY) {
    throw new Error("API_ERROR: Missing or invalid OpenRouter API key");
  }

  // Validate content
  if (!currentContent || currentContent.trim() === '') {
    throw new Error("CONTENT_ERROR: Please write something first to get suggestions");
  }

  // Check for minimum content length
  if (currentContent.trim().length < 10) {
    throw new Error("CONTENT_ERROR: Please write at least a few words to get meaningful suggestions");
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || "anthropic/claude-3.5-sonnet",
        messages: [
          {
            role: "user",
            content: `You are a friendly resume writing assistant. Look at this ${section} content and suggest 2 slightly improved versions. 
    Keep the same meaning and information, but make it flow better. Use natural, conversational language - no complex jargon.
    Make it sound like a real person wrote it.

    Important guidelines:
    - Keep the same key points and achievements
    - Use simple, clear language
    - Make it sound natural and conversational
    - Keep a similar length
    - Don't add new information
    
    Current content:
    ${currentContent}

    Format your response as:
    Option 1:
    [first natural improvement]

    Option 2:
    [second natural improvement]`
          }
        ]
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`OpenRouter API error: ${response.statusText} - ${errorData.error?.message || ''}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error("OpenRouter API Error:", error);
    
    // Handle specific API errors
    if (error.message?.includes('quota') || error.message?.includes('credits')) {
      throw new Error("QUOTA_ERROR: API quota exceeded. Please check your OpenRouter credits");
    }
    if (error.message?.includes('invalid') || error.message?.includes('unauthorized')) {
      throw new Error("API_ERROR: Invalid API key");
    }
    if (error.message?.includes('rate')) {
      throw new Error("RATE_ERROR: Too many requests. Please wait a moment");
    }
    
    // Generic error fallback
    throw new Error(`API_ERROR: ${error.message || 'Failed to generate suggestions'}`);
  }
}
