import { Link } from 'react-router-dom';
import { Bot, BookOpen, Target, Zap, Shield, ChevronRight, Edit3 } from 'lucide-react';

const Landing = () => {
    return (
        <div className="min-h-screen bg-[#0A0A0F] text-white flex flex-col font-poppins relative overflow-x-hidden">
            {/* Decorative gradient orb */}
            <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-[#FF6B2B]/20 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-[10%] left-[-10%] w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />

            {/* Sticky Navbar */}
            <nav className="sticky top-0 z-50 w-full h-[80px] bg-[#0A0A0F]/80 backdrop-blur-xl border-b border-gray-800/50 flex items-center justify-between px-8 md:px-16">
                <div className="flex items-center space-x-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#FF6B2B] to-orange-400 flex items-center justify-center">
                        <Bot className="text-white w-6 h-6" />
                    </div>
                    <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400 tracking-tight">
                        ASCENDIA
                    </span>
                </div>

                <div className="hidden md:flex items-center space-x-8">
                    <a href="#features" className="text-sm text-gray-400 hover:text-white transition-colors">Features</a>
                    <a href="#about" className="text-sm text-gray-400 hover:text-white transition-colors">How it works</a>
                    <a href="#testimonials" className="text-sm text-gray-400 hover:text-white transition-colors">Stories</a>
                </div>

                <div className="flex items-center space-x-4">
                    <Link to="/login" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">Login</Link>
                    <Link to="/onboarding" className="px-5 py-2.5 rounded-full bg-white text-black text-sm font-bold hover:scale-105 transition-transform">
                        Get Started
                    </Link>
                </div>
            </nav>

            <main className="flex-1 flex flex-col">
                {/* Hero Section */}
                <section className="flex flex-col items-center justify-center px-6 pt-32 pb-24 text-center max-w-5xl mx-auto z-10">
                    <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full border border-gray-800 bg-[#13131E]/50 mb-8 backdrop-blur-sm">
                        <span className="w-2 h-2 rounded-full bg-[#FF6B2B] animate-pulse"></span>
                        <span className="text-xs font-medium text-gray-300 uppercase tracking-wider">Ascendia 2.0 is live</span>
                    </div>

                    <h1 className="text-6xl md:text-8xl font-bold tracking-tighter mb-6 leading-[1.1]">
                        AI Powered Learning <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B2B] to-orange-400">Built for You.</span>
                    </h1>

                    <p className="text-lg md:text-xl text-gray-400 max-w-2xl mb-12 leading-relaxed">
                        The vernacular smart tutor that understands your language, plans your semesters, and preps you for exams using advanced AI.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
                        <Link to="/onboarding" className="w-full sm:w-auto px-8 py-4 rounded-full bg-[#FF6B2B] text-white font-bold text-lg hover:bg-orange-600 hover:scale-105 transition-all shadow-[0_0_40px_-10px_#FF6B2B]">
                            Start Learning for Free
                        </Link>
                        <Link to="/login" className="w-full sm:w-auto px-8 py-4 rounded-full border border-gray-700 bg-[#13131E] hover:bg-gray-800 text-white font-semibold text-lg hover:scale-105 transition-all flex items-center justify-center">
                            See How It Works <ChevronRight className="w-5 h-5 ml-2" />
                        </Link>
                    </div>
                </section>

                {/* Stats Banner */}
                <section className="w-full border-y border-gray-800/50 bg-[#13131E]/30 backdrop-blur-sm py-8 z-10">
                    <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-gray-800/50">
                        <div className="flex flex-col items-center justify-center text-center px-4">
                            <span className="text-4xl font-bold text-white mb-2">300M+</span>
                            <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Students</span>
                        </div>
                        <div className="flex flex-col items-center justify-center text-center px-4">
                            <span className="text-4xl font-bold text-white mb-2">11</span>
                            <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Languages</span>
                        </div>
                        <div className="flex flex-col items-center justify-center text-center px-4">
                            <span className="text-4xl font-bold text-white mb-2">8</span>
                            <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">AI Features</span>
                        </div>
                        <div className="flex flex-col items-center justify-center text-center px-4">
                            <span className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-600 mb-2">AMD Ryzen™</span>
                            <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">AI Powered</span>
                        </div>
                    </div>
                </section>

                {/* Features Grid */}
                <section id="features" className="py-32 px-6 max-w-7xl mx-auto z-10">
                    <div className="text-center mb-20">
                        <h2 className="text-4xl md:text-5xl font-bold mb-6">Everything you need to <span className="text-[#FF6B2B]">excel</span>.</h2>
                        <p className="text-gray-400 text-lg max-w-2xl mx-auto">Skip the generic textbooks. Our AI adapts to your syllabus, your pace, and your preferred language.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Feature Cards */}
                        <div className="bg-[#13131E] border border-gray-800 rounded-3xl p-8 hover:border-[#FF6B2B]/30 transition-colors group">
                            <div className="w-14 h-14 rounded-2xl bg-orange-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                <Bot className="w-7 h-7 text-[#FF6B2B]" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">Study Companion</h3>
                            <p className="text-gray-400 text-sm leading-relaxed">Chat with an AI tutor that speaks Hinglish, Tenglish, and more. It gives hints, not just answers.</p>
                        </div>

                        <div className="bg-[#13131E] border border-gray-800 rounded-3xl p-8 hover:border-purple-500/30 transition-colors group">
                            <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                <BookOpen className="w-7 h-7 text-purple-400" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">Semester Planner</h3>
                            <p className="text-gray-400 text-sm leading-relaxed">Paste your syllabus and get a week-by-week study plan incorporating all your reference books.</p>
                        </div>

                        <div className="bg-[#13131E] border border-gray-800 rounded-3xl p-8 hover:border-blue-500/30 transition-colors group">
                            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                <Target className="w-7 h-7 text-blue-400" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">Exam Planner</h3>
                            <p className="text-gray-400 text-sm leading-relaxed">Prepare for tests with interactive quizzes and flashcards tailored to your weak points.</p>
                        </div>

                        <div className="bg-[#13131E] border border-gray-800 rounded-3xl p-8 hover:border-red-500/30 transition-colors group">
                            <div className="w-14 h-14 rounded-2xl bg-red-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                <Zap className="w-7 h-7 text-red-500" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">Last Minute Prep</h3>
                            <p className="text-gray-400 text-sm leading-relaxed">Exam tomorrow? Upload a past paper and we'll generate rapid flashcards for only the most important topics.</p>
                        </div>

                        <div className="bg-[#13131E] border border-gray-800 rounded-3xl p-8 hover:border-green-500/30 transition-colors group">
                            <div className="w-14 h-14 rounded-2xl bg-green-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                <Edit3 className="w-7 h-7 text-green-400" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">Homework Assistant</h3>
                            <p className="text-gray-400 text-sm leading-relaxed">Stuck on a problem? We'll break down the concepts using relatable Indian examples.</p>
                        </div>

                        <div className="bg-[#13131E] border border-gray-800 rounded-3xl p-8 hover:border-teal-500/30 transition-colors group">
                            <div className="w-14 h-14 rounded-2xl bg-teal-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                <Shield className="w-7 h-7 text-teal-400" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">Integrity Check</h3>
                            <p className="text-gray-400 text-sm leading-relaxed">Verify your assignments to ensure human-like originality before final submission.</p>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="border-t border-gray-800 bg-[#0A0A0F] py-12 px-6">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center">
                    <div className="flex items-center space-x-2 mb-6 md:mb-0">
                        <Bot className="text-[#FF6B2B] w-6 h-6" />
                        <span className="text-xl font-bold text-white tracking-tight">ASCENDIA</span>
                    </div>
                    <div className="flex space-x-6 text-sm text-gray-500">
                        <a href="#" className="hover:text-white transition-colors">Privacy</a>
                        <a href="#" className="hover:text-white transition-colors">Terms</a>
                        <a href="#" className="hover:text-white transition-colors">Contact</a>
                    </div>
                    <div className="mt-6 md:mt-0 text-sm text-gray-600">
                        © 2026 Ascendia Learning. All rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Landing;
