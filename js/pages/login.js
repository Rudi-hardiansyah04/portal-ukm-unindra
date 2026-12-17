document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('loginForm');
  const errorBox = document.getElementById('loginError');
  if (!form) return;

  // Jika sudah login sebelumnya, langsung arahkan ke dashboard
  if (typeof SessionManager !== 'undefined' && SessionManager.isLoggedIn()) {
    window.location.href = '../admin/dashboard.html';
    return;
  }

  const demoAccounts = {
    admin: {
      username: 'admin',
      pass: 'admin123',
      nama: 'Admin Kampus UNINDRA',
      role: 'admin',
      ukmId: 'all'
    },
    bavera: {
      username: 'bavera',
      pass: 'bavera123',
      nama: 'Pengurus UKM Bavera',
      role: 'pengurus',
      ukmId: 'bavera'
    }
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const userInput = document.getElementById('username').value.trim().toLowerCase();
    const passInput = document.getElementById('password').value.trim();

    const account = demoAccounts[userInput];
    if (!account || account.pass !== passInput) {
      errorBox.textContent = 'Username atau kata sandi salah! Gunakan admin / admin123 atau bavera / bavera123.';
      errorBox.style.display = 'block';
      return;
    }

    errorBox.style.display = 'none';
    SessionManager.login({
      username: account.username,
      nama: account.nama,
      role: account.role,
      ukmId: account.ukmId,
      loginAt: new Date().toISOString()
    });

    window.location.href = '../admin/dashboard.html';
  });
});
