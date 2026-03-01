import { useState } from 'react';
import { BookOpen, Calendar, Clock, Plus, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import { generateSemesterPlan } from '../lib/gemini';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const SemesterPlanner = () => {
    const [loading, setLoading] = useState(false);
    const [plan, setPlan] = useState(null);

    const [formData, setFormData] = useState({
        startDate: '',
        endDate: '',
        examDate: '',
        syllabusText: '',
        dailyHours: 4,
    });

    const subjectsList = ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'English', 'Computer Sci'];
    const [selectedSubjects, setSelectedSubjects] = useState(['Mathematics', 'Physics']);

    const [bookInput, setBookInput] = useState('');
    const [referenceBooks, setReferenceBooks] = useState(['NCERT', 'HC Verma']);

    const handleAddBook = () => {
        if (bookInput.trim() && !referenceBooks.includes(bookInput.trim())) {
            setReferenceBooks([...referenceBooks, bookInput.trim()]);
            setBookInput('');
        }
    };

    const toggleSubject = (sub) => {
        if (selectedSubjects.includes(sub)) {
            setSelectedSubjects(selectedSubjects.filter(s => s !== sub));
        } else {
            setSelectedSubjects([...selectedSubjects, sub]);
        }
    };

    const handleGenerate = async () => {
        setLoading(true);
        try {
            const generatedPlan = await generateSemesterPlan({
                ...formData,
                subjects: selectedSubjects,
                referenceBooks
            });
            setPlan(generatedPlan);

            // Save to Firebase quietly
            const uid = auth.currentUser?.uid;
            if (uid) {
                addDoc(collection(db, 'semesterPlans'), {
                    userId: uid,
                    subjects: selectedSubjects,
                    syllabusText: formData.syllabusText,
                    referenceBooks,
                    startDate: formData.startDate,
                    endDate: formData.endDate,
                    examDate: formData.examDate,
                    weeklyPlan: generatedPlan.weeklyPlan,
                    topicsCompleted: [],
                    generatedAt: serverTimestamp()
                }).catch(e => console.warn("Failed to save plan to Firebase:", e));
            }
        } catch (e) {
            console.error(e);
            // fallback mock for demo purporses if it totally fails
            setPlan({
                weeklyPlan: [
                    {
                        week: 1, startDate: formData.startDate || "2026-03-01", endDate: "2026-03-07",
                        subjects: [
                            { name: "Mathematics", topics: ["Sets & Relations"], dailyMinutes: 90, referenceBook: "NCERT", chapters: ["Ch 1", "Ch 2"] }
                        ]
                    }
                ],
                totalWeeks: 12,
                studyTips: ["Stay consistent."],
                importantTopics: ["Relations"]
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto flex flex-col xl:flex-row gap-8 pb-10">

            {/* Setup Panel */}
            <div className={`w-full xl:w-[400px] shrink-0 bg-[#13131E] border border-gray-800 rounded-3xl p-6 ${plan ? 'hidden xl:block' : ''}`}>
                <h2 className="text-2xl font-bold text-white flex items-center mb-6">
                    <BookOpen className="w-6 h-6 mr-3 text-purple-400" /> Plan Setup
                </h2>

                <div className="space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs text-gray-500 mb-1 block">Start Date</label>
                            <input type="date" value={formData.startDate} onChange={e => setFormData({ ...formData, startDate: e.target.value })} className="w-full bg-[#0A0A0F] border border-gray-700 rounded-xl px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-purple-500" />
                        </div>
                        <div>
                            <label className="text-xs text-gray-500 mb-1 block">End Date</label>
                            <input type="date" value={formData.endDate} onChange={e => setFormData({ ...formData, endDate: e.target.value })} className="w-full bg-[#0A0A0F] border border-gray-700 rounded-xl px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-purple-500" />
                        </div>
                    </div>

                    <div>
                        <label className="text-xs text-gray-500 mb-1 block">Target Exam Date</label>
                        <input type="date" value={formData.examDate} onChange={e => setFormData({ ...formData, examDate: e.target.value })} className="w-full bg-[#0A0A0F] border border-gray-700 rounded-xl px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-purple-500" />
                    </div>

                    <div>
                        <label className="text-xs text-gray-500 mb-2 block">Subjects this semester</label>
                        <div className="flex flex-wrap gap-2">
                            {subjectsList.map(s => (
                                <span
                                    key={s}
                                    onClick={() => toggleSubject(s)}
                                    className={`px-3 py-1 text-xs rounded-full cursor-pointer transition-colors ${selectedSubjects.includes(s) ? 'bg-purple-500 text-white' : 'bg-gray-800 text-gray-400'}`}
                                >
                                    {s}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="text-xs text-gray-500 mb-2 block">Paste Syllabus Topics</label>
                        <textarea
                            rows="4"
                            placeholder="E.g. Unit 1: Algebra, Matrices..."
                            value={formData.syllabusText}
                            onChange={e => setFormData({ ...formData, syllabusText: e.target.value })}
                            className="w-full bg-[#0A0A0F] border border-gray-700 rounded-xl p-3 text-sm text-gray-300 focus:outline-none focus:border-purple-500 custom-scrollbar"
                        />
                    </div>

                    <div>
                        <label className="text-xs text-gray-500 mb-2 block">Reference Books</label>
                        <div className="flex mb-2">
                            <input
                                value={bookInput}
                                onChange={e => setBookInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleAddBook()}
                                placeholder="E.g. RD Sharma"
                                className="flex-1 bg-[#0A0A0F] border border-r-0 border-gray-700 rounded-l-xl px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-purple-500"
                            />
                            <button onClick={handleAddBook} className="bg-purple-500 hover:bg-purple-600 px-3 py-2 rounded-r-xl transition-colors">
                                <Plus className="w-4 h-4 text-white" />
                            </button>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {referenceBooks.map((book, i) => (
                                <span key={i} className="flex items-center text-xs bg-gray-800 text-gray-300 px-2 py-1 rounded-md">
                                    {book} <Trash2 className="w-3 h-3 ml-2 text-gray-500 hover:text-red-400 cursor-pointer" onClick={() => setReferenceBooks(referenceBooks.filter((_, idx) => idx !== i))} />
                                </span>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="text-xs text-gray-500 mb-2 flex justify-between">
                            <span>Daily Study Hours</span>
                            <span className="text-purple-400 font-bold">{formData.dailyHours} hrs</span>
                        </label>
                        <input
                            type="range" min="1" max="8" step="0.5"
                            value={formData.dailyHours}
                            onChange={e => setFormData({ ...formData, dailyHours: e.target.value })}
                            className="w-full accent-purple-500"
                        />
                    </div>

                    <button
                        onClick={handleGenerate}
                        disabled={loading}
                        className="w-full mt-4 bg-purple-500 hover:bg-purple-600 text-white font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center"
                    >
                        {loading ? <span className="animate-pulse">Analyzing Syllabus...</span> : 'Generate Semester Plan'}
                    </button>
                </div>
            </div>

            {/* Main Results Panel */}
            <div className="flex-1">
                {loading ? (
                    <div className="h-full min-h-[500px] flex flex-col items-center justify-center border border-gray-800 rounded-3xl bg-[#13131E]">
                        <div className="w-16 h-16 rounded-full border-4 border-gray-800 border-t-purple-500 animate-spin mb-6"></div>
                        <h3 className="text-2xl font-bold text-gray-300">Creating your personalised plan...</h3>
                        <p className="text-gray-500 mt-2">Our AI is reading your syllabus and distributing the workload.</p>
                    </div>
                ) : !plan ? (
                    <div className="h-full min-h-[500px] flex flex-col items-center justify-center border border-gray-800 border-dashed rounded-3xl p-10 text-center">
                        <Calendar className="w-16 h-16 text-gray-700 mb-4" />
                        <h3 className="text-xl font-bold text-gray-400">No plan generated yet.</h3>
                        <p className="text-gray-600 max-w-sm mx-auto mt-2">Fill out the setup form on the left to generate your week-by-week study schedule.</p>
                    </div>
                ) : (
                    <div className="space-y-6">

                        {/* Header Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-[#13131E] border border-gray-800 p-5 rounded-2xl flex items-center space-x-4">
                                <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                                    <Calendar className="w-6 h-6 text-purple-400" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-400">Total Duration</p>
                                    <p className="text-xl font-bold text-white">{plan.totalWeeks} Weeks</p>
                                </div>
                            </div>
                            <div className="bg-[#13131E] border border-gray-800 p-5 rounded-2xl flex items-center space-x-4">
                                <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center">
                                    <AlertCircle className="w-6 h-6 text-[#FF6B2B]" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-400">Critical Topics</p>
                                    <p className="text-xl font-bold text-white">{plan.importantTopics?.length || 0} Topics</p>
                                </div>
                            </div>
                            <div className="bg-[#13131E] border border-gray-800 p-5 rounded-2xl flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-400 mb-1">Semester Progress</p>
                                    <div className="w-32 h-2 bg-gray-800 rounded-full overflow-hidden">
                                        <div className="h-full bg-gradient-to-r from-purple-500 to-blue-500 w-[0%]"></div>
                                    </div>
                                </div>
                                <span className="text-xl font-bold text-purple-400">0%</span>
                            </div>
                        </div>

                        {/* Timeline View */}
                        <div className="bg-[#13131E] border border-gray-800 rounded-3xl p-6 overflow-hidden">
                            <h3 className="text-xl font-bold text-white mb-6">Weekly Timeline</h3>
                            <div className="space-y-4 max-h-[600px] overflow-y-auto custom-scrollbar pr-2">
                                {plan.weeklyPlan?.map((week, index) => (
                                    <div key={index} className="bg-gray-800/30 border border-gray-700/50 rounded-2xl p-5 hover:border-purple-500/50 transition-colors">
                                        <div className="flex justify-between items-center mb-4 border-b border-gray-700/50 pb-3">
                                            <div className="flex items-center">
                                                <span className="bg-purple-500 text-white text-xs font-bold px-3 py-1 rounded-full mr-3">Week {week.week}</span>
                                                <span className="text-sm text-gray-400">{week.startDate} to {week.endDate}</span>
                                            </div>
                                            <button className="text-xs text-purple-400 hover:text-purple-300 font-medium">Mark Complete</button>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {week.subjects?.map((sub, i) => (
                                                <div key={i} className="flex flex-col space-y-2 p-3 bg-[#0A0A0F] rounded-xl border border-gray-800">
                                                    <div className="flex justify-between items-center">
                                                        <span className="font-semibold text-gray-200">{sub.name}</span>
                                                        <span className="text-xs text-gray-500 flex items-center"><Clock className="w-3 h-3 mr-1" /> {sub.dailyMinutes}m / day</span>
                                                    </div>
                                                    <ul className="space-y-1">
                                                        {sub.topics?.map((topic, j) => (
                                                            <li key={j} className="text-sm text-gray-400 flex items-start">
                                                                <span className="text-purple-500 mr-2 mt-0.5">•</span> {topic}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                    <div className="mt-2 pt-2 border-t border-gray-800 flex justify-between items-center">
                                                        <span className="text-xs text-gray-500">Ref: {sub.referenceBook}</span>
                                                        <span className="text-xs bg-gray-800 text-gray-300 px-2 py-0.5 rounded text-nowrap max-w-[100px] truncate" title={sub.chapters?.join(', ')}>
                                                            {sub.chapters?.join(', ')}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                )}
            </div>

        </div>
    );
};

export default SemesterPlanner;
