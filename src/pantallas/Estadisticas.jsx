import { estadisticasLibros, estadoPrestamo, calcularMulta, deISO, soles } from "../utilidades/reglas";

function Barras({ datos, max }) {
  return (
    <div className="barras">
      {datos.map((d) => (
        <div className="barra-fila" key={d.nombre}>
          <span className="barra-nombre">{d.nombre}</span>
          <div className="grafico-barra"><span style={{ width: (d.veces / max) * 100 + "%" }} /></div>
          <strong>{d.veces}</strong>
        </div>
      ))}
    </div>
  );
}

export default function Estadisticas({ libros, prestamos }) {
  const { porLibro, porCategoria } = estadisticasLibros(libros, prestamos);
  const topLibros = porLibro.filter((x) => x.veces > 0).slice(0, 5);
  const nunca = porLibro.filter((x) => x.veces === 0).length;
  const enCurso = prestamos.filter((p) => estadoPrestamo(p) === "activo").length;
  const vencidos = prestamos.filter((p) => estadoPrestamo(p) === "vencido").length;
  const multas = prestamos.reduce(
    (s, p) => s + (p.devuelto ? calcularMulta(p.vence, deISO(p.devuelto)) : calcularMulta(p.vence)),
    0
  );
  const resumen = [
    ["Libros en catálogo", libros.length],
    ["Ejemplares", libros.reduce((s, l) => s + l.total, 0)],
    ["Préstamos registrados", prestamos.length],
    ["En curso", enCurso],
    ["Vencidos", vencidos],
    ["Multas generadas", soles(multas)],
  ];

  return (
    <section>
      <h1>Estadísticas de libros</h1>
      <div className="rejilla">
        {resumen.map(([titulo, valor]) => (
          <div className="tarjeta" key={titulo}>
            <div className="suave">{titulo}</div>
            <strong style={{ fontSize: "1.5rem" }}>{valor}</strong>
          </div>
        ))}
      </div>

      <h2>Libros más prestados</h2>
      {topLibros.length === 0 && <p className="vacio">Todavía no hay préstamos para mostrar.</p>}
      <Barras datos={topLibros.map((x) => ({ nombre: x.libro.titulo, veces: x.veces }))} max={topLibros.length ? topLibros[0].veces : 1} />

      <h2>Categorías más prestadas</h2>
      <Barras datos={porCategoria.map((c) => ({ nombre: c.categoria, veces: c.veces }))} max={porCategoria.length && porCategoria[0].veces ? porCategoria[0].veces : 1} />

      <p className="suave">Libros que nunca se han prestado: <strong>{nunca}</strong></p>
    </section>
  );
}

