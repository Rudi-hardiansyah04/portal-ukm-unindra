const SessionManager = {
  KEY: 'unindra_admin_session',

  login(userData) {
    localStorage.setItem(this.KEY, JSON.stringify(userData));
  },

  getUser() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (!raw || raw === 'active') return null;
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  },

  isLoggedIn() {
    const val = localStorage.getItem(this.KEY);
    return Boolean(val && val !== 'false' && val !== 'null');
  },

  logout() {
    localStorage.removeItem(this.KEY);
    sessionStorage.removeItem(this.KEY);
  }
};
