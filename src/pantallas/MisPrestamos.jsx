import { useState } from "react";
import { hoy, deISO, diasRetraso, calcularMulta, soles, contiene, estadoPrestamo } from "../utilidades/reglas";


export default function MisPrestamos({ libros, prestamos, usuario }) {
  const [texto, setTexto] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState("todos");
  const todos = prestamos.filter((p) => p.codigo === usuario.codigo).sort((a, b) => b.id - a.id);
  const mios = todos.filter((p) => {
    const libro = libros.find((l) => l.id === p.libroId);
    return (estadoFiltro === "todos" || estadoPrestamo(p) === estadoFiltro) && contiene(texto, libro ? libro.titulo : "");
  });
  const multaTotal = todos.reduce((s, p) => s + calcularMulta(p.vence, p.devuelto ? deISO(p.devuelto) : hoy()), 0);

  return (
    <section>
      <h1>Mis préstamos</h1>
      <p className="suave">Total de multas: <strong>{soles(multaTotal)}</strong></p>
      {todos.length === 0 && <p className="vacio">Aún no tienes préstamos. Busca un libro en el catálogo.</p>}
      {todos.length > 0 && (
        <div className="filtros">
          <input type="search" placeholder="Buscar por título del libro" value={texto}
            onChange={(e) => setTexto(e.target.value)} aria-label="Buscar en mi historial" />
          <select value={estadoFiltro} onChange={(e) => setEstadoFiltro(e.target.value)} aria-label="Estado">
            <option value="todos">Todos</option>
            <option value="activo">En curso</option>
            <option value="vencido">Vencidos</option>
            <option value="devuelto">Devueltos</option>
          </select>
        </div>
      )}
      {todos.length > 0 && mios.length === 0 && <p className="vacio">No hay préstamos con ese criterio.</p>}
      <div className="lista">
        {mios.map((p) => {
          const libro = libros.find((l) => l.id === p.libroId);
          const ref = p.devuelto ? deISO(p.devuelto) : hoy();
          const dias = diasRetraso(p.vence, ref);
          let estado;
          if (p.devuelto) estado = <span className="chip">Devuelto el {p.devuelto}</span>;
          else if (dias > 0) estado = <span className="chip alerta">Vencido hace {dias} día(s) · multa {soles(calcularMulta(p.vence))}</span>;
          else estado = <span className="chip ok">En curso, vence el {p.vence}</span>;
          return (
            <div className="tarjeta fila" key={p.id}>
              <div>
                <strong>{libro.titulo}</strong>
                <div className="suave">Prestado el {p.fecha}</div>
              </div>
              {estado}
            </div>
          );
        })}
      </div>
    </section>
  );
}
