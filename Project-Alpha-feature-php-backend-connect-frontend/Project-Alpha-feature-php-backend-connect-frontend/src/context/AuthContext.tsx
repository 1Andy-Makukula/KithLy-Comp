import React, { createContext, useContext, useState, useEffect } from 'react';

// Define User and Auth State Types
interface User {
  id: number;
  email: string;
  name: string; // "full_name" from API map to "name"
  role: 'Buyer' | 'ShopOwner' | 'Admin';
  phone?: string;
}

interface Shop {
  id: number;
  name: string;
  slug: string;
  category?: string;
  branding_color?: string;
  logo_url?: string;
}

interface AuthContextType {
  user: User | null;
  shop: Shop | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: any, userData: User, shopData?: Shop) => void;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [shop, setShop] = useState<Shop | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check local storage for persisted session
    const storedUser = localStorage.getItem('kithly_user');
    const storedShop = localStorage.getItem('kithly_shop');

    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    if (storedShop) {
      setShop(JSON.parse(storedShop));
    }
    setIsLoading(false);
  }, []);

  const login = (token: any, userData: User, shopData?: Shop) => {
    // In a real JWT flow, we'd store the token.
    // For this PHP session/MVP flow, we trust the successful response data.
    setUser(userData);
    localStorage.setItem('kithly_user', JSON.stringify(userData));

    if (shopData) {
      setShop(shopData);
      localStorage.setItem('kithly_shop', JSON.stringify(shopData));
    }
  };

  const logout = () => {
    setUser(null);
    setShop(null);
    localStorage.removeItem('kithly_user');
    localStorage.removeItem('kithly_shop');
    // window.location.href = '/'; // Optional: force reload or redirect
  };

  const updateUser = (data: Partial<User>) => {
      if (user) {
          const updatedUser = { ...user, ...data };
          setUser(updatedUser);
          localStorage.setItem('kithly_user', JSON.stringify(updatedUser));
      }
  }

  return (
    <AuthContext.Provider value={{
      user,
      shop,
      isAuthenticated: !!user,
      isLoading,
      login,
      logout,
      updateUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
