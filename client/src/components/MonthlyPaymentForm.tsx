import React, { useState } from 'react';
import axios from 'axios';
import './MonthlyPaymentForm.css'; // Will create this next

interface MonthlyPayment {
  saleId: number;
  amount: number;
  paymentDate: string;
}

interface MonthlyPaymentFormProps {
  saleId: number;
  onSave: () => void;
  onCancel: () => void;
}

const MonthlyPaymentForm: React.FC<MonthlyPaymentFormProps> = ({ saleId, onSave, onCancel }) => {
  const [payment, setPayment] = useState<MonthlyPayment>({
    saleId: saleId,
    amount: 0,
    paymentDate: new Date().toISOString().split('T')[0], // Default to today's date
  });
  const [errors, setErrors] = useState({
    amount: '',
    paymentDate: '',
  });
  const API_URL_SALES = 'http://localhost:3001/api/sales';

  const validateField = (name: string, value: any) => {
    let error = '';
    if (name === 'amount' && (isNaN(value) || value <= 0)) {
      error = 'El monto debe ser un número positivo.';
    }
    if (name === 'paymentDate' && !value) {
      error = 'Debe seleccionar una fecha de pago.';
    }
    return error;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPayment((prevPayment) => ({
      ...prevPayment,
      [name]: name === 'amount' ? Number(value) : value,
    }));
    const error = validateField(name, value);
    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: error,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const amountError = validateField('amount', payment.amount);
    const paymentDateError = validateField('paymentDate', payment.paymentDate);

    if (amountError || paymentDateError) {
      setErrors({ amount: amountError, paymentDate: paymentDateError });
      return;
    }

    try {
      await axios.post(`${API_URL_SALES}/${saleId}/payments`, payment);
      onSave();
    } catch (error) {
      console.error('Error recording monthly payment:', error);
    }
  };

  const isFormInvalid = Object.values(errors).some(error => error !== '') || payment.amount <= 0 || !payment.paymentDate;

  return (
    <div className="form-container">
      <div className="card form-card">
        <div className="card-header">
          <h3>Registrar Nuevo Pago Mensual</h3>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="amount" className="form-label">
                Monto del Pago
              </label>
              <input
                type="number"
                className={`form-control ${errors.amount ? 'is-invalid' : ''}`}
                id="amount"
                name="amount"
                value={payment.amount === 0 ? '' : payment.amount} // Allow clearing 0
                onChange={handleChange}
                required
                min="0.01"
                step="0.01"
              />
              {errors.amount && <div className="invalid-feedback">{errors.amount}</div>}
            </div>

            <div className="mb-3">
              <label htmlFor="paymentDate" className="form-label">
                Fecha del Pago
              </label>
              <input
                type="date"
                className={`form-control ${errors.paymentDate ? 'is-invalid' : ''}`}
                id="paymentDate"
                name="paymentDate"
                value={payment.paymentDate}
                onChange={handleChange}
                required
              />
              {errors.paymentDate && <div className="invalid-feedback">{errors.paymentDate}</div>}
            </div>

            <button type="submit" className="btn btn-primary me-2" disabled={isFormInvalid}>
              Registrar Pago
            </button>
            <button type="button" className="btn btn-secondary" onClick={onCancel}>
              Cancelar
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MonthlyPaymentForm;
