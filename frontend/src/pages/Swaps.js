import { useState, useEffect } from 'react';
import API from '../api';
import Navbar from '../components/Navbar';

function Swaps() {
  const [sent, setSent] = useState([]);
  const [received, setReceived] = useState([]);

  useEffect(() => {
    loadSwaps();
  }, []);

  function loadSwaps() {
    API.get('/swaps').then((res) => {
      setSent(res.data.sent);
      setReceived(res.data.received);
    });
  }

  async function respond(id, status) {
    await API.put(`/swaps/${id}`, { status });
    loadSwaps();   // refresh the lists
  }

  function badge(status) {
    return <span className={`status ${status}`}>{status}</span>;
  }

  return (
    <div>
      <Navbar />
      <div className="page wide">
        <h2 className="page-title">My Swap Requests</h2>

        <div className="card">
          <h3>Received</h3>
          {received.length === 0 && <p className="sub">No requests received yet.</p>}
          {received.map((s) => (
            <div className="swap-row" key={s._id}>
              <p>
                <b>{s.fromUser?.name}</b> offers to teach <b>{s.skillOffered}</b> and
                wants to learn <b>{s.skillWanted}</b> {badge(s.status)}
              </p>
              {s.status === 'pending' && (
                <div className="swap-actions">
                  <button className="accept" onClick={() => respond(s._id, 'accepted')}>Accept</button>
                  <button className="reject" onClick={() => respond(s._id, 'rejected')}>Reject</button>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="card" style={{ marginTop: 20 }}>
          <h3>Sent</h3>
          {sent.length === 0 && <p className="sub">You haven't sent any requests.</p>}
          {sent.map((s) => (
            <div className="swap-row" key={s._id}>
              <p>
                To <b>{s.toUser?.name}</b> — you teach <b>{s.skillOffered}</b>,
                you learn <b>{s.skillWanted}</b> {badge(s.status)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Swaps;