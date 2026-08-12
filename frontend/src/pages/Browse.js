import { useState, useEffect } from 'react';
import API from '../api';
import Navbar from '../components/Navbar';

function Browse() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');

  // load all users on page open
  useEffect(() => {
    loadUsers();
  }, []);

  function loadUsers() {
    API.get('/users').then((res) => setUsers(res.data));
  }

  function handleSearch(e) {
    e.preventDefault();
    if (search.trim() === '') return loadUsers();
    API.get(`/users/search?skill=${search}`).then((res) => setUsers(res.data));
  }

  async function sendSwap(toUser, theirSkill) {
    const mySkill = prompt(`You want to learn "${theirSkill}".\nWhich of YOUR skills will you teach in return?`);
    if (!mySkill) return;
    try {
      await API.post('/swaps', {
        toUser,
        skillOffered: mySkill,
        skillWanted: theirSkill
      });
      setMessage('Swap request sent ✓');
      setTimeout(() => setMessage(''), 3000);
    } catch {
      setMessage('Failed to send request');
    }
  }

  return (
    <div>
      <Navbar />
      <div className="page wide">
        <h2 className="page-title">Find a Swap Partner</h2>
        {message && <p className="success center">{message}</p>}

        <form className="search-bar" onSubmit={handleSearch}>
          <input placeholder="Search by skill (e.g. Guitar)"
            value={search} onChange={(e) => setSearch(e.target.value)} />
          <button type="submit">Search</button>
        </form>

        <div className="user-grid">
          {users.length === 0 && <p>No users found.</p>}
          {users.map((u) => (
            <div className="card user-card" key={u._id}>
              <h3>{u.name}</h3>
              <p className="sub">{u.bio || 'No bio yet'}</p>
              <h4>Teaches:</h4>
              <div>
                {u.skillsOffered.length === 0 && <span className="sub">Nothing listed</span>}
                {u.skillsOffered.map((s, i) => (
                  <button key={i} className="tag teach clickable"
                    onClick={() => sendSwap(u._id, s)}>
                    {s} — request swap
                  </button>
                ))}
              </div>
              <h4>Wants to learn:</h4>
              <div>
                {u.skillsWanted.map((s, i) => <span key={i} className="tag learn">{s}</span>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Browse;