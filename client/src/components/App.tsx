import { useEffect, useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import api from "../utils/api.ts";
import { checkToken, signin, signup } from "../utils/auth.ts";
import CurrentUserContext from "../contexts/CurrentUserContext.tsx";
import type {
  UserData,
  CardData,
  PopupConfig,
  CardFormData,
} from "../types/types.ts";

import Header from "./Header/Header.tsx";
import Main from "./Main/Main.tsx";
import Footer from "./Footer/Footer.tsx";
import Register from "./Register/Register.tsx";
import Login from "./Login/Login.tsx";
import ProtectedRoute from "./Protectedroute/ProtectedRoute.tsx";
import InfoTooltip from "./Infotooltip/InfoToolTip.tsx";

const TOKEN_KEY = "auth-token";

function App() {
  const [currentUser, setCurrentUser] = useState<UserData | null>(null);
  const [cards, setCards] = useState<CardData[]>([]);
  const [popup, setPopup] = useState<PopupConfig | null>(null);
  const [isLoading, setIsLoading] = useState(
    () => localStorage.getItem(TOKEN_KEY) !== null,
  );
  const [tooltip, setTooltip] = useState({
    isOpen: false,
    isSuccess: false,
    redirectTo: "",
  });

  const navigate = useNavigate();
  const isAuthenticated = currentUser !== null;

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return;

    (async () => {
      try {
        const { data } = await checkToken(token);
        const [userData, initialCards] = await Promise.all([
          api.getUserInfo(),
          api.getCardInfo(),
        ]);
        setCurrentUser({ ...userData, email: data.email });
        setCards(initialCards);
      } catch (error) {
        console.error(error);
        localStorage.removeItem(TOKEN_KEY);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const handleRegister = async (email: string, password: string) => {
    try {
      await signup(email, password);
      setTooltip({ isOpen: true, isSuccess: true, redirectTo: "/signin" });
    } catch (error) {
      console.error(error);
      setTooltip({ isOpen: true, isSuccess: false, redirectTo: "" });
    }
  };

  const handleLogin = async (email: string, password: string) => {
    try {
      const { token } = await signin(email, password);
      const { data } = await checkToken(token);
      localStorage.setItem(TOKEN_KEY, token);

      const [userData, initialCards] = await Promise.all([
        api.getUserInfo(),
        api.getCardInfo(),
      ]);
      setCurrentUser({ ...userData, email: data.email });
      setCards(initialCards);
      navigate("/", { replace: true });
    } catch (error) {
      console.error(error);
      setTooltip({ isOpen: true, isSuccess: false, redirectTo: "" });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setCurrentUser(null);
    setCards([]);
    setPopup(null);
  };

  const handleCloseTooltip = () => {
    const { redirectTo } = tooltip;
    setTooltip((previous) => ({ ...previous, isOpen: false }));
    if (redirectTo) navigate(redirectTo, { replace: true });
  };

  const handleCardLike = async (card: CardData) => {
    try {
      const updatedCard = await api.changeLikeStatus(card._id, card.isLiked);
      setCards((current) =>
        current.map((c) => (c._id === updatedCard._id ? updatedCard : c)),
      );
    } catch (error) {
      console.error(error);
    }
  };

  const handleCardDelete = async (card: CardData) => {
    try {
      await api.deleteCard(card._id);
      setCards((current) => current.filter((c) => c._id !== card._id));
      handleClosePopup();
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddPlaceSubmit = async (data: CardFormData) => {
    try {
      const newCard = await api.addCard(data);
      setCards((current) => [newCard, ...current]);
      handleClosePopup();
    } catch (error) {
      console.error(error);
    }
  };

  const handleUpdateUser = async (name: string, about: string) => {
    try {
      const updatedUser = await api.updateUserInfo(name, about);
      setCurrentUser((previous) => ({
        ...updatedUser,
        email: previous?.email,
      }));
      handleClosePopup();
    } catch (error) {
      console.error(error);
    }
  };

  const handleUpdateAvatar = async (avatar: string) => {
    try {
      const updatedUser = await api.updateUserAvatar(avatar);
      setCurrentUser((previous) => ({
        ...updatedUser,
        email: previous?.email,
      }));
      handleClosePopup();
    } catch (error) {
      console.error(error);
    }
  };

  function handleOpenPopup(popupConfig: PopupConfig) {
    setPopup(popupConfig);
  }

  function handleClosePopup() {
    setPopup(null);
  }

  return (
    <CurrentUserContext.Provider
      value={{
        currentUser,
        isLoading,
        isAuthenticated,
        handleLogin,
        handleRegister,
        handleLogout,
        handleUpdateUser,
        handleUpdateAvatar,
        handleAddPlaceSubmit,
      }}
    >
      <div className="page__content">
        <Header />
        <Routes>
          <Route path="/signin" element={<Login />} />
          <Route path="/signup" element={<Register />} />

          <Route element={<ProtectedRoute />}>
            <Route
              path="/"
              element={
                <Main
                  cards={cards}
                  popup={popup}
                  handleOpenPopup={handleOpenPopup}
                  handleClosePopup={handleClosePopup}
                  handleCardDelete={handleCardDelete}
                  handleCardLike={handleCardLike}
                />
              }
            />
          </Route>
        </Routes>
        <Footer />
      </div>

      <InfoTooltip
        isOpen={tooltip.isOpen}
        isSuccess={tooltip.isSuccess}
        onClose={handleCloseTooltip}
      />
    </CurrentUserContext.Provider>
  );
}

export default App;
