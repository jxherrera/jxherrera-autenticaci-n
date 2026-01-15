const API_URL = '/api/auth';

export const authService = {
  // Registrar nuevo usuario
  register: async (email, password, name) => {
    const response = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include', // ← IMPORTANTE: Permite recibir la cookie
      body: JSON.stringify({ email, password, name })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al registrar usuario');
    }

    return await response.json();
    // YA NO guardamos nada en localStorage
  },

  // Iniciar sesión
  login: async (email, password) => {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include', // ← IMPORTANTE: Permite recibir la cookie
      body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al iniciar sesión');
    }

    return await response.json();
    // YA NO guardamos nada en localStorage
  },

  // Cerrar sesión
  logout: async () => {
    try {
      // Ahora debemos avisar al servidor para que borre la cookie
      await fetch(`${API_URL}/logout`, {
        method: 'POST',
        credentials: 'include'
      });
    } catch (error) {
      console.error('Error al cerrar sesión', error);
    }
    // Opcional: Limpiar estados globales de la app si usas Redux/Context
  },

  // Obtener perfil del servidor (Reemplaza a getCurrentUser local)
  getProfile: async () => {
    const response = await fetch(`${API_URL}/me`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include' // ← IMPORTANTE: Envía la cookie automáticamente
    });

    if (!response.ok) {
      throw new Error('Error al obtener perfil');
    }

    return response.json();
  },

  // Helper para peticiones autenticadas genéricas
  fetchWithAuth: async (url, options = {}) => {
    // Ya no necesitamos leer el token manual
    
    const config = {
      ...options,
      credentials: 'include', // ← La clave para que funcione
      headers: {
        ...options.headers,
        'Content-Type': 'application/json'
        // YA NO enviamos 'Authorization': `Bearer ...`
      }
    };

    const response = await fetch(url, config);
    
    if (response.status === 401) {

      window.location.href = '/login';
      throw new Error('Sesión expirada');
    }

    return response;
  },

};