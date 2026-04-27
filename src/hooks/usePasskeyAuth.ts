import { useState, useEffect, useCallback } from "react";

export function usePasskeyAuth(storageKey: string) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const auth = localStorage.getItem(storageKey);
    setIsAuthenticated(auth === "true");
    setIsLoading(false);
  }, [storageKey]);

  const login = useCallback(() => {
    localStorage.setItem(storageKey, "true");
    setIsAuthenticated(true);
  }, [storageKey]);

  const logout = useCallback(() => {
    localStorage.removeItem(storageKey);
    setIsAuthenticated(false);
  }, [storageKey]);

  return { isAuthenticated, isLoading, login, logout };
}
