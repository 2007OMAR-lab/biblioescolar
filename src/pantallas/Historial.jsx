import { useState } from "react";
import { contiene, estadoPrestamo, calcularMulta, deISO, soles } from "../utilidades/reglas";


const ETIQUETAS = { activo: "En curso", vencido: "Vencido", devuelto: "Devuelto" };

export default function Historial({ libros, prestamos, usuarios }) {
  const [texto, setTexto] = useState("");
  const [estado, setEstado] = useState("todos");

  const filas = prestamos
    .slice()
    .sort((a, b) => b.id - a.id)
    .map((p) => ({
      p,
      libro: libros.find((l) => l.id === p.libroId),
      est: usuarios.find((u) => u.codigo === p.codigo),
      estado: estadoPrestamo(p),
    }))
    .filter(
      (f) =>
        (estado === "todos" || f.estado === estado) &&
        contiene(texto, f.libro ? f.libro.titulo : "", f.est ? f.est.nombre : "", f.p.codigo)
    );

  return (
    <section>
      <h1>Historial de préstamos</h1>
      <div className="filtros">
        <input type="search" placeholder="Buscar por libro, estudiante o código" value={texto}
          onChange={(e) => setTexto(e.target.value)} aria-label="Buscar en el historial" />
        <select value={estado} onChange={(e) => setEstado(e.target.value)} aria-label="Estado">
          <option value="todos">Todos</option>
          <option value="activo">En curso</option>
          <option value="vencido">Vencidos</option>
          <option value="devuelto">Devueltos</option>
        </select>
      </div>
      <p className="suave">{filas.length} de {prestamos.length} préstamo(s)</p>
      {filas.length === 0 && <p className="vacio">No hay préstamos con ese criterio.</p>}
      {filas.length > 0 && (
        <div className="tabla-scroll">
          <table>
            <thead>
              <tr><th>Prestado</th><th>Libro</th><th>Estudiante</th><th>Vence</th><th>Devuelto</th><th>Estado</th><th>Multa</th></tr>
            </thead>
            <tbody>
              {filas.map(({ p, libro, est, estado: e }) => (
                <tr key={p.id} className={e === "vencido" ? "vencido" : ""}>
                  <td>{p.fecha}</td>
                  <td>{libro ? libro.titulo : "(libro eliminado)"}</td>
                  <td>{est ? est.nombre : p.codigo}</td>
                  <td>{p.vence}</td>
                  <td>{p.devuelto || "—"}</td>
                  <td>{ETIQUETAS[e]}</td>
                  <td>{soles(p.devuelto ? calcularMulta(p.vence, deISO(p.devuelto)) : calcularMulta(p.vence))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
