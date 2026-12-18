import { useState, useEffect } from "react";
import Login from "./pantallas/Login";
import Registro from "./pantallas/Registro";
import Catalogo from "./pantallas/Catalogo";
import Detalle from "./pantallas/Detalle";
import GestionPrestamos from "./pantallas/GestionPrestamos";
import MisPrestamos from "./pantallas/MisPrestamos";
import AdminLibros from "./pantallas/AdminLibros";
import Historial from "./pantallas/Historial";
import Estadisticas from "./pantallas/Estadisticas";
import { hoy, aISO, sumarDiasHabiles, calcularMulta, soles, cargarGuardado, guardarDatos, DIAS_PRESTAMO_INICIAL } from "./utilidades/reglas";
import { USUARIOS_INICIALES, LIBROS_INICIALES, PRESTAMOS_INICIALES } from "./datos/datosEjemplo";


export default function App() {
  const [guardado] = useState(cargarGuardado);
  const [usuarios, setUsuarios] = useState(guardado && guardado.usuarios ? guardado.usuarios : USUARIOS_INICIALES);
  const [libros, setLibros] = useState(guardado && guardado.libros ? guardado.libros : LIBROS_INICIALES);
  const [prestamos, setPrestamos] = useState(guardado && guardado.prestamos ? guardado.prestamos : PRESTAMOS_INICIALES);
  const [plazo, setPlazo] = useState(guardado && guardado.plazo ? guardado.plazo : DIAS_PRESTAMO_INICIAL);
  const [usuario, setUsuario] = useState(null);

  // Persistencia: los datos no se pierden al recargar la página
  useEffect(() => {
    guardarDatos({ usuarios, libros, prestamos, plazo });
  }, [usuarios, libros, prestamos, plazo]);

  // Navegación: la "pila" guarda las pantallas visitadas para poder volver
  const [pantalla, setPantalla] = useState("login");
  const [pila, setPila] = useState([]);
  const [libroSel, setLibroSel] = useState(null);
  const [aviso, setAviso] = useState(null);

  const avisar = (tipo, texto) => {
    setAviso({ tipo, texto });
    setTimeout(() => setAviso(null), 3500);
  };

  const irA = (destino, libroId = null) => {
    setPila([...pila, pantalla]);
    setPantalla(destino);
    if (libroId !== null) setLibroSel(libroId);
  };

  const volver = () => {
    const copia = [...pila];
    const anterior = copia.pop();
    setPila(copia);
    setPantalla(anterior);
  };

  const entrar = (u) => {
    setUsuario(u);
    setPila([]);
    setPantalla("catalogo");
    avisar("ok", `Bienvenido, ${u.nombre}`);
  };

  const salir = () => {
    setUsuario(null);
    setPila([]);
    setPantalla("login");
  };

  const registrarUsuario = (nuevo) => {
    setUsuarios([...usuarios, nuevo]);
    setPila([]);
    setPantalla("login");
    avisar("ok", "Cuenta creada. Ya puedes iniciar sesión.");
  };

  const unirseCola = (libroId) => {
    setLibros(libros.map((l) => (l.id === libroId ? { ...l, cola: [...l.cola, usuario.codigo] } : l)));
    avisar("ok", "Te uniste a la lista de espera");
  };

  const prestar = (codigo, libroId) => {
    const fecha = hoy();
    const nuevo = {
      id: prestamos.length + 1,
      libroId,
      codigo,
      fecha: aISO(fecha),
      vence: aISO(sumarDiasHabiles(fecha, plazo)),
      devuelto: null,
    };
    setPrestamos([...prestamos, nuevo]);
    // si el estudiante estaba en la cola de ese libro, sale de ella
    setLibros(libros.map((l) => (l.id === libroId ? { ...l, cola: l.cola.filter((c) => c !== codigo) } : l)));
    avisar("ok", `Préstamo registrado. Vence el ${nuevo.vence}`);
  };

  const devolver = (prestamoId) => {
    const p = prestamos.find((x) => x.id === prestamoId);
    const m = calcularMulta(p.vence);
    setPrestamos(prestamos.map((x) => (x.id === prestamoId ? { ...x, devuelto: aISO(hoy()) } : x)));
    const libro = libros.find((l) => l.id === p.libroId);
    let texto = "Devolución registrada.";
    if (m > 0) texto += ` Multa: ${soles(m)}.`;
    if (libro.cola.length > 0) texto += ` Avisar al siguiente en la cola: ${libro.cola[0]}.`;
    avisar(m > 0 ? "alerta" : "ok", texto);
  };

  const guardarLibro = (datos, id) => {
    if (id) {
      setLibros(libros.map((l) => (l.id === id ? { ...l, ...datos } : l)));
      avisar("ok", "Libro actualizado");
    } else {
      const nuevoId = libros.reduce((m, l) => Math.max(m, l.id), 0) + 1;
      setLibros([...libros, { id: nuevoId, ...datos, cola: [] }]);
      avisar("ok", "Libro agregado al catálogo");
    }
  };

  const eliminarLibro = (l) => {
    if (prestamos.some((p) => p.libroId === l.id)) {
      avisar("alerta", "No se puede eliminar: el libro tiene préstamos registrados");
      return;
    }
    if (!window.confirm(`¿Eliminar "${l.titulo}" del catálogo?`)) return;
    setLibros(libros.filter((x) => x.id !== l.id));
    avisar("ok", "Libro eliminado");
  };

  const cambiarPlazo = (n) => {
    setPlazo(n);
    avisar("ok", `Plazo de préstamo actualizado: ${n} días hábiles`);
  };

  const restablecer = () => {
    if (!window.confirm("¿Restablecer todos los datos a los de ejemplo? Se perderán los cambios.")) return;
    setUsuarios(USUARIOS_INICIALES);
    setLibros(LIBROS_INICIALES);
    setPrestamos(PRESTAMOS_INICIALES);
    setPlazo(DIAS_PRESTAMO_INICIAL);
    avisar("ok", "Datos restablecidos");
  };

  const esBiblio = usuario && usuario.rol === "bibliotecario";
  const libro = libros.find((l) => l.id === libroSel);

  return (
    <div className="app">
      <header className="barra">
        <span className="marca">BiblioEscolar</span>
        {usuario && (
          <nav>
            {pila.length > 0 && (
              <button className="nav" onClick={volver}>← Volver</button>
            )}
            <button className={pantalla === "catalogo" ? "nav activo" : "nav"} onClick={() => irA("catalogo")}>
              Catálogo
            </button>
            {esBiblio && (
              <button className={pantalla === "admin" ? "nav activo" : "nav"} onClick={() => irA("admin")}>
                Libros
              </button>
            )}
            {esBiblio && (
              <>
                <button className={pantalla === "historial" ? "nav activo" : "nav"} onClick={() => irA("historial")}>
                  Historial
                </button>
                <button className={pantalla === "estadisticas" ? "nav activo" : "nav"} onClick={() => irA("estadisticas")}>
                  Estadísticas
                </button>
              </>
            )}
            <button className={pantalla === "prestamos" ? "nav activo" : "nav"} onClick={() => irA("prestamos")}>
              {esBiblio ? "Préstamos" : "Mis préstamos"}
            </button>
            <span className="usuario">{usuario.nombre}</span>
            <button className="nav" onClick={salir}>Salir</button>
          </nav>
        )}
      </header>

      {aviso && (
        <div className={`aviso ${aviso.tipo}`} role="status" aria-live="polite">
          {aviso.texto}
        </div>
      )}

      <main>
        {!usuario && pantalla === "login" && <Login usuarios={usuarios} onLogin={entrar} irA={irA} />}
        {!usuario && pantalla === "registro" && (
          <Registro usuarios={usuarios} onRegistrar={registrarUsuario} volver={volver} />
        )}
        {usuario && pantalla === "catalogo" && <Catalogo libros={libros} prestamos={prestamos} irA={irA} />}
        {usuario && pantalla === "detalle" && (
          <Detalle libro={libro} prestamos={prestamos} usuario={usuario} plazo={plazo} onUnirseCola={unirseCola} irA={irA} />
        )}
        {usuario && pantalla === "prestamos" && esBiblio && (
          <GestionPrestamos
            libros={libros}
            prestamos={prestamos}
            usuarios={usuarios}
            onPrestar={prestar}
            plazo={plazo}
            onCambiarPlazo={cambiarPlazo}
            onDevolver={devolver}
          />
        )}
        {usuario && pantalla === "historial" && esBiblio && (
          <Historial libros={libros} prestamos={prestamos} usuarios={usuarios} />
        )}
        {usuario && pantalla === "estadisticas" && esBiblio && <Estadisticas libros={libros} prestamos={prestamos} />}
        {usuario && pantalla === "admin" && esBiblio && (
          <AdminLibros
            libros={libros}
            prestamos={prestamos}
            onGuardar={guardarLibro}
            onEliminar={eliminarLibro}
            onRestablecer={restablecer}
          />
        )}
        {usuario && pantalla === "prestamos" && !esBiblio && (
          <MisPrestamos libros={libros} prestamos={prestamos} usuario={usuario} />
        )}
      </main>
    </div>
  );
}
