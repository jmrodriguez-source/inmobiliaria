import React, { useState } from 'react';
import ClientList from '../components/ClientList';
import ClientForm from '../components/ClientForm';
import Modal from '../components/Modal';
import axios from 'axios';

interface Client {
  id?: number;
  name: string;
  lastName: string;
  phone: string;
  email: string;
}

const ClientsPage: React.FC = () => {
  const [showForm, setShowForm] = useState(false);
  const [clientToEdit, setClientToEdit] = useState<Client | null>(null);
  const [refreshClients, setRefreshClients] = useState(false);
  
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [clientToDelete, setClientToDelete] = useState<number | null>(null);

  const [showEditModal, setShowEditModal] = useState(false);
  const [clientToSave, setClientToSave] = useState<Client | null>(null);

  const API_URL = 'http://localhost:3001/api/clients';

  const handleAddClient = () => {
    setClientToEdit(null);
    setShowForm(true);
  };

  const handleEditClient = (client: Client) => {
    setClientToEdit(client);
    setShowForm(true);
  };

  // --- Delete Modal Logic ---
  const handleDeleteClient = (id: number) => {
    setClientToDelete(id);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (clientToDelete !== null) {
      try {
        await axios.delete(`${API_URL}/${clientToDelete}`);
        setRefreshClients(true); // Trigger refresh
      } catch (error) {
        console.error('Error deleting client:', error);
      } finally {
        setShowDeleteModal(false);
        setClientToDelete(null);
      }
    }
  };

  const handleCloseDeleteModal = () => {
    setShowDeleteModal(false);
    setClientToDelete(null);
  };

  // --- Edit Modal Logic ---
  const handleEditSubmit = (clientData: Client) => {
    setClientToSave(clientData);
    setShowEditModal(true);
  };

  const handleConfirmEdit = async () => {
    if (clientToSave) {
      try {
        await axios.put(`${API_URL}/${clientToSave.id}`, clientToSave);
        handleSaveForm(); // Reuse save logic to close form and refresh
      } catch (error) {
        console.error('Error saving client:', error);
      } finally {
        setShowEditModal(false);
        setClientToSave(null);
      }
    }
  };

  const handleCloseEditModal = () => {
    setShowEditModal(false);
    setClientToSave(null);
  };

  // --- Form Actions ---
  const handleSaveForm = () => {
    setShowForm(false);
    setRefreshClients(true); // Trigger refresh
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setClientToEdit(null);
  };

  return (
    <div className="clients-page">
      <h2 className="mb-4">Gestión de Clientes</h2>

      {!showForm && (
        <button className="btn btn-primary mb-3" onClick={handleAddClient}>
          Agregar Cliente
        </button>
      )}

      {showForm ? (
        <ClientForm
          clientToEdit={clientToEdit}
          onSave={handleSaveForm}
          onCancel={handleCancelForm}
          onEditSubmit={handleEditSubmit}
        />
      ) : (
        <ClientList
          onEdit={handleEditClient}
          onDelete={handleDeleteClient}
          refreshClients={refreshClients}
          setRefreshClients={setRefreshClients}
        />
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        show={showDeleteModal}
        title="Confirmar Eliminación"
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
        variant="danger"
      >
        <p>¿Realmente desea eliminar este cliente?</p>
      </Modal>

      {/* Edit Confirmation Modal */}
      <Modal
        show={showEditModal}
        title="Confirmar Cambios"
        onClose={handleCloseEditModal}
        onConfirm={handleConfirmEdit}
        variant="primary"
      >
        <p>¿Está seguro de que desea guardar los cambios?</p>
      </Modal>
    </div>
  );
};

export default ClientsPage;
