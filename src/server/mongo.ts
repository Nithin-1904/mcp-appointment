import { MongoClient } from "mongodb";
import mongoose from "mongoose";

const uri = process.env.MONGO_URI!;
let client: MongoClient;

export async function getDb() {
  if (!client) {
    client = new MongoClient(uri);
    await client
      .connect()
      .then(() => {
        console.log("Successfullt Connected to MongoDB");
      })
      .catch((err) => {
        console.log("Error Connecting to MongoDB", err);
      });
  }
  return client.db(process.env.MONGO_DB || "celerihealth");
}
