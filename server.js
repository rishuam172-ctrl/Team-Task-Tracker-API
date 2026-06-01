import 'dotenv/config';

import app from './app.js';
import config from './src/config/config.js';
import { sequelize } from './src/models/index.js';

const PORT = config.port;

async function start() {
  try {

    await sequelize.authenticate();
    console.log('PostgreSQL DB connected');


    if (config.env === 'development') {
      await sequelize.sync({ alter: false });
      console.log('DB Schema synced');
    }

    app.listen(PORT, () => {
      console.log(`Server Running on port ${PORT} in ${config.env} mode`);
    });
  } catch (err) {
    console.error('[Startup] Fatal error:', err);
    process.exit(1);
  }
}


process.on('SIGTERM', async () => {
  console.log('[Server] SIGTERM received, shutting down gracefully...');
  await sequelize.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('[Server] SIGINT received, shutting down gracefully...');
  await sequelize.close();
  process.exit(0);
});

start();
