import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/navbar'; // Import the new component
import Student from './pages/Student';
import { Link } from 'react-router-dom';
import Proctor from './pages/Proctor';
import LoginPage from './pages/login';
import Exam from './pages/Exam';

function App() {
  return (
    <Router>
       {/* Simple Navigation for the demo */}
      <nav style={{ padding: '10px', background: '#eee' }}>
        <Link to="/student" style={{ marginRight: '20px' }}>Student View</Link>
        <Link to="/proctor">Proctor View</Link>
        <Link to="/exam" style={{ marginLeft: '20px' }}>Exam </Link>
      </nav>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/student" element={<Student />} />
        <Route path="/proctor" element={<Proctor />} />
        <Route path="/exam" element={<Exam/>}></Route>
      </Routes>
    </Router>
  );
}

export default App;