import React, { useState } from 'react';
import axios from 'axios';

interface PaymentFormProps {
  saleId: number;
  onSave: () => void;
  onCancel: () => void;
}

const PaymentForm: React.FC<PaymentFormProps> = ({ saleId, onSave, onCancel }) => {
  const [amount, setAmount] = useState<number>(0);
  const API_URL = `http://localhost:3001/api/sales/${saleId}/payments`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) {
      alert('El monto del pago debe ser mayor que cero.');
      return;
    }

    try {
      await axios.post(API_URL, { amount });
      onSave();
    } catch (error) {
      console.error('Error recording payment:', error);
    }
  };

  return (
    <div className="card mt-4">
      <div className="card-header">
        <h3>Registrar Pago Mensual para Venta #{saleId}</h3>
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="amount" className="form-label">
              Monto del Pago
            </label>
            <input
              type="number"
              className="form-control"
              id="amount"
              value={amount}
              onChange={(e) => setAmount(parseFloat(e.target.value))}
              required
              min="0.01"
              step="0.01"
            />
          </div>
          <button type="submit" className="btn btn-primary me-2">
            Registrar Pago
          </button>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancelar
          </button>
        </form>
      </div>
    </div>
  );
};

export default PaymentForm;
