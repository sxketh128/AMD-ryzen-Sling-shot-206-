/* eslint-disable no-unused-vars */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bot, Phone, ChevronRight, Sparkles } from 'lucide-react';
import { auth, googleProvider, setupRecaptcha } from '../lib/firebase';
import { signInWithPopup, signInWithPhoneNumber } from 'firebase/auth';
import { checkOnboardingStatus } from '../lib/firebase';

const Login = () => {
    const navigate = useNavigate();
    const [phoneMode, setPhoneMode] = useState(false);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        // We try to setup recaptcha on mount if we can
        try {
            setupRecaptcha('recaptcha-container');
        } catch (e) {
            console.log("Recaptcha setup delay");
        }
    }, []);

    const handleAuthSuccess = async (user) => {
        try {
            const isComplete = await checkOnboardingStatus(user.uid);
            if (isComplete) {
                navigate('/dashboard');
            } else {
                navigate('/onboarding');
            }
        } catch (e) {
            // If Firestore fails (e.g. dummy config), route to onboarding for demo
            navigate('/onboarding');
        }
    };

    const handleGoogleLogin = async () => {
        setLoading(true);
        setError('');
        try {
            const result = await signInWithPopup(auth, googleProvider);
            await handleAuthSuccess(result.user);
        } catch (error) {
            console.error(error);
            setError('Google sign in failed. Check API keys.');
            // For demo purposes if Firebase config is dummy:
            setTimeout(() => navigate('/onboarding'), 1500);
        } finally {
            setLoading(false);
        }
    };

    const handleSendOTP = async (e) => {
        e.preventDefault();
        if (phoneNumber.length < 10) {
            setError("Please enter a valid 10-digit number");
            return;
        }

        setLoading(true);
        setError('');

        // In India, phone numbers typically start with +91
        const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;

        try {
            const appVerifier = window.recaptchaVerifier;
            const confirmationResult = await signInWithPhoneNumber(auth, formattedPhone, appVerifier);
            window.confirmationResult = confirmationResult;
            setOtpSent(true);
        } catch (error) {
            console.error("SMS not sent", error);
            setError('Failed to send OTP. Try Google Login instead for the demo.');
            // For demo fallback:
            setOtpSent(true);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        const code = otp.join('');
        if (code.length !== 6) return;

        setLoading(true);
        setError('');

        try {
            if (window.confirmationResult) {
                const result = await window.confirmationResult.confirm(code);
                await handleAuthSuccess(result.user);
            } else {
                // Fallback demo mode
                setTimeout(() => navigate('/onboarding'), 1000);
            }
        } catch (error) {
            console.error(error);
            setError('Invalid OTP code');
        } finally {
            setLoading(false);
        }
    };

    const handleOtpChange = (index, value) => {
        if (value.length > 1) value = value.slice(-1); // Only 1 digit
        if (!/^\d*$/.test(value)) return; // Only numbers

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Auto-focus next input
        if (value && index < 5) {
            const nextInput = document.getElementById(`otp-${index + 1}`);
            if (nextInput) nextInput.focus();
        }
    };

    // Animation Variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1, delayChildren: 0.2 }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } }
    };

    const floatingVariants = {
        animate: {
            y: [0, -20, 0],
            rotate: [0, 5, -5, 0],
            transition: { duration: 6, repeat: Infinity, ease: 'easeInOut' }
        }
    };

    return (
        <div className="min-h-screen bg-[#0A0A0F] font-poppins flex flex-col items-center justify-center p-6 relative overflow-hidden">
            <div id="recaptcha-container" className="hidden"></div>

            {/* Premium Animated Background Elements */}
            <motion.div
                className="absolute top-[5%] left-[15%] w-[500px] h-[500px] bg-[#FF6B2B]/10 rounded-full blur-[120px] pointer-events-none"
                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
                className="absolute bottom-[10%] right-[10%] w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none"
                animate={{ scale: [1.2, 1, 1.2], opacity: [0.4, 0.2, 0.4] }}
                transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            />

            {/* Floating Geometric Particles */}
            <motion.div
                className="absolute top-[20%] right-[25%] w-12 h-12 border-2 border-[#FF6B2B]/20 rounded-lg pointer-events-none"
                variants={floatingVariants}
                animate="animate"
                style={{ rotate: 15 }}
            />
            <motion.div
                className="absolute bottom-[30%] left-[20%] w-8 h-8 border border-purple-500/30 rounded-full pointer-events-none"
                variants={floatingVariants}
                animate="animate"
                transition={{ delay: 2 }}
            />

            <motion.div
                className="z-10 w-full max-w-4xl flex flex-col items-center"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {/* Header Sequence */}
                <motion.div variants={itemVariants} className="text-center mb-16 w-full">
                    <div className="flex items-center justify-center space-x-4 mb-6 relative">
                        {/* Glow behind bot */}
                        <div className="absolute w-20 h-20 bg-[#FF6B2B]/30 rounded-full blur-xl animate-pulse" />

                        <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-[#FF6B2B] to-orange-400 p-1 relative shadow-[0_0_30px_rgba(255,107,43,0.3)]">
                            <div className="w-full h-full bg-[#13131E] rounded-2xl flex items-center justify-center">
                                <Bot className="text-[#FF6B2B] w-8 h-8" />
                            </div>
                        </div>
                        <h1 className="text-6xl font-extrabold tracking-tighter">
                            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-200 to-gray-500">
                                ASCENDIA
                            </span>
                        </h1>
                    </div>

                    <motion.div
                        className="inline-flex items-center px-4 py-2 rounded-full bg-gray-800/50 border border-gray-700/50 text-gray-300"
                        whileHover={{ scale: 1.05, backgroundColor: 'rgba(255,107,43,0.1)' }}
                    >
                        <Sparkles className="w-4 h-4 text-[#FF6B2B] mr-2" />
                        <p className="text-lg">The Next Generation of Learning</p>
                    </motion.div>
                </motion.div>

                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                        className="mb-8 text-red-400 text-sm font-medium bg-red-400/10 px-6 py-3 rounded-xl border border-red-400/20"
                    >
                        {error}
                    </motion.div>
                )}

                {loading ? (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="flex flex-col items-center space-y-4 py-12"
                    >
                        <div className="w-12 h-12 border-4 border-gray-800 border-t-[#FF6B2B] rounded-full animate-spin" />
                        <p className="text-gray-400 text-sm font-medium animate-pulse">Authenticating your session...</p>
                    </motion.div>
                ) : (
                    /* Interactive 3D Cards Container */
                    <div className="flex flex-col md:flex-row gap-6 w-full max-w-3xl perspective-1000">

                        {/* Google Card */}
                        <motion.div
                            variants={itemVariants}
                            whileHover={{ scale: 1.02, rotateY: 2, rotateX: -2 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleGoogleLogin}
                            className="flex-1 bg-[#13131E]/80 backdrop-blur-xl border border-gray-800 rounded-[2rem] p-10 flex flex-col items-center justify-center cursor-pointer transition-colors hover:bg-[#1a1a2e] hover:border-gray-600 group relative overflow-hidden shadow-2xl"
                        >
                            {/* Card Hover Gradient */}
                            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                            <div className="w-20 h-20 rounded-2xl bg-white shadow-xl flex items-center justify-center mb-8 transform group-hover:-translate-y-2 transition-transform duration-300">
                                <svg width="32" height="32" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                </svg>
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-3">Google Account</h2>
                            <p className="text-sm text-gray-500 text-center font-medium">One-click secure sign in</p>
                        </motion.div>

                        {/* Phone Card */}
                        <motion.div
                            variants={itemVariants}
                            whileHover={!phoneMode ? { scale: 1.02, rotateY: -2, rotateX: -2 } : {}}
                            className={`flex-1 bg-[#13131E]/80 backdrop-blur-xl border rounded-[2rem] p-10 flex flex-col items-center justify-center relative shadow-2xl overflow-hidden transition-all duration-500 ${phoneMode ? 'border-[#FF6B2B]/50 shadow-[0_0_40px_rgba(255,107,43,0.1)]' : 'border-gray-800 hover:bg-[#1a1a2e] hover:border-gray-600'}`}
                        >
                            {!phoneMode ? (
                                <motion.div
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => setPhoneMode(true)}
                                    className="w-full h-full min-h-[180px] flex flex-col items-center justify-center cursor-pointer group"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-bl from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                    <div className="w-20 h-20 rounded-2xl bg-gray-800/80 shadow-inner flex items-center justify-center mb-8 group-hover:bg-[#FF6B2B]/20 transition-all duration-300 transform group-hover:-translate-y-2">
                                        <Phone className="w-8 h-8 text-gray-400 group-hover:text-[#FF6B2B] transition-colors" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-white mb-3 group-hover:text-[#FF6B2B] transition-colors">Mobile Number</h2>
                                    <p className="text-sm text-gray-500 text-center font-medium">Get a secure OTP via SMS</p>
                                </motion.div>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                                    className="w-full flex flex-col h-full justify-between"
                                >
                                    <button onClick={() => setPhoneMode(false)} className="text-xs text-gray-500 hover:text-white mb-6 self-start flex items-center transition-colors">
                                        &larr; Back to options
                                    </button>

                                    {!otpSent ? (
                                        <form onSubmit={handleSendOTP} className="flex flex-col flex-1 w-full justify-center space-y-6">
                                            <div>
                                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Mobile Number</label>
                                                <div className="flex shadow-inner rounded-xl overflow-hidden">
                                                    <span className="inline-flex items-center px-5 border border-r-0 border-gray-700 bg-gray-800 text-gray-300 font-bold">
                                                        +91
                                                    </span>
                                                    <input
                                                        type="tel"
                                                        value={phoneNumber}
                                                        onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                                                        className="flex-1 bg-[#0A0A0F]/80 border border-gray-700 text-white text-lg px-4 py-4 focus:outline-none focus:border-[#FF6B2B] transition-colors"
                                                        placeholder="Enter 10 digits"
                                                        maxLength={10}
                                                        autoFocus
                                                    />
                                                </div>
                                            </div>
                                            <motion.button
                                                whileHover={{ scale: 1.03 }}
                                                whileTap={{ scale: 0.97 }}
                                                type="submit"
                                                className="w-full bg-gradient-to-r from-[#FF6B2B] to-orange-500 hover:from-orange-500 hover:to-orange-600 text-white font-bold py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(255,107,43,0.3)] flex items-center justify-center text-lg"
                                            >
                                                Send OTP <ChevronRight className="w-5 h-5 ml-2" />
                                            </motion.button>
                                        </form>
                                    ) : (
                                        <form onSubmit={handleVerifyOTP} className="flex flex-col flex-1 w-full justify-center space-y-6">
                                            <div className="text-center">
                                                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-500/20 mb-4">
                                                    <Sparkles className="w-6 h-6 text-green-400" />
                                                </div>
                                                <label className="block text-sm font-medium text-gray-400 mb-1">
                                                    Verification Code sent to
                                                </label>
                                                <p className="text-white font-bold tracking-wider">+91 {phoneNumber}</p>
                                            </div>
                                            <div className="flex justify-between gap-3 my-4">
                                                {otp.map((digit, index) => (
                                                    <input
                                                        key={index}
                                                        id={`otp-${index}`}
                                                        type="text"
                                                        maxLength={1}
                                                        value={digit}
                                                        onChange={(e) => handleOtpChange(index, e.target.value)}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Backspace' && !digit && index > 0) {
                                                                document.getElementById(`otp-${index - 1}`).focus();
                                                            }
                                                        }}
                                                        className="w-12 h-14 bg-[#0A0A0F] border border-gray-700 rounded-xl text-center text-2xl text-white font-bold focus:outline-none focus:border-[#FF6B2B] focus:bg-[#FF6B2B]/10 focus:shadow-[0_0_15px_rgba(255,107,43,0.2)] transition-all"
                                                    />
                                                ))}
                                            </div>
                                            <motion.button
                                                whileHover={{ scale: 1.03 }}
                                                whileTap={{ scale: 0.97 }}
                                                type="submit"
                                                className="w-full bg-gradient-to-r from-[#FF6B2B] to-orange-500 hover:from-orange-500 hover:to-orange-600 text-white font-bold py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(255,107,43,0.3)] text-lg"
                                            >
                                                Verify & Continue
                                            </motion.button>
                                        </form>
                                    )}
                                </motion.div>
                            )}
                        </motion.div>
                    </div>
                )}
            </motion.div>
        </div>
    );
};

export default Login;
