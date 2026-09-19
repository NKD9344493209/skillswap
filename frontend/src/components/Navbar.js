import { Link, NavLink, useNavigate } from 'react-router-dom';
import { closeSocket } from '../socket';

function Navbar() {
  const navigate = useNavigate();
  const userName = localStorage.getItem('userName');

  function logout() {
    closeSocket();
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="nav-brand">
        <span className="nav-mark">S</span>
        <span className="nav-logo">SkillSwap</span>
      </Link>
      <div className="nav-links">
        <NavLink to="/dashboard">Dashboard</NavLink>
        <NavLink to="/discover">Discover</NavLink>
        <NavLink to="/browse">Browse</NavLink>
        <NavLink to="/swaps">My Swaps</NavLink>
        <NavLink to="/messages">Messages</NavLink>
        <NavLink to="/profile">My Profile</NavLink>
        <span className="nav-user">Hi, {userName}</span>
        <button onClick={logout}>Logout</button>
      </div>
    </nav>
  );
}

export default Navbar;
