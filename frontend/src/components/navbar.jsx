import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Hide Navbar on Login Page
  if (location.pathname === '/') {
    return null;
  }

  const handleLogout = () => {
    // Clear any stored tokens here if you have them
    navigate('/');
  };

  return (
    <nav className="navbar">
      {/* Brand / Logo */}
      <Link to="/" className="nav-brand">
        <span>🎓 ExamPortal</span>
      </Link>

      {/* Links */}
      <div className="nav-links">
        <Link 
          to="/student" 
          className={`nav-link ${location.pathname === '/student' ? 'active' : ''}`}
        >
          Student
        </Link>
        
        <Link 
          to="/proctor" 
          className={`nav-link ${location.pathname === '/proctor' ? 'active' : ''}`}
        >
          Proctor
        </Link>

        {/* Logout Button */}
        <button onClick={handleLogout} className="logout-btn">
          Sign Out
        </button>
      </div>
    </nav>
  );
};

export default Navbar;