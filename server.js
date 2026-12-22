import { createBareServer } from '@tomphttp/bare-server-node';
import { uvPath } from '@titaniumnetwork-dev/ultraviolet';
import express from 'express';
import http from 'node:http';

const app = express();
const server = http.createServer();
const bare = createBareServer('/bare/');

// Show your website pages from the "public" folder
app.use(express.static('public'));

// Load the proxy engine
app.use('/uv/', express.static(uvPath));

// Handle normal web traffic
server.on('request', (req, res) => {
  if (bare.shouldRoute(req)) {
    bare.routeRequest(req, res);
  } else {
    app(req, res);
  }
});

// Handle live connections (for games and chat)
server.on('upgrade', (req, socket, head) => {
  if (bare.shouldRoute(req)) {
    bare.routeUpgrade(req, socket, head);
  } else {
    socket.end();
  }
});

// Start the server on whatever port the cloud computer picks
const port = process.env.PORT || 8080;
server.listen(port, () => {
  console.log('Server is running!');
});
