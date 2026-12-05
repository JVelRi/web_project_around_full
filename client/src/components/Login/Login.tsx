import { useContext, useState } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import useFormValidation from "../../hooks/useFormValidation";
import CurrentUserContext from "../../contexts/CurrentUserContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { errors, isValid, handleChange, validateForm } = useFormValidation();
  const { handleLogin, isAuthenticated, isLoading } =
    useContext(CurrentUserContext);

  function onEmailChange(e: ChangeEvent<HTMLInputElement>) {
    setEmail(e.target.value);
    handleChange(e);
  }

  function onPasswordChange(e: ChangeEvent<HTMLInputElement>) {
    setPassword(e.target.value);
    handleChange(e);
  }

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (!validateForm(e.currentTarget)) return;
    await handleLogin(email, password);
  }

  if (isLoading) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;

  return (
    <div className="auth-page">
      <section className="auth">
        <h2 className="auth__title">Inicia sesión</h2>

        <form className="auth__form" noValidate onSubmit={handleSubmit}>
          <input
            className={`auth__input ${errors.email ? "auth__input_type_error" : ""}`}
            name="email"
            placeholder="Correo electrónico"
            required
            type="email"
            value={email}
            onChange={onEmailChange}
          />
          <span className="auth__error">{errors.email}</span>

          <input
            className={`auth__input ${errors.password ? "auth__input_type_error" : ""}`}
            name="password"
            placeholder="Contraseña"
            required
            type="password"
            value={password}
            onChange={onPasswordChange}
          />
          <span className="auth__error">{errors.password}</span>

          <button className="auth__button" type="submit" disabled={!isValid}>
            Inicia sesión
          </button>
        </form>

        <p className="auth__footer">
          ¿Aún no eres miembro?{" "}
          <Link className="auth__link" to="/signup">
            Regístrate aquí
          </Link>
        </p>
      </section>
    </div>
  );
}
