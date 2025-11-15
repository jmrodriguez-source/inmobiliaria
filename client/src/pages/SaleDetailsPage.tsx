import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import MonthlyPaymentForm from '../components/MonthlyPaymentForm'; // Will create this next
import './SaleDetailsPage.css'; // Will create this next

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

const SaleDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const saleId = Number(id);

  const [sale, setSale] = useState<Sale | null>(null);
  const [payments, setPayments] = useState<MonthlyPayment[]>([]);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [refreshPayments, setRefreshPayments] = useState(false);

  const API_URL_SALES = 'http://localhost:3001/api/sales';

  const fetchSaleDetails = useCallback(async () => {
    try {
      const response = await axios.get<Sale>(`${API_URL_SALES}/${saleId}`);
      setSale(response.data);
    } catch (error) {
      console.error('Error fetching sale details:', error);
    }
  }, [saleId, API_URL_SALES]);

  const fetchMonthlyPayments = useCallback(async () => {
    try {
      const response = await axios.get<MonthlyPayment[]>(`${API_URL_SALES}/${saleId}/payments`);
      setPayments(response.data);
      setRefreshPayments(false);
    } catch (error) {
      console.error('Error fetching monthly payments:', error);
    }
  }, [saleId, API_URL_SALES]);

  useEffect(() => {
    fetchSaleDetails();
    fetchMonthlyPayments();
  }, [saleId, refreshPayments, fetchSaleDetails, fetchMonthlyPayments]);

  const handleAddPayment = () => {
    setShowPaymentForm(true);
  };

  const handleSavePaymentForm = () => {
    setShowPaymentForm(false);
    setRefreshPayments(true);
  };

  const handleCancelPaymentForm = () => {
    setShowPaymentForm(false);
  };

  const getMonthName = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('es-ES', { month: 'long', year: 'numeric' });
  };

  if (!sale) {
    return <div className="container mt-4">Cargando detalles de la venta...</div>;
  }

  return (
    <div className="sale-details-page container mt-4">
      <h2 className="mb-4">Detalles de la Venta #{sale.id}</h2>

      <div className="card mb-4">
        <div className="card-header">
          <h3>Información de la Venta</h3>
        </div>
        <div className="card-body">
          <p><strong>Cliente:</strong> {sale.clientName} {sale.clientLastName}</p>
          <p><strong>Propiedad:</strong> Lote {sale.lotNumber}, Manzana {sale.blockNumber}</p>
          <p><strong>Precio Propiedad:</strong> ${sale.propertyPrice.toLocaleString()}</p>
          <p><strong>Enganche:</strong> ${sale.downPayment.toLocaleString()}</p>
          <p><strong>Plan de Financiamiento:</strong> {sale.financingPlan} meses</p>
          <p><strong>Fecha de Venta:</strong> {new Date(sale.saleDate).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="card mb-4">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h3>Pagos Mensuales</h3>
          {!showPaymentForm && (
            <button className="btn btn-primary btn-sm" onClick={handleAddPayment}>
              Registrar Pago
            </button>
          )}
        </div>
        <div className="card-body">
          {showPaymentForm ? (
            <MonthlyPaymentForm
              saleId={saleId}
              onSave={handleSavePaymentForm}
              onCancel={handleCancelPaymentForm}
            />
          ) : payments.length === 0 ? (
            <p>No hay pagos registrados para esta venta.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-striped table-hover">
                <thead>
                  <tr>
                    <th>ID Pago</th>
                    <th>Mes</th>
                    <th>Monto</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id}>
                      <td>{payment.id}</td>
                      <td>{getMonthName(payment.paymentDate)}</td>
                      <td>${payment.amount.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SaleDetailsPage;
