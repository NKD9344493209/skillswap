import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import API, { errorMessage } from '../api';
import Navbar from '../components/Navbar';
import { Loading, ErrorState } from '../components/ui/PageState';
import { Stars } from '../components/ui/Stars';

function Dashboard() {
  const [me, setMe] = useState(null);
  const [matches, setMatches] = useState([]);
  const [swaps, setSwaps] = useState({ sent: [], received: [] });
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    Promise.all([API.get('/users/me'), API.get('/users/matches'), API.get('/swaps')])
      .then(([u, m, s]) => { setMe(u.data); setMatches(m.data); setSwaps(s.data); })
      .catch((err) => setError(errorMessage(err, 'Could not load your dashboard')));
  }, []);

  useEffect(() => { load(); }, [load]);

  if (error) return <div><Navbar /><ErrorState message={error} onRetry={load} /></div>;
  if (!me) return <div><Navbar /><Loading text="Loading your dashboard…" /></div>;

  const pendingReceived = swaps.received.filter(s => s.status === 'pending').length;
  const accepted = [...swaps.sent, ...swaps.received].filter(s => s.status === 'accepted').length;
  const first = me.name.split(' ')[0];
  const noSkills = me.skillsOffered.length === 0 && me.skillsWanted.length === 0;

  return (
    <div>
      <Navbar />
      <div className="page wide">
        <div className="page-head">
          <h2 className="page-title">Welcome back, {first} 👋</h2>
          <p className="sub">Here's what's happening with your skill swaps.</p>
        </div>

        {noSkills && (
          <div className="banner">
            <b>Set up your profile to get matches.</b> Add the skills you can teach and the ones you want to learn —
            matching runs on those. <Link to="/profile">Go to profile →</Link>
          </div>
        )}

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
          <Link to="/swaps" className="stat-card highlight">
            <span className="stat-num">{pendingReceived}</span>
            <span className="stat-label">Pending requests</span>
          </Link>
          <div className="stat-card">
            <span className="stat-num">{accepted}</span>
            <span className="stat-label">Active swaps</span>
          </div>
        </div>

        {/* smart matches */}
        <div className="card mt">
          <h3>✨ Recommended swap partners</h3>
          <p className="sub">People who can teach what you want to learn</p>

          {matches.length === 0 && (
            <p className="empty">No matches yet — add more skills you want to learn in
              your <Link to="/profile">profile</Link>, or <Link to="/browse">browse everyone</Link>.</p>
          )}

          <div className="match-list">
            {matches.map((m) => (
              <div className="match-row" key={m.user._id}>
                <div className="avatar">{m.user.name.charAt(0)}</div>
                <div className="match-info">
                  <b>{m.user.name}</b>
                  {m.mutual && <span className="badge-mutual">Perfect match 🔁</span>}
                  <span className="inline-stars"><Stars rating={m.user.rating} count={m.user.ratingCount} /></span>
                  <p className="sub small">
                    Can teach you: {m.theyTeachMe.join(', ')}
                    {m.iTeachThem.length > 0 && <> · Wants your: {m.iTeachThem.join(', ')}</>}
                  </p>
                </div>
                <Link className="match-btn" to="/discover">Swipe</Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
