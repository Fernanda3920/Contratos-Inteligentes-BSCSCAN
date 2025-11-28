/*Configuración de proxy para redireccionar requests de la API durante desarrollo */
const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  // Todas las requests a /api serán redirigidas al endpoint externo
  app.use(
    '/api',
    createProxyMiddleware({
      target: 'http://quotes.stormconsultancy.co.uk', // API externa para obtener citas
      changeOrigin: true, // Modificar el header 'Origin' de la request
      pathRewrite: {
        '^/api': '', // Remover /api del path antes de hacer la request
      },
    })
  );
};
