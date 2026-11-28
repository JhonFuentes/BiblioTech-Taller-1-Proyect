const DEFAULT_BASE_URL = 'http://192.168.1.8:8080';

export const environment = {
  production: false,
  defaultBaseUrl: DEFAULT_BASE_URL,
  get baseUrl(): string {
    try {
      const saved = localStorage.getItem('bibliotech_server_url');
      if (saved && saved.trim()) {
        return saved.trim().replace(/\/+$/, '');
      }
    } catch { }
    return DEFAULT_BASE_URL;
  },
  get apiUrl(): string {
    return `${this.baseUrl}/api`;
  }
};
