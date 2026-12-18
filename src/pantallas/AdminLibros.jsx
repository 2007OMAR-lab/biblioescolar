import { useState } from "react";
import Campo from "../componentes/Campo";
import { norm, stockDisponible, contiene } from "../utilidades/reglas";


const FORM_VACIO = { titulo: "", autor: "", categoria: "", total: "", ubicacion: "" };

export default function AdminLibros({ libros, prestamos, onGuardar, onEliminar, onRestablecer }) {
  const [f, setF] = useState(FORM_VACIO);
  const [editando, setEditando] = useState(null);
  const [errores, setErrores] = useState({});
  const [busqueda, setBusqueda] = useState("");
  const visibles = libros.filter((l) => contiene(busqueda, l.titulo, l.autor, l.categoria));
  const cambiar = (c) => (e) => setF({ ...f, [c]: e.target.value });

  const limpiar = () => {
    setF(FORM_VACIO);
    setEditando(null);
    setErrores({});
  };

  const enviar = (e) => {
    e.preventDefault();
    const er = {};
    const titulo = f.titulo.trim();
    const autor = f.autor.trim();
    const categoria = f.categoria.trim();
    const ubicacion = f.ubicacion.trim();
    const t = f.total.trim();

    if (!titulo) er.titulo = "Campo obligatorio";
    if (!autor) er.autor = "Campo obligatorio";
    if (!categoria) er.categoria = "Campo obligatorio";
    if (!ubicacion) er.ubicacion = "Campo obligatorio";

    if (!t) er.total = "Campo obligatorio";
    else if (!/^\d+$/.test(t) || Number(t) < 1) er.total = "Debe ser un entero mayor o igual a 1";
    else if (editando) {
      const prestados = prestamos.filter((p) => p.libroId === editando && !p.devuelto).length;
      if (Number(t) < prestados) er.total = `No puede ser menor a los ejemplares prestados (${prestados})`;
    }

    if (
      titulo && autor &&
      libros.some((l) => l.id !== editando && norm(l.titulo) === norm(titulo) && norm(l.autor) === norm(autor))
    ) {
      er.titulo = "Este libro ya existe en el catálogo";
    }

    setErrores(er);
    if (Object.keys(er).length) return;
    onGuardar({ titulo, autor, categoria, ubicacion, total: Number(t) }, editando);
    limpiar();
  };

  const editar = (l) => {
    setEditando(l.id);
    setF({ titulo: l.titulo, autor: l.autor, categoria: l.categoria, total: String(l.total), ubicacion: l.ubicacion });
    setErrores({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <section>
      <h1>Administrar libros</h1>

      <form className="tarjeta formulario ancho" onSubmit={enviar} noValidate>
        <h2>{editando ? "Editar libro" : "Agregar libro"}</h2>
        <div className="rejilla-form">
          <Campo etiqueta="Título" error={errores.titulo}>
            <input value={f.titulo} onChange={cambiar("titulo")} />
          </Campo>
          <Campo etiqueta="Autor" error={errores.autor}>
            <input value={f.autor} onChange={cambiar("autor")} />
          </Campo>
          <Campo etiqueta="Categoría" error={errores.categoria}>
            <input value={f.categoria} onChange={cambiar("categoria")} />
          </Campo>
          <Campo etiqueta="Total de ejemplares" error={errores.total}>
            <input value={f.total} onChange={cambiar("total")} inputMode="numeric" />
          </Campo>
          <Campo etiqueta="Ubicación" error={errores.ubicacion}>
            <input value={f.ubicacion} onChange={cambiar("ubicacion")} placeholder="Estante A1" />
          </Campo>
        </div>
        <div className="acciones">
          <button className="primario" type="submit">{editando ? "Guardar cambios" : "Agregar libro"}</button>
          {editando && <button type="button" className="secundario" onClick={limpiar}>Cancelar</button>}
        </div>
      </form>

      <h2>Libros registrados ({libros.length})</h2>
      <div className="filtros">
        <input type="search" placeholder="Buscar por título, autor o categoría" value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)} aria-label="Buscar en libros registrados" />
      </div>
      {visibles.length === 0 && <p className="vacio">No hay libros con ese criterio.</p>}
      <div className="tabla-scroll">
        <table>
          <thead>
            <tr><th>Título</th><th>Autor</th><th>Categoría</th><th>Total</th><th>Disp.</th><th></th></tr>
          </thead>
          <tbody>
            {visibles.map((l) => (
              <tr key={l.id}>
                <td>{l.titulo}</td>
                <td>{l.autor}</td>
                <td>{l.categoria}</td>
                <td>{l.total}</td>
                <td>{stockDisponible(l, prestamos)}</td>
                <td>
                  <div className="acciones">
                    <button className="secundario" onClick={() => editar(l)}>Editar</button>
                    <button className="peligro" onClick={() => onEliminar(l)}>Eliminar</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="pista">
        Los datos se guardan en este navegador (localStorage).{" "}
        <button className="enlace" onClick={onRestablecer}>Restablecer datos de ejemplo</button>
      </p>
    </section>
  );
}
