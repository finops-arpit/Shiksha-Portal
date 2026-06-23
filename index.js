const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

let fetchImpl = global.fetch;
if (!fetchImpl) {
  fetchImpl = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));
}

const fetch = fetchImpl;

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-1.0';

const sampleSchemeResponse = (age) => {
  return `Hello! Here are a few government education schemes for students around age ${age}:

` +
    `1. Pradhan Mantri Scholarship Society: Helps eligible students in classes 1-5 get support for school supplies and tuition assistance.\n\n` +
    `2. Samagra Shiksha Abhiyan: Funds learning materials, school activities, and quality teaching programs for children in rural areas.\n\n` +
    `3. National Programme for Midday Meal: Ensures free hot meals every school day so students stay healthy and attend class.\n\n` +
    `4. Nai Roshni / Pradhan Mantri Kaushal Vikas Yojana: For older students and families, this supports learning new skills and study help.`;
};

function buildGeminiPrompt(name, age, query) {
  return `You are a friendly education helper for young Indian students. A student named ${name || 'friend'} is ${age || 'about 7'} years old. Answer simply and clearly in Hindi and English, with short easy sentences. The user asked: ${query}. Include details about government education schemes or how the student can learn by themselves.`;
}

function parseGeminiResponse(data) {
  if (!data) return null;

  if (data.candidates?.[0]?.content) {
    const content = data.candidates[0].content;
    if (Array.isArray(content)) {
      return content.map((item) => item.text || item).join('\n');
    }
    return typeof content === 'string' ? content : JSON.stringify(content);
  }

  if (data.output?.[0]?.content) {
    const content = data.output[0].content;
    if (Array.isArray(content)) {
      return content.map((item) => item.text || item).join('\n');
    }
    return typeof content === 'string' ? content : JSON.stringify(content);
  }

  if (data.choices?.[0]?.message?.content) {
    return data.choices[0].message.content;
  }

  if (typeof data.text === 'string') {
    return data.text;
  }

  return JSON.stringify(data);
}

app.post('/api/schemes', async (req, res) => {
  const { name = 'Student', age = '7', query = 'Tell me about education schemes' } = req.body;

  if (!query) {
    return res.status(400).json({ error: 'Query is required' });
  }

  if (!GEMINI_API_KEY) {
    return res.json({ text: sampleSchemeResponse(age) });
  }

  const prompt = buildGeminiPrompt(name, age, query);

  try {
    const response = await fetch(
      `https://gemini.googleapis.com/v1/models/${encodeURIComponent(GEMINI_MODEL)}:generateMessage`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${GEMINI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7,
          maxOutputTokens: 400,
        }),
      }
    );

    const data = await response.json();
    const text = parseGeminiResponse(data) || sampleSchemeResponse(age);
    return res.json({ text });
  } catch (error) {
    console.error('Gemini request failed:', error);
    return res.status(500).json({ error: 'Unable to reach Gemini service' });
  }
});

app.listen(PORT, () => {
  console.log(`Shiksha Portal backend running on http://localhost:${PORT}`);
});
