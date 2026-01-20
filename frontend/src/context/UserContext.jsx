// src/context/UserContext.jsx
import React, { createContext, useState, useContext } from 'react';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  // 1. SET INITIAL DATA HERE
  // This is what shows up "at the start"
  const [user, setUser] = useState({
    name: "Student Name", 
    email: "student@university.edu",
    department: "Computer Science"
  });

  const updateUser = (newData) => {
    setUser((prev) => ({ ...prev, ...newData }));
  };

  return (
    <UserContext.Provider value={{ user, updateUser }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);