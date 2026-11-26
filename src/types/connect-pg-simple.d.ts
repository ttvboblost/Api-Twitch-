declare module "connect-pg-simple" {
  import type session from "express-session";
  import type { Pool } from "pg";

  interface PgStoreOptions {
    pool?: Pool;
    conString?: string;
    tableName?: string;
    createTableIfMissing?: boolean;
    ttl?: number;
  }

  function connectPgSimple(
    sessionModule: typeof import("express-session")
  ): new (options?: PgStoreOptions) => session.Store;

  export default connectPgSimple;
}
