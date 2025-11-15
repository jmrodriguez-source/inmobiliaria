import db from '../database';
import sqlite3 from 'sqlite3';
import { PropertyModel } from './property.model';

export interface Sale {
  id?: number;
  clientId: number;
  propertyId: number;
  downPayment: number;
  financingPlan: number; // e.g., 12, 24, 36 months
  saleDate?: string;
  clientName?: string; // For joined results
  clientLastName?: string; // For joined results
  lotNumber?: string; // For joined results
  blockNumber?: string; // For joined results
  propertyPrice?: number; // For joined results
}

export const SaleModel = {
  create: (sale: Sale): Promise<Sale> => {
    return new Promise((resolve, reject) => {
      const { clientId, propertyId, downPayment, financingPlan } = sale;
      const stmt = db.prepare(
        'INSERT INTO sales (clientId, propertyId, downPayment, financingPlan) VALUES (?, ?, ?, ?)'
      );
      stmt.run(clientId, propertyId, downPayment, financingPlan, async function (this: sqlite3.RunResult, err: Error | null) {
        if (err) {
          reject(err);
        } else {
          // Update property status to 'Vendido'
          await PropertyModel.update(propertyId, { status: 'Vendido' });
          resolve({ id: this.lastID, ...sale });
        }
      });
      stmt.finalize();
    });
  },

  findAll: (): Promise<Sale[]> => {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT 
          s.id, s.clientId, s.propertyId, s.downPayment, s.financingPlan, s.saleDate,
          c.name AS clientName, c.lastName AS clientLastName,
          p.lotNumber, p.blockNumber, p.price AS propertyPrice
        FROM sales s
        JOIN clients c ON s.clientId = c.id
        JOIN properties p ON s.propertyId = p.id
      `;
      db.all(query, (err: Error | null, rows: Sale[]) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  },

  findById: (id: number): Promise<Sale | undefined> => {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT 
          s.id, s.clientId, s.propertyId, s.downPayment, s.financingPlan, s.saleDate,
          c.name AS clientName, c.lastName AS clientLastName,
          p.lotNumber, p.blockNumber, p.price AS propertyPrice
        FROM sales s
        JOIN clients c ON s.clientId = c.id
        JOIN properties p ON s.propertyId = p.id
        WHERE s.id = ?
      `;
      db.get(query, [id], (err: Error | null, row: Sale) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  },

  // No update or delete for sales directly in this MVP, as it's a transaction record.
  // Updates would typically involve more complex business logic (e.g., cancellations, re-sales).
};
