
export const TARIFA_MULTA = 0.5; 
export const DIAS_PRESTAMO_INICIAL = 7; 
export const hoy = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};
export const aISO = (d) => d.toLocaleDateString("en-CA"); // AAAA-MM-DD
export const deISO = (s) => new Date(s + "T00:00:00");
export const desplazar = (n) => {
  const d = hoy();
  d.setDate(d.getDate() + n);
  return aISO(d);
};


export function sumarDiasHabiles(fecha, n) {
  const d = new Date(fecha);
  let sumados = 0;
  while (sumados < n) {
    d.setDate(d.getDate() + 1);
    const dia = d.getDay();
    if (dia !== 0 && dia !== 6) sumados++;
  }
  return d;
}


export const diasRetraso = (vence, ref = hoy()) =>
  Math.max(0, Math.round((ref - deISO(vence)) / 86400000));


export const calcularMulta = (vence, ref) => diasRetraso(vence, ref) * TARIFA_MULTA;

export const soles = (n) => "S/ " + n.toFixed(2);
export const emailValido = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
export const codigoValido = (s) => /^E\d{6}$/.test(s);

export const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();


export const CLAVE_DATOS = "biblioescolar-datos-v1";
export function cargarGuardado() {
  try {
    const t = localStorage.getItem(CLAVE_DATOS);
    return t ? JSON.parse(t) : null;
  } catch (e) {
    return null;
  }
}
export function guardarDatos(datos) {
  try {
    localStorage.setItem(CLAVE_DATOS, JSON.stringify(datos));
  } catch (e) {}
}


export const stockDisponible = (libro, prestamos) =>
  libro.total - prestamos.filter((p) => p.libroId === libro.id && !p.devuelto).length;


export const estadoPrestamo = (p) => (p.devuelto ? "devuelto" : diasRetraso(p.vence) > 0 ? "vencido" : "activo");


export const contiene = (consulta, ...campos) => {
  const q = norm(consulta);
  return !q || campos.some((c) => norm(String(c)).includes(q));
};


export function estadisticasLibros(libros, prestamos) {
  const porLibro = libros
    .map((libro) => ({ libro, veces: prestamos.filter((p) => p.libroId === libro.id).length }))
    .sort((a, b) => b.veces - a.veces || a.libro.titulo.localeCompare(b.libro.titulo));
  const acumulado = {};
  porLibro.forEach((x) => {
    acumulado[x.libro.categoria] = (acumulado[x.libro.categoria] || 0) + x.veces;
  });
  const porCategoria = Object.entries(acumulado)
    .map(([categoria, veces]) => ({ categoria, veces }))
    .sort((a, b) => b.veces - a.veces);
  return { porLibro, porCategoria };
}
