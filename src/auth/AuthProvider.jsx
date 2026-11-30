import { useMemo, useState } from "react";
import AuthStateContext from "./authStateContext";
import { clearAuth, readAuth, writeAuth } from "./authStorage";

function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => readAuth());

  const value = useMemo(
    () => ({
      isAuthenticated,
      login() {
        writeAuth();
        setIsAuthenticated(true);
      },
      logout() {
        clearAuth();
        setIsAuthenticated(false);
      },
    }),
    [isAuthenticated],
  );

  return <AuthStateContext.Provider value={value}>{children}</AuthStateContext.Provider>;
}

export default AuthProvider;
