import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';
import MonthlyPaymentForm from '../components/MonthlyPaymentForm';
import SaleForm from '../components/SaleForm'; // For adding new sales for this client
import './ClientSalesDetailsPage.css'; // Will create this next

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

const ClientSalesDetailsPage: React.FC = () => {
  const { clientId } = useParams<{ clientId: string }>();
  const clientIdNum = Number(clientId);

  const [clientName, setClientName] = useState('');
  const [clientLastName, setClientLastName] = useState('');
  const [clientSales, setClientSales] = useState<Sale[]>([]);
  const [paymentsBySale, setPaymentsBySale] = useState<{ [saleId: number]: MonthlyPayment[] }>({});
  const [refreshData, setRefreshData] = useState(false);
  const [showSaleForm, setShowSaleForm] = useState(false);
  const [showPaymentFormForSaleId, setShowPaymentFormForSaleId] = useState<number | null>(null);
  const [paymentSearchTerms, setPaymentSearchTerms] = useState<{ [saleId: number]: string }>({}); // Only term, no type
  const [salesFilterTerm, setSalesFilterTerm] = useState(''); // New state for sales filter term

  const API_URL_SALES = 'http://localhost:3001/api/sales';
  const API_URL_CLIENTS = 'http://localhost:3001/api/clients';

  const fetchClientDetails = useCallback(async () => {
    try {
      const response = await axios.get<{ name: string; lastName: string }>(`${API_URL_CLIENTS}/${clientIdNum}`);
      setClientName(response.data.name);
      setClientLastName(response.data.lastName);
    } catch (error) {
      console.error('Error fetching client details:', error);
    }
  }, [clientIdNum, API_URL_CLIENTS, setClientName, setClientLastName]);

  const fetchClientSales = useCallback(async () => {
    try {
      const response = await axios.get<Sale[]>(API_URL_SALES);
      const allSales = response.data;
      const salesForClient = allSales.filter(sale => sale.clientId === clientIdNum);
      setClientSales(salesForClient);

      // Fetch payments for each sale
      const paymentsPromises = salesForClient.map(sale =>
        axios.get<MonthlyPayment[]>(`${API_URL_SALES}/${sale.id}/payments`)
      );
      const paymentsResults = await Promise.all(paymentsPromises);

      const newPaymentsBySale: { [saleId: number]: MonthlyPayment[] } = {};
      paymentsResults.forEach((res, index) => {
        newPaymentsBySale[salesForClient[index].id] = res.data;
      });
      setPaymentsBySale(newPaymentsBySale);
      setRefreshData(false);
    } catch (error) {
      console.error('Error fetching client sales or payments:', error);
    }
  }, [clientIdNum, API_URL_SALES, setClientSales, setPaymentsBySale, setRefreshData]);

  useEffect(() => {
    fetchClientDetails();
    fetchClientSales();
  }, [clientIdNum, refreshData, fetchClientDetails, fetchClientSales]);

  const handleAddSale = () => {
    setShowSaleForm(true);
  };

  const handleSaveSaleForm = () => {
    setShowSaleForm(false);
    setRefreshData(true);
  };

  const handleCancelSaleForm = () => {
    setShowSaleForm(false);
  };

  const handleAddPayment = (saleId: number) => {
    setShowPaymentFormForSaleId(saleId);
  };

  const handleSavePaymentForm = () => {
    setShowPaymentFormForSaleId(null);
    setRefreshData(true);
  };

  const handleCancelPaymentForm = () => {
    setShowPaymentFormForSaleId(null);
  };

  const getMonthName = (dateString: string) => {
    console.log('getMonthName received dateString:', dateString); // Debugging line
    // Extract only the date part (YYYY-MM-DD)
    const datePart = dateString.split(' ')[0];
    if (!datePart || !datePart.includes('-')) {
      return 'Fecha inválida';
    }
    const [year, month, day] = datePart.split('-').map(Number);
    if (isNaN(year) || isNaN(month) || isNaN(day)) {
      return 'Fecha inválida';
    }
    // Create date in UTC to avoid local timezone shifts
    const date = new Date(Date.UTC(year, month - 1, day)); // Month is 0-indexed
    if (isNaN(date.getTime())) {
      return 'Fecha inválida';
    }
    return date.toLocaleString('es-ES', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  };

  const getDayOfMonth = (dateString: string) => {
    console.log('getDayOfMonth received dateString:', dateString); // Debugging line
    // Extract only the date part (YYYY-MM-DD)
    const datePart = dateString.split(' ')[0];
    if (!datePart || !datePart.includes('-')) {
      return 'Inválido';
    }
    const [year, month, day] = datePart.split('-').map(Number);
    if (isNaN(year) || isNaN(month) || isNaN(day)) {
      return 'Inválido';
    }
    // Create date in UTC to avoid local timezone shifts
    const date = new Date(Date.UTC(year, month - 1, day));
    if (isNaN(date.getTime())) {
      return 'Inválido';
    }
    return date.getUTCDate(); // Use getUTCDate to get the day from the UTC date
  };

  const handleSearchPaymentChange = (saleId: number, term: string) => {
    setPaymentSearchTerms(prev => ({
      ...prev,
      [saleId]: term
    }));
  };

  const filterPayments = (payments: MonthlyPayment[], term: string) => {
    if (!term) return payments;

    const lowerCaseTerm = term.toLowerCase();
    const isNumericTerm = !isNaN(Number(lowerCaseTerm)) && lowerCaseTerm.trim() !== '';

    return payments.filter(payment => {
      const datePart = payment.paymentDate.split(' ')[0];
      if (!datePart || !datePart.includes('-')) return false;

      const [year, month, day] = datePart.split('-').map(Number);
      if (isNaN(year) || isNaN(month) || isNaN(day)) return false;

      const date = new Date(Date.UTC(year, month - 1, day));
      if (isNaN(date.getTime())) return false;

      const paymentMonth = date.getUTCMonth() + 1; // 1-indexed month
      const paymentYear = date.getUTCFullYear();
      const monthName = date.toLocaleString('es-ES', { month: 'long', timeZone: 'UTC' }).toLowerCase();

      const amountMatches = isNumericTerm
        ? payment.amount.toString() === lowerCaseTerm
        : payment.amount.toString().includes(lowerCaseTerm);

      return (
        amountMatches ||
        paymentMonth.toString().includes(lowerCaseTerm) ||
        paymentYear.toString().includes(lowerCaseTerm) ||
        monthName.includes(lowerCaseTerm)
      );
    });
  };

  const filterClientSales = (sales: Sale[], term: string) => {
    if (!term) return sales;
    const lowerCaseTerm = term.toLowerCase().trim();

    // Check for "lote X" pattern
    const loteMatch = lowerCaseTerm.match(/^lote\s*(\d*)$/);
    if (loteMatch) {
      const loteNumber = loteMatch[1];
      if (loteNumber === '') { // If only "lote" is typed, show all lots
        return sales.filter(sale => sale.lotNumber !== undefined && sale.lotNumber !== null && sale.lotNumber !== '');
      }
      return sales.filter(sale => sale.lotNumber.toLowerCase() === loteNumber);
    }

    // Check for "manzana Y" pattern
    const manzanaMatch = lowerCaseTerm.match(/^manzana\s*(\d*)$/);
    if (manzanaMatch) {
      const blockNumber = manzanaMatch[1];
      if (blockNumber === '') { // If only "manzana" is typed, show all blocks
        return sales.filter(sale => sale.blockNumber !== undefined && sale.blockNumber !== null && sale.blockNumber !== '');
      }
      return sales.filter(sale => sale.blockNumber.toLowerCase() === blockNumber);
    }

    // Fallback to general search if no specific pattern is matched
    return sales.filter(sale =>
      sale.lotNumber.toLowerCase().includes(lowerCaseTerm) ||
      sale.blockNumber.toLowerCase().includes(lowerCaseTerm)
    );
  };

  const filteredClientSales = filterClientSales(clientSales, salesFilterTerm);

  return (
    <div className="client-sales-details-page container mt-4">
      <h2 className="mb-4">Ventas de {clientName} {clientLastName}</h2>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <Link to="/sales" className="btn btn-outline-secondary me-2">
          Volver a Clientes con Ventas
        </Link>
        <div className="search-container flex-grow-1 me-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-search search-icon" viewBox="0 0 16 16">
            <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z"/>
          </svg>
          <input
            type="text"
            className="form-control search-input"
            placeholder="Buscar por Lote o Manzana..."
            value={salesFilterTerm}
            onChange={(e) => setSalesFilterTerm(e.target.value)}
          />
        </div>
        <button className="btn btn-primary" onClick={handleAddSale}>
          Registrar Nueva Venta para {clientName}
        </button>
      </div>

      {showSaleForm && (
        <SaleForm
          onSave={handleSaveSaleForm}
          onCancel={handleCancelSaleForm}
          initialClientId={clientIdNum} // Pass client ID to pre-fill
        />
      )}

      {filteredClientSales.length === 0 && !showSaleForm ? (
        <p>No hay ventas registradas para este cliente.</p>
      ) : (
        filteredClientSales.map(sale => {
          const currentSearchTerm = paymentSearchTerms[sale.id] || '';
          const filteredPayments = filterPayments(
            paymentsBySale[sale.id] || [],
            currentSearchTerm
          );

          return (
            <div className="card mb-4" key={sale.id}>
              <div className="card-header d-flex justify-content-between align-items-center">
                <h3>Detalles de Venta #{sale.id} - Propiedad: Lote {sale.lotNumber}, Manzana {sale.blockNumber}</h3>
                <div className="d-flex align-items-center">
                  <span className="badge bg-info text-dark me-3">
                    Total Restante: ${
                      (sale.propertyPrice - sale.downPayment - (paymentsBySale[sale.id] || []).reduce((sum, p) => sum + p.amount, 0)).toLocaleString()
                    }
                  </span>
                  {!showPaymentFormForSaleId && (
                    <button className="btn btn-success btn-sm" onClick={() => handleAddPayment(sale.id)}>
                      Registrar Pago
                    </button>
                  )}
                </div>
              </div>
              <div className="card-body">
                <p><strong>Fecha de Venta:</strong> {new Date(sale.saleDate).toLocaleDateString()}</p>
                <p><strong>Precio Propiedad:</strong> ${sale.propertyPrice.toLocaleString()}</p>
                <p><strong>Enganche:</strong> ${sale.downPayment.toLocaleString()}</p>
                <p><strong>Plan de Financiamiento:</strong> {sale.financingPlan} meses</p>

                <h4>Pagos Mensuales</h4>
                {showPaymentFormForSaleId === sale.id ? (
                  <MonthlyPaymentForm
                    saleId={sale.id}
                    onSave={handleSavePaymentForm}
                    onCancel={handleCancelPaymentForm}
                  />
                ) : (
                  <>
                    <div className="search-container mb-3">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-search search-icon" viewBox="0 0 16 16">
                        <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z"/>
                      </svg>
                      <input
                        type="text"
                        className="form-control search-input"
                        placeholder="Buscar por monto, mes o año..."
                        value={currentSearchTerm}
                        onChange={(e) => handleSearchPaymentChange(sale.id, e.target.value)}
                      />
                    </div>
                    {filteredPayments.length > 0 ? (
                      <div className="table-responsive">
                        <table className="table table-striped table-hover table-sm">
                                          <thead>
                                            <tr>
                                              <th>ID Pago</th>
                                              <th>Mes</th>
                                              <th>Día</th>
                                              <th>Monto</th>
                                            </tr>
                                          </thead>
                                          <tbody>
                            {filteredPayments.map((payment: MonthlyPayment) => (
                                            <tr key={payment.id}>
                                              <td>{payment.id}</td>
                                              <td>{getMonthName(payment.paymentDate)}</td>
                                              <td>{getDayOfMonth(payment.paymentDate)}</td>
                                              <td>${payment.amount.toLocaleString()}</td>
                                            </tr>
                                          ))}
                                          </tbody>                        </table>
                      </div>
                    ) : (
                      <p>No hay pagos registrados para esta venta que coincidan con la búsqueda.</p>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};

export default ClientSalesDetailsPage;