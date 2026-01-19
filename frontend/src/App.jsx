import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/Landingpage'; // <--- Import your new Landing Page
import Student from './pages/Student';
import Proctor from './pages/Proctor';
import Exam from './pages/Exam';
import Dashboard from './pages/Dashboard';
import TestingRules from './pages/testingRules';

function App() {
  return (
    <Router>
      <Routes>
        {/* 1. The Entry Point is now the Landing Page (Vault Animation) */}
        <Route path="/" element={<LandingPage />} />

        {/* 2. Protected Routes (Accessed after successful login) */}
        <Route path="/student" element={<Student />} />
        <Route path="/proctor" element={<Proctor />} />
        <Route path='/dashboard' element={<Dashboard />} />
        <Route path="/exam" element={<Exam/>}></Route>
        <Route path="/testingRules" element={<TestingRules/>}></Route>
      </Routes>
    </Router>
  );
}

export default App;