import { useState, useRef, useEffect } from 'react';
import { Target, Send, CheckCircle2, XCircle, RefreshCcw, ThumbsUp, ThumbsDown, Bot, Play, PlayCircle } from 'lucide-react';
import { getExamPrepMessage } from '../lib/gemini';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const ExamPlanner = () => {
    const [setupMode, setSetupMode] = useState(true);
    const [examName, setExamName] = useState('');
    const [examDate, setExamDate] = useState('');
    const [subject, setSubject] = useState('Physics');
    const [syllabus, setSyllabus] = useState('');

    const [messages, setMessages] = useState([]);
    const [inputVal, setInputVal] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    const [strongTopics, setStrongTopics] = useState([]);
    const [weakTopics, setWeakTopics] = useState([]);
    const [quizScore, setQuizScore] = useState({ correct: 0, total: 0 });

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const handleStartPrep = async () => {
        if (!examName || !subject) return;
        setSetupMode(false);

        setIsTyping(true);
        // Initial welcome message
        const initialMsg = {
            role: 'assistant',
            type: 'explanation',
            content: `Let's crush this ${examName} together! I'll test you on ${subject} using quizzes for weak spots and flashcards for quick recaps. What topic from your syllabus should we start with?`
        };
        setMessages([initialMsg]);
        setIsTyping(false);
    };

    const handleSend = async () => {
        if (!inputVal.trim()) return;

        const userMsg = inputVal.trim();
        setInputVal('');
        const newChatHistory = [...messages, { role: 'user', content: userMsg }];
        setMessages(newChatHistory);
        setIsTyping(true);

        const reply = await getExamPrepMessage(newChatHistory, userMsg, subject, strongTopics, weakTopics);

        const finalChatData = [...newChatHistory, {
            role: 'assistant',
            type: reply.messageType || 'explanation',
            ...reply
        }];

        setMessages(finalChatData);
        setIsTyping(false);
    };

    const handleQuizAnswer = (msgIndex, selectedOption) => {
        const msg = messages[msgIndex];
        if (msg.answered) return;

        const isCorrect = selectedOption === msg.correctAnswer;

        setQuizScore(prev => ({
            correct: prev.correct + (isCorrect ? 1 : 0),
            total: prev.total + 1
        }));

        // Update message state to show result
        const newMessages = [...messages];
        newMessages[msgIndex] = {
            ...msg,
            answered: true,
            selectedOption,
            isCorrect
        };
        setMessages(newMessages);

        // Auto follow up
        if (isCorrect) {
            setTimeout(() => {
                setMessages(prev => [...prev, { role: 'assistant', type: 'explanation', content: `Awesome! ${msg.followUp || 'Ready for the next one?'}` }]);
            }, 1000);
        } else {
            setTimeout(() => {
                setMessages(prev => [...prev, { role: 'assistant', type: 'explanation', content: `Not quite. ${msg.followUp || `The correct answer is ${msg.correctAnswer}. Let's review this concept.`}` }]);
            }, 1000);
        }
    };

    const handleFlashcardRating = (msgIndex, isStrong) => {
        const msg = messages[msgIndex];
        if (msg.rated) return;

        // Update message state
        const newMessages = [...messages];
        newMessages[msgIndex] = {
            ...msg,
            rated: true,
            isStrong
        };
        setMessages(newMessages);

        // Update strong/weak lists
        // Hardcoded topic extraction for demo, ideally Gemini passes topic back
        const topicExtract = msg.front?.split(' ')[0] || 'This logic';
        if (isStrong) {
            if (!strongTopics.includes(topicExtract)) setStrongTopics([...strongTopics, topicExtract]);
            setWeakTopics(weakTopics.filter(t => t !== topicExtract));
        } else {
            if (!weakTopics.includes(topicExtract)) setWeakTopics([...weakTopics, topicExtract]);
            setStrongTopics(strongTopics.filter(t => t !== topicExtract));
        }
    };

    if (setupMode) {
        return (
            <div className="max-w-4xl mx-auto py-10">
                <div className="bg-[#13131E] border border-blue-500/30 rounded-3xl p-10 shadow-[0_0_50px_-20px_#3b82f6]">
                    <div className="flex items-center justify-center space-x-4 mb-8">
                        <div className="w-16 h-16 rounded-2xl bg-blue-500/20 flex items-center justify-center">
                            <Target className="text-blue-500 w-8 h-8" />
                        </div>
                        <h1 className="text-4xl font-bold text-white">Exam Planner Setup</h1>
                    </div>

                    <div className="space-y-6 max-w-2xl mx-auto">
                        <div className="grid grid-cols-2 gap-6">
                            <div>
                                <label className="text-sm font-medium text-gray-400 block mb-2">Exam Name</label>
                                <input
                                    type="text"
                                    value={examName}
                                    onChange={e => setExamName(e.target.value)}
                                    placeholder="e.g. JEE Mains Phase 1"
                                    className="w-full bg-[#0A0A0F] border border-gray-700 p-4 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-400 block mb-2">Exam Date</label>
                                <input
                                    type="date"
                                    value={examDate}
                                    onChange={e => setExamDate(e.target.value)}
                                    className="w-full bg-[#0A0A0F] border border-gray-700 p-4 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-gray-400 block mb-2">Primary Subject</label>
                            <select
                                value={subject}
                                onChange={e => setSubject(e.target.value)}
                                className="w-full bg-[#0A0A0F] border border-gray-700 p-4 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors appearance-none"
                            >
                                {['Physics', 'Chemistry', 'Mathematics', 'Biology', 'Computer Science'].map(s => (
                                    <option key={s} value={s}>{s}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-gray-400 block mb-2">Syllabus / Topics to Cover</label>
                            <textarea
                                rows="4"
                                value={syllabus}
                                onChange={e => setSyllabus(e.target.value)}
                                placeholder="Paste the chapters or topics you want to be tested on..."
                                className="w-full bg-[#0A0A0F] border border-gray-700 p-4 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors custom-scrollbar"
                            />
                        </div>

                        <button
                            onClick={handleStartPrep}
                            disabled={!examName || !subject}
                            className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center flex-row space-x-2"
                        >
                            <Play className="w-5 h-5 fill-current" />
                            <span>Start Exam Prep</span>
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex w-full h-[calc(100vh-140px)] space-x-6 max-w-[1600px] mx-auto pb-4">

            {/* Central Chat Interface 70% */}
            <div className="w-[70%] bg-[#13131E] rounded-3xl border border-gray-800 flex flex-col h-full overflow-hidden relative">
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between bg-[#13131E] z-10">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                            <Target className="w-5 h-5 text-blue-500" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white">{examName}</h2>
                            <p className="text-xs text-blue-400 font-medium">{subject} Prep Mode</p>
                        </div>
                    </div>
                    <button onClick={() => setSetupMode(true)} className="text-xs text-gray-500 hover:text-white transition-colors">Edit Setup</button>
                </div>

                {/* Chat Messages */}
                <div className="flex-1 p-6 overflow-y-auto custom-scrollbar space-y-6">
                    {messages.map((msg, i) => (
                        <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start w-full'}`}>

                            {/* User Bubble */}
                            {msg.role === 'user' ? (
                                <div className="max-w-[75%] p-4 rounded-2xl bg-blue-600 text-white rounded-tr-none text-[15px]">
                                    {msg.content}
                                </div>
                            ) : (
                                /* Assistant Bubbles */
                                <div className="flex w-full items-start max-w-[85%]">
                                    <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center mr-3 mt-1 shrink-0">
                                        <Bot className="w-5 h-5 text-blue-500" />
                                    </div>

                                    <div className="flex-1 space-y-3">
                                        {/* Explanation Type */}
                                        {(msg.type === 'explanation' || !msg.type) && (
                                            <div className="p-4 rounded-2xl bg-gray-800/80 border border-gray-700 text-gray-200 rounded-tl-none">
                                                {msg.content}
                                            </div>
                                        )}

                                        {/* Quiz Type */}
                                        {msg.type === 'quiz' && (
                                            <div className="bg-[#0A0A0F] border-2 border-blue-500/30 rounded-2xl p-5 w-full">
                                                <div className="flex items-center justify-between mb-4">
                                                    <span className="text-xs font-bold uppercase tracking-wider text-blue-400 bg-blue-500/10 px-3 py-1 rounded-full">Practice Quiz</span>
                                                </div>
                                                <p className="text-lg font-medium text-white mb-6 leading-relaxed bg-gray-800/50 p-4 rounded-xl border border-gray-700/50">{msg.content}</p>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                    {msg.options?.map((opt, optIdx) => {
                                                        let btnStyle = "bg-gray-800/80 text-gray-300 border-gray-700 hover:bg-gray-700 hover:border-gray-500";
                                                        let icon = null;

                                                        if (msg.answered) {
                                                            if (opt === msg.correctAnswer) {
                                                                btnStyle = "bg-green-500/20 text-green-400 border-green-500/50 opacity-100";
                                                                icon = <CheckCircle2 className="w-5 h-5 text-green-400" />;
                                                            } else if (opt === msg.selectedOption) {
                                                                btnStyle = "bg-red-500/20 text-red-400 border-red-500/50 opacity-100";
                                                                icon = <XCircle className="w-5 h-5 text-red-500" />;
                                                            } else {
                                                                btnStyle = "bg-gray-800/30 text-gray-600 border-gray-800 opacity-50";
                                                            }
                                                        }

                                                        return (
                                                            <button
                                                                key={optIdx}
                                                                onClick={() => handleQuizAnswer(i, opt)}
                                                                disabled={msg.answered}
                                                                className={`p-4 rounded-xl border text-left transition-all duration-300 flex justify-between items-center ${btnStyle}`}
                                                            >
                                                                <span>{opt}</span>
                                                                {icon}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}

                                        {/* Flashcard Type */}
                                        {msg.type === 'flashcard' && (
                                            <div className="bg-gradient-to-br from-indigo-900/40 to-blue-900/20 border border-blue-500/30 rounded-2xl overflow-hidden w-full max-w-sm group [perspective:1000px]">
                                                <div className="relative w-full transition-all duration-500 [transform-style:preserve-3d] min-h-[200px] cursor-pointer" onClick={(e) => {
                                                    e.currentTarget.classList.toggle('[transform:rotateY(180deg)]');
                                                }}>
                                                    {/* Front */}
                                                    <div className="absolute inset-0 backface-hidden flex flex-col items-center justify-center p-6 bg-gray-800/80">
                                                        <span className="text-xs text-blue-400 font-bold mb-4">FLASHCARD • TAP TO FLIP</span>
                                                        <h3 className="text-xl font-bold text-center text-white">{msg.front}</h3>
                                                    </div>
                                                    {/* Back */}
                                                    <div className="absolute inset-0 [transform:rotateY(180deg)] backface-hidden flex flex-col items-center justify-center p-6 bg-blue-600">
                                                        <h3 className="text-lg font-medium text-center text-white text-shadow-sm">{msg.back}</h3>
                                                    </div>
                                                </div>

                                                {/* Rating Buttons */}
                                                {!msg.rated && (
                                                    <div className="flex border-t border-gray-700/50 bg-[#13131E]">
                                                        <button onClick={() => handleFlashcardRating(i, false)} className="flex-1 p-3 flex items-center justify-center hover:bg-red-500/20 hover:text-red-400 text-gray-400 transition-colors border-r border-gray-700/50">
                                                            <ThumbsDown className="w-4 h-4 mr-2" /> Weak
                                                        </button>
                                                        <button onClick={() => handleFlashcardRating(i, true)} className="flex-1 p-3 flex items-center justify-center hover:bg-green-500/20 hover:text-green-400 text-gray-400 transition-colors">
                                                            <ThumbsUp className="w-4 h-4 mr-2" /> Got it
                                                        </button>
                                                    </div>
                                                )}
                                                {msg.rated && (
                                                    <div className={`p-2 text-center text-xs font-bold uppercase tracking-wider ${msg.isStrong ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                                        {msg.isStrong ? 'Marked as Strong' : 'Marked for Review'}
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                    </div>
                                </div>
                            )}
                        </div>
                    ))}

                    {isTyping && (
                        <div className="flex justify-start">
                            <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center mr-3 mt-1 shrink-0">
                                <Bot className="w-5 h-5 text-blue-500" />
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
                <div className="p-4 border-t border-gray-800 bg-[#13131E]">
                    <div className="flex items-center bg-[#0A0A0F] border border-gray-700 rounded-full pr-2 pl-6 py-2 focus-within:border-blue-500 transition-all">
                        <input
                            type="text"
                            value={inputVal}
                            onChange={e => setInputVal(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleSend()}
                            placeholder="Ask a question or request a quiz..."
                            className="flex-1 bg-transparent border-none text-white focus:outline-none placeholder:text-gray-600 text-sm"
                        />
                        <button
                            onClick={handleSend}
                            disabled={!inputVal.trim() || isTyping}
                            className={`p-2.5 rounded-full flex items-center justify-center transition-transform ${inputVal.trim() && !isTyping ? 'bg-blue-600 text-white hover:scale-105' : 'bg-gray-800 text-gray-500'
                                }`}
                        >
                            <Send className="w-4 h-4 ml-0.5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Right Sidebar Progress 30% */}
            <div className="w-[30%] bg-[#13131E] rounded-3xl border border-gray-800 p-6 flex flex-col overflow-y-auto custom-scrollbar">
                <h3 className="text-lg font-bold text-white mb-6">Your Progress</h3>

                {/* Score Card */}
                <div className="bg-gray-800/40 p-5 rounded-2xl border border-gray-700 mb-6 flex flex-col items-center">
                    <p className="text-sm text-gray-400 mb-2">Quiz Accuracy</p>
                    <div className="flex items-baseline space-x-1">
                        <span className="text-4xl font-bold text-blue-400">{quizScore.total === 0 ? 0 : Math.round((quizScore.correct / quizScore.total) * 100)}%</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">{quizScore.correct} correct out of {quizScore.total}</p>
                </div>

                {/* Strong Topics */}
                <div className="mb-6">
                    <h4 className="text-sm font-medium text-gray-400 mb-3 flex items-center">
                        <CheckCircle2 className="w-4 h-4 mr-2 text-green-400" /> Strong Topics
                    </h4>
                    <div className="flex flex-wrap gap-2">
                        {strongTopics.length === 0 ? <span className="text-xs text-gray-600 italic">None yet. Flip flashcards to add.</span> :
                            strongTopics.map((t, idx) => (
                                <span key={idx} className="bg-green-500/10 text-green-400 border border-green-500/20 px-3 py-1 text-xs rounded-lg">{t}</span>
                            ))}
                    </div>
                </div>

                {/* Weak Topics */}
                <div className="mb-6">
                    <h4 className="text-sm font-medium text-gray-400 mb-3 flex items-center">
                        <RefreshCcw className="w-4 h-4 mr-2 text-red-400" /> Needs Review
                    </h4>
                    <div className="flex flex-wrap gap-2">
                        {weakTopics.length === 0 ? <span className="text-xs text-gray-600 italic">None yet. We'll identify weak areas as we go.</span> :
                            weakTopics.map((t, idx) => (
                                <span key={idx} className="bg-red-500/10 text-red-400 border border-red-500/20 px-3 py-1 text-xs rounded-lg flex items-center">
                                    {t} <button className="ml-2 hover:text-white" onClick={() => setInputVal(`Give me a quiz on ${t}`)}><PlayCircle className="w-3 h-3" /></button>
                                </span>
                            ))}
                    </div>
                </div>

            </div>

        </div>
    );
};

export default ExamPlanner;
