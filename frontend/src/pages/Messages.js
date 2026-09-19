import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import API, { errorMessage } from '../api';
import { getSocket } from '../socket';
import Navbar from '../components/Navbar';
import Modal from '../components/ui/Modal';
import { Loading, ErrorState } from '../components/ui/PageState';
import { Stars, StarPicker } from '../components/ui/Stars';
import { useToast } from '../components/ui/Toast';

function Messages() {
  const [matches, setMatches] = useState(null);   // null = loading
  const [activeChat, setActiveChat] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const [myId, setMyId] = useState('');
  const [error, setError] = useState('');
  const [live, setLive] = useState(false);        // socket connected?
  const [rating, setRating] = useState(null);     // { stars, comment } while the dialog is open
  const bottomRef = useRef(null);
  const activeRef = useRef(null);
  const toast = useToast();

  // load my matches + my own id
  const load = useCallback(() => {
    setError('');
    Promise.all([API.get('/likes/matches'), API.get('/users/me')])
      .then(([m, me]) => { setMatches(m.data); setMyId(me.data._id); })
      .catch((err) => setError(errorMessage(err, 'Could not load your matches')));
  }, []);
  useEffect(() => { load(); }, [load]);

  // keep a ref to the open chat so the socket handler always sees the latest one
  useEffect(() => { activeRef.current = activeChat; }, [activeChat]);

  // add a message if it belongs to the open conversation and isn't already there
  const pushMsg = useCallback((m) => {
    const other = activeRef.current?._id;
    if (!other) return;
    const belongs = (m.fromUser === other && m.toUser === myId) || (m.fromUser === myId && m.toUser === other);
    if (!belongs) return;
    setMsgs((cur) => (cur.some((x) => x._id === m._id) ? cur : [...cur, m]));
  }, [myId]);

  // real-time delivery over WebSocket
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    const onConnect = () => setLive(true);
    const onDisconnect = () => setLive(false);
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('message', pushMsg);
    setLive(socket.connected);
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('message', pushMsg);
    };
  }, [pushMsg]);

  const loadMsgs = useCallback(() => {
    if (!activeRef.current) return;
    API.get(`/messages/${activeRef.current._id}`).then((res) => setMsgs(res.data)).catch(() => {});
  }, []);

  // load the conversation when it opens; if the socket is down, poll as a fallback
  useEffect(() => {
    if (!activeChat) return;
    setMsgs([]);
    loadMsgs();
    const timer = setInterval(() => { if (!getSocket()?.connected) loadMsgs(); }, 5000);
    return () => clearInterval(timer);
  }, [activeChat, loadMsgs]);

  // scroll to newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [msgs]);

  async function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    const body = text;
    setText('');
    try {
      const res = await API.post('/messages', { toUser: activeChat._id, text: body });
      pushMsg(res.data);   // instant echo (the socket copy is de-duplicated by id)
    } catch (err) {
      setText(body);
      toast.error(errorMessage(err, 'Message not sent'));
    }
  }

  function startSession() {
    const ids = [myId, activeChat._id].sort().join('-');
    window.open(`https://meet.jit.si/skillswap-session-${ids}`, '_blank');
  }

  async function submitRating(e) {
    e.preventDefault();
    try {
      const res = await API.post('/ratings', { toUser: activeChat._id, stars: rating.stars, comment: rating.comment });
      toast.success('Thanks for rating!');
      setRating(null);
      // reflect the new average in the sidebar without a full reload
      setMatches((cur) => cur.map((m) => (m._id === activeChat._id ? { ...m, rating: res.data.rating, ratingCount: res.data.ratingCount } : m)));
      setActiveChat((c) => ({ ...c, rating: res.data.rating, ratingCount: res.data.ratingCount }));
    } catch (err) {
      toast.error(errorMessage(err, 'Could not save rating'));
    }
  }

  if (error) return <div><Navbar /><ErrorState message={error} onRetry={load} /></div>;
  if (!matches) return <div><Navbar /><Loading text="Loading your matches…" /></div>;

  return (
    <div>
      <Navbar />
      <div className="chat-layout">
        {/* left: match list */}
        <div className="chat-sidebar">
          <h3>Matches <span className={`live-dot ${live ? 'on' : ''}`} title={live ? 'Real-time connected' : 'Reconnecting…'} /></h3>
          {matches.length === 0 && <p className="sub">No matches yet — go swipe in <Link to="/discover">Discover</Link>!</p>}
          {matches.map((m) => (
            <div key={m._id}
              className={`chat-contact ${activeChat?._id === m._id ? 'active' : ''}`}
              onClick={() => setActiveChat(m)}>
              <div className="avatar">{m.name.charAt(0)}</div>
              <div>
                <b>{m.name}</b>
                <p className="sub small">{m.skillsOffered.slice(0, 2).join(', ') || 'SkillSwap member'}</p>
              </div>
            </div>
          ))}
        </div>

        {/* right: chat window */}
        <div className="chat-window">
          {!activeChat && <div className="chat-empty">Select a match to start chatting 💬</div>}

          {activeChat && (
            <>
              <div className="chat-header">
                <div className="avatar">{activeChat.name.charAt(0)}</div>
                <div>
                  <b>{activeChat.name}</b>
                  <div><Stars rating={activeChat.rating} count={activeChat.ratingCount} /></div>
                </div>
                <div className="chat-tools">
                  <button className="btn ghost small" onClick={() => setRating({ stars: 5, comment: '' })}>⭐ Rate</button>
                  <button className="video-btn" onClick={startSession}>🎥 Start session</button>
                </div>
              </div>

              <div className="chat-messages">
                {msgs.length === 0 && <p className="chat-hint">Say hi to {activeChat.name.split(' ')[0]} — messages are delivered in real time.</p>}
                {msgs.map((m) => (
                  <div key={m._id}
                    className={`bubble ${m.fromUser === myId ? 'mine' : 'theirs'}`}>
                    {m.text}
                    <span className="time">
                      {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>

              <form className="chat-input" onSubmit={send}>
                <input placeholder="Type a message..." aria-label="Message" maxLength={1000}
                  value={text} onChange={(e) => setText(e.target.value)} />
                <button type="submit" aria-label="Send">➤</button>
              </form>
            </>
          )}
        </div>
      </div>

      {rating && activeChat && (
        <Modal title={`Rate ${activeChat.name}`} onClose={() => setRating(null)}>
          <form onSubmit={submitRating} className="modal-form">
            <p>How was your session? Your rating helps others find great teachers.</p>
            <StarPicker value={rating.stars} onChange={(stars) => setRating({ ...rating, stars })} />
            <label htmlFor="rate-comment">Comment (optional)</label>
            <textarea id="rate-comment" rows="3" maxLength={300} value={rating.comment}
              onChange={(e) => setRating({ ...rating, comment: e.target.value })} placeholder="Patient, clear explanations…" />
            <div className="row-btns end">
              <button type="button" className="btn ghost" onClick={() => setRating(null)}>Cancel</button>
              <button type="submit" className="btn">Submit rating</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default Messages;
