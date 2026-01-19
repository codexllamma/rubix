import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Student from './pages/Student';
import Proctor from './pages/Proctor';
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
         <Route path="/exam" element={<Exam />} />
        <Route path="/student" element={<Student />} />
        <Route path="/proctor" element={<Proctor />} />
      </Routes>
    </Router>
  );
}

export default App;