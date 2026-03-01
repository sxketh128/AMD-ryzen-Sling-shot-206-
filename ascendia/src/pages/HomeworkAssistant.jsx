import { useState, useRef, useEffect } from 'react';
import { Edit3, Send, Upload, Camera, Lightbulb, CheckCircle2, Bot, PlayCircle } from 'lucide-react';
// We'll add this to gemini.js in the next step
import { getHomeworkHelp } from '../lib/gemini';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const HomeworkHelper = () => {
    const [subject, setSubject] = useState('Mathematics');
    const [homeworkType, setHomeworkType] = useState('Explain a concept');
    const [languageMode, setLanguageMode] = useState('Hindi+English (Hinglish)');
    const [questionText, setQuestionText] = useState('');

    const [loading, setLoading] = useState(false);
    const [sessionActive, setSessionActive] = useState(false);
    const [responseCards, setResponseCards] = useState(null);

    const [messages, setMessages] = useState([]);
    const [chatInput, setChatInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    const subjects = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Geography', 'Computer Sci'];
    const helpTypes = ['Explain a concept', 'Help me understand this question', 'Check my approach', 'I am stuck here'];
    const languages = ['Hindi+English (Hinglish)', 'Telugu+English (Tenglish)', 'Tamil+English (Tanglish)', 'Bengali+English', 'Marathi+English', 'Kannada+English', 'Pure English'];

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const handleGetHelp = async () => {
        if (!questionText.trim()) return;
        setLoading(true);

        try {
            const response = await getHomeworkHelp(subject, homeworkType, languageMode, questionText);
            setResponseCards(response);
            setSessionActive(true);

            // Initialize follow up chat with the encouragement message
            setMessages([
                { role: 'assistant', content: response.encouragement || "I've broken it down for you above! Let me know if you need any more hints on the steps." }
            ]);

            // Save to Firebase silently
            const uid = auth.currentUser?.uid;
            if (uid) {
                addDoc(collection(db, 'homeworkSessions'), {
                    userId: uid,
                    subject,
                    homeworkType,
                    languageMode,
                    questionText,
                    aiResponse: response,
                    createdAt: serverTimestamp()
                }).catch(e => console.warn(e));
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleFollowUp = async () => {
        if (!chatInput.trim()) return;

        // Quick mock for follow up chat since prompt only specified initial JSON
        const userMsg = chatInput.trim();
        setChatInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setIsTyping(true);

        setTimeout(() => {
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: `That's a good question! Remember step 2: ${responseCards?.stepByStepApproach?.[1] || "check the base values"}. Try applying that here. 😊`
            }]);
            setIsTyping(false);
        }, 1500);
    };

    return (
        <div className="flex w-full h-[calc(100vh-140px)] space-x-6 max-w-[1600px] mx-auto pb-4">

            {/* Setup Left Panel - 40% */}
            <div className="w-[40%] bg-[#13131E] rounded-3xl border border-gray-800 flex flex-col h-full overflow-y-auto custom-scrollbar p-6">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                    <Edit3 className="w-6 h-6 mr-3 text-green-400" /> Homework Helper
                </h2>

                {/* Configurations */}
                <div className="space-y-5 mb-8">
                    <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2 block">Subject</label>
                        <select
                            value={subject} onChange={e => setSubject(e.target.value)}
                            className="w-full bg-[#0A0A0F] border border-gray-700 text-white p-3.5 rounded-xl focus:outline-none focus:border-green-500 appearance-none"
                        >
                            {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2 block">I need help to...</label>
                        <select
                            value={homeworkType} onChange={e => setHomeworkType(e.target.value)}
                            className="w-full bg-[#0A0A0F] border border-gray-700 text-white p-3.5 rounded-xl focus:outline-none focus:border-green-500 appearance-none text-sm"
                        >
                            {helpTypes.map(h => <option key={h} value={h}>{h}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2 block">Explain in</label>
                        <select
                            value={languageMode} onChange={e => setLanguageMode(e.target.value)}
                            className="w-full bg-[#0A0A0F] border border-gray-700 text-white p-3.5 rounded-xl focus:outline-none focus:border-green-500 appearance-none text-sm"
                        >
                            {languages.map(l => <option key={l} value={l}>{l}</option>)}
                        </select>
                    </div>
                </div>

                {/* Input Area */}
                <div className="flex-1 flex flex-col">
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2 block">The Problem</label>
                    <div className="relative flex-1 min-h-[200px] mb-4">
                        <textarea
                            value={questionText}
                            onChange={e => setQuestionText(e.target.value)}
                            placeholder="Paste your homework question here. Tell me what exactly you don't understand..."
                            className="w-full h-full bg-[#0A0A0F] border border-gray-700 text-white p-4 rounded-2xl focus:outline-none focus:border-green-500 resize-none custom-scrollbar"
                        />
                        <button className="absolute bottom-4 right-4 p-3 bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white rounded-xl transition-colors" title="Upload Photo (Coming Soon)">
                            <Camera className="w-5 h-5" />
                        </button>
                    </div>

                    <button
                        onClick={handleGetHelp}
                        disabled={!questionText.trim() || loading}
                        className="w-full py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center flex-row shadow-[0_0_30px_-10px_#16a34a]"
                    >
                        {loading ? <span className="animate-pulse">Thinking...</span> : <>
                            <Lightbulb className="w-5 h-5 mr-2 fill-current" />
                            <span>Get Help</span>
                        </>}
                    </button>
                </div>
            </div>


            {/* Response Right Panel - 60% */}
            <div className="w-[60%] bg-[#0A0A0F] rounded-3xl border border-gray-800 flex flex-col h-full overflow-hidden relative overflow-y-auto custom-scrollbar">

                {!sessionActive ? (
                    <div className="flex flex-col items-center justify-center h-full opacity-50 space-y-4 text-center p-10">
                        <Edit3 className="w-16 h-16 text-gray-600" />
                        <h3 className="text-2xl font-bold text-gray-400">Ready to Help</h3>
                        <p className="text-gray-500 max-w-sm">I'm not here to do your homework for you. I'm here to make sure you actually understand it! Provide your question on the left.</p>
                    </div>
                ) : (
                    <div className="flex flex-col h-full">
                        {/* Structured Cards Zone */}
                        <div className="flex-1 p-8 space-y-6 overflow-y-auto custom-scrollbar">

                            {/* Concept Concept */}
                            <div className="bg-[#13131E] border border-gray-700 rounded-3xl p-6">
                                <div className="flex items-center space-x-3 mb-4">
                                    <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                                        <BookOpen className="w-5 h-5 text-green-400" />
                                    </div>
                                    <h3 className="text-xl font-bold text-white">The Core Concept</h3>
                                </div>
                                <p className="text-gray-300 leading-relaxed mb-4">{responseCards?.conceptExplanation}</p>

                                <div className="bg-blue-500/10 border-l-4 border-blue-500 p-4 rounded-r-xl">
                                    <p className="text-sm font-medium text-blue-200"><span className="font-bold text-blue-400">Real Life Example:</span> {responseCards?.realLifeExample}</p>
                                </div>
                            </div>

                            {/* Step By Step */}
                            <div className="bg-[#13131E] border border-gray-700 rounded-3xl p-6">
                                <div className="flex items-center space-x-3 mb-6">
                                    <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                                        <CheckCircle2 className="w-5 h-5 text-purple-400" />
                                    </div>
                                    <h3 className="text-xl font-bold text-white">How to approach this</h3>
                                </div>
                                <div className="space-y-4">
                                    {responseCards?.stepByStepApproach?.map((step, idx) => (
                                        <div key={idx} className="flex items-start">
                                            <div className="w-8 h-8 rounded-full bg-gray-800 text-gray-400 font-bold flex items-center justify-center shrink-0 mr-4 border border-gray-700">
                                                {idx + 1}
                                            </div>
                                            <p className="text-gray-300 mt-1">{step}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Hint Card */}
                            {responseCards?.hint && (
                                <div className="bg-orange-500/10 border border-orange-500/50 rounded-3xl p-6">
                                    <div className="flex items-center space-x-3 mb-2">
                                        <Lightbulb className="w-6 h-6 text-orange-400" />
                                        <h3 className="text-lg font-bold text-orange-400">Pro Hint</h3>
                                    </div>
                                    <p className="text-orange-200">{responseCards.hint}</p>
                                </div>
                            )}

                            {/* Practice Question */}
                            <div className="bg-[#13131E] border border-gray-700 rounded-3xl p-6 mb-8">
                                <div className="flex items-center space-x-3 mb-4">
                                    <div className="w-10 h-10 rounded-xl bg-teal-500/20 flex items-center justify-center">
                                        <PlayCircle className="w-5 h-5 text-teal-400" />
                                    </div>
                                    <h3 className="text-xl font-bold text-white">Try it yourself</h3>
                                </div>
                                <p className="text-gray-300 italic bg-gray-800/50 p-4 rounded-xl border border-gray-700 mb-4">
                                    {responseCards?.practiceQuestion || "Can you apply the steps above to solve the actual problem now?"}
                                </p>
                                <div className="relative">
                                    <textarea rows="3" placeholder="Type your attempt here to check your logic..." className="w-full bg-[#0A0A0F] border border-gray-700 text-white p-4 rounded-xl focus:outline-none focus:border-teal-500 resize-none"></textarea>
                                    <button className="absolute bottom-3 right-3 bg-teal-600 hover:bg-teal-700 text-white px-4 py-1.5 rounded-lg text-sm font-medium transition-colors">Check It</button>
                                </div>
                            </div>

                            {/* Chat interface integrated inside the scroll */}
                            <div className="border-t border-gray-800 pt-8 pb-4">
                                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-6 text-center">Still Confused? Ask a Follow Up</h3>

                                <div className="space-y-4 mb-6">
                                    {messages.map((msg, i) => (
                                        <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start w-full'}`}>
                                            {msg.role === 'assistant' && (
                                                <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center mr-3 mt-1 shrink-0">
                                                    <Bot className="w-5 h-5 text-green-500" />
                                                </div>
                                            )}
                                            <div className={`max-w-[80%] p-4 rounded-2xl text-[15px] ${msg.role === 'user' ? 'bg-green-600 text-white rounded-tr-none' : 'bg-gray-800 text-gray-200 border border-gray-700 rounded-tl-none'}`}>
                                                {msg.content}
                                            </div>
                                        </div>
                                    ))}
                                    {isTyping && (
                                        <div className="flex justify-start">
                                            <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center mr-3 mt-1 shrink-0">
                                                <Bot className="w-5 h-5 text-green-500" />
                                            </div>
                                            <div className="bg-gray-800 border border-gray-700 p-4 rounded-2xl rounded-tl-none flex space-x-2 items-center">
                                                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                                                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-75"></div>
                                                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-150"></div>
                                            </div>
                                        </div>
                                    )}
                                    <div ref={messagesEndRef} />
                                </div>

                                <div className="flex items-center bg-[#13131E] border border-gray-700 rounded-full pr-2 pl-6 py-2 focus-within:border-green-500 transition-all">
                                    <input
                                        type="text"
                                        value={chatInput}
                                        onChange={e => setChatInput(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && handleFollowUp()}
                                        placeholder="Ask for clarification..."
                                        className="flex-1 bg-transparent border-none text-white focus:outline-none placeholder:text-gray-600 text-sm"
                                    />
                                    <button
                                        onClick={handleFollowUp}
                                        disabled={!chatInput.trim() || isTyping}
                                        className={`p-2.5 rounded-full flex items-center justify-center transition-transform ${chatInput.trim() && !isTyping ? 'bg-green-600 text-white hover:scale-105' : 'bg-gray-800 text-gray-500'
                                            }`}
                                    >
                                        <Send className="w-4 h-4 ml-0.5" />
                                    </button>
                                </div>
                            </div>

                        </div>
                    </div>
                )}
            </div>

        </div>
    );
};

// Mock BookOpen missing import up top
const BookOpen = ({ className }) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>

export default HomeworkHelper;
