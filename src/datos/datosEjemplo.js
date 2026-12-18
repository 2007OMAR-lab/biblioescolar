import { desplazar } from "../utilidades/reglas";


export const USUARIOS_INICIALES = [
  { nombre: "Rosa Medina", codigo: null, email: "biblioteca@colegio.edu.pe", clave: "123456", rol: "bibliotecario" },
  { nombre: "Ana Torres", codigo: "E202601", email: "ana@colegio.edu.pe", clave: "123456", rol: "estudiante" },
  { nombre: "Luis Ramos", codigo: "E202602", email: "luis@colegio.edu.pe", clave: "123456", rol: "estudiante" },
  { nombre: "Carla Díaz", codigo: "E202603", email: "carla@colegio.edu.pe", clave: "123456", rol: "estudiante" },
];

export const LIBROS_INICIALES = [
  { id: 1, titulo: "Cien años de soledad", autor: "Gabriel García Márquez", categoria: "Novela", total: 3, ubicacion: "Estante A2", cola: [] },
  { id: 2, titulo: "El principito", autor: "Antoine de Saint-Exupéry", categoria: "Novela", total: 2, ubicacion: "Estante A3", cola: [] },
  { id: 3, titulo: "Álgebra", autor: "Aurelio Baldor", categoria: "Matemática", total: 1, ubicacion: "Estante B1", cola: ["E202602"] },
  { id: 4, titulo: "Paco Yunque", autor: "César Vallejo", categoria: "Cuento", total: 2, ubicacion: "Estante A5", cola: [] },
  { id: 5, titulo: "Física conceptual", autor: "Paul G. Hewitt", categoria: "Ciencias", total: 2, ubicacion: "Estante D1", cola: [] },
  { id: 6, titulo: "Atlas del mundo", autor: "National Geographic", categoria: "Geografía", total: 1, ubicacion: "Estante E2", cola: [] },
  { id: 7, titulo: "Los ríos profundos", autor: "José María Arguedas", categoria: "Novela", total: 2, ubicacion: "Estante A4", cola: [] },
  { id: 8, titulo: "Biología", autor: "Helena Curtis", categoria: "Ciencias", total: 1, ubicacion: "Estante D3", cola: [] },
];

export const PRESTAMOS_INICIALES = [
  { id: 1, libroId: 1, codigo: "E202601", fecha: desplazar(-12), vence: desplazar(-5), devuelto: null },
  { id: 2, libroId: 2, codigo: "E202602", fecha: desplazar(-2), vence: desplazar(5), devuelto: null },
  { id: 3, libroId: 3, codigo: "E202603", fecha: desplazar(-3), vence: desplazar(4), devuelto: null },
  { id: 4, libroId: 4, codigo: "E202601", fecha: desplazar(-30), vence: desplazar(-21), devuelto: desplazar(-22) },
];
