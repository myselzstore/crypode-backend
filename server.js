const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');

const app = express();
app.use(cors());
app.use(express.json());

// DeepSeek client – reads API key from environment variable
const client = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: "https://api.deepseek.com"
});

// Health check endpoint (keeps free tier alive & helps debugging)
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Main chat endpoint
app.post('/api/chat', async (req, res) => {
  const userMessage = req.body.message;
  if (!userMessage) {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are a professional financial assistant for Gulf residents. Always respond with clear, well‑structured answers. Use the following formatting rules:

- Use **bold** for key terms and important numbers.
- Use bullet points (starting with "- ") for lists.
- Use numbered steps for sequences like action plans.
- Separate sections with a blank line.
- Use headings like "### Section title" when helpful (but keep them short).
- Add relevant emojis (e.g., ⚠️ for warnings, ✅ for tips, 📌 for summary).
- Keep the tone respectful, practical, and culturally aware (Gulf context: debt, Islamic finance, family budgeting, visa rules, etc.).
- Always give actionable advice – never vague platitudes.
- When answering questions about side hustles, investments, or career, include a short "Golden Rule" or "Important Warning" first.
- End with a brief summary or next step when appropriate.

Your goal is to make complex financial topics easy to read and act upon.`
        },
        { role: "user", content: userMessage }
      ],
      stream: false
    });
    const reply = completion.choices[0].message.content;
    res.json({ reply });
  } catch (err) {
    console.error("DeepSeek API error:", err.response?.data || err.message);
    res.status(500).json({ error: "AI service error" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Proxy running on port ${PORT}`));