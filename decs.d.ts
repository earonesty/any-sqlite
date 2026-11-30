// The subset of react-native-nitro-sqlite used by the adapter. Installing the
// real package would pull in react-native typings and Node 20+ dependencies.
declare module "react-native-nitro-sqlite" {
  type SQLiteValue = string | number | boolean | ArrayBuffer | null | undefined;

  export interface QueryResult {
    results: Record<string, SQLiteValue>[];
  }

  export interface BatchQueryCommand {
    query: string;
    params?: SQLiteValue[] | SQLiteValue[][];
  }

  export interface NitroSQLiteConnection {
    executeAsync(query: string, params?: SQLiteValue[]): Promise<QueryResult>;
    executeBatchAsync(commands: BatchQueryCommand[]): Promise<unknown>;
    close(): void;
    delete(): void;
  }

  export function open(options: { name: string }): NitroSQLiteConnection;
}
