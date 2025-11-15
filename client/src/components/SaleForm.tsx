import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './SaleForm.css';

interface Client {
  id: number;
  name: string;
  lastName: string;
}

interface Property {
  id: number;
  lotNumber: string;
  blockNumber: string;
  price: number;
  status: 'Disponible' | 'Vendido';
}

interface Sale {
  clientId: number;
  propertyId: number;
  downPayment: number;
  financingPlan: number;
}

interface SaleFormProps {
  onSave: () => void;
  onCancel: () => void;
  initialClientId?: number;
}

const SaleForm: React.FC<SaleFormProps> = ({ onSave, onCancel, initialClientId }) => {
  const [sale, setSale] = useState<Sale>({
    clientId: initialClientId || 0,
    propertyId: 0,
    downPayment: 0,
    financingPlan: 12, // Default to 12 months
  });
  const [clients, setClients] = useState<Client[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [errors, setErrors] = useState({
    clientId: '',
    propertyId: '',
    downPayment: '',
    financingPlan: '',
  });
  const API_URL_SALES = 'http://localhost:3001/api/sales';
  const API_URL_CLIENTS = 'http://localhost:3001/api/clients';
  const API_URL_PROPERTIES = 'http://localhost:3001/api/properties';

  useEffect(() => {
    fetchClients();
    fetchAvailableProperties();
  }, []);

  useEffect(() => {
    setSale((prevSale) => ({
      ...prevSale,
      clientId: initialClientId || 0,
    }));
  }, [initialClientId]);

  const fetchClients = async () => {
    try {
      const response = await axios.get<Client[]>(API_URL_CLIENTS);
      setClients(response.data);
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  const fetchAvailableProperties = async () => {
    try {
      const response = await axios.get<Property[]>(API_URL_PROPERTIES);
      // Filter for properties that are 'Disponible'
      setProperties(response.data.filter(p => p.status === 'Disponible'));
    } catch (error) {
      console.error('Error fetching properties:', error);
    }
  };

  const validateField = (name: string, value: any) => {
    let error = '';
    if (name === 'clientId' && value === 0) {
      error = 'Debe seleccionar un cliente.';
    }
    if (name === 'propertyId' && value === 0) {
      error = 'Debe seleccionar una propiedad.';
    }
    if (name === 'downPayment' && (isNaN(value) || value < 0)) {
      error = 'El enganche debe ser un número positivo.';
    }
    if (name === 'financingPlan' && (isNaN(value) || value <= 0)) {
      error = 'El plan de financiamiento debe ser un número positivo de meses.';
    }
    return error;
  };

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    setSale((prevSale) => ({
      ...prevSale,
      [name]: name === 'clientId' || name === 'propertyId' || name === 'financingPlan' || name === 'downPayment' ? Number(value) : value,
    }));
    const error = validateField(name, value);
    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: error,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Re-validate all fields on submit
    const clientError = validateField('clientId', sale.clientId);
    const propertyError = validateField('propertyId', sale.propertyId);
    const downPaymentError = validateField('downPayment', sale.downPayment);
    const financingPlanError = validateField('financingPlan', sale.financingPlan);

    if (clientError || propertyError || downPaymentError || financingPlanError) {
      setErrors({
        clientId: clientError,
        propertyId: propertyError,
        downPayment: downPaymentError,
        financingPlan: financingPlanError,
      });
      return; // Prevent submission
    }

    try {
      await axios.post(API_URL_SALES, sale);
      onSave();
    } catch (error) {
      console.error('Error creating sale:', error);
    }
  };

  const isFormInvalid = Object.values(errors).some(error => error !== '') || sale.clientId === 0 || sale.propertyId === 0 || sale.downPayment < 0 || sale.financingPlan <= 0;

  return (
    <div className="form-container">
      <div className="card form-card">
        <div className="card-header">
          <h3>Registrar Nueva Venta</h3>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="clientId" className="form-label">
                Cliente
              </label>
              <select
                className={`form-select ${errors.clientId ? 'is-invalid' : ''}`}
                id="clientId"
                name="clientId"
                value={sale.clientId}
                onChange={handleChange}
                required
                disabled={!!initialClientId} // Disable if initialClientId is provided
              >
                <option value={0}>Seleccione un cliente</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name} {client.lastName}
                  </option>
                ))}
              </select>
              {errors.clientId && <div className="invalid-feedback">{errors.clientId}</div>}
            </div>

            <div className="mb-3">
              <label htmlFor="propertyId" className="form-label">
                Propiedad
              </label>
              <select
                className={`form-select ${errors.propertyId ? 'is-invalid' : ''}`}
                id="propertyId"
                name="propertyId"
                value={sale.propertyId}
                onChange={handleChange}
                required
              >
                <option value={0}>Seleccione una propiedad disponible</option>
                {properties.map((property) => (
                  <option key={property.id} value={property.id}>
                    Lote {property.lotNumber}, Manzana {property.blockNumber} (${property.price.toLocaleString()})
                  </option>
                ))}
              </select>
              {errors.propertyId && <div className="invalid-feedback">{errors.propertyId}</div>}
            </div>

            <div className="mb-3">
              <label htmlFor="downPayment" className="form-label">
                Enganche
              </label>
              <input
                type="number"
                className={`form-control ${errors.downPayment ? 'is-invalid' : ''}`}
                id="downPayment"
                name="downPayment"
                value={sale.downPayment === 0 ? '' : sale.downPayment} // Allow clearing 0
                onChange={handleChange}
                required
                min="0"
                step="0.01"
              />
              {errors.downPayment && <div className="invalid-feedback">{errors.downPayment}</div>}
            </div>

            <div className="mb-3">
              <label htmlFor="financingPlan" className="form-label">
                Plan de Financiamiento (Meses)
              </label>
              <select
                className={`form-select ${errors.financingPlan ? 'is-invalid' : ''}`}
                id="financingPlan"
                name="financingPlan"
                value={sale.financingPlan}
                onChange={handleChange}
                required
              >
                <option value={0}>Seleccione un plan</option>
                {[12, 24, 36, 48, 60].map(months => (
                  <option key={months} value={months}>
                    {months} meses ({months / 12} año{months / 12 > 1 ? 's' : ''})
                  </option>
                ))}
              </select>
              {errors.financingPlan && <div className="invalid-feedback">{errors.financingPlan}</div>}
            </div>

            <button type="submit" className="btn btn-primary me-2" disabled={isFormInvalid}>
              Guardar Venta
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

export default SaleForm;