import db from '../database';
import sqlite3 from 'sqlite3';

export interface Client {
  id?: number;
  name: string;
  lastName: string;
  phone?: string;
  email?: string;
  createdAt?: string;
}

export const ClientModel = {
  create: (client: Client): Promise<Client> => {
    return new Promise((resolve, reject) => {
      const { name, lastName, phone, email } = client;
      const stmt = db.prepare(
        'INSERT INTO clients (name, lastName, phone, email) VALUES (?, ?, ?, ?)'
      );
      stmt.run(name, lastName, phone, email, function (this: sqlite3.RunResult, err: Error | null) {
        if (err) {
          reject(err);
        } else {
          resolve({ id: this.lastID, ...client });
        }
      });
      stmt.finalize();
    });
  },

  findAll: (): Promise<Client[]> => {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM clients', (err: Error | null, rows: Client[]) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  },

  findById: (id: number): Promise<Client | undefined> => {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM clients WHERE id = ?', [id], (err: Error | null, row: Client) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  },

  update: (id: number, client: Partial<Client>): Promise<boolean> => {
    return new Promise((resolve, reject) => {
      const fields = Object.keys(client)
        .map((key) => `${key} = ?`)
        .join(', ');
      const values = Object.values(client);

      if (fields.length === 0) {
        return resolve(false); // No fields to update
      }

      const stmt = db.prepare(
        `UPDATE clients SET ${fields} WHERE id = ?`
      );
      stmt.run(...values, id, function (this: sqlite3.RunResult, err: Error | null) {
        if (err) {
          reject(err);
        } else {
          resolve(this.changes > 0);
        }
      });
      stmt.finalize();
    });
  },

  delete: (id: number): Promise<boolean> => {
    return new Promise((resolve, reject) => {
      db.run('DELETE FROM clients WHERE id = ?', [id], function (this: sqlite3.RunResult, err: Error | null) {
        if (err) {
          reject(err);
        } else {
          resolve(this.changes > 0);
        }
      });
    });
  },
};
