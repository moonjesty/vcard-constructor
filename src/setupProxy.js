const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function (app) {
  app.use(
    '/users',
    createProxyMiddleware({
      target: 'https://bot-speaker.com',
      changeOrigin: true,
      secure: false,
    })
  );
};
