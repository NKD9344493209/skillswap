import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Login from '../pages/Login';
import API from '../api';

jest.mock('../api', () => {
  const post = jest.fn();
  return { __esModule: true, default: { post }, errorMessage: (e, f) => e?.response?.data?.message || f };
});

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<p>dashboard page</p>} />
      </Routes>
    </MemoryRouter>
  );
}

afterEach(() => { localStorage.clear(); jest.clearAllMocks(); });

test('successful login stores the token and navigates to the dashboard', async () => {
  API.post.mockResolvedValueOnce({ data: { token: 'jwt-123', user: { name: 'Priya Raman' } } });
  renderLogin();
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'priya@test.com' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret123' } });
  fireEvent.click(screen.getByRole('button', { name: 'Login' }));

  await waitFor(() => expect(screen.getByText('dashboard page')).toBeInTheDocument());
  expect(API.post).toHaveBeenCalledWith('/auth/login', { email: 'priya@test.com', password: 'secret123' });
  expect(localStorage.getItem('token')).toBe('jwt-123');
  expect(localStorage.getItem('userName')).toBe('Priya Raman');
});

test('shows the API error message on a failed login', async () => {
  API.post.mockRejectedValueOnce({ response: { status: 400, data: { message: 'Invalid email or password' } } });
  renderLogin();
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'x@test.com' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrong' } });
  fireEvent.click(screen.getByRole('button', { name: 'Login' }));

  expect(await screen.findByText('Invalid email or password')).toBeInTheDocument();
  expect(localStorage.getItem('token')).toBeNull();
});
