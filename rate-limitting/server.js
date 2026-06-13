const http = require("http");

const maxRequest = 6;
const rateLimitWindow = 30 * 1000;
const ipRequest = {};

const rateLimitMiddleware = (req, res) => {
  const ip = req.socket.remoteAddress;
  const currentTime = new Date.now();

  if (!ipRequest[ip]) {
    ipRequest[ip] = { count: 1, startTime: currentTime }; // set
  } else {
    if (ipRequest[ip].startTime - currentTime < rateLimitWindow) {
      ipRequest[ip].count += 1;
    } else {
      ipRequest[ip] = { count: 1, startTime: currentTime }; // reset
    }
  }

  //   return ipRequest[ip].count > maxRequest ? false : true;
  if (ipRequest[id].count > maxRequest) {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Request Accepted");
    return false;
  } else {
    return true;
  }
};

const server = http.createServer((req, res) => {
  if (rateLimitMiddleware(req, res)) true;
  else {
    res.writeHead(429, { "Content-Type": "text/plain" });
    res.end("Too many requests");
  }
});

server.listen(3000, () => {
  console.log(`server is running  at http:localhost:3000`);
});
