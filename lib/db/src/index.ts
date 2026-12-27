import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

export const isDatabaseConfigured = Boolean(process.env.DATABASE_URL);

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

let pool: pg.Pool;
let db: NodePgDatabase<typeof schema>;

if (isDatabaseConfigured) {
  pool = new Pool({ connectionString: process.env.DATABASE_URL });
  db = drizzle(pool, { schema });
} else {
  console.warn("[AI Studio] DATABASE_URL not set — running with in-memory no-op database mock");
  pool = {
    query: async () => ({ rows: [] }),
    connect: async () => ({ query: async () => ({ rows: [] }), release: () => {} }),
    end: async () => {},
    on: () => pool,
  } as unknown as pg.Pool;
  db = createMockDb();
}

export { pool, db };
export * from "./schema";
