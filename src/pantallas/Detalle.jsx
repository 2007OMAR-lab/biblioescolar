import { stockDisponible, sumarDiasHabiles, hoy, aISO } from "../utilidades/reglas";

export default function Detalle({ libro, prestamos, usuario, plazo, onUnirseCola, irA }) {
  if (!libro) return <p className="vacio">Selecciona un libro desde el catálogo.</p>;
  const stock = stockDisponible(libro, prestamos);
  const esBiblio = usuario.rol === "bibliotecario";
  const posicion = libro.cola.indexOf(usuario.codigo) + 1;
  const vence = aISO(sumarDiasHabiles(hoy(), plazo));

  return (
    <section className="tarjeta">
      <h1>{libro.titulo}</h1>
      <p>{libro.autor}</p>
      <dl className="datos">
        <div><dt>Categoría</dt><dd>{libro.categoria}</dd></div>
        <div><dt>Ubicación</dt><dd>{libro.ubicacion}</dd></div>
        <div><dt>Ejemplares</dt><dd>{libro.total}</dd></div>
        <div><dt>Disponibles</dt><dd>{stock}</dd></div>
        <div><dt>Lista de espera</dt><dd>{libro.cola.length} estudiante(s)</dd></div>
      </dl>

      {stock > 0 ? (
        <p>
          Si lo pides hoy, deberás devolverlo el <strong>{vence}</strong> ({plazo} días hábiles).
        </p>
      ) : (
        <p className="error">Sin ejemplares disponibles por ahora.</p>
      )}

      {!esBiblio && stock > 0 && <p className="suave">Acércate al mostrador de la biblioteca para llevarlo.</p>}

      {!esBiblio && stock === 0 && posicion === 0 && (
        <button className="primario" onClick={() => onUnirseCola(libro.id)}>Unirme a la lista de espera</button>
      )}
      {!esBiblio && posicion > 0 && (
        <p className="chip ok">Estás en la lista de espera, puesto n.º {posicion}</p>
      )}
      {esBiblio && (
        <button className="primario" onClick={() => irA("prestamos")}>Ir a registrar préstamo</button>
      )}
    </section>
  );
}
