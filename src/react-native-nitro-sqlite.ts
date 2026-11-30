import type { NitroSQLiteConnection } from "react-native-nitro-sqlite";
import { open as OpenFunc } from "react-native-nitro-sqlite";
import { Database, primitive } from "./types";
export { Database } from "./types";

class Db implements Database {
  db: NitroSQLiteConnection;
  /** Open the app-supplied Nitro SQLite driver; options are reserved for compatibility. */
  constructor(name: string, opts: any) {
    this.db = OpenFunc({ name });
  }

  /** Execute a bound statement and return rows, or an empty array for writes. */
  async execute(sql: string, args?: primitive[]): Promise<any[]> {
    const { results } = await this.db.executeAsync(sql, args);
    return results;
  }

  /** Return the first result row, or undefined when the query returns no rows. */
  async get(sql: string, args?: primitive[]): Promise<any | undefined> {
    return (await this.execute(sql, args))[0];
  }

  /** Run each statement once in one transaction. Use an empty binding list for unbound SQL. */
  async batch(cmds: Array<[sql: string, args: primitive[]]>): Promise<void> {
    await this.db.executeBatchAsync(
      cmds.map(([query, params]) =>
        params.length === 0 ? { query } : { query, params }
      )
    );
  }

  /** Delete the database file; Nitro SQLite closes the connection first. */
  delete(): void {
    this.db.delete();
  }

  /** Close the native Nitro SQLite connection synchronously. */
  close(): void {
    this.db.close();
  }
}

/** Open a database with Nitro SQLite; the consuming app must install the driver. */
export function open(name: string, opts?: any) {
  return new Db(name, opts);
}
