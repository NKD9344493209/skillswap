// Left-hand brand panel shared by the Login and Register pages.
// Presentational only — no state, no API calls.
function AuthBrand() {
  return (
    <aside className="auth-brand">
      <div className="nav-brand">
        <span className="nav-mark">S</span>
        <span className="nav-logo">SkillSwap</span>
      </div>
      <div>
        <h1>Teach what you know. Learn what you love.</h1>
        <p>
          SkillSwap matches you with people who can teach the skills you want —
          and who want the skills you have. No fees, just a fair trade.
        </p>
        <ul className="auth-points">
          <li><span>🎯</span> Smart matching on the skills you list</li>
          <li><span>💜</span> Swipe to like — chat unlocks on a mutual match</li>
          <li><span>🎥</span> One-click video sessions with your partner</li>
        </ul>
      </div>
      <footer>Peer-to-peer skill exchange · MERN stack project</footer>
    </aside>
  );
}

export default AuthBrand;
