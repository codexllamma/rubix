import { useState } from 'react';
import './App.css';

function App() {
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  const testApiConnection = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8000/api/test-connection');
      const data = await res.json();
      setResponse(data);
    } catch (error) {
      console.error("Connection failed:", error);
      setResponse({ status: "Error", message: "Could not reach the backend." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>Hackathon Prototype</h1>
      
      <button 
        onClick={testApiConnection}
        disabled={loading}
        style={buttonStyle}
      >
        {loading ? "Connecting..." : "Ping Backend"}
      </button>

      {response && (
        <div style={cardStyle}>
          <h3>Status: {response.status}</h3>
          <p>{response.message}</p>
        </div>
      )}
    </div>
  );
}

// Quick Inline Styles for Prototyping
const buttonStyle = {
  padding: '12px 24px',
  fontSize: '16px',
  backgroundColor: '#646cff',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  transition: 'background 0.3s'
};

const cardStyle = {
  marginTop: '20px',
  padding: '15px',
  border: '1px solid #ddd',
  borderRadius: '12px',
  backgroundColor: '#242424',
  color: '#fff'
};

export default App;