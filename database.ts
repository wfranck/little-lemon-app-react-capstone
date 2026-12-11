import * as SQLite from "expo-sqlite";

import { IMenuType } from "./types/menuType";

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync("little_lemon");
  }
  return dbPromise;
}

export async function createTable(): Promise<void> {
  const db = await getDb();
  await db.execAsync(
    `CREATE TABLE IF NOT EXISTS menu (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        description TEXT,
        price TEXT,
        image TEXT,
        category TEXT
      );`
  );
}

export async function getMenuItems(): Promise<IMenuType[]> {
  const db = await getDb();
  return db.getAllAsync<IMenuType>("SELECT * FROM menu");
}

export async function insertMenuItems(menuItems: IMenuType[]): Promise<void> {
  const db = await getDb();

  await Promise.all(
    menuItems.map((item) =>
      db.runAsync(
        `INSERT INTO menu (id, name, description, price, image, category) VALUES (?, ?, ?, ?, ?, ?)`,
        [
          item.id,
          item.name,
          item.description,
          item.price,
          item.image,
          item.category,
        ]
      )
    )
  );
}

export async function filterByQueryAndCategories(
  query: string,
  categories: string[]
): Promise<IMenuType[]> {
  const db = await getDb();

  let sql = "SELECT * FROM menu";
  const params: string[] = [];

  if (categories.length > 0) {
    sql += " WHERE category IN (" + categories.map(() => "?").join(", ") + ")";
    params.push(...categories);
  }

  if (query) {
    sql += categories.length > 0 ? " AND" : " WHERE";
    sql += " name LIKE ?";
    params.push(`%${query}%`);
  }

  sql += " ORDER BY id";

  return db.getAllAsync<IMenuType>(sql, params);
}
