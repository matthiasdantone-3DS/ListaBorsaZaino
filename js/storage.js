const Storage = {
  key(user) { return user ? 'lbz_data_' + user : 'lbz_data_guest'; },
  load(user) {
    try { return JSON.parse(localStorage.getItem(this.key(user)) || '{}'); }
    catch (e) { return {}; }
  },
  save(user, data) {
    localStorage.setItem(this.key(user), JSON.stringify(data));
  },
  loadList(user, scenarioId) {
    const data = this.load(user);
    if (data.lists && Array.isArray(data.lists[scenarioId])) {
      return data.lists[scenarioId];
    }
    return templateItems(scenarioId);
  },
  saveList(user, scenarioId, items) {
    const data = this.load(user);
    if (!data.lists) data.lists = {};
    data.lists[scenarioId] = items;
    this.save(user, data);
  },
  resetList(user, scenarioId) {
    const data = this.load(user);
    if (data.lists) delete data.lists[scenarioId];
    this.save(user, data);
  }
};
