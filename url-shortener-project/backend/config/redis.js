
import { createClient } from "redis"; 

const redisClient = createClient({
  url: process.env.REDIS_URL,
}); // it builds client using whatever REDIS_URL is at that moment

redisClient.on("error", (err) => {     //event listener
  console.error("Redis error FULL:", err);
  console.error("Redis error CODE:", err.code);
  console.error("Redis error NAME:", err.name);
});

redisClient.on("connect", () => {      //event listener
  console.log("Redis connected");
});
//these event listeners don't run immediately, they just say when this happens later, run this function

export const connectRedis = async () => { //it is the function that actually opens the connection over the network, called from server.js
  await redisClient.connect();
};

export default redisClient; //makes this one client instance available to every other file that needs it
