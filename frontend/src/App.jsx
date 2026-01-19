import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/navbar'; // Import the new component
import Student from './pages/Student';
import Proctor from './pages/Proctor';
import LoginPage from './pages/login';

function App() {
  return (
    <Router>
      {/* The Navbar handles its own visibility logic now */}
      <Navbar />

      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/student" element={<Student />} />
        <Route path="/proctor" element={<Proctor />} />
      </Routes>
    </Router>
  );
}

export default App;