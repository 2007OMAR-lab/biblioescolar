import { useState } from "react";
import Campo from "../componentes/Campo";
import PlazoPrestamo from "../componentes/PlazoPrestamo";
import { TARIFA_MULTA, hoy, aISO, sumarDiasHabiles, diasRetraso, calcularMulta, soles, codigoValido, stockDisponible, contiene } from "../utilidades/reglas";


export default function GestionPrestamos({ libros, prestamos, usuarios, plazo, onCambiarPlazo, onPrestar, onDevolver }) {
  const [codigo, setCodigo] = useState("");
  const [libroId, setLibroId] = useState("");
  const [errores, setErrores] = useState({});
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [buscaLibro, setBuscaLibro] = useState("");

  const libroSel = libros.find((l) => l.id === Number(libroId));
  const venceVista = libroSel ? aISO(sumarDiasHabiles(hoy(), plazo)) : null;
  const activos = prestamos.filter((p) => !p.devuelto);
  const visibles = activos.filter((p) => {
    const libro = libros.find((l) => l.id === p.libroId);
    const est = usuarios.find((u) => u.codigo === p.codigo);
    const vencido = diasRetraso(p.vence) > 0;
    return (
      (filtroEstado === "todos" || (filtroEstado === "vencidos") === vencido) &&
      contiene(busqueda, libro ? libro.titulo : "", est ? est.nombre : "", p.codigo)
    );
  });
  const totalMultas = activos.reduce((s, p) => s + calcularMulta(p.vence), 0);

  const registrar = (e) => {
    e.preventDefault();
    const er = {};
    const cod = codigo.trim().toUpperCase();

    if (!cod) er.codigo = "Campo obligatorio";
    else if (!codigoValido(cod)) er.codigo = "Formato incorrecto (ejemplo: E202601)";
    else if (!usuarios.some((u) => u.codigo === cod)) er.codigo = "No existe un estudiante con ese código";
    if (!libroSel) er.libro = "Selecciona un libro";

    if (!er.codigo && !er.libro) {
      if (stockDisponible(libroSel, prestamos) <= 0) er.libro = "Sin stock disponible de este libro";
      const vencidos = activos.filter((p) => p.codigo === cod && diasRetraso(p.vence) > 0);
      if (vencidos.length > 0) er.codigo = "El estudiante tiene préstamos vencidos y multa pendiente";
    }

    setErrores(er);
    if (Object.keys(er).length) return;
    onPrestar(cod, libroSel.id);
    setCodigo("");
    setLibroId("");
  };

  const devolver = (p) => {
    const libro = libros.find((l) => l.id === p.libroId);
    const m = calcularMulta(p.vence);
    const texto = `¿Confirmar la devolución de "${libro.titulo}"?` + (m > 0 ? `\nMulta a cobrar: ${soles(m)}` : "");
    if (window.confirm(texto)) onDevolver(p.id);
  };

  return (
    <section>
      <h1>Préstamos y devoluciones</h1>

      <PlazoPrestamo plazo={plazo} onCambiar={onCambiarPlazo} />

      <div className="tarjeta formulario ancho">
        <h2>Registrar préstamo</h2>
        <form onSubmit={registrar} noValidate>
          <Campo etiqueta="Código del estudiante" error={errores.codigo}>
            <input value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="E202602" />
          </Campo>
          <Campo etiqueta="Libro" error={errores.libro}>
            <input
              type="search"
              value={buscaLibro}
              onChange={(e) => setBuscaLibro(e.target.value)}
              placeholder="Buscar libro por título, autor o categoría"
            />
            <select size="5" value={libroId} onChange={(e) => setLibroId(e.target.value)}>
              {libros
                .filter((l) => contiene(buscaLibro, l.titulo, l.autor, l.categoria))
                .map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.titulo} ({stockDisponible(l, prestamos)} disp.)
                  </option>
                ))}
            </select>
            {libroSel && (
              <p className="suave">Libro seleccionado: <strong>{libroSel.titulo}</strong></p>
            )}
          </Campo>
          {venceVista && (
            <p className="suave">Fecha límite de devolución: <strong>{venceVista}</strong></p>
          )}
          <button className="primario" type="submit">Registrar préstamo</button>
        </form>
      </div>

      <h2>Préstamos activos</h2>
      <p className="suave">Multas pendientes en total: <strong>{soles(totalMultas)}</strong> (tarifa {soles(TARIFA_MULTA)} por día)</p>
      {activos.length === 0 && <p className="vacio">No hay préstamos activos.</p>}
      {activos.length > 0 && (
        <div className="filtros">
          <input type="search" placeholder="Buscar por libro, estudiante o código" value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)} aria-label="Buscar préstamo" />
          <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} aria-label="Estado">
            <option value="todos">Todos</option>
            <option value="atiempo">A tiempo</option>
            <option value="vencidos">Vencidos</option>
          </select>
        </div>
      )}
      {activos.length > 0 && visibles.length === 0 && <p className="vacio">No hay préstamos con ese criterio.</p>}
      <div className="tabla-scroll">
        {visibles.length > 0 && (
          <table>
            <thead>
              <tr><th>Libro</th><th>Estudiante</th><th>Vence</th><th>Retraso</th><th>Multa</th><th></th></tr>
            </thead>
            <tbody>
              {visibles.map((p) => {
                const libro = libros.find((l) => l.id === p.libroId);
                const est = usuarios.find((u) => u.codigo === p.codigo);
                const dias = diasRetraso(p.vence);
                return (
                  <tr key={p.id} className={dias > 0 ? "vencido" : ""}>
                    <td>{libro.titulo}</td>
                    <td>{est ? est.nombre : p.codigo}</td>
                    <td>{p.vence}</td>
                    <td>{dias > 0 ? `${dias} día(s)` : "A tiempo"}</td>
                    <td>{soles(calcularMulta(p.vence))}</td>
                    <td><button className="secundario" onClick={() => devolver(p)}>Registrar devolución</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
