import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/Landingpage';
import Login from './pages/Login';
import Student from './pages/Student'; 
import Proctor from './pages/Proctor';
import Dashboard from './pages/Dashboard';
import TestingRules from './pages/testingRules';
import Exam from './pages/Exam'; 
// 1. IMPORT THE NEW PAGE
import ProfileSettings from './pages/ProfileSetting'; 

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        
        {/* Step 1: Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* Step 2: Testing Rules (Pre-check) */}
        <Route path="/testingRules" element={<TestingRules />} />
        
        {/* Step 3: Student (Monitoring Lobby) */}
        {/* Note: In TestingRules.jsx, we navigate to "/exam" which loads Student */}
        <Route path="/student" element={<Student />} /> 
        
        {/* Step 4: The Actual Exam Paper (Questions) */}
        <Route path="/exam-paper" element={<Exam />} />
        
        <Route path="/proctor" element={<Proctor />} />

        {/* 2. profile setting from dashboard */}
        <Route path="/settings" element={<ProfileSettings />} />
      </Routes>
    </Router>
  );
}

export default App;