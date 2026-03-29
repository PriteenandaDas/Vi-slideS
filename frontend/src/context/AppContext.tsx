import { createContext, useState } from "react";
import type { ReactNode } from "react";

// Define user type (you can expand later)
interface User {
  name?: string;
  email?: string;
  role?: "student" | "teacher";
}

// Context type
interface AppContextType {
  backendUrl: string;
  isLoggedin: boolean;
  setIsLoggedin: (value: boolean) => void;
  userData: User | null;
  setUserData: (user: User | null) => void;
}

// Create context
export const AppContent = createContext<AppContextType>({
  backendUrl: "",
  isLoggedin: false,
  setIsLoggedin: () => {},
  userData: null,
  setUserData: () => {},
});

// Props type
interface AppContextProviderProps {
  children: ReactNode;
}

// Provider
export const AppContextProvider = ({ children }: AppContextProviderProps) => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL as string;

  const [isLoggedin, setIsLoggedin] = useState(false);
  const [userData, setUserData] = useState<User | null>(null);

  const value: AppContextType = {
    backendUrl,
    isLoggedin,
    setIsLoggedin,
    userData,
    setUserData,
  };

  return (
    <AppContent.Provider value={value}>
      {children}
    </AppContent.Provider>
  );
};