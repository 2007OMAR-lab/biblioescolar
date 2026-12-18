import { useState } from "react";
import Campo from "../componentes/Campo";
import { emailValido } from "../utilidades/reglas";


export default function Login({ usuarios, onLogin, irA }) {
  const [email, setEmail] = useState("");
  const [clave, setClave] = useState("");
  const [errores, setErrores] = useState({});

  const enviar = (e) => {
    e.preventDefault();
    const er = {};
    if (!email.trim()) er.email = "Campo obligatorio";
    else if (!emailValido(email.trim())) er.email = "Formato incorrecto";
    if (!clave) er.clave = "Campo obligatorio";
    else if (clave.length < 6) er.clave = "Mínimo 6 caracteres";
    setErrores(er);
    if (Object.keys(er).length) return;

    const u = usuarios.find((x) => x.email === email.trim().toLowerCase() && x.clave === clave);
    if (!u) {
      setErrores({ general: "Correo o contraseña incorrectos" });
      return;
    }
    onLogin(u);
  };

  return (
    <section className="tarjeta formulario">
      <h1>Iniciar sesión</h1>
      <p className="suave">Accede con tu correo del colegio.</p>
      <form onSubmit={enviar} noValidate>
        <Campo etiqueta="Correo" error={errores.email}>
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ana@colegio.edu.pe" />
        </Campo>
        <Campo etiqueta="Contraseña" error={errores.clave}>
          <input type="password" value={clave} onChange={(e) => setClave(e.target.value)} />
        </Campo>
        {errores.general && <p className="error" role="alert">{errores.general}</p>}
        <button className="primario" type="submit">Ingresar</button>
      </form>
      <p className="suave">
        ¿No tienes cuenta?{" "}
        <button className="enlace" onClick={() => irA("registro")}>Regístrate</button>
      </p>
      <p className="pista">Prueba: biblioteca@colegio.edu.pe o ana@colegio.edu.pe, clave 123456</p>
    </section>
  );
}
