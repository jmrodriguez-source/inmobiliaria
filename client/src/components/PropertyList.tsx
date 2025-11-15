import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import './PropertyList.css';

interface Property {
  id: number;
  lotNumber: string;
  blockNumber: string;
  price: number;
  status: 'Disponible' | 'Vendido';
}

interface PropertyListProps {
  onEdit: (property: Property) => void;
  onDelete: (id: number) => void;
  refreshProperties: boolean;
  setRefreshProperties: (refresh: boolean) => void;
}

const PropertyList: React.FC<PropertyListProps> = ({ onEdit, onDelete, refreshProperties, setRefreshProperties }) => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const API_URL = 'http://localhost:3001/api/properties';

  const fetchProperties = useCallback(async () => {
    try {
      const response = await axios.get<Property[]>(API_URL);
      setProperties(response.data);
      setRefreshProperties(false); // Reset refresh flag
    } catch (error) {
      console.error('Error fetching properties:', error);
    }
  }, [API_URL, setProperties, setRefreshProperties]);

  useEffect(() => {
    fetchProperties();
  }, [refreshProperties, fetchProperties]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const filteredProperties = properties.filter((property) => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true; // If search term is empty, show all properties

    const lotNumberLower = property.lotNumber.toLowerCase();
    const blockNumberLower = property.blockNumber.toLowerCase();
    const priceLower = property.price.toString().toLowerCase();
    const statusLower = property.status.toLowerCase();

    // Direct match
    if (
      lotNumberLower.includes(term) ||
      blockNumberLower.includes(term) ||
      priceLower.includes(term) ||
      statusLower.includes(term)
    ) {
      return true;
    }

    // "Lote X" search
    if (term.startsWith('lote ')) {
      const lotSearch = term.substring(5).trim();
      if (lotNumberLower.includes(lotSearch)) {
        return true;
      }
    }

    // "Manzana X" search
    if (term.startsWith('manzana ')) {
      const blockSearch = term.substring(8).trim();
      if (blockNumberLower.includes(blockSearch)) {
        return true;
      }
    }

    return false;
  });

  return (
    <div className="card mt-4">
      <div className="card-header">
        <h3>Lista de Propiedades</h3>
      </div>
      <div className="card-body">
        <div className="search-container">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-search search-icon" viewBox="0 0 16 16">
            <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z"/>
          </svg>
          <input
            type="text"
            className="form-control search-input"
            placeholder="Buscar propiedad por lote, manzana, precio o estado..."
            value={searchTerm}
            onChange={handleSearchChange}
          />
        </div>

        {properties.length === 0 ? (
          <p>No hay propiedades registradas.</p>
        ) : filteredProperties.length === 0 ? (
          <p>No se encontraron propiedades que coincidan con la búsqueda.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-striped table-hover">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Lote</th>
                  <th>Manzana</th>
                  <th>Precio</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredProperties.map((property) => (
                  <tr key={property.id} className="align-middle">
                    <td>{property.id}</td>
                    <td>{property.lotNumber}</td>
                    <td>{property.blockNumber}</td>
                    <td>${property.price.toLocaleString()}</td>
                    <td>{property.status}</td>
                    <td>
                      <button
                        className="btn btn-warning btn-sm me-2"
                        onClick={() => onEdit(property)}
                      >
                        Editar
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => onDelete(property.id)}
                      >
                        Eliminar
                      </button>
                    </td>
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

export default PropertyList;
