import { open } from "../src/react-native";
import * as NitroSQLite from "react-native-nitro-sqlite";

jest.mock("react-native-nitro-sqlite", () => ({ open: jest.fn() }), {
  virtual: true,
});
let native: any;

beforeEach(() => {
  native = {
    executeAsync: jest.fn().mockResolvedValue({ results: [] }),
    executeBatchAsync: jest.fn().mockResolvedValue({ rowsAffected: 2 }),
    close: jest.fn(),
    delete: jest.fn(),
  };
  (NitroSQLite.open as jest.Mock).mockReturnValue(native);
});

test("opens the database by name", () => {
  open("app.db");
  expect(NitroSQLite.open).toHaveBeenCalledWith({ name: "app.db" });
});

test("returns rows and forwards bindings", async () => {
  const db = open("app.db");
  native.executeAsync.mockResolvedValue({ results: [{ id: 42 }] });
  await expect(db.execute("SELECT ?", [42, null, "text"])).resolves.toEqual([
    { id: 42 },
  ]);
  expect(native.executeAsync).toHaveBeenCalledWith("SELECT ?", [
    42,
    null,
    "text",
  ]);
  await expect(db.get("SELECT ?", [42])).resolves.toEqual({ id: 42 });
});

test("returns empty rows for writes and undefined from get", async () => {
  const db = open("app.db");
  await expect(db.execute("INSERT INTO foo VALUES (1)")).resolves.toEqual([]);
  await expect(db.get("SELECT empty")).resolves.toBeUndefined();
});

test("sends unbound and bound statements in the same Nitro SQLite batch", async () => {
  const db = open("app.db");
  await db.batch([
    ["DELETE FROM foo", []],
    ["INSERT INTO foo VALUES (?)", [1]],
    ["INSERT INTO foo VALUES (?)", [2]],
  ]);
  expect(native.executeBatchAsync).toHaveBeenCalledWith([
    { query: "DELETE FROM foo" },
    { query: "INSERT INTO foo VALUES (?)", params: [1] },
    { query: "INSERT INTO foo VALUES (?)", params: [2] },
  ]);
});

test("rejects driver errors", async () => {
  const db = open("app.db");
  const error = new Error("no such table");
  native.executeAsync.mockRejectedValue(error);
  await expect(db.execute("SELECT * FROM missing")).rejects.toBe(error);
});

test("closes and deletes through the driver", () => {
  const db = open("app.db");
  db.close();
  expect(native.close).toHaveBeenCalled();
  db.delete();
  expect(native.delete).toHaveBeenCalled();
});
