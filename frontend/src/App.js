import Dashboard from './pages/Dashboard';
import Browse from './pages/Browse';
import Swaps from './pages/Swaps';
import Profile from './pages/Profile';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Register from './pages/Register';
import Login from './pages/Login';
import Discover from './pages/Discover';
import Messages from './pages/Messages';
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/browse" element={<Browse />} />
        <Route path="/discover" element={<Discover />} />
        <Route path="/messages" element={<Messages />} />
<Route path="/swaps" element={<Swaps />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;