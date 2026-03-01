import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, MessageSquare, BookOpen, Target, Zap, Edit3, BarChart2, Shield, User, LogOut } from 'lucide-react';

const Sidebar = () => {
    const navigate = useNavigate();
    // We'll replace these with actual user data from Firebase later
    const [user] = useState({
        name: 'Student Name',
        classStr: 'Class 11, CBSE Board',
        avatar: 'S'
    });

    const handleLogout = () => {
        // Add Firebase sign out logic here later
        navigate('/login');
    };

    const navItems = [
        { name: 'Dashboard', path: '/dashboard', icon: <Home className="w-5 h-5" /> },
        { name: 'Study Companion', path: '/companion', icon: <MessageSquare className="w-5 h-5" /> },
        { name: 'Semester Planner', path: '/semester-planner', icon: <BookOpen className="w-5 h-5" /> },
        { name: 'Exam Planner', path: '/exam-planner', icon: <Target className="w-5 h-5" /> },
        { name: 'Last Minute Prep', path: '/lastminute', icon: <Zap className="w-5 h-5" /> },
        { name: 'Homework Help', path: '/homework', icon: <Edit3 className="w-5 h-5" /> },
        { name: 'Smart Feedback', path: '/feedback', icon: <BarChart2 className="w-5 h-5" /> },
        { name: 'Integrity Check', path: '/integrity', icon: <Shield className="w-5 h-5" /> },
        { name: 'Profile', path: '/profile', icon: <User className="w-5 h-5" /> },
    ];

    return (
        <div className="w-[260px] h-screen bg-[#13131E] border-r border-gray-800 flex flex-col fixed left-0 top-0 overflow-y-auto">
            {/* Logo Section */}
            <div className="p-6">
                <h1 className="text-2xl font-bold text-[#FF6B2B] tracking-tight">ASCENDIA</h1>
            </div>

            {/* User Profile Section */}
            <div className="px-6 pb-6 flex items-center space-x-3 border-b border-gray-800 mb-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#FF6B2B] to-orange-400 flex items-center justify-center text-white font-bold text-lg">
                    {user.avatar}
                </div>
                <div className="flex flex-col">
                    <span className="text-white font-semibold text-sm">{user.name}</span>
                    <span className="text-gray-400 text-xs">{user.classStr}</span>
                </div>
            </div>

            {/* Navigation Links */}
            <div className="flex-1 px-4 space-y-1">
                {navItems.map((item) => (
                    <NavLink
                        key={item.name}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors duration-200 ${isActive
                                ? 'bg-[#FF6B2B] text-white font-medium'
                                : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                            }`
                        }
                    >
                        {item.icon}
                        <span className="text-sm">{item.name}</span>
                    </NavLink>
                ))}
            </div>

            {/* Logout Button */}
            <div className="p-4 border-t border-gray-800">
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center space-x-2 px-4 py-2 text-red-500 border border-red-500/30 rounded-lg hover:bg-red-500/10 transition-colors"
                >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm font-medium">Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
