import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<p>login page</p>} />
        <Route path="/dashboard" element={<ProtectedRoute><p>secret dashboard</p></ProtectedRoute>} />
      </Routes>
    </MemoryRouter>
  );
}

afterEach(() => localStorage.clear());

test('redirects to /login when there is no token', () => {
  renderAt('/dashboard');
  expect(screen.getByText('login page')).toBeInTheDocument();
  expect(screen.queryByText('secret dashboard')).not.toBeInTheDocument();
});

test('renders the page when a token exists', () => {
  localStorage.setItem('token', 'abc');
  renderAt('/dashboard');
  expect(screen.getByText('secret dashboard')).toBeInTheDocument();
});
