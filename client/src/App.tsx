import React from 'react';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import ClientsPage from './pages/ClientsPage'; // Import ClientsPage
import PropertiesPage from './pages/PropertiesPage'; // Import PropertiesPage
import SalesPage from './pages/SalesPage'; // Import SalesPage
import SaleDetailsPage from './pages/SaleDetailsPage'; // Import SaleDetailsPage
import ClientSalesDetailsPage from './pages/ClientSalesDetailsPage'; // Import ClientSalesDetailsPage
import DashboardSummary from './components/DashboardSummary'; // Import DashboardSummary

const App: React.FC = () => {
  return (
    <Router>
      <div className="App">
        <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
          <div className="container">
            <Link className="navbar-brand" to="/">
              InmoGest
            </Link>
            <button
              className="navbar-toggler"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#navbarNav"
              aria-controls="navbarNav"
              aria-expanded="false"
              aria-label="Toggle navigation"
            >
              <span className="navbar-toggler-icon"></span>
            </button>
            <div className="collapse navbar-collapse" id="navbarNav">
              <ul className="navbar-nav">
                <li className="nav-item">
                  <Link className="nav-link" to="/">
                    Inicio
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/clients">
                    Clientes
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/properties">
                    Propiedades
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/sales">
                    Ventas y Pagos
                  </Link>
                </li>
                {/* Future navigation links will go here */}
              </ul>
            </div>
          </div>
        </nav>

        <main className="container mt-4">
          <Routes>
            <Route path="/" element={<DashboardSummary />} />
            <Route path="/clients" element={<ClientsPage />} />
            <Route path="/properties" element={<PropertiesPage />} />
            <Route path="/sales" element={<SalesPage />} />
            <Route path="/sales/:id" element={<SaleDetailsPage />} />
            <Route path="/clients/:clientId/sales" element={<ClientSalesDetailsPage />} />
            {/* Future routes will go here */}
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;