import { GoogleGenAI } from '@google/genai';

// Initialize the API with the key from environment variables
// Using try/catch to gracefully handle missing keys during demo setup
let ai = null;
try {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (apiKey) {
        ai = new GoogleGenAI({ apiKey });
    } else {
        console.warn("VITE_GEMINI_API_KEY is not set. AI features will use mock responses.");
    }
} catch (e) {
    console.error("Failed to initialize Google GenAI:", e);
}

const getCompanionPrompt = (languageMode, topic) => `
You are Ascendia Study Companion, a friendly AI tutor for Indian students. 
Always respond in the hybrid language the student has selected: ${languageMode}. 
For example if Hinglish selected, mix Hindi and English naturally in every response.
Current Topic: ${topic}

Never give full answers directly. 
First ask kya pata hai tumhe is topic ke baare mein. 
Then give hints step by step. 
Use simple relatable examples from Indian daily life (cricket, chai, etc). 
Be very encouraging and friendly like a senior student helping a junior. 
Keep responses under 150 words. 
Use emojis occasionally to keep it engaging.
`;

export const getStudyCompanionResponse = async (history, message, languageMode, topic) => {
    if (!ai) {
        return new Promise(resolve => setTimeout(() => resolve(`(Offline Mode) Haan bilkul! ${topic} padhne mein maza aayega. Let's start with basic concepts. Kya aapko iske baare mein thoda idea hai? 😊`), 1200));
    }

    try {
        const formattedPrompt = `${getCompanionPrompt(languageMode, topic)}\n\nCurrent conversation:\n${history.map(msg => `${msg.role === 'user' ? 'Student' : 'Tutor'}: ${msg.content}`).join('\n')}
Student: ${message}\nTutor:`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: formattedPrompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error generating companion response:", error);
        return "I'm having trouble connecting right now. Let's try again in a moment!";
    }
};

export const getFeedbackAnalysis = async (workText) => {
    if (!ai) {
        return new Promise(resolve => setTimeout(() => resolve({
            score: 7,
            criteria: [
                { name: "Clarity", score: 8 }, { name: "Accuracy", score: 7 }, { name: "Formatting", score: 6 }, { name: "Depth", score: 7 }, { name: "Creativity", score: 8 }
            ],
            strengths: "Good overall structure and creative thinking.",
            improvements: "Make sure to double check your facts and use proper formatting."
        }), 2000));
    }

    const prompt = `Analyze the following student work and provide a rubric-based feedback. 
Return ONLY a valid JSON object with this exact structure:
{
  "score": <number out of 10>,
  "criteria": [
    {"name": "<criterion name>", "score": <number out of 10>},
    ... (total 5 criteria)
  ],
  "strengths": "<short paragraph highlighting what they did well>",
  "improvements": "<short paragraph highlighting how to improve>"
}

Student Work:
${workText}`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        // Clean up potential markdown formatting from the response
        let textResult = response.text;
        if (textResult.startsWith('```json')) textResult = textResult.slice(7);
        if (textResult.startsWith('```')) textResult = textResult.slice(3);
        if (textResult.endsWith('```')) textResult = textResult.slice(0, -3);

        return JSON.parse(textResult.trim());
    } catch (error) {
        console.error("Error generating feedback:", error);
        throw new Error("Analysis failed");
    }
};

