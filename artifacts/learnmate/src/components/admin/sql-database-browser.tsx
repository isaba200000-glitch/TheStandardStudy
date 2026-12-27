import { useEffect, useState } from "react";
import { onAuthStateChanged, type User as FirebaseUser } from "firebase/auth";
import { Database, LogOut, RefreshCw, ShieldCheck, Table2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  firebaseAuth,
  firebaseAuthFetch,
  logOutFirebase,
  signInWithGoogle,
} from "@/lib/firebase";
import { cn } from "@/lib/utils";

interface TableSummary {
  name: string;
  rowCount: number;
}

interface TableColumn {
  name: string;
  type: string;
}

interface TablePayload {
  table: string;
  columns: TableColumn[];
  rows: Record<string, unknown>[];
}

function formatCell(val: unknown): string {
  if (val === null || val === undefined) return "—";
  if (typeof val === "object") {
    try {
      const s = JSON.stringify(val);
      return s.length > 80 ? `${s.slice(0, 77)}...` : s;
    } catch {
      return String(val);
    }
  }
  const s = String(val);
  return s.length > 80 ? `${s.slice(0, 77)}...` : s;
}

export function SqlDatabaseBrowser() {
  const { toast } = useToast();
  const [fbUser, setFbUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [tables, setTables] = useState<TableSummary[]>([]);
  const [dbName, setDbName] = useState<string>("");
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [tableData, setTableData] = useState<TablePayload | null>(null);
  const [loadingTables, setLoadingTables] = useState(false);
  const [loadingRows, setLoadingRows] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(firebaseAuth, (user) => {
      setFbUser(user);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const loadTables = async () => {
    setLoadingTables(true);
    setError(null);
    try {
      const res = await firebaseAuthFetch("/api/admin/database/tables");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Unable to load database tables.");
        setTables([]);
        return;
      }
      const list = Array.isArray(data?.tables) ? (data.tables as TableSummary[]) : [];
      setTables(list);
      setDbName(typeof data?.database === "string" ? data.database : "postgresql");
      if (!selectedTable && list.length > 0) {
        const preferred =
          list.find((t) => t.name === "users")?.name ??
          list.find((t) => t.rowCount > 0)?.name ??
          list[0].name;
        setSelectedTable(preferred);
      }
    } catch {
      setError("Could not reach the database API. Please try again.");
    } finally {
      setLoadingTables(false);
    }
  };

  const loadTableRows = async (tableName: string) => {
    setLoadingRows(true);
    setError(null);
    try {
      const res = await firebaseAuthFetch(
        `/api/admin/database/tables/${encodeURIComponent(tableName)}?limit=50`,
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Unable to read table rows.");
        setTableData(null);
        return;
      }
      setTableData(data as TablePayload);
    } catch {
      setError("Could not load rows for this table.");
    } finally {
      setLoadingRows(false);
    }
  };

  useEffect(() => {
    if (!authReady) return;
    if (fbUser) {
      void loadTables();
    }
  }, [authReady, fbUser]);

  useEffect(() => {
    if (fbUser && selectedTable) {
      void loadTableRows(selectedTable);
    }
  }, [fbUser, selectedTable]);

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
      toast({ title: "Signed in with Google", description: "Loading live database tables…" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Google sign-in was cancelled.";
      toast({ title: "Sign-in failed", description: msg, variant: "destructive" });
    }
  };

  const handleSignOut = async () => {
    await logOutFirebase();
    setTables([]);
    setTableData(null);
    setSelectedTable(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground font-display">
              Live SQL Database Records
            </h2>
            <p className="text-xs text-muted-foreground">
              Browse every PostgreSQL table for students, roadmaps, mock tests, presentations, papers, and payments.
              {dbName ? ` Active database: ${dbName}.` : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {fbUser ? (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                {fbUser.email || "Verified Owner"}
              </span>
              <Button variant="outline" size="sm" onClick={loadTables} disabled={loadingTables}>
                <RefreshCw className={cn("mr-1.5 h-3.5 w-3.5", loadingTables && "animate-spin")} />
                Refresh
              </Button>
              <Button variant="ghost" size="sm" onClick={handleSignOut}>
                <LogOut className="mr-1.5 h-3.5 w-3.5" />
                Sign out
              </Button>
            </>
          ) : (
            <Button onClick={handleGoogleSignIn} size="sm" className="gap-2">
              <ShieldCheck className="h-4 w-4" />
              Sign in with Google (Owner)
            </Button>
          )}
        </div>
      </div>

      {!fbUser && (
        <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          <Database className="mx-auto mb-3 h-10 w-10 text-primary/70" />
          <h3 className="text-base font-bold text-foreground">Owner Sign-In Required</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            To protect student records, click <strong>Sign in with Google (Owner)</strong> using your verified owner Gmail to inspect live PostgreSQL tables directly inside this panel.
          </p>
          <Button onClick={handleGoogleSignIn} className="mt-4 gap-2">
            <ShieldCheck className="h-4 w-4" />
            Sign in with Google
          </Button>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {fbUser && tables.length > 0 && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-2xl border border-border bg-card p-3 shadow-sm lg:col-span-4 xl:col-span-3">
            <div className="mb-2 px-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Tables ({tables.length})
            </div>
            <div className="max-h-[480px] space-y-1 overflow-y-auto pr-1">
              {tables.map((t) => (
                <button
                  key={t.name}
                  type="button"
                  onClick={() => setSelectedTable(t.name)}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium transition",
                    selectedTable === t.name
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-foreground hover:bg-muted",
                  )}
                >
                  <span className="inline-flex min-w-0 items-center gap-2">
                    <Table2 className="h-3.5 w-3.5 shrink-0 opacity-75" />
                    <span className="truncate font-mono">{t.name}</span>
                  </span>
                  <span
                    className={cn(
                      "rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                      selectedTable === t.name
                        ? "bg-white/20 text-white"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {t.rowCount}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden lg:col-span-8 xl:col-span-9">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3.5">
              <div>
                <h3 className="font-mono text-sm font-bold text-foreground">
                  {selectedTable ?? "Select a table"}
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  Showing up to 50 rows (read-only view).
                </p>
              </div>
              {selectedTable && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => loadTableRows(selectedTable)}
                  disabled={loadingRows}
                >
                  <RefreshCw className={cn("mr-1.5 h-3.5 w-3.5", loadingRows && "animate-spin")} />
                  Reload
                </Button>
              )}
            </div>

            <div className="overflow-x-auto max-h-[480px]">
              {loadingRows ? (
                <div className="p-8 text-center text-sm text-muted-foreground">Loading rows…</div>
              ) : tableData && tableData.rows.length > 0 ? (
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-muted/80 backdrop-blur-sm">
                    <tr>
                      {tableData.columns.map((col) => (
                        <th
                          key={col.name}
                          className="whitespace-nowrap border-b border-border px-3 py-2.5 font-semibold text-foreground"
                        >
                          <div className="font-mono">{col.name}</div>
                          <div className="text-[10px] font-normal text-muted-foreground">
                            {col.type}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {tableData.rows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-muted/30">
                        {tableData.columns.map((col) => (
                          <td
                            key={col.name}
                            className="max-w-[260px] truncate whitespace-nowrap px-3 py-2 font-mono text-[11px] text-foreground"
                            title={formatCell(row[col.name])}
                          >
                            {formatCell(row[col.name])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  No rows yet in <span className="font-mono font-semibold">{selectedTable}</span>. Records will appear here automatically as students sign in and use the app.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
