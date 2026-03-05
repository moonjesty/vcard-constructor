import React, { createContext, useState, useEffect } from "react";

// Create context for theme management
export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  // Load the saved theme or set "light" by default
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");

  // Apply the theme class to the document body
  useEffect(() => {
    document.body.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Toggle between light and dark themes
  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === "light" ? "dark" : "light"));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
