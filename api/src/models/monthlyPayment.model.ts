import db from '../database';
import sqlite3 from 'sqlite3';

export interface MonthlyPayment {
  id?: number;
  saleId: number;
  amount: number;
  paymentDate?: string;
}

export const MonthlyPaymentModel = {
  create: (payment: MonthlyPayment): Promise<MonthlyPayment> => {
    return new Promise((resolve, reject) => {
      const { saleId, amount, paymentDate } = payment;
      const stmt = db.prepare(
        'INSERT INTO monthly_payments (saleId, amount, paymentDate) VALUES (?, ?, ?)'
      );
      stmt.run(saleId, amount, paymentDate, function (this: sqlite3.RunResult, err: Error | null) {
        if (err) {
          reject(err);
        } else {
          resolve({ id: this.lastID, ...payment });
        }
      });
      stmt.finalize();
    });
  },

  findBySaleId: (saleId: number): Promise<MonthlyPayment[]> => {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM monthly_payments WHERE saleId = ? ORDER BY paymentDate ASC', [saleId], (err: Error | null, rows: MonthlyPayment[]) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  },

  // No update or delete for monthly payments in this MVP, as they are historical records.
};
