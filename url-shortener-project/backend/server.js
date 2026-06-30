//this is the file from which backend starts

import "dotenv/config"; // this reads .env file and loads Mongo url, redis url, PORT, BASE url into process.env
//koi bhi aur file cannot see those values until this line runs, so if any other file gets loaded before this and tries to read these values then gets undefined

import express from "express"; 
import cors from "cors";

import { connectDB } from "./config/db.js";
import { connectRedis } from "./config/redis.js";

import shortenRoutes from "./routes/shorten.js";
import analyticsRoutes from "./routes/analytics.js";
import redirectRoutes from "./routes/redirect.js";
//just importing them doesn't run anything yet (except creating the redis client object, which is why ordering matters)

const app = express(); //app is the actual web server object

app.set("trust proxy", 1);

app.use(cors()); //cors allows React frontend running on a different port (5173) to talk to backend (5000)
//browsers block cross origin requests by default unless the server explicitly allows it

app.use(express.json()); //it lets express read JSON request bodies so when frontend sends original url then express could parse it into req.body

app.use("/api", shortenRoutes);
app.use("/api", analyticsRoutes);
app.use("/", redirectRoutes);
// see notes abt reason of ordering of these routes and more abt express routing

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB(); //connects to mongodb
  await connectRedis(); //connects to redis

  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  }); //starts listening for requests
};

startServer();