import Database from 'better-sqlite3'
import { mkdirSync } from 'node:fs'
import { dirname} from 'node:path'
import { migrate } from './schema.js'

export type DB = Database.Database

export function openDatabase(dbPath: string): DB {
   if (dbPath !== ':memory:') {
      mkdirSync(dirname(dbPath), { recursive: true });
   }
   const db = new Database(dbPath);
   // can read and write to the database concurrently
   db.pragma('journal_mode = WAL');
   migrate(db);
   return db;
}