import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Tilt from 'react-parallax-tilt';
import { motion } from 'framer-motion';

const LoginPage = () => {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      setIsLoading(false);
      return;
    }

    try {
      await new Promise((resolve) => setTimeout(resolve, 800));
      const email = formData.email.toLowerCase();
      if (email.includes('student')) navigate('/student');
      else if (email.includes('proctor')) navigate('/proctor');
      else navigate('/student');
    } catch (err) {
      setError('Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // 1. MAIN CONTAINER
    <div className="min-h-screen w-full flex items-center justify-center font-sans p-4 relative bg-slate-200 overflow-hidden">
      
      {/* 2. BACKGROUND LAYER (Strictly isolated behind content) */}
      <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden">
        {/* Top Left Blob - Blue */}
        <div className="absolute top-[-10%] left-[-10%] w-[800px] h-[800px] bg-blue-400/20 rounded-full blur-[120px] mix-blend-multiply animate-pulse-slow" />
        
        {/* Bottom Right Blob - Indigo */}
        <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-indigo-400/20 rounded-full blur-[100px] mix-blend-multiply animate-pulse-slow delay-1000" />
        
        {/* Removed the center white blob because it was causing the "fog/blur" effect over the card */}
      </div>

      {/* 3. CONTENT LAYER (Strictly on top) */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
        className="relative z-50 w-full max-w-[420px]" 
      >
        <Tilt 
          tiltMaxAngleX={3} 
          tiltMaxAngleY={3} 
          perspective={1000} 
          transitionSpeed={1500}
          scale={1.02}
          className="preserve-3d"
        >
          <div className={`
            relative p-10 rounded-[35px] overflow-hidden
            /* GLASS MATERIAL */
            bg-white/40 backdrop-blur-[20px]
            /* BORDER */
            border border-white/60
            /* SHADOW */
            shadow-[0_20px_40px_-10px_rgba(0,0,0,0.15)]
          `}>
            
            {/* Glossy Sheen Overlay */}
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/60 via-transparent to-transparent pointer-events-none" />

            {/* Header */}
            <div className="text-center mb-8 relative z-20">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-white/70 border border-white shadow-sm mb-5 backdrop-blur-xl">
                <span className="text-4xl drop-shadow-sm">🛡️</span>
              </div>
              <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">
                Rubix<span className="text-blue-600">AI</span>
              </h2>
              <p className="text-slate-500 font-medium text-sm mt-2">Secure Examination Portal</p>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm mb-6 text-center font-medium"
              >
                {error}
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="relative z-20 space-y-5">
              
              {/* INPUTS - High Contrast for Readability */}
              <div className="space-y-1.5 group">
                <label className="text-[11px] font-bold text-slate-500 ml-4 uppercase tracking-widest">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    name="email"
                    className="
                      w-full px-5 py-4 rounded-2xl text-slate-900 text-[15px] font-medium outline-none transition-all duration-200
                      bg-white/60 border border-white/50
                      hover:bg-white/90 hover:border-white
                      focus:bg-white focus:border-blue-500/50 focus:shadow-[0_4px_20px_rgba(59,130,246,0.1)]
                      placeholder:text-slate-400
                    "
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@university.edu"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="space-y-1.5 group">
                <label className="text-[11px] font-bold text-slate-500 ml-4 uppercase tracking-widest">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    className="
                      w-full px-5 py-4 rounded-2xl text-slate-900 text-[15px] font-medium outline-none transition-all duration-200
                      bg-white/60 border border-white/50
                      hover:bg-white/90 hover:border-white
                      focus:bg-white focus:border-blue-500/50 focus:shadow-[0_4px_20px_rgba(59,130,246,0.1)]
                      placeholder:text-slate-400
                    "
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-blue-600 transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? 'HIDE' : 'SHOW'}
                  </button>
                </div>
              </div>

              {/* BUTTON */}
              <div className="pt-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isLoading}
                  className={`
                    w-full py-4 rounded-2xl text-[15px] font-bold text-white shadow-lg shadow-blue-500/20 relative overflow-hidden
                    bg-gradient-to-r from-blue-600 to-indigo-600
                    transition-all duration-300 border-t border-white/20
                    ${isLoading ? 'opacity-70 cursor-wait' : 'hover:shadow-blue-500/40 hover:brightness-110'}
                  `}
                >
                  {isLoading ? 'Verifying Credentials...' : 'Sign In'}
                </motion.button>
              </div>

              {/* FOOTER */}
              <div className="text-center">
                <a href="#" className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors duration-300">
                  Forgot Password?
                </a>
              </div>

            </form>
          </div>
        </Tilt>
      </motion.div>
    </div>
  );
};

export default LoginPage;