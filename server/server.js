require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const connectDB = require('./config/db');
const registerDocumentSocket = require('./socket/documentSocket');
const { setIo } = require('./controllers/notificationController');

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: app.locals.corsOrigin,
    },
  });

  app.set('io', io);
  setIo(io);
  registerDocumentSocket(io);

  server.listen(PORT, () => {
    console.log(`SyncPad server listening on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
