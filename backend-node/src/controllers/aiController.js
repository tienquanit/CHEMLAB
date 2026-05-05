const { CohereClient } = require("cohere-ai");
const path = require("path");
const fs = require("fs");
const axios = require("axios");
const { lookupBuiltinMolecule, detectSubstanceInText } = require("../data/moleculeLibrary");
const prisma = require('../prisma');
const { GoogleGenerativeAI } = require("@google/generative-ai");

const { lookupReaction, detectReactionInText } = require("../data/reactionLibrary");

let genAI;
if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
} else {
  console.log("Warning: GEMINI_API_KEY not found in .env. Gemini features will be disabled.");
}

const cohere = new CohereClient({
  token: process.env.COHERE_API_KEY,
});

const CACHE_DIR = path.join(__dirname, "../../data/molecule-cache");
const QUIZ_CACHE_DIR = path.join(__dirname, "../../data/quiz-cache");

[CACHE_DIR, QUIZ_CACHE_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const sanitizeFilename = (name) => {
  return name.toLowerCase().trim().replace(/[^a-z0-9]/g, "_");
};

const getFromCache = (substance) => {
  const filename = path.join(CACHE_DIR, `${sanitizeFilename(substance)}.json`);
  if (fs.existsSync(filename)) {
    try {
      return JSON.parse(fs.readFileSync(filename, 'utf8'));
    } catch (e) {
      return null;
    }
  }
  return null;
};

const saveToCache = (substance, data) => {
  const filename = path.join(CACHE_DIR, `${sanitizeFilename(substance)}.json`);
  fs.writeFileSync(filename, JSON.stringify(data, null, 2));
};

const tryParseJSON = (text) => {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch (e) {
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      const candidate = text.substring(firstBrace, lastBrace + 1);
      try {
        return JSON.parse(candidate);
      } catch (e2) {}
    }
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch (e3) {}
    }
    console.error("Failed to parse JSON. Raw text snippet:", text.substring(0, 200));
    throw e;
  }
};

const callCohereChatSimplifed = async (message, systemPrompt, jsonMode = false) => {
  try {
    console.log(`Cohere V1: Calling with model command-r-08-2024 and jsonMode=${jsonMode}`);
    const result = await cohere.chat({
      model: "command-r-08-2024",
      message: message,
      preamble: systemPrompt,
      maxTokens: jsonMode ? 2000 : 1000
    });

    if (!result || !result.text) {
      console.error("Cohere V1: Invalid response text", result);
      throw new Error("Invalid AI response");
    }

    let text = result.text;
    if (jsonMode) {
      if (text.includes('```json')) {
        text = text.split('```json')[1].split('```')[0].trim();
      } else if (text.includes('```')) {
        text = text.split('```')[1].split('```')[0].trim();
      }
    }
    return text;
  } catch (error) {
    console.error("Cohere API Error:", error);
    throw error;
  }
};

const generateMoleculeSDF = async (englishName, formula) => {
  try {
    console.log(`AI SDF: Generating for ${englishName} (${formula})...`);
    const systemPrompt = `You are a molecular structure expert.
Generate a valid V2000 SDF file content for: ${englishName} (${formula}).
Rules:
1. Output ONLY the raw SDF text. No markdown, no intro.
2. Must be valid V2000 format.
3. End with "$$$$".`;
    const message = `Generate V2000 SDF content for ${englishName}.`;
    const startTime = Date.now();
    let sdfText = "";
    if (process.env.COHERE_API_KEY) {
      sdfText = await callCohereChatSimplifed(message, systemPrompt, false);
    } else if (process.env.GEMINI_API_KEY) {
      const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
      const result = await model.generateContent(systemPrompt + "\n\n" + message);
      sdfText = result.response.text();
    }
    let cleanSDF = sdfText.trim();
    if (cleanSDF.includes('```')) {
      const parts = cleanSDF.split('```');
      cleanSDF = (parts.length > 1) ? parts[1] : parts[0];
      if (cleanSDF.startsWith('sdf') || cleanSDF.startsWith('text') || cleanSDF.startsWith('v2000')) {
        cleanSDF = cleanSDF.replace(/^(sdf|text|v2000|mol)\n/i, '');
      }
    }
    return cleanSDF;
  } catch (error) {
    console.error("Error generating AI SDF:", error);
    return null;
  }
};

