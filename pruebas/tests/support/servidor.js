
const http = require('http');
const fs = require('fs');
const path = require('path');

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function iniciarServidor(carpeta, puerto) {
  const raiz = path.resolve(carpeta);

  const servidor = http.createServer((req, res) => {
    let ruta = decodeURIComponent(req.url.split('?')[0]);
    if (ruta === '/') ruta = '/index.html';

    const archivo = path.join(raiz, path.normalize(ruta));
    if (!archivo.startsWith(raiz)) {
      res.writeHead(403);
      return res.end('Prohibido');
    }

    fs.readFile(archivo, (err, datos) => {
      if (err) {
        res.writeHead(404);
        return res.end('No encontrado');
      }
      res.writeHead(200, { 'Content-Type': TIPOS[path.extname(archivo)] || 'application/octet-stream' });
      res.end(datos);
    });
  });

  return new Promise((resolve, reject) => {
    servidor.once('error', reject);
    servidor.listen(puerto, () => resolve(servidor));
  });
}

module.exports = { iniciarServidor };