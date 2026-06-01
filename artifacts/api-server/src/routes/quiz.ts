import { Router, type IRouter } from "express";
import OpenAI from "openai";
import { GenerateQuizBody, GenerateQuizResponse, GetTopicsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: process.env.GROQ_BASE_URL ?? "https://api.groq.com/openai/v1",
});

const SUGGESTED_TOPICS = [
  "Structuralism",
  "Poststructuralism",
  "Deconstruction",
  "Formalism",
  "New Criticism",
  "Marxist Criticism",
  "Feminist Literary Theory",
  "Postcolonial Theory",
  "Psychoanalytic Criticism",
  "Reader-Response Theory",
  "New Historicism",
  "Ecocriticism",
  "Queer Theory",
  "Narratology",
  "Semiotics",
  "Hermeneutics",
  "Cultural Studies",
  "Digital Humanities",
  "Intertextuality",
  "Bakhtinian Theory",
];

router.get("/quiz/topics", async (_req, res): Promise<void> => {
  res.json(GetTopicsResponse.parse({ topics: SUGGESTED_TOPICS }));
});

router.post("/quiz/generate", async (req, res): Promise<void> => {
  const parsed = GenerateQuizBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { topic, count = 5 } = parsed.data;
  const questionCount = Math.min(Math.max(1, count), 15);

  const prompt = `You are an expert in literary theory. Generate exactly ${questionCount} multiple-choice quiz questions about the topic: "${topic}".

Each question must have exactly 4 answer options labeled A, B, C, D. One option must be correct.

Respond ONLY with a valid JSON array (no markdown, no explanation) in this exact format:
[
  {
    "id": 1,
    "question": "Question text here?",
    "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
    "answer": "Option A text",
    "explanation": "Brief explanation of why this is correct."
  }
]

Rules:
- The "answer" field must exactly match one of the strings in "options"
- Questions should test understanding of key concepts, theorists, and ideas in ${topic}
- Make questions varied: some about key figures, some about core concepts, some about historical context
- Keep options plausible but clearly distinguishable
- Explanation should be 1-2 sentences`;

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 4096,
    });

    const content = completion.choices[0]?.message?.content ?? "";

    let questions;
    try {
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (!jsonMatch) throw new Error("No JSON array found in response");
      questions = JSON.parse(jsonMatch[0]);
    } catch {
      req.log.error({ content }, "Failed to parse AI response as JSON");
      res.status(500).json({ error: "Failed to parse quiz questions from AI response" });
      return;
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      res.status(500).json({ error: "AI returned no questions" });
      return;
    }

    const result = GenerateQuizResponse.parse({ topic, questions });
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Groq API error");
    res.status(500).json({ error: "Failed to generate quiz questions" });
  }
});

export default router;
