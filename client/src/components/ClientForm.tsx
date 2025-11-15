import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './ClientForm.css';

interface Client {
  id?: number;
  name: string;
  lastName: string;
  phone: string;
  email: string;
}

interface ClientFormProps {
  clientToEdit?: Client | null;
  onSave: () => void;
  onCancel: () => void;
  onEditSubmit?: (client: Client) => void;
}

const ClientForm: React.FC<ClientFormProps> = ({ clientToEdit, onSave, onCancel, onEditSubmit }) => {
  const [client, setClient] = useState<Client>({
    name: '',
    lastName: '',
    phone: '',
    email: '',
  });
  const [errors, setErrors] = useState({
    phone: '',
    email: '',
  });
  const API_URL = 'http://localhost:3001/api/clients';

  useEffect(() => {
    if (clientToEdit) {
      setClient({
        ...clientToEdit,
        phone: clientToEdit.phone || '',
        email: clientToEdit.email || '',
      });
    } else {
      setClient({ name: '', lastName: '', phone: '', email: '' });
    }
  }, [clientToEdit]);

  const validateField = (name: string, value: string) => {
    let error = '';
    if (name === 'phone') {
      if (value && !/^\d{10}$/.test(value)) {
        error = 'El teléfono debe tener 10 dígitos.';
      }
    }
    if (name === 'email') {
      if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        error = 'El formato del email no es válido.';
      }
    }
    return error;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setClient((prevClient) => ({
      ...prevClient,
      [name]: value,
    }));
    const error = validateField(name, value);
    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: error,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const phoneError = validateField('phone', client.phone);
    const emailError = validateField('email', client.email);

    if (phoneError || emailError) {
      setErrors({ phone: phoneError, email: emailError });
      return;
    }

    try {
      if (client.id && onEditSubmit) {
        // Defer to parent component for edit confirmation
        onEditSubmit(client as Client & { id: number });
      } else {
        // Directly post for new clients
        await axios.post(API_URL, client);
        onSave(); // Call onSave for new clients
      }
    } catch (error) {
      console.error('Error saving client:', error);
    }
  };

  const isFormInvalid = Object.values(errors).some(error => error !== '');

  return (
    <div className="form-container">
      <div className="card form-card">
        <div className="card-header">
          <h3>{client.id ? 'Editar Cliente' : 'Agregar Nuevo Cliente'}</h3>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="name" className="form-label">
                Nombre
              </label>
              <input
                type="text"
                className="form-control"
                id="name"
                name="name"
                value={client.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="mb-3">
              <label htmlFor="lastName" className="form-label">
                Apellido
              </label>
              <input
                type="text"
                className="form-control"
                id="lastName"
                name="lastName"
                value={client.lastName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="mb-3">
              <label htmlFor="phone" className="form-label">
                Teléfono
              </label>
              <input
                type="text"
                className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                id="phone"
                name="phone"
                value={client.phone}
                onChange={handleChange}
              />
              {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
            </div>
            <div className="mb-3">
              <label htmlFor="email" className="form-label">
                Email
              </label>
              <input
                type="email"
                className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                id="email"
                name="email"
                value={client.email}
                onChange={handleChange}
              />
              {errors.email && <div className="invalid-feedback">{errors.email}</div>}
            </div>
            <button type="submit" className="btn btn-primary me-2" disabled={isFormInvalid}>
              Guardar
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

export default ClientForm;
