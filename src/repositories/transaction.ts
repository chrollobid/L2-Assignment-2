import type { Pool, PoolClient } from "pg";
import { pool } from "../config/db";

export type Queryable = Pool | PoolClient;

/** Runs the work on one connection: all of it is saved, or none of it. */
export const withTransaction = async <T>(
  work: (client: PoolClient) => Promise<T>,
): Promise<T> => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
