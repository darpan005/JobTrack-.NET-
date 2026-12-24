import { useMemo, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { AuthContext } from "./authContextValue";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [now] = useState(() => Date.now());
  const user = useMemo(() => {
    if (!token) return null;
    try {
      const claims = jwtDecode(token);
      if (!claims.exp || claims.exp * 1000 <= now) return null;
      return {
        id: claims["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"] ?? claims.nameid ?? claims.sub,
        name: claims["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"] ?? claims.unique_name ?? claims.name,
        email: claims["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"] ?? claims.email,
        role: claims["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ?? claims.role,
      };
    } catch {
      return null;
    }
  }, [token, now]);

  const login = (newToken) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  return <AuthContext.Provider value={{ user, token, login, logout }}>{children}</AuthContext.Provider>;
}
