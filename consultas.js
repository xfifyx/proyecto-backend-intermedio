export const catalogo = `SELECT l.id_libro, l.titulo, l.paginas, l.fecha_publicacion,
  l.editorial, a.nombre, a.apellidos FROM Libros.Libros l
  JOIN Libros.Autores a ON a.id_autor = l.id_autor`;
export const todos = catalogo + ' ORDER BY l.id_libro';
export const porId = catalogo + ' WHERE l.id_libro = ?';
export const autores = 'SELECT * FROM Libros.Autores ORDER BY id_autor';
export const guardar = `INSERT INTO Registro.horas
  (longitud, latitud, zona, hora_local) VALUES (?, ?, ?, ?)`;
