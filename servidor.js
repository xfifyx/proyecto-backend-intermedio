import mysql from 'mysql2/promise';
import {iniciar} from './app.js';

const pool = mysql.createPool({host:process.env.DB_HOST || '127.0.0.1',
  port:Number(process.env.DB_PORT || 3306), user:process.env.DB_USER,
  password:process.env.DB_PASSWORD, database:'Libros', dateStrings:true});
const conexion = await pool.getConnection();
console.log('Conexión MySQL establecida.');
conexion.release();

async function consultar(sql, parametros = []) {
  const [resultado] = await pool.execute(sql,parametros);
  return resultado;
}
async function horaPorPosicion(latitud,longitud) {
  if (!process.env.TIMEZONEDB_KEY) throw new Error('Falta TIMEZONEDB_KEY');
  const url = new URL('https://api.timezonedb.com/v2.1/get-time-zone');
  url.search = new URLSearchParams({key:process.env.TIMEZONEDB_KEY,
    format:'json', by:'position', lat:latitud, lng:longitud});
  const respuesta = await fetch(url,{signal:AbortSignal.timeout(12000)});
  if (!respuesta.ok) throw new Error('Servicio horario no disponible');
  const datos = await respuesta.json();
  if (datos.status !== 'OK' || !datos.zoneName ||
      !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(datos.formatted))
    throw new Error('Respuesta horaria inválida');
  return {zona:datos.zoneName, hora_local:datos.formatted};
}
iniciar(consultar,horaPorPosicion);
