import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Crosshair, AlertTriangle, FileText, Loader2 } from 'lucide-react';
import { checkOriginality } from '../lib/gemini';
import { auth, db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const Integrity = () => {
    const [text, setText] = useState('');
    const [isScanning, setIsScanning] = useState(false);
    const [result, setResult] = useState(null);

    const handleScan = async () => {
        if (!text.trim() || text.length < 50) return;

        setIsScanning(true);
        setResult(null);

        try {
            const score = await checkOriginality(text);

            const scanData = {
                score,
                timestamp: new Date().toISOString(),
                wordCount: text.trim().split(/\s+/).length
            };

            setResult(scanData);

            // Silently save to history
            const uid = auth.currentUser?.uid;
            if (uid) {
                addDoc(collection(db, 'integrityChecks'), {
                    userId: uid,
                    textPreview: text.substring(0, 100) + '...',
                    score,
                    wordCount: scanData.wordCount,
                    createdAt: serverTimestamp()
                }).catch(e => console.warn(e));
            }

        } catch (error) {
            console.error("Scan failed", error);
        } finally {
            setIsScanning(false);
        }
    };

    const getScoreColor = (score) => {
        if (score >= 80) return 'text-green-400 border-green-400/50 bg-green-400/10';
        if (score >= 50) return 'text-yellow-400 border-yellow-400/50 bg-yellow-400/10';
        return 'text-red-400 border-red-400/50 bg-red-400/10';
    };

    return (
        <div className="w-full h-full max-w-[1200px] mx-auto flex flex-col items-center">

            <div className="text-center mb-10 w-full max-w-2xl">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-600 to-blue-500 mb-6 shadow-lg shadow-purple-500/20">
                    <ShieldCheck className="w-8 h-8 text-white" />
                </div>
                <h1 className="text-4xl font-bold text-white mb-4">Academic Integrity Scanner</h1>
                <p className="text-gray-400">Paste your essay, assignment, or homework below to check for potential AI-generated text and ensure your work is 100% original.</p>
            </div>

            <div className="flex flex-col lg:flex-row w-full gap-8">

                {/* Input Panel */}
                <div className="flex-1 bg-[#13131E] rounded-3xl border border-gray-800 p-6 flex flex-col h-[500px]">
                    <div className="flex items-center justify-between mb-4">
                        <label className="text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center">
                            <FileText className="w-4 h-4 mr-2" /> Document Text
                        </label>
                        <span className="text-xs text-gray-500 bg-gray-800 px-3 py-1 rounded-full">
                            {text.trim() ? text.trim().split(/\s+/).length : 0} words
                        </span>
                    </div>

                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Paste your text here (minimum 50 characters)..."
                        className="flex-1 w-full bg-[#0A0A0F] border border-gray-800 rounded-2xl p-6 text-gray-200 resize-none focus:outline-none focus:border-purple-500/50 transition-colors custom-scrollbar"
                    />

                    <div className="mt-6 flex justify-end">
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleScan}
                            disabled={isScanning || text.length < 50}
                            className={`px-8 py-4 rounded-xl font-bold flex items-center transition-all ${text.length >= 50 && !isScanning ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/25 hover:from-purple-500 hover:to-blue-500' : 'bg-gray-800 text-gray-500 cursor-not-allowed'}`}
                        >
                            {isScanning ? (
                                <>
                                    <Loader2 className="w-5 h-5 mr-3 animate-spin" /> Scanning...
                                </>
                            ) : (
                                <>
                                    <Crosshair className="w-5 h-5 mr-3" /> Run Analysis
                                </>
                            )}
                        </motion.button>
                    </div>
                </div>

                {/* Results Panel */}
                <div className="w-full lg:w-[400px]">
                    <AnimatePresence mode="wait">
                        {!result && !isScanning && (
                            <motion.div
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                className="h-full bg-[#13131E]/50 rounded-3xl border border-gray-800 border-dashed p-8 flex flex-col items-center justify-center text-center opacity-50"
                            >
                                <ShieldCheck className="w-16 h-16 text-gray-600 mb-4" />
                                <h3 className="text-xl font-bold text-gray-400 mb-2">Ready to Scan</h3>
                                <p className="text-sm text-gray-500">Analysis results will appear here</p>
                            </motion.div>
                        )}

                        {isScanning && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                                className="h-full bg-[#13131E] rounded-3xl border border-purple-500/30 p-8 flex flex-col items-center justify-center relative overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-gradient-to-b from-purple-500/10 to-transparent animate-pulse" />

                                <div className="relative w-32 h-32 flex items-center justify-center mb-8">
                                    <div className="absolute inset-0 rounded-full border-4 border-gray-800" />
                                    <div className="absolute inset-0 rounded-full border-4 border-t-purple-500 border-r-blue-500 border-b-transparent border-l-transparent animate-spin" />
                                    <Crosshair className="w-8 h-8 text-purple-400 animate-pulse" />
                                </div>

                                <h3 className="text-xl font-bold text-white mb-2 z-10">Analyzing Patterns</h3>
                                <p className="text-sm text-gray-400 text-center z-10 w-4/5">Checking against known AI generation signatures and syntactic structures...</p>
                            </motion.div>
                        )}

                        {result && !isScanning && (
                            <motion.div
                                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                                className="h-full flex flex-col gap-4"
                            >
                                {/* Main Score Card */}
                                <div className={`flex-1 rounded-3xl border p-8 flex flex-col items-center justify-center relative overflow-hidden ${getScoreColor(result.score)}`}>
                                    <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-transparent via-current to-transparent opacity-50" />

                                    <h3 className="text-sm font-bold uppercase tracking-widest mb-6 opacity-80">Originality Score</h3>

                                    <div className="relative w-40 h-40 flex items-center justify-center mb-6">
                                        <svg className="w-full h-full transform -rotate-90">
                                            <circle cx="80" cy="80" r="70" className="stroke-current opacity-20" strokeWidth="8" fill="none" />
                                            <circle
                                                cx="80" cy="80" r="70" className="stroke-current transition-all duration-1500 ease-out"
                                                strokeWidth="8" fill="none" strokeDasharray="439.8" strokeDashoffset={439.8 - (439.8 * result.score) / 100}
                                            />
                                        </svg>
                                        <div className="absolute flex items-baseline">
                                            <span className="text-5xl font-extrabold">{result.score}</span>
                                            <span className="text-xl opacity-60">%</span>
                                        </div>
                                    </div>

                                    <p className="text-center font-medium px-4">
                                        {result.score >= 80 ? 'Highly likely to be entirely human-written.' :
                                            result.score >= 50 ? 'Contains a mix of human and AI-generated content.' :
                                                'Highly likely to be AI-generated or heavily edited.'}
                                    </p>
                                </div>

                                {/* Details Card */}
                                <div className="bg-[#13131E] rounded-3xl border border-gray-800 p-6">
                                    <div className="flex items-start mb-4">
                                        <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center mr-4 shrink-0 mt-1">
                                            <AlertTriangle className="w-5 h-5 text-orange-400" />
                                        </div>
                                        <div>
                                            <h4 className="text-white font-bold mb-1">AI Recommendation</h4>
                                            <p className="text-gray-400 text-sm leading-relaxed">
                                                This tool analyzes predictability and sentence structure variation. Always use it as a guideline, not absolute proof, before submitting your final drafts.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

            </div>
        </div>
    );
};

export default Integrity;
