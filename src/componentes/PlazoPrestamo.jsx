import { useState } from "react";
import Campo from "./Campo";


export default function PlazoPrestamo({ plazo, onCambiar }) {
  const [valor, setValor] = useState(String(plazo));
  const [error, setError] = useState("");

  const guardar = (e) => {
    e.preventDefault();
    const v = valor.trim();
    if (!v) return setError("Campo obligatorio");
    if (!/^\d+$/.test(v) || Number(v) < 1 || Number(v) > 30) {
      return setError("El plazo debe ser un entero entre 1 y 30 días hábiles");
    }
    setError("");
    onCambiar(Number(v));
  };

  return (
    <form className="tarjeta formulario ancho" onSubmit={guardar} noValidate>
      <h2>Plazo de préstamo</h2>
      <p className="suave">
        Plazo actual: <strong>{plazo} días hábiles</strong> (sin contar sábados ni domingos)
      </p>
      <Campo etiqueta="Nuevo plazo (1 a 30 días hábiles)" error={error}>
        <input value={valor} onChange={(e) => setValor(e.target.value)} inputMode="numeric" />
      </Campo>
      <button className="primario" type="submit">Cambiar plazo</button>
    </form>
  );
}