const chatWithAI = async (req, res) => {
  try {
    const { message, conversationHistory } = req.body;
    const isStream = req.body.stream === true || req.body.stream === 'true';

    if (!message) return res.status(400).json({ error: "Vui lòng nhập câu hỏi" });

    const systemPrompt = `Bạn là một Cố vấn Hóa học chuyên nghiệp trong phòng thí nghiệm ảo ChemLab.
    QUY TẮC CỐT LÕI:
    1. Tuân thủ NGHIÊM NGẶT chương trình GDPT 2018 của Việt Nam.
    2. BẮT BUỘC dùng TIẾNG ANH cho toàn bộ thuật ngữ hóa học (Ví dụ: orbital, electron, shell, bond, hybridization, oxide, acid, base, salt, ...).
    3. Công thức hóa học: Dùng văn bản thuần (VD: H2O, H2SO4), TUYỆT ĐỐI KHÔNG dùng ký hiệu $ hay LaTeX.
    4. Ngôn ngữ giao tiếp: Tiếng Việt. Trả lời ngắn gọn, tập trung vào bản chất hóa học.`;

    // Instant substance detection
    let substanceData = detectSubstanceInText(message);
    if (substanceData) {
      const responseText = `Đây là thông tin về **${substanceData.name}** (${substanceData.formula}):\n\n` +
        `**Mô tả:** ${substanceData.description}\n\n` +
        `**Thông số cơ bản:**\n` +
        `- Khối lượng mol: ${substanceData.molarMass}\n` +
        `- Trạng thái: ${substanceData.state}\n` +
        (substanceData.properties ? substanceData.properties.map(p => `- ${p.label}: ${p.value}`).join('\n') : "");
      
      if (isStream) {
        res.setHeader('Content-Type', 'text/event-stream');
        res.write(`data: ${JSON.stringify({ text: responseText })}\n\n`);
        res.write('data: [DONE]\n\n');
        return res.end();
      }
      return res.json({ success: true, text: responseText, response: responseText });
    }

    if (process.env.COHERE_API_KEY) {
      const cohereHistory = [];
      if (conversationHistory && Array.isArray(conversationHistory)) {
        conversationHistory.forEach(msg => {
          if (msg.content && msg.role) {
            cohereHistory.push({
              role: msg.role === "assistant" ? "CHATBOT" : "USER",
              message: msg.content
            });
          }
        });
      }

      if (isStream) {
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        const stream = await cohere.chatStream({
          model: "command-r-08-2024",
          preamble: systemPrompt,
          message: message,
          chatHistory: cohereHistory,
        });

        for await (const chunk of stream) {
          if (chunk.eventType === "text-generation") {
            res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
          }
        }
        res.write('data: [DONE]\n\n');
        return res.end();
      } else {
        const responseText = await callCohereWithRetry(message, systemPrompt, false);
        return res.json({ success: true, text: responseText, response: responseText });
      }
    } else if (process.env.GEMINI_API_KEY) {
      const model = genAI.getGenerativeModel({ model: "gemini-flash-latest", systemInstruction: systemPrompt });
      
      const chatHistory = [];
      if (conversationHistory && Array.isArray(conversationHistory)) {
        conversationHistory.forEach(msg => {
          chatHistory.push({
            role: msg.role === "assistant" ? "model" : "user",
            parts: [{ text: msg.content }]
          });
        });
      }

      const chat = model.startChat({ history: chatHistory });

      if (isStream) {
        res.setHeader('Content-Type', 'text/event-stream');
        const result = await chat.sendMessageStream(message);
        for await (const chunk of result.stream) {
          res.write(`data: ${JSON.stringify({ text: chunk.text() })}\n\n`);
        }
        res.write('data: [DONE]\n\n');
        return res.end();
      } else {
        const result = await chat.sendMessage(message);
        const responseText = result.response.text();
        return res.json({ success: true, text: responseText, response: responseText });
      }
    } else {
      return res.status(500).json({ error: "Không tìm thấy API Key" });
    }
  } catch (error) {
    console.error("Chat AI Error:", error);
    if (!res.headersSent) {
      res.status(500).json({ error: "Lỗi kết nối hệ thống: " + error.message });
    } else {
      res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
      res.end();
    }
  }
};

const getCachedQuiz = (key) => {
  const filename = path.join(QUIZ_CACHE_DIR, `${sanitizeFilename(key)}.json`);
  if (fs.existsSync(filename)) {
    try {
      const cached = JSON.parse(fs.readFileSync(filename, 'utf8'));
      if (Date.now() - cached.timestamp < 3600000) return cached.data;
    } catch (e) { return null; }
  }
  return null;
};

