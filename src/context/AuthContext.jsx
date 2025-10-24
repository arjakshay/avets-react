import { createContext, useContext, useState, useEffect } from "react";
import { authAPI } from "../api/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [userMenu, setUserMenu] = useState(() => {
    const savedMenu = localStorage.getItem("userMenu");
    return savedMenu ? JSON.parse(savedMenu) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize auth state on app load
    const initializeAuth = async () => {
      const token = localStorage.getItem("token");
      const userData = localStorage.getItem("user");
      
      if (token && userData) {
        const parsedUser = JSON.parse(userData);
        setToken(token);
        setUser(parsedUser);
        
        // Fetch fresh user menu
        try {
          await fetchUserMenu(parsedUser.userId);
        } catch (error) {
          console.error("Failed to fetch user menu:", error);
          // Keep the stored menu if available
          const savedMenu = localStorage.getItem("userMenu");
          if (savedMenu) {
            setUserMenu(JSON.parse(savedMenu));
          }
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const fetchUserMenu = async (userId) => {
    try {
      const response = await authAPI.getUserMenu(userId);
      setUserMenu(response.data);
      localStorage.setItem("userMenu", JSON.stringify(response.data));
    } catch (error) {
      console.error("Failed to fetch user menu:", error);
      throw error;
    }
  };

  const login = async (userId, password) => {
    try {
      const res = await authAPI.login(userId, password);
      const jwt = res.data;

      // Save token
      localStorage.setItem("token", jwt);
      setToken(jwt);

      // Fetch user info
      const userDetails = await authAPI.getUserInfo(userId);
      const userData = {
        userId: userDetails.data.userId,
        emailId: userDetails.data.emailId || "",
        roles: userDetails.data.roles || []
      };
      
      setUser(userData);
      localStorage.setItem("user", JSON.stringify(userData));

      // Fetch user menu based on roles
      await fetchUserMenu(userId);

      return { success: true };
    } catch (error) {
      console.error("Login failed:", error);
      
      // Clear auth data on failed login
      logout();
      
      return { 
        success: false, 
        error: error.response?.data?.message || "Login failed. Please try again." 
      };
    }
  };

  const logout = () => {
    // Clear all auth data from localStorage
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("userMenu");
    
    // Reset state
    setToken(null);
    setUser(null);
    setUserMenu(null);
    
    // Redirect to login page
    window.location.href = "/login";
  };

  const hasPermission = (requiredRoles) => {
    if (!user || !user.roles || !requiredRoles) return false;
    return user.roles.some(role => requiredRoles.includes(role));
  };

  const refreshUserData = async () => {
    if (user?.userId) {
      try {
        const userDetails = await authAPI.getUserInfo(user.userId);
        const updatedUser = {
          userId: userDetails.data.userId,
          emailId: userDetails.data.emailId || "",
          roles: userDetails.data.roles || []
        };
        
        setUser(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));

        await fetchUserMenu(user.userId);
        
        return { success: true };
      } catch (error) {
        console.error("Failed to refresh user data:", error);
        return { success: false, error: error.message };
      }
    }
  };

  const value = {
    token,
    user,
    userMenu,
    login,
    logout,
    hasPermission,
    refreshUserData,
    isAuthenticated: !!token,
    isLoading: loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};