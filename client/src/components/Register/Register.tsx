import { useContext, useState } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import useFormValidation from "../../hooks/useFormValidation";
import CurrentUserContext from "../../contexts/CurrentUserContext";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { errors, isValid, handleChange, validateForm } = useFormValidation();
  const { handleRegister, isAuthenticated, isLoading } =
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
    await handleRegister(email, password);
  }

  if (isLoading) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;

  return (
    <div className="auth-page">
      <section className="auth">
        <h2 className="auth__title">Regístrate</h2>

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
            minLength={8}
            type="password"
            value={password}
            onChange={onPasswordChange}
          />
          <span className="auth__error">{errors.password}</span>

          <button className="auth__button" type="submit" disabled={!isValid}>
            Regístrate
          </button>
        </form>

        <p className="auth__footer">
          ¿Ya eres miembro?{" "}
          <Link className="auth__link" to="/signin">
            Inicia sesión aquí
          </Link>
        </p>
      </section>
    </div>
  );
}
