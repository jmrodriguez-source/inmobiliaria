import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import SaleForm from '../components/SaleForm'; // Import SaleForm
import './SalesPage.css';

interface Sale {
  id: number;
  clientId: number;
  propertyId: number;
  downPayment: number;
  financingPlan: number;
  saleDate: string;
  clientName: string;
  clientLastName: string;
  lotNumber: string;
  blockNumber: string;
  propertyPrice: number;
}

interface MonthlyPayment {
  id: number;
  saleId: number;
  amount: number;
  paymentDate: string;
}

interface ClientWithSales {
  id: number;
  name: string;
  lastName: string;
  salesCount: number;
  totalPaid: number; // New field
}

const SalesPage: React.FC = () => {
  const [clientsWithSales, setClientsWithSales] = useState<ClientWithSales[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [refreshData, setRefreshData] = useState(false);
  const [showSaleForm, setShowSaleForm] = useState(false); // New state for SaleForm visibility
  const API_URL_SALES = 'http://localhost:3001/api/sales';

  useEffect(() => {
    fetchClientsWithSales();
  }, [refreshData]);

  const fetchClientsWithSales = async () => {
    try {
      const salesResponse = await axios.get<Sale[]>(API_URL_SALES);
      const sales = salesResponse.data;

      const clientsMap = new Map<number, ClientWithSales>();
      const paymentsPromises: Promise<MonthlyPayment[]>[] = [];

      for (const sale of sales) {
        if (!clientsMap.has(sale.clientId)) {
          clientsMap.set(sale.clientId, {
            id: sale.clientId,
            name: sale.clientName,
            lastName: sale.clientLastName,
            salesCount: 0,
            totalPaid: 0,
          });
        }
        clientsMap.get(sale.clientId)!.salesCount++;
        
        // Fetch payments for each sale
        paymentsPromises.push(
          axios.get<MonthlyPayment[]>(`${API_URL_SALES}/${sale.id}/payments`)
            .then(res => res.data)
            .catch(error => {
              console.error(`Error fetching payments for sale ${sale.id}:`, error);
              return [];
            })
        );
      }

      const allPayments = await Promise.all(paymentsPromises);
      let paymentIndex = 0;
      for (const sale of sales) {
        const paymentsForSale = allPayments[paymentIndex++];
        const client = clientsMap.get(sale.clientId);
        if (client) {
          const totalPaymentsForSale = paymentsForSale.reduce((sum, payment) => sum + payment.amount, 0);
          client.totalPaid += totalPaymentsForSale;
        }
      }
      
      setClientsWithSales(Array.from(clientsMap.values()));
      setRefreshData(false);
    } catch (error) {
      console.error('Error fetching clients with sales:', error);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleAddSaleClick = () => { // New handler for the button
    setShowSaleForm(true);
  };

  const handleSaveSaleForm = () => { // Handler for SaleForm onSave
    setShowSaleForm(false);
    setRefreshData(true); // Trigger refresh of client sales data
  };

  const handleCancelSaleForm = () => { // Handler for SaleForm onCancel
    setShowSaleForm(false);
  };

  const filteredClients = clientsWithSales.filter((client) => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;

    return (
      client.name.toLowerCase().includes(term) ||
      client.lastName.toLowerCase().includes(term) ||
      client.salesCount.toString().includes(term) ||
      client.totalPaid.toLocaleString().toLowerCase().includes(term)
    );
  });

  return (
    <div className="sales-page">
      <h2 className="mb-4">Gestión de Ventas por Cliente</h2>

      {!showSaleForm && ( // Conditionally render the button
        <button className="btn btn-primary mb-3" onClick={handleAddSaleClick}>
          Registrar Nueva Venta
        </button>
      )}

      {showSaleForm ? ( // Conditionally render the SaleForm
        <SaleForm
          onSave={handleSaveSaleForm}
          onCancel={handleCancelSaleForm}
        />
      ) : (
        <div className="card mt-4">
          <div className="card-header">
            <h3>Clientes con Ventas</h3>
          </div>
          <div className="card-body">
            <div className="search-container mb-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-search search-icon" viewBox="0 0 16 16">
                <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z"/>
              </svg>
              <input
                type="text"
                className="form-control search-input"
                placeholder="Buscar cliente por nombre, apellido, número de ventas o total pagado..."
                value={searchTerm}
                onChange={handleSearchChange}
              />
            </div>

            {clientsWithSales.length === 0 ? (
              <p>No hay clientes con ventas registradas.</p>
            ) : filteredClients.length === 0 ? (
              <p>No se encontraron clientes que coincidan con la búsqueda.</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-striped table-hover">
                  <thead>
                    <tr>
                      <th>ID Cliente</th>
                      <th>Nombre</th>
                      <th>Apellido</th>
                      <th>Número de Ventas</th>
                      <th>Total Pagado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredClients.map((client) => (
                      <tr key={client.id} className="align-middle">
                        <td>{client.id}</td>
                        <td>{client.name}</td>
                        <td>{client.lastName}</td>
                        <td>{client.salesCount}</td>
                        <td>${client.totalPaid.toLocaleString()}</td>
                        <td>
                          <Link to={`/clients/${client.id}/sales`} className="btn btn-info btn-sm">
                            Ver Detalles
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesPage;