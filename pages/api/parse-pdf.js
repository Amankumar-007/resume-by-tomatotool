// API route: /api/parse-pdf
// Receives extracted PDF text, uses OpenRouter AI to parse it into resume JSON

export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Method not allowed" });
    }

    const { text } = req.body;

    if (!text || text.trim().length < 20) {
        return res
            .status(400)
            .json({ error: "PDF text is too short or empty. Please upload a valid resume PDF." });
    }

    if (!process.env.OPENROUTER_API_KEY) {
        return res.status(500).json({ error: "Missing OpenRouter API key" });
    }

    const prompt = `You are an expert resume parser. Extract all information from the following resume text and return it as a single valid JSON object. 

IMPORTANT RULES:
- Return ONLY raw JSON, no markdown, no code fences, no extra text before or after.
- Match this exact schema (fill empty string "" or empty array [] if data is not found):

{
  "name": "string",
  "position": "string",
  "contactInformation": "string (phone number)",
  "email": "string",
  "address": "string",
  "profilePicture": "",
  "socialMedia": [
    { "socialMedia": "Github|LinkedIn|Twitter|Website|etc", "link": "string" }
  ],
  "summary": "string (professional summary/objective)",
  "education": [
    {
      "school": "string",
      "degree": "string",
      "startYear": "YYYY-MM-DD or YYYY",
      "endYear": "YYYY-MM-DD or YYYY or Present"
    }
  ],
  "workExperience": [
    {
      "company": "string",
      "position": "string",
      "description": "string",
      "keyAchievements": "string (newline separated achievements)",
      "startYear": "YYYY-MM-DD or YYYY",
      "endYear": "YYYY-MM-DD or YYYY or Present"
    }
  ],
  "projects": [
    {
      "name": "string",
      "description": "string",
      "keyAchievements": "string (newline separated)",
      "startYear": "YYYY-MM-DD or YYYY",
      "endYear": "YYYY-MM-DD or YYYY or Present",
      "link": "string"
    }
  ],
  "skills": [
    {
      "title": "Technical Skills",
      "skills": ["array", "of", "skill", "strings"]
    }
  ],
  "languages": ["string"],
  "certifications": [
    { "name": "string", "issuer": "string" }
  ]
}

Resume text to parse:
---
${text}
---

Return ONLY the JSON object.`;

    try {
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model: process.env.OPENROUTER_MODEL || "anthropic/claude-3.5-sonnet",
                messages: [{ role: "user", content: prompt }],
                temperature: 0.1, // Low temperature for deterministic JSON output
            }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`OpenRouter error: ${response.statusText} - ${errorData.error?.message || ""}`);
        }

        const data = await response.json();
        let rawContent = data.choices[0].message.content.trim();

        // Strip any accidental markdown code fences the model might add
        rawContent = rawContent.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();

        let parsed;
        try {
            parsed = JSON.parse(rawContent);
        } catch (parseErr) {
            return res.status(500).json({
                error: "AI returned invalid JSON. Please try again.",
                raw: rawContent.slice(0, 500),
            });
        }

        // Ensure required arrays exist so the app doesn't break
        const defaults = {
            profilePicture: "",
            socialMedia: [],
            education: [],
            workExperience: [],
            projects: [],
            skills: [],
            languages: [],
            certifications: [],
        };

        const result = { ...defaults, ...parsed };
        return res.status(200).json({ resumeData: result });
    } catch (error) {
        console.error("parse-pdf API error:", error);
        return res.status(500).json({ error: error.message || "Failed to parse PDF. Please try again." });
    }
}
