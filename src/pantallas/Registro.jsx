import { useState } from "react";
import Campo from "../componentes/Campo";
import { emailValido, codigoValido } from "../utilidades/reglas";


export default function Registro({ usuarios, onRegistrar, volver }) {
  const [f, setF] = useState({ nombre: "", codigo: "", email: "", clave: "", clave2: "" });
  const [errores, setErrores] = useState({});
  const cambiar = (campo) => (e) => setF({ ...f, [campo]: e.target.value });

  const enviar = (e) => {
    e.preventDefault();
    const er = {};
    const codigo = f.codigo.trim().toUpperCase();
    const email = f.email.trim().toLowerCase();

    if (!f.nombre.trim()) er.nombre = "Campo obligatorio";
    if (!codigo) er.codigo = "Campo obligatorio";
    else if (!codigoValido(codigo)) er.codigo = "Formato incorrecto (ejemplo: E202610)";
    else if (usuarios.some((u) => u.codigo === codigo)) er.codigo = "Ese código ya está registrado";
    if (!email) er.email = "Campo obligatorio";
    else if (!emailValido(email)) er.email = "Formato incorrecto";
    else if (usuarios.some((u) => u.email === email)) er.email = "Ese correo ya está registrado";
    if (!f.clave) er.clave = "Campo obligatorio";
    else if (f.clave.length < 6) er.clave = "Mínimo 6 caracteres";
    if (f.clave2 !== f.clave) er.clave2 = "Las contraseñas no coinciden";

    setErrores(er);
    if (Object.keys(er).length) return;
    onRegistrar({ nombre: f.nombre.trim(), codigo, email, clave: f.clave, rol: "estudiante" });
  };

  return (
    <section className="tarjeta formulario">
      <h1>Crear cuenta de estudiante</h1>
      <form onSubmit={enviar} noValidate>
        <Campo etiqueta="Nombres y apellidos" error={errores.nombre}>
          <input value={f.nombre} onChange={cambiar("nombre")} />
        </Campo>
        <Campo etiqueta="Código de estudiante" error={errores.codigo}>
          <input value={f.codigo} onChange={cambiar("codigo")} placeholder="E202610" />
        </Campo>
        <Campo etiqueta="Correo" error={errores.email}>
          <input value={f.email} onChange={cambiar("email")} />
        </Campo>
        <Campo etiqueta="Contraseña" error={errores.clave}>
          <input type="password" value={f.clave} onChange={cambiar("clave")} />
        </Campo>
        <Campo etiqueta="Repetir contraseña" error={errores.clave2}>
          <input type="password" value={f.clave2} onChange={cambiar("clave2")} />
        </Campo>
        <button className="primario" type="submit">Crear cuenta</button>
      </form>
      <p className="suave">
        <button className="enlace" onClick={volver}>Ya tengo cuenta</button>
      </p>
    </section>
  );
}
