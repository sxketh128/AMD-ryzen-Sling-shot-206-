import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';

const TopNavbar = () => {
    return (
        <nav className="h-[70px] w-full bg-[#13131E]/90 backdrop-blur-md border-b border-gray-800 fixed top-0 left-[260px] right-0 z-50 flex items-center justify-between px-8" style={{ width: 'calc(100% - 260px)' }}>
            {/* Center Nav Links - Usually hidden on mobile, shown on desktop */}
            <div className="flex items-center space-x-8">
                <Link to="/dashboard" className="text-sm font-medium text-white hover:text-[#FF6B2B] transition-colors">Home</Link>
                <Link to="/companion" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Study Companion</Link>
                <Link to="/semester-planner" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Planner</Link>
                <Link to="/exam-planner" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Exam Prep</Link>
                <Link to="/homework" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Homework</Link>
                <Link to="/feedback" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Feedback</Link>
                <Link to="/integrity" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Integrity</Link>
            </div>

            {/* Right side icons */}
            <div className="flex items-center space-x-5">
                <button className="text-gray-400 hover:text-white transition-colors relative">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-0 right-0 w-2 h-2 rounded-full bg-[#FF6B2B]"></span>
                </button>
                <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#FF6B2B] to-orange-400 flex items-center justify-center text-white text-sm font-bold cursor-pointer">
                        S
                    </div>
                    <span className="text-sm text-gray-300 font-medium">Student</span>
                </div>
            </div>
        </nav>
    );
};

export default TopNavbar;
