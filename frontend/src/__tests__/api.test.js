import API from '../api';

// the 401 interceptor must clear the session and send the user to /login
test('a 401 from the API clears the stored session and redirects to login', async () => {
  localStorage.setItem('token', 'expired');
  localStorage.setItem('userName', 'Someone');
  const assign = jest.fn();
  delete window.location;
  window.location = { pathname: '/dashboard', assign };

  const handlers = API.interceptors.response.handlers.find(Boolean);
  await expect(handlers.rejected({ response: { status: 401 }, config: { url: '/users/me' } })).rejects.toBeDefined();

  expect(localStorage.getItem('token')).toBeNull();
  expect(localStorage.getItem('userName')).toBeNull();
  expect(assign).toHaveBeenCalledWith('/login?expired=1');
});

test('a 401 from the login endpoint itself does not redirect', async () => {
  const assign = jest.fn();
  delete window.location;
  window.location = { pathname: '/login', assign };
  const handlers = API.interceptors.response.handlers.find(Boolean);
  await expect(handlers.rejected({ response: { status: 401 }, config: { url: '/auth/login' } })).rejects.toBeDefined();
  expect(assign).not.toHaveBeenCalled();
});
