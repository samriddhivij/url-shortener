import dotenv from "dotenv";
dotenv.config();

import { createClient } from "redis";

console.log("Testing with URL:", process.env.REDIS_URL);

const client = createClient({
  url: process.env.REDIS_URL,
});

client.on("error", (err) => console.error("Redis error:", err.message));

async function run() {
  await client.connect();
  console.log("✅ Connected successfully!");
  await client.set("test-key", "hello world");
  const value = await client.get("test-key");
  console.log("Got value back:", value);
  await client.quit();
}

run();