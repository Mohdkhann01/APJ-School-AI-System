const { GoogleGenerativeAI } = require("@google/generative-ai");
const OpenAI = require('openai');

// Initialize the AI client based on the API key provided
let aiClient = null;
let aiModel = 'gemini'; // default

const apiKey = process.env.OPENAI_API_KEY || '';

if (apiKey.startsWith('AIza')) {
  // Use Google Gemini
  const genAI = new GoogleGenerativeAI(apiKey);
  aiClient = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  aiModel = 'gemini';
  console.log('✨ AI System: Using Google Gemini');
} else {
  // Fallback to OpenAI (or OpenRouter)
  aiClient = new OpenAI({
    apiKey: apiKey,
    baseURL: apiKey.startsWith('sk-or') ? "https://openrouter.ai/api/v1" : undefined,
  });
  aiModel = 'openai';
  console.log('✨ AI System: Using OpenAI/OpenRouter');
}

// @desc    Ask AI Chatbot
// @route   POST /api/v1/ai/chat
// @access  Private
exports.askChatbot = async (req, res, next) => {
  try {
    const { message } = req.body;
    let content = '';

    if (aiModel === 'gemini') {
      const prompt = `You are a helpful school management assistant for APJ Abdul Kalam Education Home. Answer queries about attendance, exams, fees, and rules concisely. User Message: ${message}`;
      const result = await aiClient.generateContent(prompt);
      content = result.response.text();
    } else {
      const response = await aiClient.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: "You are a helpful school management assistant. Keep answers concise." },
          { role: "user", content: message }
        ],
      });
      content = response.choices[0].message.content;
    }

    res.status(200).json({ success: true, data: content });
  } catch (err) {
    console.error('AI Error:', err);
    res.status(500).json({ success: false, message: 'AI Service Error: ' + err.message });
  }
};

// @desc    Generate Notice
// @route   POST /api/v1/ai/notice
// @access  Private (Admin/Teacher)
exports.generateNotice = async (req, res, next) => {
  try {
    const { topic, details } = req.body;
    let content = '';

    if (aiModel === 'gemini') {
      const prompt = `You are a professional school principal. Write a formal school notice. Topic: ${topic}. Details: ${details}.`;
      const result = await aiClient.generateContent(prompt);
      content = result.response.text();
    } else {
      const response = await aiClient.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: "You are a professional school principal. Write a formal notice." },
          { role: "user", content: `Topic: ${topic}\nDetails: ${details}` }
        ],
      });
      content = response.choices[0].message.content;
    }

    res.status(200).json({ success: true, data: content });
  } catch (err) {
    console.error('AI Error:', err);
    res.status(500).json({ success: false, message: 'AI Service Error' });
  }
};
