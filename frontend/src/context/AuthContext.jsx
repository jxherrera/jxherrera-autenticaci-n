import { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuthentication = async () => {
      try {
        const data = await authService.getProfile();
        setUser(data.user);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuthentication();
  }, []);

  const login = async (email, password) => {
    const data = await authService.login(email, password);
    setUser(data.user);
  };

  const register = async (email, password, name) => {
    const data = await authService.register(email, password, name);
    setUser(data.user);
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  // --- AQUÍ ESTÁ EL CAMBIO CLAVE ---
  const value = {
    user,
    login,
    register,
    logout,
    loading,
    // Antes era: isAuthenticated: !!user
    // AHORA ES UNA FUNCIÓN para que tu Navbar no falle:
    isAuthenticated: () => !!user 
  };
  // --------------------------------

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};