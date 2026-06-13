const http = require("http");

const maxRequest = 6;
const rateLimitWindow = 30 * 1000;
const ipRequest = {};

const rateLimitMiddleware = (req, res) => {
  const ip = req.socket.remoteAddress;
  const currentTime = new Date.now();

  // if the ip is not present in the ipRequest object, initialize it with an empty array
  if (!ipRequest[ip]) {
    ipRequest[ip] = [];
  }

  // filter the requests that are within the rate limit window
  ipRequest[ip] = ipRequest[ip].filter(
    (timestamp) => currentTime - timestamp < rateLimitWindow,
  );

  // check if the number of requests from the ip is greater than or equal to the maxRequest
  if (ipRequest[ip].length >= maxRequest) {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Request Accepted");
    return false;
  } else {
    ipRequest[ip].push(currentTime);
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
