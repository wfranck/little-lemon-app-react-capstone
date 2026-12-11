import { createContext } from "react";

import { IUserType } from "../types/userType";

export type AuthContextType = {
  user: IUserType | null;
  onboard: (firstName: string, email: string) => Promise<void>;
  update: (data: IUserType) => Promise<void>;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextType>({
  user: null,
  onboard: async () => {},
  update: async () => {},
  logout: async () => {},
});
