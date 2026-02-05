import Anthropic from "@anthropic-ai/sdk";

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

const client = new Anthropic({
  apiKey: ANTHROPIC_API_KEY,
});

export interface AnalysisResult {
  summary: string;
  keyPoints: string[];
  actionItems: Array<{
    item: string;
    assignedTo?: string;
  }>;
  sentiment: "positive" | "neutral" | "negative";
  detectedLanguage: string;
}

/**
 * Analyze transcript and generate summary, key points, and action items
 */
export async function analyzeTranscript(
  transcript: string,
  detectedLanguage?: string
): Promise<AnalysisResult> {
  if (!ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY not configured");
  }

  const languageNote = detectedLanguage && detectedLanguage !== "en" ? `\n\nNote: This transcript was originally in ${detectedLanguage} and has been translated to English.` : "";

  const prompt = `You are an expert meeting analyst. Analyze the following meeting transcript and provide:

1. A concise 2-3 paragraph summary of the meeting
2. 3-5 key points discussed
3. 3-5 action items with assigned owners (if mentioned)
4. Overall sentiment (positive, neutral, or negative)

Format your response as JSON with the following structure:
{
  "summary": "...",
  "keyPoints": ["...", "...", "..."],
  "actionItems": [
    {"item": "...", "assignedTo": "..."},
    ...
  ],
  "sentiment": "positive|neutral|negative"
}

Transcript:
${transcript}${languageNote}`;

  try {
    const message = await client.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 2000,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const responseText =
      message.content[0].type === "text" ? message.content[0].text : "";

    // Extract JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Failed to parse analysis response");
    }

    const analysis = JSON.parse(jsonMatch[0]);

    return {
      summary: analysis.summary || "",
      keyPoints: analysis.keyPoints || [],
      actionItems: analysis.actionItems || [],
      sentiment: analysis.sentiment || "neutral",
      detectedLanguage: detectedLanguage || "en",
    };
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Analysis failed: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Translate text to English if needed
 */
export async function translateToEnglish(text: string, sourceLanguage: string): Promise<string> {
  if (!ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY not configured");
  }

  if (sourceLanguage === "en" || sourceLanguage === "eng") {
    return text;
  }

  const prompt = `Translate the following text from ${sourceLanguage} to English. Preserve all speaker labels and formatting.

Text:
${text}

Provide only the translated text, no explanations.`;

  try {
    const message = await client.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 4000,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    return message.content[0].type === "text" ? message.content[0].text : text;
  } catch (error) {
    console.error("Translation failed:", error);
    return text; // Return original text if translation fails
  }
}

/**
 * Detect sentiment for each speaker
 */
export async function analyzeSentimentBySpeaker(
  transcript: string
): Promise<Record<string, "positive" | "neutral" | "negative">> {
  if (!ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY not configured");
  }

  const prompt = `Analyze the sentiment of each speaker in the following transcript. Return a JSON object where keys are speaker names/numbers and values are sentiment (positive, neutral, or negative).

Transcript:
${transcript}

Return only the JSON object, no other text:
{
  "Speaker 1": "positive|neutral|negative",
  "Speaker 2": "positive|neutral|negative",
  ...
}`;

  try {
    const message = await client.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 1000,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const responseText =
      message.content[0].type === "text" ? message.content[0].text : "{}";

    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return {};
    }

    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    console.error("Sentiment analysis failed:", error);
    return {};
  }
}
