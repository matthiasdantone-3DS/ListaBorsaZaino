const BCRYPT = (typeof bcrypt !== 'undefined') ? bcrypt
  : (typeof dcodeIO !== 'undefined' && dcodeIO.bcrypt) ? dcodeIO.bcrypt : null;

const Auth = {
  usersKey: 'lbz_users',
  sessionKey: 'lbz_session',
  getUsers() {
    try { return JSON.parse(localStorage.getItem(this.usersKey) || '[]'); }
    catch (e) { return []; }
  },
  saveUsers(u) { localStorage.setItem(this.usersKey, JSON.stringify(u)); },
  currentUser() { return localStorage.getItem(this.sessionKey); },
  register(username, password) {
    username = (username || '').trim();
    if (!username || !password) throw new Error('Compila tutti i campi');
    if (password.length < 6) throw new Error('La password deve avere almeno 6 caratteri');
    if (!BCRYPT) throw new Error('Libreria di sicurezza non disponibile');
    const users = this.getUsers();
    if (users.some(u => u.username === username)) throw new Error('Utente già esistente');
    const hash = BCRYPT.hashSync(password, 10);
    users.push({ username, passwordHash: hash });
    this.saveUsers(users);
    localStorage.setItem(this.sessionKey, username);
    return username;
  },
  login(username, password) {
    username = (username || '').trim();
    const users = this.getUsers();
    const u = users.find(x => x.username === username);
    if (!u) throw new Error('Utente non trovato');
    if (!BCRYPT) throw new Error('Libreria di sicurezza non disponibile');
    if (!BCRYPT.compareSync(password, u.passwordHash)) throw new Error('Password errata');
    localStorage.setItem(this.sessionKey, username);
    return username;
  },
  logout() { localStorage.removeItem(this.sessionKey); }
};
