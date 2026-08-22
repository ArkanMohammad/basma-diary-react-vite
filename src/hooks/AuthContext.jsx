//AuthContext using UseContext
import React, { createContext, useState, useEffect } from "react";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [currentUserId, setCurrentUserId] = useState("");
  const [currentUserFullName, setCurrentUserFullName] = useState("Anonymous");
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("basma_user"));
    if (storedUser) {
      setUser(storedUser);
      setCurrentUserId(storedUser.id || "");
      setCurrentUserFullName(storedUser.fullName || "Anonymous");
    }
    setAuthLoading(false);
  }, []);

  const loginUser = (userData) => {
    localStorage.setItem("basma_user", JSON.stringify(userData));
    setUser(userData);
    setCurrentUserId(userData.id || "");
    setCurrentUserFullName(userData.fullName || "Anonymous");
  };

  const logoutUser = () => {
    localStorage.removeItem("basma_user");
    setUser(null);
    setCurrentUserId("");
    setCurrentUserFullName("Anonymous");
  };

  return (
    <AuthContext.Provider value={{ user, currentUserId, currentUserFullName, authLoading, loginUser, logoutUser }}>
      {children}
    </AuthContext.Provider>
  );
}