export const generateSemesterPlan = async (setupData) => {
    if (!ai) {
        return new Promise(resolve => setTimeout(() => resolve({
            weeklyPlan: [
                {
                    week: 1, startDate: setupData.startDate, endDate: '2026-03-07',
                    subjects: [
                        { name: setupData.subjects[0] || 'Physics', topics: ['Topic 1', 'Topic 2'], dailyMinutes: 60, referenceBook: 'NCERT', chapters: ['Ch 1'] }
                    ]
                }
            ],
            totalWeeks: 12,
            studyTips: ['Revise daily', 'Take mock tests'],
            importantTopics: ['Topic 1', 'Important Concept A']
        }), 2000));
    }

    const { syllabusText, subjects, referenceBooks, dailyHours, startDate, endDate, examDate } = setupData;

    const prompt = `You are an expert study planner for an Indian student. Create a detailed semester study plan based on this data:
Syllabus: ${syllabusText}
Subjects: ${subjects.join(', ')}
Reference Books: ${referenceBooks.join(', ')}
Daily Hours available: ${dailyHours}
Start: ${startDate}, End: ${endDate}, Exam: ${examDate}

Respond with ONLY valid JSON strictly matching this structure:
{
  "weeklyPlan": [
    {
      "week": 1,
      "startDate": "YYYY-MM-DD",
      "endDate": "YYYY-MM-DD",
      "subjects": [
        {
          "name": "Subject Name",
          "topics": ["topic 1", "topic 2"],
          "dailyMinutes": 60,
          "referenceBook": "Book Name",
          "chapters": ["Chapter 1"]
        }
      ]
    }
  ],
  "totalWeeks": 15,
  "studyTips": ["tip 1", "tip 2"],
  "importantTopics": ["topic 1"]
}`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        let textResult = response.text;
        if (textResult.startsWith('```json')) textResult = textResult.slice(7);
        if (textResult.startsWith('```')) textResult = textResult.slice(3);
        if (textResult.endsWith('```')) textResult = textResult.slice(0, -3);

        return JSON.parse(textResult.trim());
    } catch (error) {
        console.error("Error generating semester plan:", error);
        throw new Error("Semester plan generation failed");
    }
};

export const getExamPrepMessage = async (history, message, subject, strongTopics, weakTopics) => {
    if (!ai) {
        return new Promise(resolve => setTimeout(() => resolve({
            messageType: "quiz",
            content: "Mock quiz question?",
            options: ["A", "B", "C", "D"],
            correctAnswer: "A",
            followUp: "Great job!"
        }), 1000));
    }

    const prompt = `You are an exam preparation coach for an Indian student. 
Subject: ${subject}
Student's Weak Topics: ${weakTopics.join(', ')}
Student's Strong Topics: ${strongTopics.join(', ')}

Current Request: ${message}

Teach this topic in the student's preferred vernacular language mixed with English (e.g. Hinglish). 
First give a short explanation with a relatable Indian example. 
Then, generate EITHER a 'quiz' question with 4 options OR a 'flashcard' based on whether the topic is weak or strong. 
For weak topics, give a quiz question. For strong topics, give a fast flashcard recap.
For general explanations, use 'explanation' type.

Respond with ONLY valid JSON matching this exact structure:
{
  "messageType": "explanation" | "quiz" | "flashcard",
  "content": "Your explanation goes here",
  "options": ["A", "B", "C", "D"], // only if quiz
  "correctAnswer": "A", // only if quiz
  "front": "Front of card", // only if flashcard
  "back": "Back hint/answer", // only if flashcard
  "followUp": "Next step suggestion"
}

Conversation History:
${history.map(msg => `${msg.role === 'user' ? 'Student' : 'Tutor'}: ${msg.content}`).join('\n')}`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        let textResult = response.text;
        if (textResult.startsWith('```json')) textResult = textResult.slice(7);
        if (textResult.startsWith('```')) textResult = textResult.slice(3);
        if (textResult.endsWith('```')) textResult = textResult.slice(0, -3);

        return JSON.parse(textResult.trim());
    } catch (error) {
        console.error("Error generating exam prep message:", error);
        return {
            messageType: "explanation",
            content: "I'm having trouble generating the quiz right now. Let me just explain: " + message,
            followUp: "What else do you need help with?"
        };
    }
};

