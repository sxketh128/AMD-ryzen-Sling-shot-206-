import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PenTool, CheckCircle, AlertTriangle, Sparkles } from 'lucide-react';
import { getFeedbackAnalysis } from '../lib/gemini';

const TABS = ['Essay', 'Code', 'Lab'];

const Feedback = () => {
    const [activeTab, setActiveTab] = useState(TABS[0]);
    const [text, setText] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState(null);

    const handleAnalyze = async () => {
        if (!text.trim() || isAnalyzing) return;

        setIsAnalyzing(true);
        setResult(null);
        try {
            const data = await getFeedbackAnalysis(text);
            setResult(data);
        } catch (error) {
            console.error(error);
            alert("Failed to analyze work. Try again later.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const getScoreColor = (score) => {
        if (score >= 8) return 'bg-green-500';
        if (score >= 5) return 'bg-[#FF6B2B]';
        return 'bg-red-500';
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="p-5 pt-8 space-y-6 pb-24"
        >
            <div className="flex items-center gap-2 mb-2">
                <PenTool className="text-[#FF6B2B]" size={24} />
                <h1 className="text-2xl font-bold text-white">Smart Feedback</h1>
            </div>

            {!result && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                >
                    {/* Tabs */}
                    <div className="flex bg-[#13131E] p-1 rounded-xl border border-[#2A2A35]">
                        {TABS.map(tab => (
                            <button
                                key={tab}
                                onClick={() => { setActiveTab(tab); setText(''); }}
                                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${activeTab === tab
                                    ? 'bg-[#2A2A35] text-white shadow-sm'
                                    : 'text-gray-400 hover:text-white'
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    {/* Text Area */}
                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder={`Paste your ${activeTab.toLowerCase()} work here...`}
                        className="w-full h-64 bg-[#13131E] border border-[#2A2A35] rounded-2xl p-4 text-sm text-white focus:outline-none focus:border-[#FF6B2B] resize-none"
                    />

                    {/* Action Button */}
                    <button
                        onClick={handleAnalyze}
                        disabled={!text.trim() || isAnalyzing}
                        className={`w-full py-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all ${!text.trim()
                            ? 'bg-[#1A1A24] text-gray-500 cursor-not-allowed'
                            : 'bg-[#FF6B2B] shadow-[0_4px_20px_rgba(255,107,43,0.3)] hover:scale-[1.02]'
                            }`}
                    >
                        {isAnalyzing ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                Analyzing Work...
                            </>
                        ) : (
                            <>
                                <Sparkles size={20} />
                                Analyse with AI
                            </>
                        )}
                    </button>
                </motion.div>
            )}

            {/* Results View */}
            <AnimatePresence>
                {result && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6"
                    >
                        {/* Top Score Score */}
                        <div className="flex flex-col items-center justify-center bg-[#13131E] border border-[#2A2A35] rounded-2xl p-6 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF6B2B]/10 rounded-full blur-3xl"></div>
                            <span className="text-gray-400 font-medium text-sm mb-2">Overall Score</span>
                            <div className="flex items-baseline gap-1">
                                <span className="text-6xl font-black text-white">{result.score}</span>
                                <span className="text-xl text-gray-500 font-bold">/10</span>
                            </div>
                        </div>

                        {/* Criteria Breakdown */}
                        <div className="space-y-4">
                            <h3 className="font-bold text-white">Rubric Breakdown</h3>
                            <div className="bg-[#13131E] border border-[#2A2A35] rounded-2xl p-4 space-y-4">
                                {result.criteria.map((c, i) => (
                                    <div key={i} className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-300 font-medium">{c.name}</span>
                                            <span className="text-gray-400 font-bold">{c.score}/10</span>
                                        </div>
                                        <div className="h-1.5 w-full bg-[#1A1A24] rounded-full overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${c.score * 10}%` }}
                                                transition={{ duration: 1, delay: i * 0.1 }}
                                                className={`h-full rounded-full ${getScoreColor(c.score)}`}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Strengths & Improvements */}
                        <div className="space-y-3">
                            <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <CheckCircle className="text-green-500" size={18} />
                                    <h4 className="font-bold text-green-500 text-sm">What you did well</h4>
                                </div>
                                <p className="text-sm text-green-100/80 leading-relaxed">{result.strengths}</p>
                            </div>

                            <div className="bg-[#FF6B2B]/10 border border-[#FF6B2B]/20 rounded-2xl p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <AlertTriangle className="text-[#FF6B2B]" size={18} />
                                    <h4 className="font-bold text-[#FF6B2B] text-sm">How to improve</h4>
                                </div>
                                <p className="text-sm text-[#FF6B2B]/80 leading-relaxed">{result.improvements}</p>
                            </div>
                        </div>

                        <button
                            onClick={() => { setResult(null); setText(''); }}
                            className="w-full py-4 rounded-xl border border-[#2A2A35] text-gray-300 font-semibold hover:bg-[#2A2A35] transition-colors"
                        >
                            Analyze Another Submission
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default Feedback;
