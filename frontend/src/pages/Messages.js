import { useState, useEffect, useRef } from 'react';
import API from '../api';
import Navbar from '../components/Navbar';

function Messages() {
  const [matches, setMatches] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const [myId, setMyId] = useState('');
  const bottomRef = useRef(null);

  // load my matches + my own id
  useEffect(() => {
    API.get('/likes/matches').then((res) => setMatches(res.data));
    API.get('/users/me').then((res) => setMyId(res.data._id));
  }, []);

  // load + auto-refresh the open conversation every 3 seconds
  useEffect(() => {
    if (!activeChat) return;
    loadMsgs();
    const timer = setInterval(loadMsgs, 3000);
    return () => clearInterval(timer);   // cleanup on close (lifecycle!)
  }, [activeChat]);

  function loadMsgs() {
    API.get(`/messages/${activeChat._id}`).then((res) => setMsgs(res.data));
  }

  // scroll to newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [msgs]);

  async function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    await API.post('/messages', { toUser: activeChat._id, text });
    setText('');
    loadMsgs();
  }

  return (
    <div>
      <Navbar />
      <div className="chat-layout">
        {/* left: match list */}
        <div className="chat-sidebar">
          <h3>Matches</h3>
          {matches.length === 0 && <p className="sub">No matches yet — go swipe in Discover!</p>}
          {matches.map((m) => (
            <div key={m._id}
              className={`chat-contact ${activeChat?._id === m._id ? 'active' : ''}`}
              onClick={() => setActiveChat(m)}>
              <div className="avatar">{m.name.charAt(0)}</div>
              <div>
                <b>{m.name}</b>
                <p className="sub small">{m.skillsOffered.slice(0, 2).join(', ')}</p>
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
     <b>{activeChat.name}</b>
     <button className="video-btn"
       onClick={() => {
         const ids = [myId, activeChat._id].sort().join('-');
         window.open(`https://meet.jit.si/skillswap-session-${ids}`, '_blank');
       }}>
       🎥 Start session
     </button>
   </div>

              <div className="chat-messages">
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
                <input placeholder="Type a message..."
                  value={text} onChange={(e) => setText(e.target.value)} />
                <button type="submit">➤</button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Messages;