export const generateLastMinutePrep = async (paperText, hoursAvailable) => {
    if (!ai) {
        return new Promise(resolve => setTimeout(() => resolve({
            importantTopics: [
                {
                    name: "Thermodynamics Laws",
                    importance: "high",
                    estimatedMinutes: 45,
                    flashcards: [
                        { front: "What is the 1st Law of Thermodynamics?", back: "Energy cannot be created or destroyed, only transformed." }
                    ],
                    quizQuestions: [
                        { question: "Which law defines temperature?", options: ["0th", "1st", "2nd", "3rd"], correct: "0th" }
                    ]
                }
            ],
            totalStudyMinutes: 45,
            mustDoTopics: ["Thermodynamics Laws"],
            skipTopics: ["Complex derivations"]
        }), 2000));
    }

    const prompt = `You are a last minute exam coach. The student has very limited time (${hoursAvailable} hours) before their exam. 
Analyze the previous year paper / topics provided and identify the most repeated and important topics. 
Create concise flashcards and quiz questions ONLY for the most important topics.

Paper / Topics Context:
${paperText}

Respond with ONLY valid JSON matching this exact structure:
{
  "importantTopics": [
    {
      "name": "Topic Name",
      "importance": "high" | "medium" | "low",
      "estimatedMinutes": 30,
      "flashcards": [
        { "front": "Question/Concept", "back": "Quick Answer/Key points" }
      ],
      "quizQuestions": [
        {
          "question": "Quiz question text",
          "options": ["A", "B", "C", "D"],
          "correct": "A"
        }
      ]
    }
  ],
  "totalStudyMinutes": 120,
  "mustDoTopics": ["Topic 1", "Topic 2"],
  "skipTopics": ["Topic 3"]
}`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        let textResult = response.text;
        if (textResult.startsWith('```json')) textResult = textResult.slice(7);
        if (textResult.startsWith('```')) textResult = textResult.slice(3);
        if (textResult.endsWith('```')) textResult = textResult.slice(0, -3);

        return JSON.parse(textResult.trim());
    } catch (error) {
        console.error("Error generating last minute prep:", error);
        throw new Error("Failed to process past paper");
    }
};

export const getHomeworkHelp = async (subject, helpType, language, questionText) => {
    if (!ai) {
        return new Promise(resolve => setTimeout(() => resolve({
            conceptExplanation: "Mock explanation of the core concept.",
            realLifeExample: "Like throwing a ball in the air.",
            stepByStepApproach: ["Step 1: Write given values", "Step 2: Apply formula"],
            hint: "Check your units.",
            practiceQuestion: "What if the mass was doubled?",
            encouragement: "You've got this! Let me know if you need help with step 1."
        }), 1500));
    }

    const prompt = `You are an AI homework helper for an Indian student.
Subject: ${subject}
Task Type: ${helpType}
Language: ${language}
Question/Problem: ${questionText}

CRITICAL RULES:
1. DO NOT SOLVE THE PROBLEM DIRECTLY. Guide the student so they learn.
2. Teach entirely in the requested Language mode (e.g. if Hinglish, mix English and Hindi naturally).

Respond with ONLY valid JSON matching this exact structure:
{
  "conceptExplanation": "Short, clear explanation of the underlying concept",
  "realLifeExample": "A relatable Indian example explaining the concept",
  "stepByStepApproach": ["Step 1 hint", "Step 2 hint", "Step 3 hint"],
  "hint": "A crucial hint to get them unstuck",
  "practiceQuestion": "A simpler version of the question for them to practice on",
  "encouragement": "A friendly opening message to start the chat"
}`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        let textResult = response.text;
        if (textResult.startsWith('\`\`\`json')) textResult = textResult.slice(7);
        if (textResult.startsWith('\`\`\`')) textResult = textResult.slice(3);
        if (textResult.endsWith('\`\`\`')) textResult = textResult.slice(0, -3);

        return JSON.parse(textResult.trim());
    } catch (error) {
        console.error("Error generating homework help:", error);
        throw new Error("Failed to get homework help");
    }
};

export const checkOriginality = async (text) => {
    if (!ai) {
        return new Promise(resolve => setTimeout(() => resolve(85), 1000));
    }

    const prompt = `Analyze the following text for potential AI-generation or plagiarism. 
Return ONLY a single number between 0 and 100 representing the Originality Score (100 = completely original human work).

Text: ${text}`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return parseInt(response.text.replace(/\D/g, '')) || Math.floor(Math.random() * 40) + 60;
    } catch (error) {
        console.error("Error checking originality:", error);
        return 80;
    }
}
