/* eslint-disable no-unused-vars */
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, LogOut, Settings, Award, Flame, BookOpen, Clock, Edit2 } from 'lucide-react';
import { auth, db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
    const navigate = useNavigate();
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUserData = async () => {
            if (auth.currentUser) {
                try {
                    const docRef = doc(db, 'users', auth.currentUser.uid);
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists()) {
                        setUserData(docSnap.data());
                    }
                } catch (error) {
                    console.error("Error fetching user data", error);
                }
            }
            setLoading(false);
        };
        fetchUserData();
    }, []);

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate('/login');
        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    if (loading) {
        return (
            <div className="w-full h-[80vh] flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-gray-800 border-t-[#FF6B2B] rounded-full animate-spin"></div>
            </div>
        );
    }

    // Default mock data if user doesn't have it filled out
    const profile = {
        name: userData?.name || auth.currentUser?.displayName || 'Student',
        email: auth.currentUser?.email || auth.currentUser?.phoneNumber || 'No email provided',
        board: userData?.board || 'CBSE',
        classId: userData?.classId || 'Class 12',
        goal: userData?.goal || 'Pass Exams',
        streak: 14, // Mock streak
        hoursStudied: 32.5,
        topicsMastered: 45
    };

    return (
        <div className="w-full max-w-5xl mx-auto space-y-8">

            <div className="flex flex-col md:flex-row gap-8">
                {/* Left Column - Main Profile Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    className="w-full md:w-1/3 space-y-6"
                >
                    <div className="bg-[#13131E] rounded-3xl border border-gray-800 p-8 flex flex-col items-center text-center relative overflow-hidden">
                        <div className="absolute top-0 w-full h-32 bg-gradient-to-br from-[#FF6B2B]/20 to-purple-600/20" />

                        <div className="relative w-32 h-32 rounded-full border-4 border-[#13131E] bg-gray-800 overflow-hidden mb-4 mt-8 flex items-center justify-center shadow-xl">
                            {auth.currentUser?.photoURL ? (
                                <img src={auth.currentUser.photoURL} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <User className="w-16 h-16 text-gray-500" />
                            )}
                            <button className="absolute bottom-0 w-full h-1/3 bg-black/50 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                <Edit2 className="w-4 h-4 text-white" />
                            </button>
                        </div>

                        <h2 className="text-2xl font-bold text-white mb-1">{profile.name}</h2>
                        <p className="text-gray-400 text-sm flex items-center justify-center mb-6">
                            <Mail className="w-4 h-4 mr-2" /> {profile.email}
                        </p>

                        <div className="w-full h-px bg-gray-800 mb-6" />

                        <div className="w-full space-y-4">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-500">Board</span>
                                <span className="text-white font-medium">{profile.board}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-500">Class</span>
                                <span className="text-white font-medium">{profile.classId}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-500">Primary Goal</span>
                                <span className="text-[#FF6B2B] font-medium">{profile.goal}</span>
                            </div>
                        </div>
                    </div>

                    {/* Actions Card */}
                    <div className="bg-[#13131E] rounded-3xl border border-gray-800 p-4 space-y-2">
                        <button className="w-full flex items-center px-4 py-3 text-gray-300 hover:text-white hover:bg-gray-800/50 rounded-xl transition-colors">
                            <Settings className="w-5 h-5 mr-3 text-gray-500" /> Settings & Privacy
                        </button>
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-xl transition-colors"
                        >
                            <LogOut className="w-5 h-5 mr-3" /> Sign Out
                        </button>
                    </div>
                </motion.div>

                {/* Right Column - Stats and Details */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                    className="w-full md:w-2/3 space-y-8"
                >
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <div className="bg-gradient-to-b from-[#13131E] to-[#13131E]/50 rounded-3xl border border-gray-800 p-6 flex flex-col items-center justify-center text-center group hover:border-orange-500/50 transition-colors">
                            <div className="w-12 h-12 rounded-full bg-orange-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                <Flame className="w-6 h-6 text-orange-500" />
                            </div>
                            <span className="text-3xl font-bold text-white mb-1">{profile.streak}</span>
                            <span className="text-xs text-gray-500 uppercase tracking-widest font-bold">Day Streak</span>
                        </div>

                        <div className="bg-gradient-to-b from-[#13131E] to-[#13131E]/50 rounded-3xl border border-gray-800 p-6 flex flex-col items-center justify-center text-center group hover:border-purple-500/50 transition-colors">
                            <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                <Clock className="w-6 h-6 text-purple-500" />
                            </div>
                            <span className="text-3xl font-bold text-white mb-1">{profile.hoursStudied}</span>
                            <span className="text-xs text-gray-500 uppercase tracking-widest font-bold">Hours Studied</span>
                        </div>

                        <div className="bg-gradient-to-b from-[#13131E] to-[#13131E]/50 rounded-3xl border border-gray-800 p-6 flex flex-col items-center justify-center text-center group hover:border-blue-500/50 transition-colors">
                            <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                <BookOpen className="w-6 h-6 text-blue-500" />
                            </div>
                            <span className="text-3xl font-bold text-white mb-1">{profile.topicsMastered}</span>
                            <span className="text-xs text-gray-500 uppercase tracking-widest font-bold">Concepts Mastered</span>
                        </div>
                    </div>

                    {/* Achievements Header */}
                    <div className="bg-[#13131E] rounded-3xl border border-gray-800 p-8">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-bold text-white flex items-center">
                                <Award className="w-6 h-6 mr-3 text-[#FF6B2B]" /> Recent Badges
                            </h3>
                            <button className="text-sm text-[#FF6B2B] hover:text-orange-400 font-medium">View All</button>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="flex flex-col items-center text-center p-4 rounded-2xl bg-[#0A0A0F] border border-gray-800 hover:border-gray-700 transition-colors cursor-default">
                                    <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-3 ${i === 1 ? 'bg-yellow-500/20 text-yellow-500' : 'bg-gray-800 text-gray-600'}`}>
                                        <Award className="w-7 h-7" />
                                    </div>
                                    <span className="text-sm font-bold text-gray-300 mb-1">{i === 1 ? 'Early Bird' : 'Locked'}</span>
                                    <span className="text-xs text-gray-600">{i === 1 ? 'Joined Ascendia' : 'Keep studying'}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                </motion.div>
            </div>
        </div>
    );
};

export default Profile;
