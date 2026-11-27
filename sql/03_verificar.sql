SHOW CREATE TABLE Libros.Autores;
SHOW CREATE TABLE Libros.Libros;
SHOW CREATE TABLE Registro.horas;
SELECT COUNT(*) AS autores FROM Libros.Autores;
SELECT COUNT(*) AS libros FROM Libros.Libros;
SELECT a.id_autor, a.nombre, a.apellidos, COUNT(*) AS libros
FROM Libros.Autores a JOIN Libros.Libros l ON a.id_autor=l.id_autor
GROUP BY a.id_autor,a.nombre,a.apellidos HAVING COUNT(*)>1;
SELECT * FROM Registro.horas ORDER BY id DESC LIMIT 5;
