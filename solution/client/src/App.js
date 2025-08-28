import React, { useEffect, useState } from 'react';
import './App.css';

const daysOfWeek = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
  { value: 7, label: 'Sunday' },
];

function App() {
  const [airports, setAirports] = useState([]);
  const [day, setDay] = useState('');
  const [origin, setOrigin] = useState('');
  const [dest, setDest] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/airports')
      .then(res => res.json())
      .then(data => setAirports(data))
      .catch(() => setAirports([]));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    const res = await fetch('/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        DayOfWeek: Number(day),
        OriginAirportID: Number(origin),
        DestAirportID: Number(dest)
      })
    });
    const data = await res.json();
    setResult(data);
    setLoading(false);
  };

  return (
    <div className="container">
      <h1 className="title">Flight Delay Predictor</h1>
      <form className="form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Day of Week</label>
          <select value={day} onChange={e => setDay(e.target.value)} required>
            <option value="">Select a day</option>
            {daysOfWeek.map(d => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label>Origin Airport</label>
          <select value={origin} onChange={e => setOrigin(e.target.value)} required>
            <option value="">Select origin</option>
            {airports.map(a => (
              <option key={a.AirportID} value={a.AirportID}>{a.Name}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label>Destination Airport</label>
          <select value={dest} onChange={e => setDest(e.target.value)} required>
            <option value="">Select destination</option>
            {airports.map(a => (
              <option key={a.AirportID} value={a.AirportID}>{a.Name}</option>
            ))}
          </select>
        </div>
        <button className="btn" type="submit" disabled={loading}>
          {loading ? 'Predicting...' : 'Predict'}
        </button>
      </form>
      {result && (
        <div className="result">
          {result.error ? (
            <p className="error">{result.error}</p>
          ) : (
            <>
              <p><strong>Delay Chance:</strong> {(result.delay_chance * 100).toFixed(2)}%</p>
              <p><strong>Model Confidence:</strong> {(result.confidence * 100).toFixed(2)}%</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
