import * as SQLite from 'expo-sqlite';

export type Pet = {
  id: number;
  name: string;
  type: string;
  birthDate: string | null;
  breed: string | null;
  gender: string | null;
  traits: string | null;
  photo: string | null;
  extras: string | null;
};

// Form tarafından gönderilen bilgiler (id ve fotoğraf hariç)
export type PetInput = {
  name: string;
  type: string;
  birthDate: string | null;
  breed: string | null;
  gender: string | null;
  traits: string | null;
  extras: string | null;
};

export type CareItem = {
  id: number;
  petId: number;
  kind: string;
  title: string;
  dueDate: string;
  done: number;
};

export type Food = {
  petId: number;
  bagGrams: number;
  dailyGrams: number;
  startDate: string;
};

export type PetDoc = {
  id: number;
  petId: number;
  title: string;
  category: string;
  photo: string;
  date: string;
};

export type WeightEntry = {
  id: number;
  petId: number;
  kg: number;
  date: string;
};

const db = SQLite.openDatabaseSync('pati.db');

db.execSync(
  'CREATE TABLE IF NOT EXISTS pets (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, type TEXT NOT NULL, birthDate TEXT);'
);

db.execSync(
  'CREATE TABLE IF NOT EXISTS care_items (id INTEGER PRIMARY KEY AUTOINCREMENT, petId INTEGER NOT NULL, kind TEXT NOT NULL, title TEXT NOT NULL, dueDate TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0);'
);

db.execSync(
  'CREATE TABLE IF NOT EXISTS food_stock (petId INTEGER PRIMARY KEY, bagGrams REAL NOT NULL, dailyGrams REAL NOT NULL, startDate TEXT NOT NULL);'
);

db.execSync(
  'CREATE TABLE IF NOT EXISTS weights (id INTEGER PRIMARY KEY AUTOINCREMENT, petId INTEGER NOT NULL, kg REAL NOT NULL, date TEXT NOT NULL);'
);

db.execSync(
  'CREATE TABLE IF NOT EXISTS documents (id INTEGER PRIMARY KEY AUTOINCREMENT, petId INTEGER NOT NULL, title TEXT NOT NULL, category TEXT NOT NULL, photo TEXT NOT NULL, date TEXT NOT NULL);'
);

function addColumnIfMissing(table: string, column: string, definition: string) {
  try {
    db.execSync('ALTER TABLE ' + table + ' ADD COLUMN ' + column + ' ' + definition + ';');
  } catch (e) {
    // sütun zaten var
  }
}

addColumnIfMissing('pets', 'breed', 'TEXT');
addColumnIfMissing('pets', 'gender', 'TEXT');
addColumnIfMissing('pets', 'traits', 'TEXT');
addColumnIfMissing('pets', 'photo', 'TEXT');
addColumnIfMissing('pets', 'extras', 'TEXT');

export function getPets(): Pet[] {
  return db.getAllSync<Pet>('SELECT * FROM pets ORDER BY id DESC');
}

export function getPet(id: number): Pet | null {
  const row = db.getFirstSync<Pet>('SELECT * FROM pets WHERE id = ?', [id]);
  return row ?? null;
}

export function addPet(p: PetInput) {
  db.runSync(
    'INSERT INTO pets (name, type, birthDate, breed, gender, traits, extras) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [p.name, p.type, p.birthDate, p.breed, p.gender, p.traits, p.extras]
  );
}

export function updatePet(id: number, p: PetInput) {
  db.runSync(
    'UPDATE pets SET name = ?, type = ?, birthDate = ?, breed = ?, gender = ?, traits = ?, extras = ? WHERE id = ?',
    [p.name, p.type, p.birthDate, p.breed, p.gender, p.traits, p.extras, id]
  );
}

export function setPetPhoto(id: number, photo: string | null) {
  db.runSync('UPDATE pets SET photo = ? WHERE id = ?', [photo, id]);
}

export function deletePet(id: number) {
  db.runSync('DELETE FROM care_items WHERE petId = ?', [id]);
  db.runSync('DELETE FROM food_stock WHERE petId = ?', [id]);
  db.runSync('DELETE FROM weights WHERE petId = ?', [id]);
  db.runSync('DELETE FROM documents WHERE petId = ?', [id]);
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

export function getFood(petId: number): Food | null {
  const row = db.getFirstSync<Food>('SELECT * FROM food_stock WHERE petId = ?', [
    petId,
  ]);
  return row ?? null;
}

export function saveFood(
  petId: number,
  bagGrams: number,
  dailyGrams: number,
  startDate: string
) {
  db.runSync(
    'INSERT OR REPLACE INTO food_stock (petId, bagGrams, dailyGrams, startDate) VALUES (?, ?, ?, ?)',
    [petId, bagGrams, dailyGrams, startDate]
  );
}

// Kilo kayıtları: eskiden yeniye sıralı döner
export function getWeights(petId: number): WeightEntry[] {
  return db.getAllSync<WeightEntry>(
    'SELECT * FROM weights WHERE petId = ? ORDER BY date ASC, id ASC',
    [petId]
  );
}

export function addWeight(petId: number, kg: number, date: string) {
  db.runSync('INSERT INTO weights (petId, kg, date) VALUES (?, ?, ?)', [
    petId,
    kg,
    date,
  ]);
}

export function deleteWeight(id: number) {
  db.runSync('DELETE FROM weights WHERE id = ?', [id]);
}

// Belgeler (tahlil, reçete, aşı kartı fotoğrafları): en yeni üstte
export function getDocs(petId: number): PetDoc[] {
  return db.getAllSync<PetDoc>('SELECT * FROM documents WHERE petId = ? ORDER BY id DESC', [
    petId,
  ]);
}

export function addDoc(
  petId: number,
  title: string,
  category: string,
  photo: string,
  date: string
) {
  db.runSync(
    'INSERT INTO documents (petId, title, category, photo, date) VALUES (?, ?, ?, ?, ?)',
    [petId, title, category, photo, date]
  );
}

export function deleteDoc(id: number) {
  db.runSync('DELETE FROM documents WHERE id = ?', [id]);
}

export function countDocs(petId: number): number {
  const row = db.getFirstSync<{ n: number }>(
    'SELECT COUNT(*) AS n FROM documents WHERE petId = ?',
    [petId]
  );
  return row ? row.n : 0;
}
