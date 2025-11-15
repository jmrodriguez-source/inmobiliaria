import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface MonthlyPayment {
  id: number;
  saleId: number;
  amount: number;
  paymentDate: string;
}

interface PaymentListProps {
  saleId: number;
  refreshPayments: boolean;
  setRefreshPayments: (refresh: boolean) => void;
}

const PaymentList: React.FC<PaymentListProps> = ({ saleId, refreshPayments, setRefreshPayments }) => {
  const [payments, setPayments] = useState<MonthlyPayment[]>([]);
  const API_URL = `http://localhost:3001/api/sales/${saleId}/payments`;

  useEffect(() => {
    fetchPayments();
  }, [refreshPayments, saleId]);

  const fetchPayments = async () => {
    try {
      const response = await axios.get<MonthlyPayment[]>(API_URL);
      setPayments(response.data);
      setRefreshPayments(false); // Reset refresh flag
    } catch (error) {
      console.error('Error fetching payments:', error);
    }
  };

  return (
    <div className="card mt-4">
      <div className="card-header">
        <h4>Historial de Pagos Mensuales para Venta #{saleId}</h4>
      </div>
      <div className="card-body">
        {payments.length === 0 ? (
          <p>No hay pagos mensuales registrados para esta venta.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-striped table-hover">
              <thead>
                <tr>
                  <th>ID Pago</th>
                  <th>Monto</th>
                  <th>Fecha de Pago</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td>{payment.id}</td>
                    <td>${payment.amount.toLocaleString()}</td>
                    <td>{new Date(payment.paymentDate).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentList;