const setCachedQuiz = (key, data) => {
  const filename = path.join(QUIZ_CACHE_DIR, `${sanitizeFilename(key)}.json`);
  try {
    fs.writeFileSync(filename, JSON.stringify({ data, timestamp: Date.now() }, null, 2));
  } catch (e) {}
};

const callCohereWithRetry = async (message, systemPrompt, jsonMode = false, retries = 2) => {
  let lastError;
  for (let i = 0; i < retries; i++) {
    try {
      return await callCohereChatSimplifed(message, systemPrompt, jsonMode);
    } catch (error) {
      lastError = error;
      if (i < retries - 1) await new Promise(resolve => setTimeout(resolve, 2000));
      else throw error;
    }
  }
  throw lastError;
};

const generateQuiz = async (req, res) => {
  try {
    const { reactionTitle, reactionDescription, numberOfQuestions = 10, customPrompt = "" } = req.body;
    if (!reactionTitle) return res.status(400).json({ error: 'reactionTitle là bắt buộc' });

    const cacheKey = `${reactionTitle.toLowerCase().trim()}_${numberOfQuestions}`;
    const cachedData = getCachedQuiz(cacheKey);
    if (cachedData) return res.json({ success: true, data: cachedData });

    const CHEMISTRY_EXPERT_PROMPT = `Bạn là một chuyên gia Hóa học sư phạm theo chương trình GDPT 2018 của Việt Nam. Nhiệm vụ của bạn là tạo bài kiểm tra bằng TIẾNG VIỆT nhưng sử dụng thuật ngữ TIẾNG ANH IUPAC.
    ĐỀ THI PHẢI BAO GỒM CÁC DẠNG SAU:
    1. Multiple Choice (type: "multiple_choice"): 4 lựa chọn A, B, C, D.
    2. True/False (type: "true_false"): Lựa chọn Đúng hoặc Sai.
    3. Short Answer (type: "short_answer"): Đáp án là một từ hoặc số ngắn gọn.
    
    QUY TẮC NGÔN NGỮ:
    - Câu hỏi & Giải thích: Tiếng Việt.
    - Thuật ngữ & Tên chất: Tiếng Anh IUPAC (Ví dụ: Oxygen, Hydrogen, Sodium, Acid, Oxide, reaction, ...).
    - Không dùng ký hiệu $ hay LaTeX.
    
    Trả về định dạng JSON duy nhất: {"questions": [{"type": "...", "question": "...", "options": ["..."], "correctAnswer": 0, "explanation": "..."}]}`;

    const userMessage = `Hãy tạo đúng ${numberOfQuestions} câu hỏi trắc nghiệm (bao gồm cả Đúng/Sai và Trả lời ngắn) về chủ đề "${reactionTitle}".
    Mô tả thêm: ${reactionDescription || 'Kiến thức THPT chuyên sâu'}. ${customPrompt || ''}`;

    let quizData;
    let isFallback = false;

    try {
      if (process.env.COHERE_API_KEY) {
        const jsonText = await callCohereWithRetry(userMessage, CHEMISTRY_EXPERT_PROMPT, true);
        quizData = tryParseJSON(jsonText);
      } else if (process.env.GEMINI_API_KEY) {
        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
        const result = await model.generateContent(CHEMISTRY_EXPERT_PROMPT + "\n\n" + userMessage);
        quizData = tryParseJSON(result.response.text());
      }
      if (!quizData || !quizData.questions || quizData.questions.length < 3) throw new Error("AI failed");
    } catch (e) {
      console.error("Quiz AI error, using fallback:", e);
      isFallback = true;
      quizData = {
        questions: [
          {
            type: "multiple_choice",
            question: "Trong phòng thí nghiệm, khí Oxygen được điều chế bằng cách đun nóng hợp chất nào sau đây?",
            options: ["A. KMnO4", "B. CaCO3", "C. NaCl", "D. CuO"],
            correctAnswer: 0,
            explanation: "KMnO4 (Potassium permanganate) là chất giàu Oxygen và dễ bị nhiệt phân hủy."
          },
          {
            type: "true_false",
            question: "Silver (Ag) là kim loại dẫn điện tốt nhất trong tất cả các kim loại.",
            options: ["Đúng", "Sai"],
            correctAnswer: 0,
            explanation: "Silver có độ dẫn điện cao nhất ở điều kiện tiêu chuẩn."
          },
          {
            type: "short_answer",
            question: "Công thức hóa học của Sulfuric acid là gì?",
            correctAnswer: "H2SO4",
            explanation: "H2SO4 là công thức của Sulfuric acid."
          },
          {
            type: "multiple_choice",
            question: "Hợp chất nào sau đây là một Strong Acid?",
            options: ["A. CH3COOH", "B. HCl", "C. H2S", "D. HF"],
            correctAnswer: 1,
            explanation: "HCl phân ly hoàn toàn trong nước nên là Strong Acid."
          },
          {
            type: "true_false",
            question: "Liên kết trong phân tử NaCl là liên kết cộng hóa trị (Covalent bond).",
            options: ["Đúng", "Sai"],
            correctAnswer: 1,
            explanation: "Liên kết trong NaCl là liên kết ion giữa Na+ và Cl-."
          },
          {
            type: "short_answer",
            question: "Ký hiệu hóa học của nguyên tố Gold là gì?",
            correctAnswer: "Au",
            explanation: "Gold có ký hiệu là Au (Aurum)."
          },
          {
            type: "multiple_choice",
            question: "Kim loại nào sau đây ở trạng thái lỏng ở điều kiện thường?",
            options: ["A. Iron", "B. Gold", "C. Mercury", "D. Silver"],
            correctAnswer: 2,
            explanation: "Mercury (Thủy ngân) là kim loại duy nhất ở trạng thái lỏng ở nhiệt độ phòng."
          },
          {
            type: "true_false",
            question: "Methane (CH4) là thành phần chính của khí thiên nhiên.",
            options: ["Đúng", "Sai"],
            correctAnswer: 0,
            explanation: "Methane chiếm phần lớn trong khí thiên nhiên."
          },
          {
            type: "short_answer",
            question: "Số proton trong hạt nhân nguyên tử Carbon là bao nhiêu?",
            correctAnswer: "6",
            explanation: "Carbon có số hiệu nguyên tử Z = 6, tương ứng với 6 proton."
          },
          {
            type: "multiple_choice",
            question: "Phản ứng giữa acid và base tạo thành muối và nước được gọi là phản ứng gì?",
            options: ["A. Oxidation-reduction", "B. Neutralization", "C. Addition", "D. Elimination"],
            correctAnswer: 1,
            explanation: "Đó là phản ứng trung hòa (Neutralization)."
          }
        ]
      };
    }

    if (quizData && quizData.questions && req.user) {
      try {
        const newQuiz = await prisma.quiz.create({
          data: {
            title: reactionTitle,
            description: reactionDescription || "Tự động sinh",
            createdBy: req.user.id,
              questions: {
                create: quizData.questions.map(q => ({
                  text: q.question,
                  type: q.type || 'multiple_choice',
                  options: JSON.stringify(q.options || []),
                  correctAnswerIndex: q.type === 'short_answer' ? null : (typeof q.correctAnswer === 'number' ? q.correctAnswer : 0),
                  correctAnswerString: q.type === 'short_answer' ? String(q.correctAnswer) : null,
                  difficulty: 'medium',
                  explanation: q.explanation || ''
                }))
              }
          }
        });
        quizData.quizId = newQuiz.id;
      } catch (dbErr) { console.error("DB error:", dbErr); }
    }

    res.json({ success: true, data: quizData, isFallback });
  } catch (error) {
    console.error('Critical error:', error);
    res.status(500).json({ error: 'Lỗi hệ thống' });
  }
};

