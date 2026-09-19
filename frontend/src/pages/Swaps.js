import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import API, { errorMessage } from '../api';
import Navbar from '../components/Navbar';
import { Loading, ErrorState } from '../components/ui/PageState';
import { useToast } from '../components/ui/Toast';

function Swaps() {
  const [data, setData] = useState(null);        // { sent, received } or null while loading
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const toast = useToast();

  const loadSwaps = useCallback(() => {
    setError('');
    API.get('/swaps')
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err, 'Could not load your requests')));
  }, []);

  useEffect(() => { loadSwaps(); }, [loadSwaps]);

  async function respond(id, status) {
    setBusyId(id);
    try {
      await API.put(`/swaps/${id}`, { status });
      toast.success(status === 'accepted' ? 'Swap accepted 🎉 — say hi in Messages' : 'Request declined');
      loadSwaps();   // refresh the lists
    } catch (err) {
      toast.error(errorMessage(err, 'Could not update the request'));
    } finally {
      setBusyId(null);
    }
  }

  function badge(status) {
    return <span className={`status ${status}`}>{status}</span>;
  }

  if (error) return <div><Navbar /><ErrorState message={error} onRetry={loadSwaps} /></div>;
  if (!data) return <div><Navbar /><Loading text="Loading your requests…" /></div>;

  const { sent, received } = data;

  return (
    <div>
      <Navbar />
      <div className="page wide">
        <div className="page-head">
          <h2 className="page-title">My Swap Requests</h2>
          <p className="sub">Accept a request to start a swap, or track the ones you've sent.</p>
        </div>

        <div className="card">
          <h3>Received</h3>
          <p className="sub">Requests from people who want to learn from you</p>
          {received.length === 0 && <p className="empty">No requests received yet.</p>}
          {received.map((s) => (
            <div className="swap-row" key={s._id}>
              <p>
                <b>{s.fromUser?.name}</b> offers to teach <b>{s.skillOffered}</b> and
                wants to learn <b>{s.skillWanted}</b> {badge(s.status)}
              </p>
              {s.status === 'pending' && (
                <div className="swap-actions">
                  <button className="accept" disabled={busyId === s._id} onClick={() => respond(s._id, 'accepted')}>Accept</button>
                  <button className="reject" disabled={busyId === s._id} onClick={() => respond(s._id, 'rejected')}>Reject</button>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="card mt">
          <h3>Sent</h3>
          <p className="sub">Requests you've made to others</p>
          {sent.length === 0 && <p className="empty">You haven't sent any requests. <Link to="/browse">Browse people →</Link></p>}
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
