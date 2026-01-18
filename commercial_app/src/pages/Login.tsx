import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, ArrowLeft, Check } from 'lucide-react';
import { Button } from '../components/Button';

export const Login: React.FC = () => {
  const { login, register, error, isAuthenticated, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated && !authLoading) {
      navigate('/account');
    }
  }, [isAuthenticated, authLoading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
        if (isSignUp) {
            await register(name, email, password, mobile);
        } else {
            await login(email, password);
        }
        navigate('/account');
    } catch (err) {
        console.error("Auth failed");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-900 flex flex-col lg:flex-row relative overflow-hidden animate-in fade-in duration-700">
        
        {/* Minimal Header (Relative on Mobile, Absolute on Desktop) */}
        <div className="relative lg:absolute top-0 left-0 w-full p-6 z-50 flex justify-between items-center shrink-0">
            <h1 
                className="font-display text-2xl font-bold text-gold-foil cursor-pointer"
                onClick={() => navigate('/')}
            >
                RAIYNA
            </h1>
            <button 
                onClick={() => navigate('/')}
                className="text-gray-400 hover:text-white flex items-center gap-2 text-sm font-sans uppercase tracking-widest transition-colors"
            >
                <ArrowLeft size={16} /> Back to Home
            </button>
        </div>

        {/* Left: Editorial Image (Desktop) */}
        <div className="hidden lg:block w-1/2 relative overflow-hidden">
            <div className="absolute inset-0 bg-navy-900/20 z-10"></div>
            <img 
                src="https://picsum.photos/900/1200?random=login" 
                alt="RAIYNA Editorial" 
                className="w-full h-full object-cover opacity-90 scale-105 animate-[pulse_30s_ease-in-out_infinite]"
            />
            {/* Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-r from-navy-900/40 via-transparent to-navy-900/90 z-20"></div>
            
            {/* Particles (CSS Simulated) */}
            <div className="absolute inset-0 opacity-20 z-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#d4af37 1px, transparent 1px)', backgroundSize: '60px 60px' }}></div>

            <div className="absolute bottom-24 left-16 max-w-lg text-white z-30">
                <p className="font-serif italic text-3xl mb-6 text-gold-100 leading-snug">
                    "Elegance is not standing out, but being remembered."
                </p>
                <div className="w-16 h-0.5 bg-gold-400 mb-6"></div>
                <p className="text-sm font-light tracking-[0.2em] uppercase text-gray-300">Join the RAIYNA Society</p>
            </div>
        </div>

        {/* Right: Form Container */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12 relative flex-grow">
             
             {/* Background Glow for Mobile */}
             <div className="absolute top-[-20%] right-[-20%] w-[500px] h-[500px] bg-gold-500/10 rounded-full blur-[120px] lg:hidden"></div>

             {/* Glass Card */}
             <div className="w-full max-w-[500px] bg-white/5 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 lg:p-12 shadow-2xl relative z-10">
                
                {/* Header Text */}
                <div className="text-center mb-8">
                    <span className="text-gold-400 text-[10px] font-bold uppercase tracking-[0.25em] mb-4 block">
                        {isSignUp ? 'Begin Your Journey' : 'Welcome Back'}
                    </span>
                    <h2 className="font-display text-4xl text-white mb-3">
                        {isSignUp ? 'Create Account' : 'Sign In'}
                    </h2>
                    <p className="text-gray-400 font-light text-sm">
                        {isSignUp 
                            ? 'Experience the luxury of timeless sterling silver.' 
                            : 'Access orders, wishlist and personalized styling.'}
                    </p>
                </div>

                {/* Social Auth */}
                <div className="grid grid-cols-2 gap-4 mb-8">
                    <button className="flex items-center justify-center gap-3 bg-white text-navy-900 py-3 rounded-sm hover:bg-gray-100 transition-all duration-300 font-medium text-sm group">
                        <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="G" className="w-4 h-4 group-hover:scale-110 transition-transform" />
                        Google
                    </button>
                    <button className="flex items-center justify-center gap-3 bg-[#1877F2] text-white py-3 rounded-sm hover:bg-[#166fe5] hover:shadow-lg transition-all duration-300 font-medium text-sm group border border-transparent hover:border-gold-400/30">
                        <img src="https://www.svgrepo.com/show/475647/facebook-color.svg" alt="F" className="w-4 h-4 filter brightness-0 invert group-hover:scale-110 transition-transform" />
                        Facebook
                    </button>
                </div>

                <div className="relative flex py-4 items-center mb-6">
                    <div className="flex-grow border-t border-white/10"></div>
                    <span className="flex-shrink-0 mx-4 text-gray-500 text-[10px] uppercase tracking-widest">Or continue with email</span>
                    <div className="flex-grow border-t border-white/10"></div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    {isSignUp && (
                        <div className="space-y-4 animate-in slide-in-from-bottom-2 duration-300">
                             <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-gold-200 ml-1">Full Name</label>
                                <input 
                                    type="text" 
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="e.g. Aditi Sharma" 
                                    className="w-full bg-navy-800/50 border border-white/10 text-white px-4 py-3 rounded-sm focus:border-gold-400 focus:outline-none transition-colors placeholder-gray-600 focus:bg-navy-800"
                                />
                             </div>
                             <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-gold-200 ml-1">Mobile Number</label>
                                <input 
                                    type="tel" 
                                    required
                                    value={mobile}
                                    onChange={(e) => setMobile(e.target.value)}
                                    placeholder="+91 9876543210" 
                                    className="w-full bg-navy-800/50 border border-white/10 text-white px-4 py-3 rounded-sm focus:border-gold-400 focus:outline-none transition-colors placeholder-gray-600 focus:bg-navy-800"
                                />
                             </div>
                        </div>
                    )}

                    <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-gold-200 ml-1">Email Address</label>
                        <input 
                            type="email" 
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com" 
                            className="w-full bg-navy-800/50 border border-white/10 text-white px-4 py-3 rounded-sm focus:border-gold-400 focus:outline-none transition-colors placeholder-gray-600 focus:bg-navy-800"
                        />
                    </div>

                    <div className="space-y-1 relative">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-gold-200 ml-1">Password</label>
                        <div className="relative">
                            <input 
                                type={showPassword ? "text" : "password"} 
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••" 
                                className="w-full bg-navy-800/50 border border-white/10 text-white px-4 py-3 rounded-sm focus:border-gold-400 focus:outline-none transition-colors placeholder-gray-600 focus:bg-navy-800"
                            />
                            <button 
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gold-400 transition-colors"
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                        {isSignUp && (
                             <div className="flex gap-1 mt-2">
                                <div className="h-1 flex-1 bg-green-500/50 rounded-full"></div>
                                <div className="h-1 flex-1 bg-green-500/50 rounded-full"></div>
                                <div className="h-1 flex-1 bg-white/10 rounded-full"></div>
                             </div>
                        )}
                    </div>

                    {!isSignUp && (
                        <div className="flex justify-between items-center text-xs">
                            <label className="flex items-center gap-2 text-gray-400 cursor-pointer hover:text-white transition-colors select-none">
                                <input type="checkbox" className="rounded border-gray-600 bg-transparent text-gold-500 focus:ring-0 checked:bg-gold-500" />
                                Remember me
                            </label>
                            <a href="#" className="text-gold-400 hover:text-gold-200 transition-colors">Forgot password?</a>
                        </div>
                    )}
                    
                    {isSignUp && (
                        <label className="flex items-start gap-2 text-gray-400 text-xs cursor-pointer hover:text-white transition-colors select-none mt-2">
                            <input type="checkbox" className="mt-0.5 rounded border-gray-600 bg-transparent text-gold-500 focus:ring-0 checked:bg-gold-500" />
                            <span>Join the <span className="text-gold-400">RAIYNA Society</span> for exclusive offers & news.</span>
                        </label>
                    )}

                    <Button id="auth-submit-btn" disabled={loading} variant="gold" fullWidth className="py-4 text-xs mt-6 shadow-lg shadow-gold-500/20 disabled:opacity-70">
                        {loading ? 'Please Wait...' : (isSignUp ? 'Create Account' : 'Sign In')}
                    </Button>
                    {error && <p className="text-red-500 text-xs text-center mt-2">{error}</p>}
                </form>

                {/* Toggle Mode */}
                <div className="mt-8 text-center">
                    <p className="text-gray-400 text-sm">
                        {isSignUp ? "Already have an account?" : "New to RAIYNA?"}
                        <button 
                            onClick={() => { setIsSignUp(!isSignUp); setEmail(''); setPassword(''); }}
                            className="ml-2 text-white font-bold hover:text-gold-400 transition-colors underline decoration-gold-400/50 underline-offset-4"
                        >
                            {isSignUp ? 'Sign In' : 'Create Account'}
                        </button>
                    </p>
                </div>

                {/* Security Badge */}
                <div className="mt-10 pt-6 border-t border-white/5 flex justify-center items-center gap-3 text-[10px] text-gray-500 uppercase tracking-widest">
                    <div className="flex items-center gap-1">
                        <Lock size={10} /> Secure
                    </div>
                    <span className="text-gray-700">•</span>
                    <div className="flex items-center gap-1">
                        <Check size={10} /> Encrypted
                    </div>
                    <span className="text-gray-700">•</span>
                    <div className="flex items-center gap-1">
                        <Lock size={10} /> Private
                    </div>
                </div>

                <div className="mt-4 text-center">
                    <button onClick={() => navigate('/')} className="text-gray-600 hover:text-white text-[10px] uppercase tracking-widest transition-colors">
                        Continue as Guest
                    </button>
                </div>

             </div>
        </div>
    </div>
  );
};