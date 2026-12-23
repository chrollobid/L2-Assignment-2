import express from "express";
import { initDB } from "./config/db";
import app from "./app";
import config from "./config/env";
const main = async () => {
  await initDB();
  app.listen(config.port, () => {
    console.log(`App running on port ${config.port}`);
  });
};
main();
