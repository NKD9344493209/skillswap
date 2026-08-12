import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';
import Navbar from '../components/Navbar';

function Dashboard() {
  const [me, setMe] = useState(null);
  const [matches, setMatches] = useState([]);
  const [swaps, setSwaps] = useState({ sent: [], received: [] });

  useEffect(() => {
    API.get('/users/me').then((res) => setMe(res.data));
    API.get('/users/matches').then((res) => setMatches(res.data));
    API.get('/swaps').then((res) => setSwaps(res.data));
  }, []);

  if (!me) return <p style={{ padding: 40 }}>Loading...</p>;

  const pendingReceived = swaps.received.filter(s => s.status === 'pending').length;
  const accepted = [...swaps.sent, ...swaps.received].filter(s => s.status === 'accepted').length;

  return (
    <div>
      <Navbar />
      <div className="page wide">
        <h2 className="page-title">Welcome back, {me.name.split(' ')[0]} 👋</h2>

        {/* stats row */}
        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-num">{me.skillsOffered.length}</span>
            <span className="stat-label">Skills I teach</span>
          </div>
          <div className="stat-card">
            <span className="stat-num">{me.skillsWanted.length}</span>
            <span className="stat-label">Skills I'm learning</span>
          </div>
          <div className="stat-card highlight">
            <span className="stat-num">{pendingReceived}</span>
            <span className="stat-label">Pending requests</span>
          </div>
          <div className="stat-card">
            <span className="stat-num">{accepted}</span>
            <span className="stat-label">Active swaps</span>
          </div>
        </div>

        {/* smart matches */}
        <div className="card" style={{ marginTop: 24 }}>
          <h3>✨ Recommended swap partners</h3>
          <p className="sub">People who can teach what you want to learn</p>

          {matches.length === 0 && (
            <p className="sub">No matches yet — add more skills you want to learn in
              your <Link to="/profile">profile</Link>.</p>
          )}

          <div className="match-list">
            {matches.map((m) => (
              <div className="match-row" key={m.user._id}>
                <div className="avatar">{m.user.name.charAt(0)}</div>
                <div className="match-info">
                  <b>{m.user.name}</b>
                  {m.mutual && <span className="badge-mutual">Perfect match 🔁</span>}
                  <p className="sub small">
                    Can teach you: {m.theyTeachMe.join(', ')}
                    {m.iTeachThem.length > 0 && <> · Wants your: {m.iTeachThem.join(', ')}</>}
                  </p>
                </div>
                <Link className="match-btn" to="/browse">View</Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;