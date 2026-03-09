import { createContext, useContext, useEffect, useState } from 'react';
import { useGetMeQuery, useLogoutMutation } from '../api/apiSlice';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const { data, isLoading } = useGetMeQuery(undefined, { skip: !token });
  const [logoutMutation] = useLogoutMutation();

  const user = data?.user || null;

  const saveToken = (t) => {
    localStorage.setItem('token', t);
    setToken(t);
  };

  const logout = async () => {
    await logoutMutation();
    localStorage.removeItem('token');
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, saveToken, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used within AuthProvider');
  return ctx;
};
