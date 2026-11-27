import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {todos, porId, autores, guardar} from './consultas.js';

export function iniciar(db, hora, demostracion = false) {
  return http.createServer(async (req, res) => {
    const ruta = req.url;
    function json(estado, datos) {
      res.writeHead(estado, {'Content-Type':'application/json; charset=utf-8'});
      res.end(JSON.stringify(datos));
    }
    try {
      if (req.method === 'GET' && ruta === '/') {
        res.setHeader('Content-Type','text/html; charset=utf-8');
        return res.end(await readFile(new URL('index.html', import.meta.url)));
      }
      if (req.method === 'GET' && ruta === '/api/modo') return json(200,{demostracion});
      if (req.method === 'GET' && ['/api/libros','/api/autores'].includes(ruta)) {
        return json(200, await db(ruta.endsWith('libros') ? todos : autores));
      }
      if (req.method === 'GET' && /^\/api\/libros\/\d+$/.test(ruta)) {
        const [fila] = await db(porId, [Number(ruta.split('/').pop())]);
        return json(fila ? 200 : 404, fila ?? {error:'Libro inexistente'});
      }
      if (req.method === 'POST' && ruta === '/api/horas') {
        let body = '';
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 1024) return json(413,{error:'Solicitud demasiado grande'});
        }
        let punto;
        try { punto = JSON.parse(body); } catch { return json(400,{error:'JSON inválido'}); }
        const {latitud, longitud} = punto ?? {};
        if (!Number.isFinite(latitud) || Math.abs(latitud)>90 ||
            !Number.isFinite(longitud) || Math.abs(longitud)>180)
          return json(400,{error:'Coordenadas inválidas'});
        const {zona, hora_local} = await hora(latitud,longitud);
        const resultado = await db(guardar,[longitud,latitud,zona,hora_local]);
        return json(201,{id:resultado.insertId,latitud,longitud,zona,hora_local});
      }
      json(404,{error:'Ruta inexistente'});
    } catch (error) {
      console.error(error.message);
      json(503,{error:'No se completó la operación. Revisa la conexión y la configuración del servidor.'});
    }
  }).listen(Number(process.env.PORT || 3000),'127.0.0.1');
}
