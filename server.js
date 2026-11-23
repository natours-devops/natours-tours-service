const mongoose = require('mongoose');
const dotenv = require('dotenv');
const dns = require('dns');
const { loadSecrets } = require('./utils/secretsManager');

dns.setServers(['1.1.1.1', '8.8.8.8']);

process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! Shutting down...');
  console.error(err.name, err.message);
  process.exit(1);
});

if (process.env.NODE_ENV !== 'production') {
  dotenv.config({ path: './config.env' });
}
let server;

async function start() {
  await loadSecrets();
  const app = require('./app');
  const DB = process.env.DATABASE.replace(
    '<PASSWORD>',
    encodeURIComponent(process.env.DATABASE_PASSWORD),
  );
  await mongoose.connect(DB);
  console.log('Tour Service DB connection successful');

  const port = process.env.PORT || 3002;
  server = app.listen(port, () => console.log(`Tour Service running on port ${port}`));
}

process.on('unhandledRejection', (err) => {
  console.error(err.name, err.message);
  if (server) server.close(() => process.exit(1));
  else process.exit(1);
});

start().catch(() => {
  console.error('Tour Service startup failed');
  process.exit(1);
});
