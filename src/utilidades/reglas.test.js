import test from "node:test";
import assert from "node:assert/strict";
import {
  sumarDiasHabiles, calcularMulta, aISO, desplazar, stockDisponible,
  contiene, estadoPrestamo, estadisticasLibros, codigoValido, emailValido,
} from "./reglas.js";

test("la fecha límite se salta sábado y domingo", () => {
  const viernes = new Date(2026, 0, 2); // viernes 2 de enero de 2026
  assert.equal(aISO(sumarDiasHabiles(viernes, 1)), "2026-01-05"); // lunes
  assert.equal(aISO(sumarDiasHabiles(viernes, 5)), "2026-01-09"); // viernes siguiente
});

test("la multa es S/ 0.50 por día de retraso", () => {
  assert.equal(calcularMulta(desplazar(-4)), 2);
  assert.equal(calcularMulta(desplazar(3)), 0);
});

test("el stock disponible descuenta los préstamos activos", () => {
  const libro = { id: 1, total: 3 };
  const prestamos = [
    { libroId: 1, devuelto: null },
    { libroId: 1, devuelto: "2026-01-02" },
    { libroId: 2, devuelto: null },
  ];
  assert.equal(stockDisponible(libro, prestamos), 2);
});

test("la búsqueda ignora tildes y mayúsculas", () => {
  assert.ok(contiene("MATEMATICA", "Matemática 1", "Autor"));
  assert.ok(contiene("", "cualquier cosa"));
  assert.ok(!contiene("física", "Matemática 1"));
});

test("estado del préstamo: activo, vencido o devuelto", () => {
  assert.equal(estadoPrestamo({ vence: desplazar(2), devuelto: null }), "activo");
  assert.equal(estadoPrestamo({ vence: desplazar(-1), devuelto: null }), "vencido");
  assert.equal(estadoPrestamo({ vence: desplazar(-1), devuelto: "2026-01-01" }), "devuelto");
});

test("las estadísticas ordenan los libros más prestados", () => {
  const libros = [
    { id: 1, titulo: "A", categoria: "Novela" },
    { id: 2, titulo: "B", categoria: "Ciencia" },
  ];
  const prestamos = [{ libroId: 2 }, { libroId: 2 }, { libroId: 1 }];
  const { porLibro, porCategoria } = estadisticasLibros(libros, prestamos);
  assert.equal(porLibro[0].libro.titulo, "B");
  assert.equal(porLibro[0].veces, 2);
  assert.equal(porCategoria[0].categoria, "Ciencia");
});

test("validaciones de código de estudiante y correo", () => {
  assert.ok(codigoValido("E202601"));
  assert.ok(!codigoValido("202601"));
  assert.ok(emailValido("ana@colegio.edu.pe"));
  assert.ok(!emailValido("ana@colegio"));
});
