// Prueba reproducible sin servicios externos. Usa filas y consultas del proyecto.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {iniciar} from './app.js';
const db = new DatabaseSync(':memory:');
const leer = archivo => readFileSync(new URL(archivo,import.meta.url),'utf8');
db.exec("PRAGMA foreign_keys=ON; ATTACH ':memory:' AS Libros; ATTACH ':memory:' AS Registro;");
let esquema = '';
for (let sql of leer('sql/01_estructura.sql').split(';').map(x=>x.trim()).filter(Boolean)) {
  if (sql.startsWith('CREATE DATABASE')) continue;
  if (sql.startsWith('USE ')) { esquema=sql.slice(4); continue; }
  db.exec(sql.replace('IF NOT EXISTS ','IF NOT EXISTS '+esquema+'.')
    .replaceAll('INT PRIMARY KEY AUTO_INCREMENT','INTEGER PRIMARY KEY AUTOINCREMENT')
    .replace(' ENGINE=InnoDB',''));
}
db.exec(leer('sql/02_datos.sql').replace('USE Libros;','')
  .replace('START TRANSACTION','BEGIN').replaceAll('INSERT INTO ','INSERT INTO Libros.'));
function consultar(sql, args=[]) {
  const stmt=db.prepare(sql);
  if (sql.startsWith('INSERT')) return {insertId:Number(stmt.run(...args).lastInsertRowid)};
  return stmt.all(...args);
}
function horaEjemplo(lat,lon) {
  if (Math.abs(lat-25.6866)>0.001 || Math.abs(lon+100.3161)>0.001)
    throw new Error('La demostración utiliza solamente el punto de Monterrey');
  return {zona:'America/Monterrey',hora_local:'2026-11-27 10:00:00'};
}
iniciar(consultar,horaEjemplo,true);
console.log('Demostración local en http://127.0.0.1:'+(process.env.PORT || 3000));