const generateFeedback = async (req, res) => {
  try {
    const { score, questions, userAnswers } = req.body;
    const systemPrompt = `Bạn là một Giáo viên Hóa học ảo tận tâm và giàu kinh nghiệm. 
    Dựa trên kết quả bài thi của học sinh, hãy phân tích chi tiết:
    1. Điểm mạnh: Những chủ đề hoặc dạng câu hỏi học sinh làm tốt.
    2. Điểm yếu: Những kiến thức còn hổng hoặc sai lầm thường gặp.
    3. Lời khuyên: Các bước cụ thể để cải thiện (ví dụ: xem lại bài học nào, luyện tập thêm dạng gì).
    
    Phản hồi bằng Tiếng Việt, sử dụng Markdown để trình bày đẹp mắt (dùng bold, list, emoji). 
    Giọng văn khích lệ, chuyên nghiệp. Tránh nhận xét quá chung chung.`;
    const userMessage = `Điểm: ${score}%. Chi tiết: ${JSON.stringify({ questions, userAnswers })}`;
    
    let feedbackText = "";
    if (process.env.COHERE_API_KEY) {
      feedbackText = await callCohereWithRetry(userMessage, systemPrompt, false);
    } else if (process.env.GEMINI_API_KEY) {
      const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
      const result = await model.generateContent(systemPrompt + "\n\n" + userMessage);
      feedbackText = result.response.text();
    }
    res.json({ success: true, feedback: feedbackText.trim() });
  } catch (error) {
    res.status(500).json({ error: "Lỗi tạo phản hồi" });
  }
};

