import { useState, useEffect } from 'react';
import API from '../api';
import Navbar from '../components/Navbar';

function Profile() {
  const [user, setUser] = useState(null);
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [skillsOffered, setSkillsOffered] = useState('');
  const [skillsWanted, setSkillsWanted] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    API.get('/users/me').then((res) => {
      setUser(res.data);
      setHeadline(res.data.headline || '');
      setBio(res.data.bio);
      setSkillsOffered(res.data.skillsOffered.join(', '));
      setSkillsWanted(res.data.skillsWanted.join(', '));
    });
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    const res = await API.put('/users/me', {
      headline,
      bio,
      skillsOffered: skillsOffered.split(',').map(s => s.trim()).filter(Boolean),
      skillsWanted: skillsWanted.split(',').map(s => s.trim()).filter(Boolean)
    });
    setUser(res.data);
    setMessage('Profile updated ✓');
    setTimeout(() => setMessage(''), 3000);
  }

  if (!user) return <p style={{ padding: 40 }}>Loading...</p>;

  return (
    <div>
      <Navbar />
      <div className="page">
        {/* LinkedIn-style profile header */}
        <div className="card profile-header">
          <div className="cover"></div>
          <div className="profile-main">
            <div className="avatar big">{user.name.charAt(0)}</div>
            <h2>{user.name}</h2>
            <p className="headline-text">{user.headline || 'Add a headline below'}</p>
            <p className="sub">{user.email}</p>
            <div className="profile-stats">
              <span><b>{user.skillsOffered.length}</b> skills taught</span>
              <span><b>{user.skillsWanted.length}</b> learning</span>
              <span><b>⭐ {user.rating || 'New'}</b></span>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginTop: 20 }}>
          <h3>Edit profile</h3>
          {message && <p className="success">{message}</p>}
          <form onSubmit={handleSave} className="profile-form">
            <label>Headline (like LinkedIn)</label>
            <input value={headline} onChange={(e) => setHeadline(e.target.value)}
              placeholder="CS Student · React Developer · Guitar Learner" />

            <label>About</label>
            <textarea rows="3" value={bio} onChange={(e) => setBio(e.target.value)}
              placeholder="Tell others about yourself" />

            <label>Skills I can teach (comma separated)</label>
            <input value={skillsOffered} onChange={(e) => setSkillsOffered(e.target.value)} />

            <label>Skills I want to learn (comma separated)</label>
            <input value={skillsWanted} onChange={(e) => setSkillsWanted(e.target.value)} />

            <button type="submit">Save Profile</button>
          </form>

          <div className="skill-preview">
            <div>
              <h4>I teach:</h4>
              {user.skillsOffered.map((s, i) => <span key={i} className="tag teach">{s}</span>)}
            </div>
            <div>
              <h4>I want to learn:</h4>
              {user.skillsWanted.map((s, i) => <span key={i} className="tag learn">{s}</span>)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;