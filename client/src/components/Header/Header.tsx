import { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import CurrentUserContext from "../../contexts/CurrentUserContext";
import logo from "../../assets/logo.svg";

export default function Header() {
  const { isAuthenticated, currentUser, handleLogout } =
    useContext(CurrentUserContext);
  const { pathname } = useLocation();

  return (
    <header className="header">
      <img className="header__logo" src={logo} alt="Around the U.S." />

      {isAuthenticated ? (
        <div className="header__user">
          <span className="header__email">{currentUser?.email}</span>
          <button
            className="header__logout"
            type="button"
            onClick={handleLogout}
          >
            Cerrar sesión
          </button>
        </div>
      ) : pathname === "/signin" ? (
        <Link className="header__auth-link" to="/signup">
          Regístrate
        </Link>
      ) : (
        <Link className="header__auth-link" to="/signin">
          Inicia sesión
        </Link>
      )}
    </header>
  );
}
