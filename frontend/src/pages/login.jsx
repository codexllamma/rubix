import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Tilt from 'react-parallax-tilt'; // For the 3D hover effect
import { motion } from 'framer-motion'; // For the entry animation

const LoginPage = () => {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Handle Input
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  // Handle Submit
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
      // Fake API Delay
      await new Promise((resolve) => setTimeout(resolve, 800));

      // Redirect Logic
      const email = formData.email.toLowerCase();
      if (email.includes('student')) {
        navigate('/student');
      } else if (email.includes('proctor')) {
        navigate('/proctor');
      } else {
        navigate('/student'); // Default
      }
    } catch (err) {
      setError('Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // 1. Container: 3D Perspective + Animated Gradient Background
    <div className="min-h-screen w-full flex items-center justify-center font-sans p-4 relative overflow-hidden bg-gray-900">
      
      {/* Moving Gradient Background Blob */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-purple-600/30 rounded-full blur-[100px] animate-pulse-slow" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-blue-600/30 rounded-full blur-[100px] animate-pulse-slow delay-1000" />

      {/* 2. Framer Motion Entry Animation */}
      <motion.div
        initial={{ opacity: 0, y: 30, rotateX: 10 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.8, type: 'spring' }}
        className="w-full max-w-[400px] z-10"
      >
        {/* 3. React Parallax Tilt Wrapper - MORE SUBTLE */}
        <Tilt 
          tiltMaxAngleX={2.5}  // Reduced from 5 to 2.5 degrees for subtlety
          tiltMaxAngleY={2.5}  
          perspective={2500}   // Increased perspective makes the tilt feel "farther away"
          scale={1.0}          // Removed scaling to keep it grounded
          transitionSpeed={2000} // Slower transition for a heavier feel
          className="preserve-3d"
        >
          {/* Card: Glassmorphism Style */}
          <div className="bg-white/90 backdrop-blur-xl w-full p-10 rounded-2xl shadow-2xl border border-white/20">
            
            {/* Header & Logo */}
            <div className="text-center mb-8">
              <div className="inline-block p-3 rounded-full bg-blue-50 mb-4 shadow-inner">
                <span className="text-3xl">🛡️</span>
              </div>
              <h2 className="text-[26px] font-extrabold text-gray-900 mb-2 tracking-tight">RubixAI Portal</h2>
              <p className="text-sm text-gray-500">Secure access for students & proctors.</p>
            </div>

            {/* Error Message */}
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm mb-6 border border-red-100 text-center font-medium"
              >
                {error}
              </motion.div>
            )}

            <form onSubmit={handleSubmit}>
              
              {/* Email Input */}
              <div className="mb-5 group">
                <label htmlFor="email" className="block mb-2 text-xs font-bold uppercase text-gray-500 tracking-wider">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="w-full p-3.5 border border-gray-200 rounded-xl text-gray-900 bg-gray-50/50 text-sm outline-none transition-all duration-300 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 hover:border-blue-300"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@university.edu"
                  autoComplete="email"
                />
              </div>

              {/* Password Input */}
              <div className="mb-8">
                <label htmlFor="password" className="block mb-2 text-xs font-bold uppercase text-gray-500 tracking-wider">
                  Password
                </label>
                <div className="relative group">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    className="w-full p-3.5 border border-gray-200 rounded-xl text-gray-900 bg-gray-50/50 text-sm outline-none transition-all duration-300 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 hover:border-blue-300"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-xs font-bold text-gray-400 hover:text-blue-600 transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? 'HIDE' : 'SHOW'}
                  </button>
                </div>
              </div>

              {/* Submit Button with 3D press effect */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-base font-bold shadow-lg shadow-blue-500/30 transition-all hover:shadow-blue-500/50 disabled:opacity-70 disabled:cursor-not-allowed"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Verifying...
                  </span>
                ) : 'Sign In'}
              </motion.button>
            </form>
          </div>
        </Tilt>
      </motion.div>
    </div>
  );
};

export default LoginPage;