import app from './app.js';
import { env } from './config/env.js';

const server = app.listen(env.port, () => {
  console.log('');
  console.log(`  Merlin · ${env.isProd ? 'producción' : 'desarrollo'}`);
  console.log(`  http://localhost:${env.port}`);
  console.log('');
});

function shutdown(signal) {
  console.log(`\n${signal} recibido. Cerrando servidor...`);
  server.close(() => process.exit(0));

  // Si algo queda colgado, no bloqueamos el deploy para siempre.
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
