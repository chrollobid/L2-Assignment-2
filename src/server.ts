import express from "express";
import { initDB } from "./db";
import app from "./app";
import config from "./config";
const main = async () => {
  await initDB();
  app.listen(config.port, () => {
    console.log(`App running on port ${config.port}`);
  });
};
main();
