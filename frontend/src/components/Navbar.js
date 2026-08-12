import { Link, useNavigate } from 'react-router-dom';

function Navbar() {
  const navigate = useNavigate();
  const userName = localStorage.getItem('userName');

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <h2 className="nav-logo">SkillSwap</h2>
      <div className="nav-links">
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/discover">Discover</Link>
        <Link to="/messages">Messages</Link>
        <Link to="/profile">My Profile</Link>
        <Link to="/browse">Browse</Link>
        <Link to="/swaps">My Swaps</Link>
        <span className="nav-user">Hi, {userName}</span>
        <button onClick={logout}>Logout</button>
      </div>
    </nav>
  );
}

export default Navbar;