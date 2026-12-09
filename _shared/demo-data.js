// Utilidades para generar datos FICTICIOS reproducibles en las demos (mismo resultado en cada visita).
export const PORTFOLIO_URL = 'https://priscila-brandan-portfolio.web.app';

export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const pick = (R, arr) => arr[Math.floor(R() * arr.length)];
export const int = (R, a, b) => a + Math.floor(R() * (b - a + 1));
export const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const phone = (R) => `11 ${int(R, 2000, 6999)}-${int(R, 1000, 9999)}`;
export const birth = (R) => `${int(R, 1965, 2006)}-${String(int(R, 1, 12)).padStart(2, '0')}-${String(int(R, 1, 28)).padStart(2, '0')}`;

export const FIRST_F = ['Agustina', 'Lucía', 'Micaela', 'Florencia', 'Belén', 'Rocío', 'Carolina', 'Paula', 'Antonella', 'Victoria', 'Juana', 'Catalina', 'Delfina', 'Pilar', 'Josefina', 'Malena', 'Abigail', 'Brenda', 'Candela', 'Daiana', 'Emilia', 'Guadalupe', 'Ivana', 'Jazmín', 'Lara', 'Luciana', 'Magdalena', 'Noelia', 'Olivia', 'Romina', 'Sabrina', 'Tamara', 'Ximena', 'Yamila', 'Zaira', 'Ailén', 'Celeste', 'Lourdes', 'Mora', 'Nerea'];
export const FIRST_M = ['Juan', 'Mateo', 'Santiago', 'Tomás', 'Lucas', 'Benjamín', 'Joaquín', 'Martín', 'Facundo', 'Nicolás', 'Gonzalo', 'Federico', 'Ignacio', 'Lautaro', 'Bruno', 'Ramiro', 'Diego', 'Franco', 'Emiliano', 'Thiago'];
export const LAST = ['Gómez', 'Fernández', 'Rodríguez', 'López', 'Martínez', 'Pérez', 'García', 'Sánchez', 'Romero', 'Sosa', 'Álvarez', 'Torres', 'Ruiz', 'Ramírez', 'Flores', 'Acosta', 'Benítez', 'Medina', 'Herrera', 'Suárez', 'Aguirre', 'Giménez', 'Molina', 'Castro', 'Ortiz', 'Silva', 'Núñez', 'Luna', 'Juárez', 'Cabrera', 'Ríos', 'Ferreyra', 'Godoy', 'Morales', 'Domínguez', 'Peralta', 'Vega', 'Paz', 'Quiroga', 'Ledesma'];
export const FIRST = [...FIRST_F, ...FIRST_M];
