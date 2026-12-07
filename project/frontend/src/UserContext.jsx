import { createContext, useEffect, useState } from 'react';

export const UserContext = createContext({
  user: null,
  login: () => {},
  logout: () => {},
});

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedTaskappUser');
    if (loggedUserJSON) {
      setUser(JSON.parse(loggedUserJSON));
    }
  }, []);

  const login = (loggedUser) => {
    window.localStorage.setItem('loggedTaskappUser', JSON.stringify(loggedUser));
    setUser(loggedUser);
    console.log('sesión iniciada:', loggedUser.username);
  };

  const logout = () => {
    window.localStorage.removeItem('loggedTaskappUser');
    setUser(null);
    console.log('sesión cerrada');
  };

  return (
    <UserContext.Provider value={{ user, login, logout }}>
      {children}
    </UserContext.Provider>
  );
};
