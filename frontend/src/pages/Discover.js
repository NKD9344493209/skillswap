import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import API, { errorMessage } from '../api';
import Navbar from '../components/Navbar';
import { Loading, ErrorState } from '../components/ui/PageState';
import { Stars } from '../components/ui/Stars';
import { useToast } from '../components/ui/Toast';

function Discover() {
  const [cards, setCards] = useState(null);      // null = loading
  const [index, setIndex] = useState(0);
  const [matchPopup, setMatchPopup] = useState(null);
  const [animation, setAnimation] = useState('');
  const [error, setError] = useState('');
  const toast = useToast();

  // the deck is built server-side: smart matches first, falling back to
  // everyone, minus the people already liked or passed
  const load = useCallback(() => {
    setError('');
    API.get('/users/discover')
      .then((res) => { setCards(res.data); setIndex(0); })
      .catch((err) => setError(errorMessage(err, 'Could not load profiles')));
  }, []);

  useEffect(() => { load(); }, [load]);

  const current = cards ? cards[index] : null;

  async function like() {
    if (animation) return;                      // ignore double taps mid-animation
    setAnimation('swipe-right');
    try {
      const res = await API.post('/likes', { toUser: current._id });
      setTimeout(() => {
        if (res.data.match) setMatchPopup(current);
        nextCard();
      }, 350);
    } catch (err) {
      setAnimation('');
      toast.error(errorMessage(err, 'Could not save your like'));
    }
  }

  async function pass() {
    if (animation) return;
    setAnimation('swipe-left');
    API.post('/likes/pass', { toUser: current._id }).catch(() => {});   // best-effort; the deck still advances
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
        <div className="page-head center">
          <h2 className="page-title">Discover</h2>
          <p className="sub">Swipe to find your learning partner</p>
        </div>

        {error && <ErrorState message={error} onRetry={load} />}
        {!error && cards === null && <Loading text="Finding people for you…" />}

        {cards !== null && !current && (
          <div className="card empty-deck">
            <h3>🎉 You're all caught up!</h3>
            <p className="sub">No more profiles to show. Check back later, or see your matches in <Link to="/messages">Messages</Link>.</p>
          </div>
        )}

        {current && (
          <div className={`swipe-card ${animation}`}>
            <div className="swipe-avatar">{current.name.charAt(0)}</div>
            <h3>{current.name}</h3>
            {current.headline && <p className="swipe-headline">{current.headline}</p>}
            <p className="headline">{current.bio || 'SkillSwap member'}</p>
            <Stars rating={current.rating} count={current.ratingCount} />

            <div className="swipe-skills">
              <h4>Teaches</h4>
              <div>
                {current.skillsOffered.length === 0 && <span className="sub small">Nothing listed yet</span>}
                {current.skillsOffered.map((s, i) => (
                  <span key={i} className={`tag teach ${current.theyTeachMe?.includes(s) ? 'glow' : ''}`}>{s}</span>
                ))}
              </div>
              <h4>Wants to learn</h4>
              <div>
                {current.skillsWanted.length === 0 && <span className="sub small">Nothing listed yet</span>}
                {current.skillsWanted.map((s, i) => <span key={i} className="tag learn">{s}</span>)}
              </div>
            </div>

            {current.mutual && <p className="hint">🔥 You two want each other's skills!</p>}

            <div className="swipe-actions">
              <button className="pass-btn" onClick={pass} aria-label="Pass">✖</button>
              <button className="like-btn" onClick={like} aria-label="Like">❤</button>
            </div>
            <p className="deck-count">{cards.length - index} profile{cards.length - index === 1 ? '' : 's'} left</p>
          </div>
        )}

        {matchPopup && (
          <div className="match-overlay" onClick={() => setMatchPopup(null)}>
            <div className="match-box" onClick={(e) => e.stopPropagation()}>
              <h1>It's a Match! 🎉</h1>
              <p>You and <b>{matchPopup.name}</b> liked each other.</p>
              <p className="sub">You can now chat and start a session.</p>
              <div className="row-btns">
                <Link className="btn" to="/messages">Say hi</Link>
                <button onClick={() => setMatchPopup(null)}>Keep swiping</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Discover;
