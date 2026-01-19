import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/navbar'; // Import the new component
import Student from './pages/Student';
import { Link } from 'react-router-dom';
import Proctor from './pages/Proctor';
import LoginPage from './pages/login';
import Exam from './pages/Exam';
import Dashboard from './pages/Dashboard';
import TestingRules from './pages/testingRules';

function App() {
  return (
    <Router>
       {/* Simple Navigation for the demo */}
      
      <Routes>
        <Route path="/" element={<LoginPage />} />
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