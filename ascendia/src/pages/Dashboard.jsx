import { Link } from 'react-router-dom';
import { Bot, BookOpen, Target, Zap, Edit3, BarChart2, Shield, User, ChevronRight } from 'lucide-react';

const Dashboard = () => {
    // We'll replace this with real Firebase auth state later
    const userName = "Student";

    const quickActions = [
        { title: 'Study Companion', icon: <Bot className="w-6 h-6" />, color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/20', path: '/companion' },
        { title: 'Semester Planner', icon: <BookOpen className="w-6 h-6" />, color: 'text-purple-500', bg: 'bg-purple-500/10', border: 'border-purple-500/20', path: '/semester-planner' },
        { title: 'Exam Planner', icon: <Target className="w-6 h-6" />, color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20', path: '/exam-planner' },
        { title: 'Last Minute Prep', icon: <Zap className="w-6 h-6" />, color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20', path: '/lastminute' },
        { title: 'Homework Help', icon: <Edit3 className="w-6 h-6" />, color: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/20', path: '/homework' },
        { title: 'Smart Feedback', icon: <BarChart2 className="w-6 h-6" />, color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', path: '/feedback' },
        { title: 'Integrity Check', icon: <Shield className="w-6 h-6" />, color: 'text-teal-500', bg: 'bg-teal-500/10', border: 'border-teal-500/20', path: '/integrity' },
        { title: 'Profile', icon: <User className="w-6 h-6" />, color: 'text-gray-400', bg: 'bg-gray-500/10', border: 'border-gray-700', path: '/profile' }
    ];

    const recentActivity = [
        { title: 'Last study companion session', desc: 'Thermodynamics basics', time: '2 hours ago' },
        { title: 'Current semester plan', desc: 'Week 3 of 15 - On track', time: 'Updated yesterday' },
        { title: 'Days until next exam', desc: 'JEE Mains Phase 1', time: '45 days left', urgent: true },
        { title: 'Homework sessions this week', desc: '3 sessions completed', time: 'Maths and Physics' }
    ];

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex flex-col space-y-2">
                <h1 className="text-3xl font-bold text-white tracking-tight">
                    Welcome back, <span className="text-[#FF6B2B]">{userName}</span> 👋
                </h1>
                <p className="text-gray-400">Ready to level up your learning today?</p>
            </div>

            {/* Quick Actions Grid */}
            <section>
                <h2 className="text-xl font-semibold mb-4 text-gray-200">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {quickActions.map((action, index) => (
                        <Link
                            key={index}
                            to={action.path}
                            className={`flex flex-col p-6 rounded-2xl border ${action.border} bg-[#13131E] hover:bg-gray-800/80 transition-all duration-300 group`}
                        >
                            <div className={`w-12 h-12 rounded-xl ${action.bg} ${action.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                                {action.icon}
                            </div>
                            <h3 className="text-lg font-semibold text-white group-hover:text-[#FF6B2B] transition-colors">{action.title}</h3>
                            <div className="mt-4 flex items-center text-sm text-gray-500 group-hover:text-gray-300">
                                <span>Launch tool</span>
                                <ChevronRight className="w-4 h-4 ml-1 opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0" />
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Recent Activity */}
            <section>
                <h2 className="text-xl font-semibold mb-4 text-gray-200">Recent Activity</h2>
                <div className="bg-[#13131E] border border-gray-800 rounded-2xl overflow-hidden">
                    <div className="divide-y divide-gray-800/60">
                        {recentActivity.map((activity, index) => (
                            <div key={index} className="p-5 flex items-center justify-between hover:bg-gray-800/30 transition-colors">
                                <div className="flex flex-col">
                                    <span className="text-gray-300 font-medium">{activity.title}</span>
                                    <span className={`text-sm mt-1 ${activity.urgent ? 'text-red-400 font-semibold' : 'text-gray-500'}`}>
                                        {activity.desc}
                                    </span>
                                </div>
                                <span className="text-xs text-gray-500 bg-gray-900 px-3 py-1 rounded-full">
                                    {activity.time}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Dashboard;
