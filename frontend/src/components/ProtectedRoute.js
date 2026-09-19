import { Navigate, useLocation } from 'react-router-dom';

// Wraps any page that needs a logged-in user.
// No token → straight to /login (remembering where they were heading).
function ProtectedRoute({ children }) {
  const location = useLocation();
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

export default ProtectedRoute;
