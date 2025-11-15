import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './PropertyForm.css';

interface Property {
  id?: number;
  lotNumber: string;
  blockNumber: string;
  price: number;
  status?: 'Disponible' | 'Vendido';
}

interface PropertyFormProps {
  propertyToEdit?: Property | null;
  onSave: () => void;
  onCancel: () => void;
}

const PropertyForm: React.FC<PropertyFormProps> = ({ propertyToEdit, onSave, onCancel }) => {
  const [property, setProperty] = useState<Property>({
    lotNumber: '',
    blockNumber: '',
    price: 0,
    status: 'Disponible',
  });
  const API_URL = 'http://localhost:3001/api/properties';

  useEffect(() => {
    if (propertyToEdit) {
      setProperty(propertyToEdit);
    } else {
      setProperty({ lotNumber: '', blockNumber: '', price: 0, status: 'Disponible' });
    }
  }, [propertyToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProperty((prevProperty) => ({
      ...prevProperty,
      [name]: name === 'price' ? parseFloat(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (property.id) {
        await axios.put(`${API_URL}/${property.id}`, property);
      } else {
        await axios.post(API_URL, property);
      }
      onSave();
    } catch (error) {
      console.error('Error saving property:', error);
    }
  };

  return (
    <div className="form-container">
      <div className="card form-card">
        <div className="card-header">
          <h3>{property.id ? 'Editar Propiedad' : 'Agregar Nueva Propiedad'}</h3>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="lotNumber" className="form-label">
                Número de Lote
              </label>
              <input
                type="text"
                className="form-control"
                id="lotNumber"
                name="lotNumber"
                value={property.lotNumber}
                onChange={handleChange}
                required
              />
            </div>
            <div className="mb-3">
              <label htmlFor="blockNumber" className="form-label">
                Número de Manzana
              </label>
              <input
                type="text"
                className="form-control"
                id="blockNumber"
                name="blockNumber"
                value={property.blockNumber}
                onChange={handleChange}
                required
              />
            </div>
            <div className="mb-3">
              <label htmlFor="price" className="form-label">
                Precio
              </label>
              <input
                type="number"
                className="form-control"
                id="price"
                name="price"
                value={property.price}
                onChange={handleChange}
                required
                min="0"
                step="0.01"
              />
            </div>
            <div className="mb-3">
              <label htmlFor="status" className="form-label">
                Estado
              </label>
              <select
                className="form-select"
                id="status"
                name="status"
                value={property.status}
                onChange={handleChange}
                required
              >
                <option value="Disponible">Disponible</option>
                <option value="Vendido">Vendido</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary me-2">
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

export default PropertyForm;
