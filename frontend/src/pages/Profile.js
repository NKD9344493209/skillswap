import { useState, useEffect, useCallback } from 'react';
import API, { errorMessage } from '../api';
import Navbar from '../components/Navbar';
import { Loading, ErrorState } from '../components/ui/PageState';
import { Stars } from '../components/ui/Stars';
import { useToast } from '../components/ui/Toast';

function Profile() {
  const [user, setUser] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [skillsOffered, setSkillsOffered] = useState('');
  const [skillsWanted, setSkillsWanted] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const load = useCallback(() => {
    setError('');
    API.get('/users/me').then(async (res) => {
      setUser(res.data);
      setHeadline(res.data.headline || '');
      setBio(res.data.bio || '');
      setSkillsOffered(res.data.skillsOffered.join(', '));
      setSkillsWanted(res.data.skillsWanted.join(', '));
      try {
        const r = await API.get(`/ratings/${res.data._id}`);
        setReviews(r.data.reviews);
      } catch { /* reviews are optional */ }
    }).catch((err) => setError(errorMessage(err, 'Could not load your profile')));
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await API.put('/users/me', {
        headline,
        bio,
        skillsOffered: skillsOffered.split(',').map(s => s.trim()).filter(Boolean),
        skillsWanted: skillsWanted.split(',').map(s => s.trim()).filter(Boolean)
      });
      setUser(res.data);
      setSkillsOffered(res.data.skillsOffered.join(', '));
      setSkillsWanted(res.data.skillsWanted.join(', '));
      toast.success('Profile updated ✓');
    } catch (err) {
      toast.error(errorMessage(err, 'Could not save your profile'));
    } finally {
      setSaving(false);
    }
  }

  if (error) return <div><Navbar /><ErrorState message={error} onRetry={load} /></div>;
  if (!user) return <div><Navbar /><Loading text="Loading your profile…" /></div>;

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
              <span><Stars rating={user.rating} count={user.ratingCount} size="md" /></span>
            </div>
          </div>
        </div>

        <div className="card mt">
          <h3>Edit profile</h3>
          <p className="sub">Your skills drive matching — keep them up to date.</p>
          <form onSubmit={handleSave} className="profile-form">
            <label htmlFor="pf-headline">Headline (like LinkedIn)</label>
            <input id="pf-headline" value={headline} maxLength={120} onChange={(e) => setHeadline(e.target.value)}
              placeholder="CS Student · React Developer · Guitar Learner" />

            <label htmlFor="pf-bio">About</label>
            <textarea id="pf-bio" rows="3" value={bio} maxLength={500} onChange={(e) => setBio(e.target.value)}
              placeholder="Tell others about yourself" />

            <label htmlFor="pf-teach">Skills I can teach (comma separated)</label>
            <input id="pf-teach" value={skillsOffered} onChange={(e) => setSkillsOffered(e.target.value)}
              placeholder="React, Guitar, Public speaking" />

            <label htmlFor="pf-learn">Skills I want to learn (comma separated)</label>
            <input id="pf-learn" value={skillsWanted} onChange={(e) => setSkillsWanted(e.target.value)}
              placeholder="Python, Photography" />

            <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save Profile'}</button>
          </form>

          <div className="skill-preview">
            <div>
              <h4>I teach</h4>
              {user.skillsOffered.length === 0 && <span className="sub small">Nothing yet</span>}
              {user.skillsOffered.map((s, i) => <span key={i} className="tag teach">{s}</span>)}
            </div>
            <div>
              <h4>I want to learn</h4>
              {user.skillsWanted.length === 0 && <span className="sub small">Nothing yet</span>}
              {user.skillsWanted.map((s, i) => <span key={i} className="tag learn">{s}</span>)}
            </div>
          </div>
        </div>

        <div className="card mt">
          <h3>Ratings received</h3>
          <p className="sub">What swap partners said after a session</p>
          {reviews.length === 0 && <p className="empty">No ratings yet — they appear here after partners rate a session with you.</p>}
          {reviews.map((r) => (
            <div className="review" key={r._id}>
              <div className="avatar">{r.fromUser?.name?.charAt(0) || '?'}</div>
              <div>
                <b>{r.fromUser?.name || 'Member'}</b> <span className="stars sm">{'★'.repeat(r.stars)}<span className="muted">{'★'.repeat(5 - r.stars)}</span></span>
                {r.comment && <p className="sub small">{r.comment}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Profile;
