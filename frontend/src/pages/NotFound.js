import { Link } from 'react-router-dom';

function NotFound() {
  const home = localStorage.getItem('token') ? '/dashboard' : '/login';
  return (
    <div className="state notfound">
      <div className="state-icon">🧭</div>
      <h2>Page not found</h2>
      <p className="sub">That link doesn't go anywhere.</p>
      <Link className="btn" to={home}>Take me home</Link>
    </div>
  );
}

export default NotFound;
