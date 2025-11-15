import express, { Request, Response } from 'express';
import cors from 'cors';
import path from 'path'; // Import path module
import './database';
import clientRoutes from './routes/client.routes'; // Import client routes
import propertyRoutes from './routes/property.routes'; // Import property routes
import saleRoutes from './routes/sale.routes'; // Import sale routes

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

app.use('/api/clients', clientRoutes); // Use client routes
app.use('/api/properties', propertyRoutes); // Use property routes
app.use('/api/sales', saleRoutes); // Use sale routes

// Serve Frontend in Production
if (process.env.NODE_ENV === 'production') {
  // Serve any static files
  app.use(express.static(path.join(__dirname, '../../client/build')));

  // Handle React routing, return all requests to React app
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../../client/build', 'index.html'));
  });
}

// Start server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
