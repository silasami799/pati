import * as SQLite from 'expo-sqlite';

export type Pet = {
  id: number;
  name: string;
  type: string;
  birthDate: string | null;
};

export type CareItem = {
  id: number;
  petId: number;
  kind: string;
  title: string;
  dueDate: string;
  done: number;
};

const db = SQLite.openDatabaseSync('pati.db');

db.execSync(
  'CREATE TABLE IF NOT EXISTS pets (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, type TEXT NOT NULL, birthDate TEXT);'
);

db.execSync(
  'CREATE TABLE IF NOT EXISTS care_items (id INTEGER PRIMARY KEY AUTOINCREMENT, petId INTEGER NOT NULL, kind TEXT NOT NULL, title TEXT NOT NULL, dueDate TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0);'
);

export function getPets(): Pet[] {
  return db.getAllSync<Pet>('SELECT * FROM pets ORDER BY id DESC');
}

export function addPet(name: string, type: string, birthDate: string | null) {
  db.runSync('INSERT INTO pets (name, type, birthDate) VALUES (?, ?, ?)', [
    name,
    type,
    birthDate,
  ]);
}

export function deletePet(id: number) {
  db.runSync('DELETE FROM care_items WHERE petId = ?', [id]);
  db.runSync('DELETE FROM pets WHERE id = ?', [id]);
}

export function getCareItems(petId: number): CareItem[] {
  return db.getAllSync<CareItem>(
    'SELECT * FROM care_items WHERE petId = ? ORDER BY done ASC, dueDate ASC',
    [petId]
  );
}

export function addCareItem(
  petId: number,
  kind: string,
  title: string,
  dueDate: string
): number {
  const result = db.runSync(
    'INSERT INTO care_items (petId, kind, title, dueDate) VALUES (?, ?, ?, ?)',
    [petId, kind, title, dueDate]
  );
  return result.lastInsertRowId;
}

export function toggleCareItem(id: number, done: boolean) {
  db.runSync('UPDATE care_items SET done = ? WHERE id = ?', [done ? 1 : 0, id]);
}

export function deleteCareItem(id: number) {
  db.runSync('DELETE FROM care_items WHERE id = ?', [id]);
}