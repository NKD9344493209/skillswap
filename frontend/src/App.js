import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import { ToastProvider } from './components/ui/Toast';
import ProtectedRoute from './components/ProtectedRoute';
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Discover from './pages/Discover';
import Browse from './pages/Browse';
import Swaps from './pages/Swaps';
import Messages from './pages/Messages';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

// pages that require a logged-in user
const guard = (page) => <ProtectedRoute>{page}</ProtectedRoute>;

function App() {
  const loggedIn = Boolean(localStorage.getItem('token'));
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to={loggedIn ? '/dashboard' : '/login'} replace />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={guard(<Dashboard />)} />
          <Route path="/discover" element={guard(<Discover />)} />
          <Route path="/browse" element={guard(<Browse />)} />
          <Route path="/swaps" element={guard(<Swaps />)} />
          <Route path="/messages" element={guard(<Messages />)} />
          <Route path="/profile" element={guard(<Profile />)} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;
