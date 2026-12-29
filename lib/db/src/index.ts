import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

declare global {
  var _postgresPool: Pool | undefined;
}

const sqlHost = process.env["SQL_HOST"];
const sqlUser = process.env["SQL_USER"];
const sqlPassword = process.env["SQL_PASSWORD"];
const sqlDbName = process.env["SQL_DB_NAME"];

export const isDatabaseConfigured = Boolean(sqlHost && sqlDbName && sqlUser);

function createMockDb(): NodePgDatabase<typeof schema> {
  const noOp = {
    findMany: async () => [],
    findFirst: async () => null,
    findUnique: async () => null,
    create: async (d: any) => d?.data ?? {},
    update: async (d: any) => d?.data ?? {},
    delete: async () => ({}),
  };
  const chainable = (): any => {
    const fn: any = () => chainable();
    fn.then = (resolve: (v: any) => any) => Promise.resolve([]).then(resolve);
    return new Proxy(fn, {
      get: (_t, prop) => {
        if (prop === "then") return (resolve: (v: any) => any) => Promise.resolve([]).then(resolve);
        if (prop === "catch") return (reject: (v: any) => any) => Promise.resolve([]).catch(reject);
        if (prop === "finally") return (cb: () => any) => Promise.resolve([]).finally(cb);
        return () => chainable();
      },
    });
  };
  return new Proxy({} as NodePgDatabase<typeof schema>, {
    get: (_t, prop) => {
      if (prop === "query") return new Proxy({}, { get: () => noOp });
      if (prop === "transaction") return async (fn: any) => fn(createMockDb());
      return () => chainable();
    },
  });
}

let pool: Pool;
let db: NodePgDatabase<typeof schema>;

if (isDatabaseConfigured) {
  if (!global._postgresPool) {
    global._postgresPool = new Pool({
      host: sqlHost,
      user: sqlUser,
      password: sqlPassword,
      database: sqlDbName,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 15_000,
      keepAlive: true,
      keepAliveInitialDelayMillis: 10_000,
    });
    global._postgresPool.on("error", (err: Error & { code?: string }) => {
      const isTransientDisconnect =
        err?.code === "57P01" ||
        err?.code === "08006" ||
        err?.code === "ECONNRESET" ||
        /Connection terminated unexpectedly|terminated by administrator/i.test(err?.message || "");
      if (isTransientDisconnect) {
        // Cloud SQL scale-to-zero closes idle sockets; pg.Pool automatically reconnects on the next query.
        console.warn("[db] Idle SQL client closed by server; pool will reconnect automatically.");
        return;
      }
      console.error("[db] Unexpected error on idle SQL pool client:", err?.message || err);
    });
  }
  pool = global._postgresPool;
  db = drizzle(pool, { schema });
} else {
  console.warn("[db] Cloud SQL environment variables (SQL_HOST, SQL_USER, SQL_DB_NAME) not set — using in-memory fallback.");
  pool = {
    query: async () => ({ rows: [] }),
    connect: async () => ({ query: async () => ({ rows: [] }), release: () => {} }),
    end: async () => {},
    on: () => pool,
  } as unknown as Pool;
  db = createMockDb();
}

export { pool, db };
export * from "./schema";
