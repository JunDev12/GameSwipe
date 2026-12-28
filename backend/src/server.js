const { env, validateEnv } = require('./config/env');
const prisma = require('./config/db');
const app = require('./app');

async function startServer() {
  validateEnv();

  const server = app.listen(env.port, () => {
    console.log(`[server] GameSwipe API running on port ${env.port} (${env.nodeEnv})`);
  });

  async function shutdown(signal) {
    console.log(`[server] ${signal} received, closing gracefully...`);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  }

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('[server] Fatal startup error:', err);
  process.exit(1);
});
