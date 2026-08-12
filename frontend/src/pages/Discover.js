import { useState, useEffect } from 'react';
import API from '../api';
import Navbar from '../components/Navbar';

function Discover() {
  const [cards, setCards] = useState([]);
  const [index, setIndex] = useState(0);
  const [matchPopup, setMatchPopup] = useState(null);
  const [animation, setAnimation] = useState('');

  useEffect(() => {
    // use smart matches first; fall back to all users
    API.get('/users/matches').then((res) => {
      if (res.data.length > 0) {
        setCards(res.data.map(m => ({ ...m.user, theyTeachMe: m.theyTeachMe, mutual: m.mutual })));
      } else {
        API.get('/users').then((r) => setCards(r.data));
      }
    });
  }, []);

  const current = cards[index];

  async function like() {
    setAnimation('swipe-right');
    const res = await API.post('/likes', { toUser: current._id });
    setTimeout(() => {
      if (res.data.match) setMatchPopup(current);
      nextCard();
    }, 350);
  }

  function pass() {
    setAnimation('swipe-left');
    setTimeout(nextCard, 350);
  }

  function nextCard() {
    setAnimation('');
    setIndex((i) => i + 1);
  }

  return (
    <div>
      <Navbar />
      <div className="discover-page">
        <h2 className="page-title center">Discover</h2>
        <p className="sub center">Swipe to find your learning partner</p>

        {!current && (
          <div className="card empty-deck">
            <h3>🎉 You're all caught up!</h3>
            <p className="sub">No more profiles to show. Check back later or view your matches in Messages.</p>
          </div>
        )}

        {current && (
          <div className={`swipe-card ${animation}`}>
            <div className="swipe-avatar">{current.name.charAt(0)}</div>
            <h3>{current.name}</h3>
            <p className="headline">{current.bio || 'SkillSwap member'}</p>

            <div className="swipe-skills">
              <h4>Teaches</h4>
              <div>
                {current.skillsOffered.map((s, i) => (
                  <span key={i} className={`tag teach ${current.theyTeachMe?.includes(s) ? 'glow' : ''}`}>{s}</span>
                ))}
              </div>
              <h4>Wants to learn</h4>
              <div>
                {current.skillsWanted.map((s, i) => <span key={i} className="tag learn">{s}</span>)}
              </div>
            </div>

            {current.mutual && <p className="hint">🔥 You two want each other's skills!</p>}

            <div className="swipe-actions">
              <button className="pass-btn" onClick={pass}>✖</button>
              <button className="like-btn" onClick={like}>❤</button>
            </div>
          </div>
        )}

        {matchPopup && (
          <div className="match-overlay" onClick={() => setMatchPopup(null)}>
            <div className="match-box">
              <h1>It's a Match! 🎉</h1>
              <p>You and <b>{matchPopup.name}</b> liked each other.</p>
              <p className="sub">You can now chat and start a session.</p>
              <button onClick={() => setMatchPopup(null)}>Keep swiping</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Discover;