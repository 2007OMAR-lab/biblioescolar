import { useState } from "react";
import { norm, stockDisponible } from "../utilidades/reglas";


const PALABRAS_VACIAS = new Set([
  "quiero", "quisiera", "busco", "necesito", "una", "un", "unos", "unas", "el", "la", "los", "las",
  "de", "del", "sobre", "que", "para", "con", "libro", "libros", "algo", "me", "recomienda",
  "recomiendame", "dame", "tema", "y", "o", "en", "por", "mi", "muy",
]);

function coincide(t, texto) {
  return norm(texto)
    .split(/[^a-z0-9]+/)
    .some((w) => w === t || (t.length >= 4 && w.length >= 4 && (w.startsWith(t) || t.startsWith(w))));
}

function recomendar(consulta, libros, prestamos) {
  const palabras = norm(consulta).split(/[^a-z0-9]+/).filter((w) => w && !PALABRAS_VACIAS.has(w));
  return libros
    .map((l) => {
      let puntos = 0;
      palabras.forEach((t) => {
        if (coincide(t, l.categoria)) puntos += 3;
        if (coincide(t, l.titulo)) puntos += 2;
        if (coincide(t, l.autor)) puntos += 2;
      });
      return { libro: l, puntos };
    })
    .filter((x) => x.puntos > 0 && stockDisponible(x.libro, prestamos) > 0)
    .sort((a, b) => b.puntos - a.puntos)
    .slice(0, 3)
    .map((x) => x.libro);
}

export default function Recomendador({ libros, prestamos, irA }) {
  const [consulta, setConsulta] = useState("");
  const [resultado, setResultado] = useState(null);

  const preguntar = (e) => {
    e.preventDefault();
    if (!consulta.trim()) return setResultado({ error: "Campo obligatorio" });
    try {
      setResultado({ sugeridos: recomendar(consulta, libros, prestamos) });
    } catch (err) {
      setResultado({ error: "El asistente de IA no está disponible en este momento" });
    }
  };

  return (
    <div className="tarjeta asistente">
      <h2 style={{ marginTop: 0 }}>Asistente de recomendación</h2>
      <p className="suave">Cuéntame qué buscas, por ejemplo: “quiero una novela”.</p>
      <form onSubmit={preguntar} noValidate>
        <input
          value={consulta}
          onChange={(e) => setConsulta(e.target.value)}
          placeholder="¿Qué te gustaría leer?"
          aria-label="Consulta al asistente"
        />
        <button className="primario" type="submit">Recomendar</button>
      </form>
      {resultado && resultado.error && <p className="error" role="alert">{resultado.error}</p>}
      {resultado && resultado.sugeridos && resultado.sugeridos.length === 0 && (
        <p className="suave">No encontré libros disponibles para esa búsqueda. Prueba con una categoría o un autor.</p>
      )}
      {resultado && resultado.sugeridos && resultado.sugeridos.length > 0 && (
        <div className="rejilla" style={{ marginTop: "0.75rem" }}>
          {resultado.sugeridos.map((l) => (
            <button key={l.id} className="libro" onClick={() => irA("detalle", l.id)}>
              <strong>{l.titulo}</strong>
              <span>{l.autor}</span>
              <span className="chip ok">{stockDisponible(l, prestamos)} disponible(s)</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
