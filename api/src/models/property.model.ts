import db from '../database';
import sqlite3 from 'sqlite3';

export interface Property {
  id?: number;
  lotNumber: string;
  blockNumber: string;
  price: number;
  status?: 'Disponible' | 'Vendido';
  createdAt?: string;
}

export const PropertyModel = {
  create: (property: Property): Promise<Property> => {
    return new Promise((resolve, reject) => {
      const { lotNumber, blockNumber, price, status = 'Disponible' } = property;
      const stmt = db.prepare(
        'INSERT INTO properties (lotNumber, blockNumber, price, status) VALUES (?, ?, ?, ?)'
      );
      stmt.run(lotNumber, blockNumber, price, status, function (this: sqlite3.RunResult, err: Error | null) {
        if (err) {
          reject(err);
        } else {
          resolve({ id: this.lastID, ...property });
        }
      });
      stmt.finalize();
    });
  },

  findAll: (): Promise<Property[]> => {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM properties', (err: Error | null, rows: Property[]) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  },

  findById: (id: number): Promise<Property | undefined> => {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM properties WHERE id = ?', [id], (err: Error | null, row: Property) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  },

  update: (id: number, property: Partial<Property>): Promise<boolean> => {
    return new Promise((resolve, reject) => {
      const fields = Object.keys(property)
        .map((key) => `${key} = ?`)
        .join(', ');
      const values = Object.values(property);

      if (fields.length === 0) {
        return resolve(false); // No fields to update
      }

      const stmt = db.prepare(
        `UPDATE properties SET ${fields} WHERE id = ?`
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
      db.run('DELETE FROM properties WHERE id = ?', [id], function (this: sqlite3.RunResult, err: Error | null) {
        if (err) {
          reject(err);
        } else {
          resolve(this.changes > 0);
        }
      });
    });
  },
};
