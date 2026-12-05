export type UserData = {
  _id: string;
  name: string;
  about: string;
  avatar: string;
  email?: string;
};

export interface CardData {
  _id: string;
  name: string;
  link: string;
  owner: string;
  createdAt: string;
  isLiked: boolean;
}

export interface CardFormData {
  name: string;
  link: string;
}

export type PopupConfig = {
  title?: string;
  variant?: "image" | "confirm" | "tooltip";
  children: React.ReactNode;
};

export interface CurrentUserContextType {
  currentUser: UserData | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  handleLogin: (email: string, password: string) => void;
  handleRegister: (email: string, password: string) => void;
  handleLogout: () => void;
  handleUpdateUser: (name: string, about: string) => Promise<void>;
  handleUpdateAvatar: (avatar: string) => Promise<void>;
  handleAddPlaceSubmit: (data: CardFormData) => Promise<void>;
}

export interface SignupType {
  email: string;
  password: string;
}

export interface AuthUserData {
  _id: string;
  email: string;
}
