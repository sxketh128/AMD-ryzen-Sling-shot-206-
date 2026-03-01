import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronRight, Calculator, Atom, FlaskConical, Leaf, Book, ScrollText, Globe, Laptop } from 'lucide-react';
import { auth, db } from '../lib/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

const Onboarding = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    // User Data State
    const [userData, setUserData] = useState({
        name: '',
        board: '',
        classVal: '',
        subjects: [],
        goal: '',
        examDate: '',
        language: ''
    });

    const updateData = (field, value) => {
        setUserData(prev => ({ ...prev, [field]: value }));
    };

    const nextStep = () => {
        if (step < 6) setStep(step + 1);
    };

    const handleFinish = async () => {
        setLoading(true);
        try {
            // In a real app we'd get the actual user ID from auth.currentUser.uid
            const uid = auth.currentUser?.uid || `demo-user-${Date.now()}`;

            const userProfile = {
                ...userData,
                uid,
                streak: 0,
                createdAt: serverTimestamp(),
                onboardingComplete: true
            };

            // Save to firestore if not dummy project
            setDoc(doc(db, 'users', uid), userProfile).catch(e => {
                console.warn("Firestore save failed (expected if using dummy keys). Assuming demo mode.", e);
            });

            // Show confetti/celebration (simulated with timeout)
            setTimeout(() => {
                navigate('/dashboard');
            }, 1500);

        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    // ----------------------------------------------------------------
    // Step Renderers
    // ----------------------------------------------------------------

    const renderStep1 = () => (
        <div className="flex flex-col items-center justify-center w-full max-w-xl mx-auto space-y-8">
            <h2 className="text-3xl md:text-4xl font-bold text-center">What should we call you?</h2>
            <div className="w-full text-center">
                <p className="text-[#FF6B2B] text-xl font-medium mb-4 h-8 animate-pulse">
                    {userData.name ? `Hi ${userData.name}! 👋` : ''}
                </p>
                <input
                    type="text"
                    value={userData.name}
                    onChange={(e) => updateData('name', e.target.value)}
                    placeholder="Enter your name"
                    autoFocus
                    className="w-full bg-transparent border-b-2 border-gray-700 focus:border-[#FF6B2B] text-4xl font-bold text-center text-white py-4 outline-none placeholder:text-gray-700 transition-colors"
                />
            </div>
            <button
                onClick={nextStep}
                disabled={!userData.name.trim()}
                className="mt-8 bg-[#FF6B2B] text-white px-10 py-4 rounded-full font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-orange-600 transition-colors flex items-center"
            >
                Continue <ChevronRight className="w-5 h-5 ml-2" />
            </button>
        </div>
    );

    const renderStep2 = () => {
        const boards = [
            { id: 'CBSE', title: 'CBSE', desc: 'Central Board' },
            { id: 'ICSE', title: 'ICSE/ISC', desc: 'Council for Indian School Certificate' },
            { id: 'State', title: 'State Board', desc: 'Regional Curriculum' }
        ];

        return (
            <div className="flex flex-col items-center justify-center w-full max-w-4xl mx-auto space-y-10">
                <h2 className="text-3xl md:text-4xl font-bold text-center">Which board are you studying?</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full px-4">
                    {boards.map(b => (
                        <div
                            key={b.id}
                            onClick={() => updateData('board', b.id)}
                            className={`flex flex-col items-center justify-center p-8 rounded-3xl border-2 cursor-pointer transition-all duration-300 ${userData.board === b.id
                                ? 'border-[#FF6B2B] bg-[#FF6B2B]/10 scale-105'
                                : 'border-gray-800 bg-[#13131E] hover:border-gray-600'
                                }`}
                        >
                            <h3 className="text-2xl font-bold mb-2 text-white">{b.title}</h3>
                            <p className="text-sm text-gray-500 text-center">{b.desc}</p>
                            {userData.board === b.id && (
                                <div className="w-8 h-8 bg-[#FF6B2B] rounded-full flex items-center justify-center mt-6">
                                    <Check className="w-5 h-5 text-white" />
                                </div>
                            )}
                        </div>
                    ))}
                </div>
                <button
                    onClick={nextStep}
                    disabled={!userData.board}
                    className="bg-[#FF6B2B] text-white px-10 py-4 rounded-full font-bold text-lg disabled:opacity-50 hover:bg-orange-600 transition-colors flex items-center"
                >
                    Continue <ChevronRight className="w-5 h-5 ml-2" />
                </button>
            </div>
        );
    };

    const renderStep3 = () => (
        <div className="flex flex-col items-center justify-center w-full max-w-3xl mx-auto space-y-10">
            <h2 className="text-3xl md:text-4xl font-bold text-center">Which class are you in?</h2>
            <div className="flex flex-wrap justify-center gap-4">
                {[6, 7, 8, 9, 10, 11, 12].map(c => (
                    <button
                        key={c}
                        onClick={() => updateData('classVal', c.toString())}
                        className={`w-24 h-24 rounded-2xl border-2 text-3xl font-bold flex items-center justify-center transition-all duration-300 ${userData.classVal === c.toString()
                            ? 'border-[#FF6B2B] bg-[#FF6B2B] text-white shadow-[0_0_30px_-5px_#FF6B2B]'
                            : 'border-gray-800 bg-[#13131E] text-gray-400 hover:border-gray-600 hover:bg-gray-800'
                            }`}
                    >
                        {c}
                    </button>
                ))}
            </div>
            <button
                onClick={nextStep}
                disabled={!userData.classVal}
                className="bg-[#FF6B2B] text-white px-10 py-4 rounded-full font-bold text-lg disabled:opacity-50 hover:bg-orange-600 transition-colors flex items-center"
            >
                Continue <ChevronRight className="w-5 h-5 ml-2" />
            </button>
        </div>
    );

    const renderStep4 = () => {
        const subjectsList = [
            { id: 'maths', name: 'Mathematics', icon: <Calculator className="w-8 h-8 mb-3" /> },
            { id: 'physics', name: 'Physics', icon: <Atom className="w-8 h-8 mb-3" /> },
            { id: 'chemistry', name: 'Chemistry', icon: <FlaskConical className="w-8 h-8 mb-3" /> },
            { id: 'biology', name: 'Biology', icon: <Leaf className="w-8 h-8 mb-3" /> },
            { id: 'english', name: 'English', icon: <Book className="w-8 h-8 mb-3" /> },
            { id: 'history', name: 'History', icon: <ScrollText className="w-8 h-8 mb-3" /> },
            { id: 'geography', name: 'Geography', icon: <Globe className="w-8 h-8 mb-3" /> },
            { id: 'cs', name: 'Computer Sci', icon: <Laptop className="w-8 h-8 mb-3" /> },
        ];

        const toggleSubject = (id) => {
            const current = userData.subjects;
            if (current.includes(id)) {
                updateData('subjects', current.filter(s => s !== id));
            } else {
                updateData('subjects', [...current, id]);
            }
        };

        return (
            <div className="flex flex-col items-center justify-center w-full max-w-4xl mx-auto space-y-8">
                <div className="text-center">
                    <h2 className="text-3xl md:text-4xl font-bold mb-2">What subjects do you study?</h2>
                    <p className="text-gray-400">Select all that apply</p>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
                    {subjectsList.map(s => (
                        <div
                            key={s.id}
                            onClick={() => toggleSubject(s.name)}
                            className={`relative flex flex-col items-center justify-center p-6 rounded-3xl border-2 cursor-pointer transition-all duration-300 ${userData.subjects.includes(s.name)
                                ? 'border-[#FF6B2B] bg-[#FF6B2B]/10 text-[#FF6B2B]'
                                : 'border-gray-800 bg-[#13131E] text-gray-500 hover:border-gray-600 hover:text-gray-300'
                                }`}
                        >
                            {s.icon}
                            <span className="font-semibold">{s.name}</span>
                            {userData.subjects.includes(s.name) && (
                                <div className="absolute top-3 right-3 w-6 h-6 bg-[#FF6B2B] rounded-full flex items-center justify-center">
                                    <Check className="w-3 h-3 text-white" />
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="flex w-full justify-between items-center max-w-xl">
                    <span className="text-[#FF6B2B] font-medium">{userData.subjects.length} subjects selected</span>
                    <button
                        onClick={nextStep}
                        disabled={userData.subjects.length === 0}
                        className="bg-[#FF6B2B] text-white px-10 py-4 rounded-full font-bold text-lg disabled:opacity-50 hover:bg-orange-600 transition-colors flex items-center"
                    >
                        Continue <ChevronRight className="w-5 h-5 ml-2" />
                    </button>
                </div>
            </div>
        );
    };

    const renderStep5 = () => {
        const goals = [
            'JEE Mains', 'NEET', 'CBSE Boards', 'ICSE Boards', 'State Boards', 'General Studies'
        ];

        return (
            <div className="flex flex-col items-center justify-center w-full max-w-3xl mx-auto space-y-10">
                <h2 className="text-3xl md:text-4xl font-bold text-center">What are you preparing for?</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                    {goals.map(g => (
                        <button
                            key={g}
                            onClick={() => updateData('goal', g)}
                            className={`p-6 rounded-2xl border-2 text-xl font-bold transition-all duration-300 ${userData.goal === g
                                ? 'border-[#FF6B2B] bg-[#FF6B2B] text-white shadow-[0_0_30px_-10px_#FF6B2B]'
                                : 'border-gray-800 bg-[#13131E] text-gray-400 hover:bg-gray-800 hover:border-gray-600'
                                }`}
                        >
                            {g}
                        </button>
                    ))}
                </div>

                {userData.goal && (
                    <div className="w-full flex flex-col items-center space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <label className="text-gray-400 font-medium">When is your exam? (Optional)</label>
                        <input
                            type="date"
                            value={userData.examDate}
                            onChange={(e) => updateData('examDate', e.target.value)}
                            className="bg-[#13131E] border border-gray-700 text-white p-4 rounded-xl focus:outline-none focus:border-[#FF6B2B]"
                        />
                    </div>
                )}

                <button
                    onClick={nextStep}
                    disabled={!userData.goal}
                    className="bg-[#FF6B2B] text-white px-10 py-4 rounded-full font-bold text-lg disabled:opacity-50 hover:bg-orange-600 transition-colors flex items-center"
                >
                    Continue <ChevronRight className="w-5 h-5 ml-2" />
                </button>
            </div>
        );
    };

    const renderStep6 = () => {
        const languages = [
            'Hindi', 'Tamil', 'Telugu', 'Bengali', 'Marathi',
            'Kannada', 'Malayalam', 'Gujarati', 'Odia', 'Punjabi', 'English'
        ];

        return (
            <div className="flex flex-col items-center justify-center w-full max-w-4xl mx-auto space-y-8">
                <div className="text-center">
                    <h2 className="text-3xl md:text-4xl font-bold mb-4">Which language do you prefer?</h2>
                    <p className="text-gray-400 max-w-lg mx-auto">We will explain complex concepts in this language naturally mixed with English terminology.</p>
                </div>

                <div className="flex flex-wrap justify-center gap-4 w-full max-w-3xl">
                    {languages.map(l => (
                        <button
                            key={l}
                            onClick={() => updateData('language', l)}
                            className={`px-6 py-4 rounded-full border-2 text-lg font-bold transition-all duration-300 ${userData.language === l
                                ? 'border-[#FF6B2B] bg-[#FF6B2B] text-white shadow-[0_0_30px_-10px_#FF6B2B] scale-105'
                                : 'border-gray-800 bg-[#13131E] text-gray-400 hover:bg-gray-800 hover:border-gray-600 hover:text-white'
                                }`}
                        >
                            {l}
                        </button>
                    ))}
                </div>

                <button
                    onClick={handleFinish}
                    disabled={!userData.language || loading}
                    className="mt-8 bg-[#FF6B2B] text-white px-12 py-5 rounded-full font-bold text-xl disabled:opacity-50 hover:bg-orange-600 transition-all shadow-[0_0_40px_-10px_#FF6B2B] flex items-center"
                >
                    {loading ? 'Creating your world...' : 'Finish Setup'}
                    {!loading && <Check className="w-6 h-6 ml-2" />}
                </button>

            </div>
        );
    };

    const steps = [renderStep1, renderStep2, renderStep3, renderStep4, renderStep5, renderStep6];

    return (
        <div className="min-h-screen bg-[#0A0A0F] text-white font-poppins flex flex-col pt-12">
            {/* Progress Bar */}
            <div className="w-full max-w-4xl mx-auto px-6 mb-12">
                <div className="flex justify-between mb-2">
                    <span className="text-gray-400 text-sm font-medium">Step {step} of 6</span>
                    <span className="text-[#FF6B2B] text-sm font-bold">{Math.round((step / 6) * 100)}%</span>
                </div>
                <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-orange-500 to-[#FF6B2B] rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${(step / 6) * 100}%` }}
                    />
                </div>
            </div>

            {/* Content Area with Framer Motion Sliding variants */}
            <div className="flex-1 flex px-6 pb-20 overflow-x-hidden">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={step}
                        initial={{ x: 50, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -50, opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        className="w-full h-full flex"
                    >
                        {steps[step - 1]()}
                    </motion.div>
                </AnimatePresence>
            </div>
            {/* Fake Confetti Overlay for demo */}
            {loading && (
                <div className="fixed inset-0 pointer-events-none flex items-center justify-center z-50">
                    <div className="absolute w-full h-full bg-[#0A0A0F]/50 backdrop-blur-sm transition-all" />
                    <div className="text-3xl font-bold text-white z-10 animate-pulse bg-[#FF6B2B] px-8 py-4 rounded-full">
                        Welcome to Ascendia, {userData.name}! 🎉
                    </div>
                </div>
            )}
        </div>
    );
};

export default Onboarding;
