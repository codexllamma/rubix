import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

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
    // 1. Container: Centers everything, light gray bg
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-100 font-sans p-4">
      
      {/* 2. Card: White box with shadow */}
      <div className="bg-white w-full max-w-[400px] p-10 rounded-xl shadow-lg border border-gray-200">
        
        {/* 3. Header & Logo */}
        <div className="text-center mb-5">
          <h2 className="text-[26px] font-bold text-blue-900 mb-2">Welcome Back</h2>
          <p className="text-sm text-gray-500 mb-8">Please enter your details to sign in.</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 text-red-700 px-3 py-3 rounded-md text-sm mb-5 border border-red-200 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          
          {/* Email Input */}
          <div className="mb-5">
            <label htmlFor="email" className="block mb-2 text-sm font-medium text-gray-700">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              className="w-full p-3 border border-gray-300 rounded-lg text-black bg-gray-50 text-[15px] outline-none transition-all focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              autoComplete="email"
            />
          </div>

          {/* Password Input */}
          <div className="mb-5">
            <label htmlFor="password" className="block mb-2 text-sm font-medium text-gray-700">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                className="w-full p-3 border border-gray-300 rounded-lg text-black bg-gray-50 text-[15px] outline-none transition-all focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                autoComplete="current-password"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-500 hover:text-blue-900 tracking-wide"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'HIDE' : 'SHOW'}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg text-base font-semibold transition-opacity hover:opacity-90 disabled:bg-gray-400 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed mt-2"
            disabled={isLoading}
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>

          {/* Footer Link */}
          <div className="mt-6 text-center text-sm text-gray-500">
            Don't have an account?{' '}
            <a href="#" className="text-blue-600 font-semibold hover:underline">
              Sign up
            </a>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;