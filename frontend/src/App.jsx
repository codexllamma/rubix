import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Student from './pages/Student';
import Proctor from './pages/Proctor';

function App() {
  return (
    <Router>
      {/* Simple Navigation for the demo */}
      <nav style={{ padding: '10px', background: '#eee' }}>
        <Link to="/student" style={{ marginRight: '20px' }}>Student View</Link>
        <Link to="/proctor">Proctor View</Link>
      </nav>

      <Routes>
        <Route path="/student" element={<Student />} />
        <Route path="/proctor" element={<Proctor />} />
      </Routes>
    </Router>
  );
}

export default App;