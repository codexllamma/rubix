import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Tilt from 'react-parallax-tilt';
import { motion, useMotionValue, useSpring, useMotionTemplate, useAnimation } from 'framer-motion'; // 1. Import useAnimation
import SmokeLogo from '../components/ui/SmokeLogo';

const Login = () => {
  const navigate = useNavigate();
  const cardRef = useRef(null);

  // Animation Controls for the Shake Effect
  const emailControls = useAnimation(); // 2. Create control for email
  const passwordControls = useAnimation(); // 3. Create control for password
  
  // Motion Values for Mouse Position
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 20, stiffness: 150 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const background = useMotionTemplate`
    radial-gradient(
      600px circle at ${smoothX}px ${smoothY}px,
      rgba(59, 130, 246, 0.15),
      transparent 80%
    )
  `;

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const { left, top } = cardRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - left);
    mouseY.set(e.clientY - top);
  };

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Entrance Animations
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 2.5 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20, filter: 'blur(10px)' },
    visible: { 
      opacity: 1, y: 0, filter: 'blur(0px)',
      transition: { duration: 0.8, ease: "easeOut" }
    }
  };

  // 4. Define the Shake Sequence
  const shakeSequence = async (control) => {
    await control.start({
      x: [0, -10, 10, -10, 10, 0], // Shakes left and right
      borderColor: ['rgba(255, 255, 255, 0.5)', '#ef4444', 'rgba(255, 255, 255, 0.5)'], // Flashes Red
      transition: { duration: 0.4 }
    });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // 5. Check fields and trigger specific animations
    let hasError = false;

    if (!formData.email) {
      shakeSequence(emailControls);
      hasError = true;
    }
    
    if (!formData.password) {
      shakeSequence(passwordControls);
      hasError = true;
    }

    if (hasError) {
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
      // Optional: Shake both if login fails
      shakeSequence(emailControls);
      shakeSequence(passwordControls);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }} 
      transition={{ duration: 0.8 }}
      className="relative z-50 w-full max-w-[420px]" 
    >
      <Tilt 
        tiltMaxAngleX={2} 
        tiltMaxAngleY={2} 
        perspective={1000} 
        transitionSpeed={1500}
        className="preserve-3d"
      >
        <div 
          ref={cardRef}
          onMouseMove={handleMouseMove}
          className="group relative p-10 rounded-[35px] overflow-hidden bg-white/30 backdrop-blur-[40px] border border-white/60 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.15)]"
        >
          {/* Gaze Glow */}
          <motion.div
            className="pointer-events-none absolute -inset-px z-10 opacity-0 transition duration-300 group-hover:opacity-100"
            style={{ background }}
          />
          
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/40 via-transparent to-transparent pointer-events-none" />

          {/* Logo Section */}
          <div className="text-center mb-8 relative z-20">
            <SmokeLogo />
          </div>

          {/* Form Elements */}
          <motion.form 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            onSubmit={handleSubmit} 
            className="relative z-20 space-y-5"
          >
            {/* Email Input */}
            <motion.div variants={itemVariants} className="space-y-1.5 group/input">
              <label className="text-[11px] font-bold text-slate-500 ml-4 uppercase tracking-widest">Email Address</label>
              {/* Changed to motion.input and added animate prop */}
              <motion.input
                animate={emailControls} // Attach control
                type="email"
                name="email"
                className="w-full px-5 py-4 rounded-2xl text-slate-900 text-[15px] font-medium outline-none transition-all duration-300 bg-white/60 border border-white/50 hover:bg-white/90 focus:bg-white focus:border-blue-400/50"
                value={formData.email}
                onChange={handleChange}
                placeholder="name@university.edu"
              />
            </motion.div>

            {/* Password Input */}
            <motion.div variants={itemVariants} className="space-y-1.5 group/input">
              <label className="text-[11px] font-bold text-slate-500 ml-4 uppercase tracking-widest">Password</label>
              <div className="relative">
                {/* Changed to motion.input and added animate prop */}
                <motion.input
                  animate={passwordControls} // Attach control
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  className="w-full px-5 py-4 rounded-2xl text-slate-900 text-[15px] font-medium outline-none transition-all duration-300 bg-white/60 border border-white/50 hover:bg-white/90 focus:bg-white focus:border-blue-400/50"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-blue-600"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'HIDE' : 'SHOW'}
                </button>
              </div>
            </motion.div>

            {/* Submit Button */}
            <motion.div variants={itemVariants} className="pt-2">
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={isLoading}
                className="w-full py-4 rounded-2xl text-[15px] font-bold text-white shadow-lg bg-gradient-to-r from-blue-600 to-indigo-600 transition-all border-t border-white/20"
              >
                {isLoading ? 'Verifying...' : 'Sign In'}
              </motion.button>
            </motion.div>

            {/* Footer */}
            <motion.div variants={itemVariants} className="text-center">
              <a href="#" className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors">
                Forgot Password?
              </a>
            </motion.div>
          </motion.form>
        </div>
      </Tilt>
    </motion.div>
  );
};

export default Login;