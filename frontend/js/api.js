const API_BASE =
  ['5500', '5173', '4173'].includes(window.location.port) || window.location.protocol === 'file:'
    ? 'http://localhost:3000/api'
    : '/api';

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || 'Error en la petición al servidor.');
    error.details = data.details || null;
    error.status = response.status;
    throw error;
  }
  return data;
}

const api = {
  obtenerVuelos(params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.append(key, value);
      }
    });
    return request(`/vuelos?${query.toString()}`);
  },

  obtenerVuelo(id) {
    return request(`/vuelos/${id}`);
  },

  crearVuelo(datos) {
    return request('/vuelos', {
      method: 'POST',
      body: JSON.stringify(datos)
    });
  },

  actualizarVuelo(id, datos) {
    return request(`/vuelos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos)
    });
  },

  eliminarVuelo(id) {
    return request(`/vuelos/${id}`, {
      method: 'DELETE'
    });
  },

  obtenerEstadisticas() {
    return request('/estadisticas');
  }
};
