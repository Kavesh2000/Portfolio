document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('loginForm');
  const errorEl = document.getElementById('errorMessage');

  form.addEventListener('submit', async (evt) => {
    evt.preventDefault();
    errorEl.textContent = '';

    const email = form.email.value.trim();
    const password = form.password.value;
    if (!email || !password) {
      errorEl.textContent = 'Please enter your email and password.';
      return;
    }

    try {
      const result = await api.jsonFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      if (result.user && result.user.role) {
        const role = result.user.role;
        let redirect = '/employee_dashboard.html';
        if (role === 'Admin') redirect = '/admin_dashboard.html';
        if (role === 'HR') redirect = '/hr_dashboard.html';
        if (role === 'HOD') redirect = '/hod_dashboard.html';
        window.location.href = redirect;
      }
    } catch (err) {
      errorEl.textContent = err.error || 'Login failed';
    }
  });
});
