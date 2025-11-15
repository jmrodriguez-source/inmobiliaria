import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import './ClientList.css';

interface Client {
  id: number;
  name: string;
  lastName: string;
  phone: string;
  email: string;
}

interface ClientListProps {
  onEdit: (client: Client) => void;
  onDelete: (id: number) => void;
  refreshClients: boolean;
  setRefreshClients: (refresh: boolean) => void;
}

const ClientList: React.FC<ClientListProps> = ({ onEdit, onDelete, refreshClients, setRefreshClients }) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const API_URL = 'http://localhost:3001/api/clients';

  const fetchClients = useCallback(async () => {
    try {
      const response = await axios.get<Client[]>(API_URL);
      setClients(response.data);
      setRefreshClients(false); // Reset refresh flag
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  }, [API_URL, setClients, setRefreshClients]);

  useEffect(() => {
    fetchClients();
  }, [refreshClients, fetchClients]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const filteredClients = clients.filter((client) => {
    const term = searchTerm.toLowerCase();
    return (
      client.name.toLowerCase().includes(term) ||
      client.lastName.toLowerCase().includes(term) ||
      (client.phone && client.phone.toLowerCase().includes(term)) ||
      (client.email && client.email.toLowerCase().includes(term))
    );
  });

  return (
    <div className="card mt-4">
      <div className="card-header">
        <h3>Lista de Clientes</h3>
      </div>
      <div className="card-body">
        <div className="search-container">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-search search-icon" viewBox="0 0 16 16">
            <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z"/>
          </svg>
          <input
            type="text"
            className="form-control search-input"
            placeholder="Buscar cliente..."
            value={searchTerm}
            onChange={handleSearchChange}
          />
        </div>

        {clients.length === 0 ? (
          <p>No hay clientes registrados.</p>
        ) : filteredClients.length === 0 ? (
          <p>No se encontraron clientes que coincidan con la búsqueda.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-striped table-hover">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Apellido</th>
                  <th>Teléfono</th>
                  <th>Email</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((client) => (
                  <tr key={client.id} className="align-middle">
                    <td>{client.id}</td>
                    <td>{client.name}</td>
                    <td>{client.lastName}</td>
                    <td>{client.phone || 'N/A'}</td>
                    <td>{client.email || 'N/A'}</td>
                    <td>
                      <button
                        className="btn btn-warning btn-sm me-2"
                        onClick={() => onEdit(client)}
                      >
                        Editar
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => onDelete(client.id)}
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

export default ClientList;
