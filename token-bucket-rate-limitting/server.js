const http = require("http");

const bucketSize = 16;
const refillRate = 1;
const ipBuckets = new Map();

const rateLimitMiddleware = (req, res) => {
  const ip = req.socket.remoteAddress;
  const currentTime = new Date.now();

  // if the ip is not present in the ipBuckets map, initialize it with a new bucket
  if (!ipBuckets.has(ip)) {
    ipBuckets.set(ip, {
      tokens: bucketSize,
      lastRefillTime: currentTime,
    });
  }

  // Get the bucket for the ip
  const bucket = ipBuckets.get(ip);

  // Refill the bucket based on the time elapsed
  const timeElapsed = (currentTime - bucket.lastRefillTime) / 1000;
  const tokensToRefill = Math.floor((timeElapsed * refillRate) / 1000);
  if (tokensToRefill > 0) {
    bucket.tokens = Math.min(bucketSize, bucket.tokens + tokensToRefill);
    bucket.lastRefillTime = currentTime;
  }

  // Check if there are enough tokens in the bucket
  if (bucket.tokens >= 1) {
    // Consume a token from the bucket
    bucket.tokens -= 1;
    ipBuckets.set(ip, bucket);
    return true;
  } else {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Request Accepted");
    return false;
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
