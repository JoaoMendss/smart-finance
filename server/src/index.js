import app from './app.js';

const port = Number(process.env.PORT || 5000);

if (!process.env.JWT_SECRET) {
  console.error('Configure JWT_SECRET no arquivo server/.env antes de iniciar a API.');
  process.exitCode = 1;
} else {
  app.listen(port, '127.0.0.1', () => console.log(`✓ Smart Finance API rodando em http://127.0.0.1:${port}`));
}
