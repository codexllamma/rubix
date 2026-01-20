import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// 1. Import the UserProvider (Global State)
import { UserProvider } from './context/UserContext'; 

import LandingPage from './pages/Landingpage';
import Login from './pages/Login';
import Student from './pages/Student'; 
import Proctor from './pages/Proctor';
import Dashboard from './pages/Dashboard';
import TestingRules from './pages/testingRules';
import Exam from './pages/Exam'; 
import ProfileSettings from './pages/ProfileSetting'; 

// --- 2. IMPORT THE NEW PAGES ---
import ExamResults from './pages/ExamResults_Dashboard';
import ExamHistory from './pages/ExamHistory';

function App() {
  return (
    // 3. Wrap everything in UserProvider
    <UserProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/testingRules" element={<TestingRules />} />
          <Route path="/student" element={<Student />} /> 
          <Route path="/exam-paper" element={<Exam />} />
          <Route path="/proctor" element={<Proctor />} />

          {/* Settings Route */}
          <Route path="/settings" element={<ProfileSettings />} />

          {/* --- 4. NEW ROUTES LINKED TO SIDEBAR --- */}
          {/* These paths match the 'href' in your DashboardSidebar navItems */}
          <Route path="/results" element={<ExamResults />} />
          <Route path="/history" element={<ExamHistory />} />
          
        </Routes>
      </Router>
    </UserProvider>
  );
}

export default App;