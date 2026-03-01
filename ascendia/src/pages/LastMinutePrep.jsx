import { useState } from 'react';
import { Zap, Clock, Upload, Award, FileText, ChevronRight, CheckCircle2, XCircle } from 'lucide-react';
import { generateLastMinutePrep } from '../lib/gemini';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const LastMinutePrep = () => {
    const [setupMode, setSetupMode] = useState(true);
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState(null);

    const [examName, setExamName] = useState('');
    const [daysLeft, setDaysLeft] = useState(1);
    const [hoursLeft, setHoursLeft] = useState(5);
    const [paperText, setPaperText] = useState('');

    // Active view states: 'overview', 'flashcard', 'quiz'
    const [activeView, setActiveView] = useState('overview');
    const [activeTopicIndex, setActiveTopicIndex] = useState(0);

    // Flashcard State
    const [flashcardIndex, setFlashcardIndex] = useState(0);
    const [flashcardFlipped, setFlashcardFlipped] = useState(false);

    // Quiz State
    const [quizIndex, setQuizIndex] = useState(0);
    const [quizAnswers, setQuizAnswers] = useState({});

    const handleStart = async () => {
        if (!paperText) return;
        setLoading(true);
        try {
            const result = await generateLastMinutePrep(paperText, hoursLeft);
            setData(result);
            setSetupMode(false);

            // Save to backend silently
            const uid = auth.currentUser?.uid;
            if (uid) {
                addDoc(collection(db, 'lastMinutePrep'), {
                    userId: uid,
                    subject: examName,
                    paperText,
                    prepData: result,
                    createdAt: serverTimestamp()
                }).catch(e => console.warn(e));
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const startRevising = (topicIdx) => {
        setActiveTopicIndex(topicIdx);
        setActiveView('flashcard');
        setFlashcardIndex(0);
        setFlashcardFlipped(false);
    };

    const nextFlashcard = () => {
        const currentTopic = data.importantTopics[activeTopicIndex];
        if (flashcardIndex < currentTopic.flashcards.length - 1) {
            setFlashcardFlipped(false);
            setTimeout(() => setFlashcardIndex(prev => prev + 1), 150);
        } else {
            // Move to quiz
            setActiveView('quiz');
            setQuizIndex(0);
            setQuizAnswers({});
        }
    };

    if (setupMode) {
        return (
            <div className="max-w-4xl mx-auto py-10">
                <div className="bg-[#13131E] border border-red-500/50 rounded-3xl overflow-hidden shadow-[0_0_60px_-15px_#ef4444]">

                    <div className="bg-red-500 py-3 px-6 text-center">
                        <h2 className="text-white font-bold tracking-widest uppercase text-sm flex items-center justify-center">
                            <Zap className="w-4 h-4 mr-2 fill-current" /> Exam Mode Activated
                        </h2>
                    </div>

                    <div className="p-10">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                            <div>
                                <label className="text-sm font-medium text-gray-400 block mb-2">Exam Name (Optional)</label>
                                <input
                                    type="text"
                                    value={examName}
                                    onChange={e => setExamName(e.target.value)}
                                    placeholder="e.g. Physics Midterms"
                                    className="w-full bg-[#0A0A0F] border border-gray-700 p-4 rounded-xl text-white focus:outline-none focus:border-red-500 transition-colors"
                                />
                            </div>

                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className="text-sm font-medium text-gray-400 block mb-2">Days Left</label>
                                    <input
                                        type="number" min="0" max="7"
                                        value={daysLeft}
                                        onChange={e => setDaysLeft(e.target.value)}
                                        className="w-full bg-[#0A0A0F] border border-gray-700 p-4 rounded-xl text-white focus:outline-none focus:border-red-500 text-center text-xl font-bold font-mono"
                                    />
                                </div>
                                <div className="flex-1">
                                    <label className="text-sm font-medium text-gray-400 block mb-2 flex justify-between">
                                        <span>Hours Available</span>
                                        <span className="text-red-400">{hoursLeft}h</span>
                                    </label>
                                    <input
                                        type="range" min="1" max="24"
                                        value={hoursLeft}
                                        onChange={e => setHoursLeft(e.target.value)}
                                        className="w-full mt-3 accent-red-500"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="mb-8">
                            <label className="text-sm font-medium text-gray-400 block mb-2 flex items-center">
                                <FileText className="w-4 h-4 mr-2" /> Paste Previous Year Paper or Important Topics
                            </label>
                            <textarea
                                rows="8"
                                value={paperText}
                                onChange={e => setPaperText(e.target.value)}
                                placeholder="Paste questions here... we will analyze them to find the most repeated concepts and generate quick revision cards."
                                className="w-full bg-[#0A0A0F] border border-gray-700 p-4 rounded-xl text-white focus:outline-none focus:border-red-500 transition-colors custom-scrollbar"
                            />
                        </div>

                        <button
                            onClick={handleStart}
                            disabled={!paperText || loading}
                            className="w-full py-5 bg-red-600 hover:bg-red-700 text-white font-bold text-lg rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center flex-row space-x-2"
                        >
                            {loading ? <span className="animate-pulse">Analyzing Past Paper...</span> : <>
                                <Zap className="w-6 h-6 fill-current" />
                                <span>Start Last Minute Prep</span>
                            </>}
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Active View Renderers
    const renderOverview = () => (
        <div className="space-y-8 max-w-6xl mx-auto animate-in fade-in zoom-in-95 duration-500">

            <div className="flex items-center justify-between bg-red-500/10 border border-red-500/30 p-6 rounded-2xl">
                <div>
                    <h2 className="text-2xl font-bold text-white mb-1">Your Battle Plan</h2>
                    <p className="text-red-400 text-sm">Targeting {data.totalStudyMinutes} mins of high-yield study</p>
                </div>
                <div className="flex items-center space-x-2">
                    <Clock className="w-8 h-8 text-red-500" />
                    <span className="text-3xl font-bold text-white font-mono">{hoursLeft}:00</span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-4">
                    <h3 className="text-xl font-bold text-white mb-4">High Yield Topics</h3>
                    {data.importantTopics.map((topic, i) => (
                        <div key={i} onClick={() => startRevising(i)} className="bg-[#13131E] border border-gray-800 hover:border-red-500/50 p-5 rounded-2xl flex items-center justify-between cursor-pointer transition-all group hover:scale-[1.01]">
                            <div className="flex items-center space-x-4">
                                <div className={`w-3 h-3 rounded-full ${topic.importance === 'high' ? 'bg-red-500 shadow-[0_0_10px_#ef4444]' : 'bg-orange-500'}`}></div>
                                <div>
                                    <h4 className="font-bold text-white text-lg group-hover:text-red-400 transition-colors">{topic.name}</h4>
                                    <p className="text-sm text-gray-500">{topic.flashcards?.length} Cards • {topic.quizQuestions?.length} Questions</p>
                                </div>
                            </div>
                            <div className="flex items-center">
                                <span className="text-sm font-medium text-gray-400 mr-4 bg-gray-800 px-3 py-1 rounded-full">~{topic.estimatedMinutes} mins</span>
                                <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-red-500 transition-colors" />
                            </div>
                        </div>
                    ))}
                </div>

                <div className="space-y-6">
                    <div className="bg-[#13131E] border border-gray-800 p-6 rounded-2xl">
                        <h3 className="font-bold text-green-400 mb-3 flex items-center"><CheckCircle2 className="w-5 h-5 mr-2" /> Must Do</h3>
                        <ul className="space-y-2">
                            {data.mustDoTopics.map((m, i) => <li key={i} className="text-sm text-gray-300 flex items-start"><span className="text-green-500 mr-2 mt-0.5">•</span> {m}</li>)}
                        </ul>
                    </div>
                    <div className="bg-[#13131E] border border-gray-800 p-6 rounded-2xl opacity-75">
                        <h3 className="font-bold text-gray-400 mb-3 flex items-center"><XCircle className="w-5 h-5 mr-2" /> Skip for now</h3>
                        <ul className="space-y-2">
                            {data.skipTopics.map((s, i) => <li key={i} className="text-sm text-gray-500 flex items-start"><span className="text-gray-600 mr-2 mt-0.5">•</span> {s}</li>)}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderFlashcards = () => {
        const topic = data.importantTopics[activeTopicIndex];
        if (!topic || !topic.flashcards || flashcardIndex >= topic.flashcards.length) return null;
        const card = topic.flashcards[flashcardIndex];

        return (
            <div className="flex flex-col items-center justify-center h-full min-h-[500px] animate-in slide-in-from-right-8 duration-300">
                <div className="w-full max-w-3xl flex justify-between items-center mb-8">
                    <button onClick={() => setActiveView('overview')} className="text-gray-500 hover:text-white">&larr; Back</button>
                    <span className="text-red-400 font-bold tracking-widest uppercase">{topic.name}</span>
                    <span className="text-gray-500">{flashcardIndex + 1} / {topic.flashcards.length}</span>
                </div>

                {/* 3D Flip Card */}
                <div className="w-full max-w-2xl aspect-[3/2] [perspective:1000px] group cursor-pointer" onClick={() => setFlashcardFlipped(!flashcardFlipped)}>
                    <div className={`relative w-full h-full transition-transform duration-500 [transform-style:preserve-3d] ${flashcardFlipped ? '[transform:rotateX(180deg)]' : ''}`}>
                        {/* Front */}
                        <div className="absolute inset-0 backface-hidden bg-[#13131E] border-2 border-red-500/20 rounded-3xl p-10 flex flex-col items-center justify-center text-center shadow-xl">
                            <span className="absolute top-6 left-1/2 -translate-x-1/2 text-xs font-bold text-gray-500 tracking-widest uppercase">Question</span>
                            <h2 className="text-3xl md:text-4xl font-bold text-white leading-tight">{card.front}</h2>
                            <span className="absolute bottom-6 left-1/2 -translate-x-1/2 text-xs text-gray-600">Tap anywhere to flip</span>
                        </div>

                        {/* Back */}
                        <div className="absolute inset-0 [transform:rotateX(180deg)] backface-hidden bg-gradient-to-br from-red-600 to-[#FF6B2B] rounded-3xl p-10 flex flex-col items-center justify-center text-center shadow-xl">
                            <span className="absolute top-6 left-1/2 -translate-x-1/2 text-xs font-bold text-white/70 tracking-widest uppercase">Answer</span>
                            <h2 className="text-2xl md:text-3xl font-medium text-white leading-relaxed text-shadow">{card.back}</h2>
                        </div>
                    </div>
                </div>

                <div className="mt-12 flex space-x-4">
                    <button onClick={nextFlashcard} className="bg-[#13131E] border border-gray-700 hover:bg-gray-800 text-white px-8 py-3 rounded-full font-medium transition-colors">Review Again</button>
                    <button onClick={nextFlashcard} className="bg-red-500 hover:bg-red-600 text-white px-10 py-3 rounded-full font-bold transition-colors shadow-lg shadow-red-500/20">Got It &rarr;</button>
                </div>
            </div>
        );
    };

    const renderQuiz = () => {
        const topic = data.importantTopics[activeTopicIndex];
        if (!topic || !topic.quizQuestions || quizIndex >= topic.quizQuestions.length) {
            return (
                <div className="flex flex-col items-center justify-center h-full min-h-[500px] text-center">
                    <Award className="w-20 h-20 text-yellow-500 mb-6" />
                    <h2 className="text-3xl font-bold text-white mb-4">Topic Completed!</h2>
                    <p className="text-gray-400 mb-8 max-w-sm">You've locked in the high-yield information for {topic.name}. Time is ticking, let's move to the next topic.</p>
                    <button onClick={() => setActiveView('overview')} className="bg-red-500 hover:bg-red-600 text-white px-10 py-4 rounded-full font-bold text-lg">Next Topic</button>
                </div>
            );
        }

        const q = topic.quizQuestions[quizIndex];
        const hasAnswered = quizAnswers[quizIndex] !== undefined;

        return (
            <div className="flex flex-col items-center justify-center h-full min-h-[500px] max-w-3xl mx-auto w-full animate-in fade-in duration-300">
                <div className="w-full flex justify-between items-center mb-8">
                    <span className="text-gray-500 font-mono">Quick Quiz</span>
                    <span className="bg-red-500/20 text-red-500 px-3 py-1 rounded-full text-xs font-bold font-mono">00:30</span>
                </div>

                <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-10">{q.question}</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                    {q.options.map((opt, i) => {
                        let style = "bg-[#13131E] border-gray-700 text-gray-300 hover:border-red-500 hover:bg-gray-800";
                        if (hasAnswered) {
                            if (opt === q.correct) style = "bg-green-500/20 border-green-500 text-green-400";
                            else if (quizAnswers[quizIndex] === opt) style = "bg-red-500/20 border-red-500 text-red-400";
                            else style = "bg-[#13131E] border-gray-800 text-gray-600 opacity-50";
                        }
                        return (
                            <button
                                key={i}
                                disabled={hasAnswered}
                                onClick={() => setQuizAnswers({ ...quizAnswers, [quizIndex]: opt })}
                                className={`p-5 rounded-2xl border-2 text-left font-medium transition-all ${style}`}
                            >
                                {opt}
                            </button>
                        )
                    })}
                </div>

                {hasAnswered && (
                    <button
                        onClick={() => setQuizIndex(prev => prev + 1)}
                        className="mt-10 bg-red-500 hover:bg-red-600 text-white px-10 py-4 rounded-full font-bold animate-in slide-in-from-bottom-4"
                    >
                        Next Question
                    </button>
                )}
            </div>
        );
    };

    return (
        <div className="w-full h-full pb-10">
            {activeView === 'overview' && renderOverview()}
            {activeView === 'flashcard' && renderFlashcards()}
            {activeView === 'quiz' && renderQuiz()}
        </div>
    );
};

export default LastMinutePrep;
