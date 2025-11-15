import sqlite3 from 'sqlite3';

const DBSOURCE = 'db.sqlite';

const db = new sqlite3.Database(DBSOURCE, (err) => {
  if (err) {
    // Cannot open database
    console.error(err.message);
    throw err;
  } else {
    console.log('Connected to the SQLite database.');
    
    const createClientsTable = `
      CREATE TABLE IF NOT EXISTS clients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        lastName TEXT NOT NULL,
        phone TEXT,
        email TEXT,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

    const createPropertiesTable = `
      CREATE TABLE IF NOT EXISTS properties (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        lotNumber TEXT NOT NULL,
        blockNumber TEXT NOT NULL,
        price REAL NOT NULL,
        status TEXT NOT NULL DEFAULT 'Disponible',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(lotNumber, blockNumber)
      );
    `;

    const createSalesTable = `
      CREATE TABLE IF NOT EXISTS sales (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        clientId INTEGER NOT NULL,
        propertyId INTEGER NOT NULL,
        downPayment REAL NOT NULL,
        financingPlan INTEGER NOT NULL,
        saleDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (clientId) REFERENCES clients (id),
        FOREIGN KEY (propertyId) REFERENCES properties (id)
      );
    `;

    const createMonthlyPaymentsTable = `
      CREATE TABLE IF NOT EXISTS monthly_payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        saleId INTEGER NOT NULL,
        amount REAL NOT NULL,
        paymentDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (saleId) REFERENCES sales (id)
      );
    `;

    db.serialize(() => {
      db.run(createClientsTable);
      db.run(createPropertiesTable);
      db.run(createSalesTable);
      db.run(createMonthlyPaymentsTable, (err) => {
        if (err) {
          console.error("Error creating monthly_payments table:", err.message);
        } else {
          console.log("All tables created or already exist.");
        }
      });
    });
  }
});

export default db;
