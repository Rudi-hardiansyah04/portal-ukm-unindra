const SessionManager = {
  KEY: 'unindra_admin_session',

  login(userData) {
    localStorage.setItem(this.KEY, JSON.stringify(userData));
  },

  getUser() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (!raw || raw === 'active' || raw === 'false' || raw === 'null') return null;
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  },

  getSession() {
    return this.getUser();
  },

  isLoggedIn() {
    return Boolean(this.getUser());
  },

  isAdmin() {
    const user = this.getUser();
    return Boolean(user && (user.role === 'admin' || user.ukmId === 'all'));
  },

  logout() {
    localStorage.removeItem(this.KEY);
    sessionStorage.removeItem(this.KEY);
  }
};
