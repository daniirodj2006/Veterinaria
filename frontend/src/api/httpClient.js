const API_URL = "http://127.0.0.1:5000/api";

export async function getSaludo() {
  const response = await fetch(`${API_URL}/saludo`);
  if (!response.ok) throw new Error("Error al obtener el saludo");
  return await response.json();
}

const httpClient = {
  get: async (endpoint, config = {}) => {
    const url = new URL(`${API_URL}${endpoint}`);
    if (config.params) {
      Object.keys(config.params).forEach(key => 
        url.searchParams.append(key, config.params[key])
      );
    }
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return { data: await response.json() };
  },

  post: async (endpoint, data) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return { data: await response.json() };
  },

  put: async (endpoint, data) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return { data: await response.json() };
  },

  delete: async (endpoint) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return { data: await response.json() };
  }
};

export default httpClient;