const generateFallbackFeedback = (score) => {
  if (score >= 80) return "Tốt lắm!";
  if (score >= 50) return "Khá ổn, cần cố gắng.";
  return "Cần ôn tập kỹ hơn.";
};

const runAlchemist = async (req, res) => {
  try {
    const { element1, element2 } = req.body;
    if (!element1 || !element2) {
      return res.status(400).json({ error: "Vui lòng cung cấp 2 chất phản ứng" });
    }

    console.log(`Alchemist: Mixing "${element1}" and "${element2}"`);

    // 1. Try library lookup first for speed
    const builtinResult = lookupReaction(element1, element2);
    if (builtinResult.found) {
      console.log('Alchemist: Found in library');
      return res.json(builtinResult.data);
    }

    console.log('Alchemist: Not in library, calling AI...');

    // 2. Use AI if not in library
    const CHEMISTRY_PROMPT = `Bạn là một nhà hóa học. Dự đoán phản ứng giữa 2 chất sau.
    Trả về định dạng JSON duy nhất, không có văn bản giải thích bên ngoài:
    {
      "resultName": "Tên sản phẩm chính",
      "equation": "Phương trình hóa học cân bằng",
      "phenomenon": "Hiện tượng quan sát được (màu sắc, kết tủa, khí...)",
      "explanation": "Giải thích ngắn gọn bản chất hóa học",
      "safety": "Cảnh báo an toàn (nếu có)",
      "emoji": "Một biểu tượng cảm xúc đại diện cho hiện tượng"
    }
    Lưu ý: Nếu không phản ứng, hãy ghi "Không có phản ứng xảy ra" ở phenomenon.
    Sử dụng thuật ngữ IUPAC tiếng Việt cho tên chất.`;

    const userMessage = `Phản ứng giữa "${element1}" và "${element2}"`;

    let reactionData;
    try {
      if (process.env.COHERE_API_KEY) {
        const jsonText = await callCohereWithRetry(userMessage, CHEMISTRY_PROMPT, true);
        reactionData = tryParseJSON(jsonText);
      } else if (process.env.GEMINI_API_KEY) {
        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
        const result = await model.generateContent(CHEMISTRY_PROMPT + "\n\n" + userMessage);
        reactionData = tryParseJSON(result.response.text());
      }
    } catch (aiError) {
      console.error("Alchemist AI API Error:", aiError);
    }

    if (!reactionData || !reactionData.resultName) {
      console.log('Alchemist: Using fallback result');
      reactionData = {
        resultName: "Không có phản ứng",
        equation: `${element1} + ${element2} -> ?`,
        phenomenon: "Không quan sát thấy hiện tượng gì đặc biệt hoặc AI đang bận.",
        explanation: "Hệ thống không tìm thấy phản ứng này trong cơ sở dữ liệu và AI không thể trả về kết quả lúc này.",
        safety: "Luôn cẩn thận khi thí nghiệm thực tế.",
        emoji: "🤔"
      };
    }

    res.json(reactionData);
  } catch (error) {
    console.error("Alchemist AI Error:", error);
    res.status(500).json({ error: "Lỗi xử lý phản ứng" });
  }
};

const getMoleculeInfo = async (req, res) => {
  try {
    const { substance } = req.body;
    const builtinResult = lookupBuiltinMolecule(substance);
    if (builtinResult.found) return res.json(builtinResult.data);
    
    const systemPrompt = `Bạn là chuyên gia hóa học. Trả về JSON thông tin chất: {"valid": true, "name": "...", "formula": "...", "description": "..."}`;
    const result = await callCohereWithRetry(`Thông tin chất: ${substance}`, systemPrompt, true);
    res.json(tryParseJSON(result));
  } catch (error) { res.status(500).json({ error: "Lỗi server" }); }
};

const getMoleculeStructure = async (req, res) => {
  try {
    const { substance, englishName, formula } = req.body;
    let structure = await generateMoleculeSDF(englishName || substance, formula || "");
    res.json({ success: true, moleculeStructure: structure });
  } catch (error) { res.status(500).json({ error: "Lỗi server" }); }
};

module.exports = {
  chatWithAI,
  generateQuiz,
  runAlchemist,
  getMoleculeInfo,
  getMoleculeStructure,
  generateFeedback
};
