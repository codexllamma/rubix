import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/Landingpage';
import Login from './pages/Login';
import Student from './pages/Student'; // This is the Monitoring/Lobby page
import Proctor from './pages/Proctor';
import Dashboard from './pages/Dashboard';
import TestingRules from './pages/testingRules';
import Exam from './pages/Exam'; // <--- 1. IMPORT YOUR NEW EXAM COMPONENT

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
        {/* Note: In Student.jsx, we navigate to "/exam-paper" which loads Exam */}
        <Route path="/exam-paper" element={<Exam />} />
        
        <Route path="/proctor" element={<Proctor />} />
      </Routes>
    </Router>
  );
}

export default App;