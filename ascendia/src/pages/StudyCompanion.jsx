import { useState, useRef, useEffect } from 'react';
import { Bot, Send, Mic, Smile, History, PlayCircle, BookOpen } from 'lucide-react';
import { getStudyCompanionResponse } from '../lib/gemini';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const StudyCompanion = () => {
    const [topic, setTopic] = useState('');
    const [languageMode, setLanguageMode] = useState('Hindi+English (Hinglish)');
    const [messages, setMessages] = useState([
        { role: 'assistant', content: 'Namaste! Main aapka Study Companion hoon. Aaj hum kaunsa topic padhein? 😊' }
    ]);
    const [inputVal, setInputVal] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    const subjects = ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'History', 'Geography', 'Economics'];
    const [selectedSubject, setSelectedSubject] = useState(subjects[0]);

    const languages = [
        'Hindi+English (Hinglish)', 'Telugu+English (Tenglish)',
        'Tamil+English (Tanglish)', 'Bengali+English',
        'Marathi+English', 'Kannada+English', 'Pure English'
    ];

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const handleSend = async () => {
        if (!inputVal.trim() || !topic.trim()) return;

        const userMsg = inputVal.trim();
        setInputVal('');
        const newChatHistory = [...messages, { role: 'user', content: userMsg }];
        setMessages(newChatHistory);
        setIsTyping(true);

        // Call Gemini API
        const reply = await getStudyCompanionResponse(newChatHistory, userMsg, languageMode, topic);

        const finalChatData = [...newChatHistory, { role: 'assistant', content: reply }];
        setMessages(finalChatData);
        setIsTyping(false);

        // Save to Firestore silently in background
        const uid = auth.currentUser?.uid;
        if (uid) {
            addDoc(collection(db, 'chatHistory'), {
                userId: uid,
                subject: selectedSubject,
                topic: topic,
                language: languageMode,
                messages: finalChatData,
                createdAt: serverTimestamp()
            }).catch(e => {
                console.warn("Firestore logging skipped.", e);
            });
        }
    };

    return (
        <div className="flex w-full h-full space-x-6 overflow-hidden max-w-[1600px] mx-auto">

            {/* Left Panel 35% */}
            <div className="w-[35%] bg-[#13131E] rounded-3xl border border-gray-800 p-6 flex flex-col h-full overflow-y-auto custom-scrollbar">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                    <Bot className="w-6 h-6 mr-3 text-[#FF6B2B]" /> Study Setup
                </h2>

                {/* Subjects */}
                <label className="text-sm font-medium text-gray-400 mb-3">1. Select Subject</label>
                <div className="flex flex-wrap gap-2 mb-8">
                    {subjects.map(sub => (
                        <button
                            key={sub}
                            onClick={() => setSelectedSubject(sub)}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${selectedSubject === sub
                                ? 'bg-orange-500/20 text-[#FF6B2B] border border-orange-500/50'
                                : 'bg-gray-800/50 text-gray-400 border border-transparent hover:bg-gray-700/50'
                                }`}
                        >
                            {sub}
                        </button>
                    ))}
                </div>

                {/* Topic Input */}
                <label className="text-sm font-medium text-gray-400 mb-3">2. What topic are we learning?</label>
                <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. Thermodynamics, Cell Division, Quadratic Eq..."
                    className="w-full bg-[#0A0A0F] border border-gray-700 text-white p-4 rounded-2xl focus:outline-none focus:border-[#FF6B2B] mb-8"
                />

                {/* Language Mode */}
                <label className="text-sm font-medium text-gray-400 mb-3">3. Language Mode</label>
                <select
                    value={languageMode}
                    onChange={(e) => setLanguageMode(e.target.value)}
                    className="w-full bg-[#0A0A0F] border border-gray-700 text-white p-4 rounded-2xl focus:outline-none focus:border-[#FF6B2B] mb-8 appearance-none"
                >
                    {languages.map(lang => (
                        <option key={lang} value={lang}>{lang}</option>
                    ))}
                </select>

                {/* Mastery Score UI */}
                <div className="bg-gray-800/30 p-5 rounded-2xl border border-gray-800 flex items-center justify-between mb-8 mt-auto">
                    <div>
                        <p className="text-sm text-gray-400">Current Topic Mastery</p>
                        <p className="text-xl font-bold text-green-400">Beginner</p>
                    </div>
                    <div className="w-14 h-14 rounded-full border-4 border-gray-700 border-t-green-400 flex items-center justify-center">
                        <span className="text-sm font-bold text-white">0%</span>
                    </div>
                </div>

                {/* Previous Sessions (Mock data for UI) */}
                <div>
                    <h3 className="text-sm font-medium text-gray-400 mb-3 flex items-center">
                        <History className="w-4 h-4 mr-2" /> Recent Sessions
                    </h3>
                    <div className="space-y-3">
                        <div className="bg-gray-800/20 p-3 rounded-xl border border-gray-800/50 flex items-center space-x-3 cursor-pointer hover:bg-gray-800/40">
                            <BookOpen className="w-5 h-5 text-purple-400" />
                            <div>
                                <p className="text-sm text-gray-200">Kinematics</p>
                                <p className="text-xs text-gray-500">Physics • Yesterday</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Panel Chat 65% */}
            <div className="w-[65%] bg-[#13131E] rounded-3xl border border-gray-800 flex flex-col h-full overflow-hidden relative">
                {/* Chat Messages */}
                <div className="flex-1 p-6 overflow-y-auto custom-scrollbar space-y-6">
                    {!topic ? (
                        <div className="flex flex-col items-center justify-center h-full text-center space-y-4 opacity-50">
                            <Bot className="w-16 h-16 text-gray-600 mb-2" />
                            <p className="text-xl text-gray-400">Set a topic on the left to start learning!</p>
                        </div>
                    ) : (
                        messages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                {msg.role === 'assistant' && (
                                    <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center mr-3 mt-1 shrink-0">
                                        <Bot className="w-5 h-5 text-[#FF6B2B]" />
                                    </div>
                                )}

                                <div
                                    className={`max-w-[75%] p-4 rounded-2xl text-[15px] leading-relaxed ${msg.role === 'user'
                                        ? 'bg-[#FF6B2B] text-white rounded-tr-none'
                                        : 'bg-gray-800/80 text-gray-200 border border-gray-700 rounded-tl-none'
                                        }`}
                                >
                                    {msg.content}
                                </div>
                            </div>
                        ))
                    )}

                    {isTyping && (
                        <div className="flex justify-start">
                            <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center mr-3 mt-1 shrink-0">
                                <Bot className="w-5 h-5 text-[#FF6B2B]" />
                            </div>
                            <div className="bg-gray-800/80 border border-gray-700 p-4 rounded-2xl rounded-tl-none flex space-x-2 items-center">
                                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-75"></div>
                                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-150"></div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Bar */}
                <div className="p-4 border-t border-gray-800 bg-[#13131E] relative">
                    <div className="flex items-center bg-[#0A0A0F] border border-gray-700 rounded-full pr-2 pl-6 py-2 transition-all focus-within:border-[#FF6B2B] focus-within:ring-1 focus-within:ring-[#FF6B2B]/50">
                        <button className="text-gray-500 hover:text-[#FF6B2B] mr-4 transition-colors">
                            <Smile className="w-6 h-6" />
                        </button>
                        <input
                            type="text"
                            value={inputVal}
                            onChange={e => setInputVal(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleSend()}
                            placeholder={topic ? `Type a message in ${languageMode.split('+')[0]}...` : 'Enter a topic first to chat...'}
                            disabled={!topic}
                            className="flex-1 bg-transparent border-none text-white focus:outline-none placeholder:text-gray-600 pb-1 disabled:cursor-not-allowed"
                        />
                        <button className="p-3 text-gray-500 hover:text-white transition-colors cursor-pointer mr-1">
                            <Mic className="w-5 h-5" />
                        </button>
                        <button
                            onClick={handleSend}
                            disabled={!topic || !inputVal.trim() || isTyping}
                            className={`p-3 rounded-full flex items-center justify-center transition-all ${inputVal.trim() && topic && !isTyping ? 'bg-[#FF6B2B] text-white hover:scale-105 shadow-lg shadow-orange-500/30' : 'bg-gray-800 text-gray-500'
                                }`}
                        >
                            <Send className="w-5 h-5 ml-1" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudyCompanion;
