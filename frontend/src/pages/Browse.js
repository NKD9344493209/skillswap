import { useState, useEffect, useCallback } from 'react';
import API, { errorMessage } from '../api';
import Navbar from '../components/Navbar';
import Modal from '../components/ui/Modal';
import { Loading, ErrorState } from '../components/ui/PageState';
import { Stars } from '../components/ui/Stars';
import { useToast } from '../components/ui/Toast';

function Browse() {
  const [users, setUsers] = useState(null);      // null = loading
  const [me, setMe] = useState(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [swap, setSwap] = useState(null);        // { user, theirSkill } while the dialog is open
  const [mySkill, setMySkill] = useState('');
  const [sending, setSending] = useState(false);
  const toast = useToast();

  const loadUsers = useCallback(() => {
    setError('');
    Promise.all([API.get('/users'), API.get('/users/me')])
      .then(([u, m]) => { setUsers(u.data); setMe(m.data); })
      .catch((err) => setError(errorMessage(err, 'Could not load users')));
  }, []);

  // load all users on page open
  useEffect(() => { loadUsers(); }, [loadUsers]);

  function handleSearch(e) {
    e.preventDefault();
    if (search.trim() === '') return loadUsers();
    setUsers(null);
    API.get(`/users/search?skill=${encodeURIComponent(search.trim())}`)
      .then((res) => setUsers(res.data))
      .catch((err) => setError(errorMessage(err, 'Search failed')));
  }

  // open the "request swap" dialog for one of their skills
  function openSwap(user, theirSkill) {
    setSwap({ user, theirSkill });
    setMySkill(me?.skillsOffered[0] || '');
  }

  async function sendSwap(e) {
    e.preventDefault();
    if (!mySkill.trim()) return;
    setSending(true);
    try {
      await API.post('/swaps', {
        toUser: swap.user._id,
        skillOffered: mySkill.trim(),
        skillWanted: swap.theirSkill
      });
      toast.success(`Swap request sent to ${swap.user.name} ✓`);
      setSwap(null);
    } catch (err) {
      toast.error(errorMessage(err, 'Failed to send request'));
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <Navbar />
      <div className="page wide">
        <div className="page-head">
          <h2 className="page-title">Find a Swap Partner</h2>
          <p className="sub">Click a skill someone teaches to request a swap.</p>
        </div>

        <form className="search-bar" onSubmit={handleSearch}>
          <input placeholder="Search by skill (e.g. Guitar)" aria-label="Search by skill"
            value={search} onChange={(e) => setSearch(e.target.value)} />
          <button type="submit">Search</button>
        </form>

        {error && <ErrorState message={error} onRetry={loadUsers} />}
        {!error && users === null && <Loading text="Loading people…" />}

        {users && (
          <div className="user-grid">
            {users.length === 0 && <p className="empty">No one teaches that yet. Try another skill.</p>}
            {users.map((u) => (
              <div className="card user-card" key={u._id}>
                <div className="user-head">
                  <div className="avatar">{u.name.charAt(0)}</div>
                  <div>
                    <h3>{u.name}</h3>
                    <Stars rating={u.rating} count={u.ratingCount} />
                  </div>
                </div>
                {u.headline && <p className="user-headline">{u.headline}</p>}
                <p className="sub">{u.bio || 'No bio yet'}</p>
                <h4>Teaches</h4>
                <div>
                  {u.skillsOffered.length === 0 && <span className="sub small">Nothing listed</span>}
                  {u.skillsOffered.map((s, i) => (
                    <button key={i} className="tag teach clickable" title={`Request to learn ${s}`}
                      onClick={() => openSwap(u, s)}>
                      {s} <span className="tag-arrow">↗</span>
                    </button>
                  ))}
                </div>
                <h4>Wants to learn</h4>
                <div>
                  {u.skillsWanted.length === 0 && <span className="sub small">Nothing listed</span>}
                  {u.skillsWanted.map((s, i) => <span key={i} className="tag learn">{s}</span>)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {swap && (
        <Modal title="Request a swap" onClose={() => setSwap(null)}>
          <form onSubmit={sendSwap} className="modal-form">
            <p>You want to learn <b>{swap.theirSkill}</b> from <b>{swap.user.name}</b>. Which of your skills will you teach in return?</p>
            {me?.skillsOffered.length > 0 && (
              <div className="chip-choice" role="radiogroup" aria-label="Your skills">
                {me.skillsOffered.map((s) => (
                  <button type="button" key={s} role="radio" aria-checked={mySkill === s}
                    className={`tag teach clickable ${mySkill === s ? 'selected' : ''}`}
                    onClick={() => setMySkill(s)}>{s}</button>
                ))}
              </div>
            )}
            <label htmlFor="my-skill">Or type a skill</label>
            <input id="my-skill" value={mySkill} onChange={(e) => setMySkill(e.target.value)}
              placeholder="e.g. Python" maxLength={40} required />
            <div className="row-btns end">
              <button type="button" className="btn ghost" onClick={() => setSwap(null)}>Cancel</button>
              <button type="submit" className="btn" disabled={sending || !mySkill.trim()}>{sending ? 'Sending…' : 'Send request'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default Browse;
