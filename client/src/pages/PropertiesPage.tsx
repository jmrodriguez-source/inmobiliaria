import React, { useState } from 'react';
import PropertyList from '../components/PropertyList';
import PropertyForm from '../components/PropertyForm';
import Modal from '../components/Modal';
import axios from 'axios';

interface Property {
  id: number;
  lotNumber: string;
  blockNumber: string;
  price: number;
  status: 'Disponible' | 'Vendido';
}

const PropertiesPage: React.FC = () => {
  const [showForm, setShowForm] = useState(false);
  const [propertyToEdit, setPropertyToEdit] = useState<Property | null>(null);
  const [refreshProperties, setRefreshProperties] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [propertyToDelete, setPropertyToDelete] = useState<number | null>(null);
  const API_URL = 'http://localhost:3001/api/properties';

  const handleAddProperty = () => {
    setPropertyToEdit(null);
    setShowForm(true);
  };

  const handleEditProperty = (property: Property) => {
    setPropertyToEdit(property);
    setShowForm(true);
  };

  const handleDeleteProperty = (id: number) => {
    setPropertyToDelete(id);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (propertyToDelete !== null) {
      try {
        await axios.delete(`${API_URL}/${propertyToDelete}`);
        setRefreshProperties(true); // Trigger refresh
      } catch (error) {
        console.error('Error deleting property:', error);
      } finally {
        setShowDeleteModal(false);
        setPropertyToDelete(null);
      }
    }
  };

  const handleCloseModal = () => {
    setShowDeleteModal(false);
    setPropertyToDelete(null);
  };

  const handleSaveForm = () => {
    setShowForm(false);
    setRefreshProperties(true); // Trigger refresh
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setPropertyToEdit(null);
  };

  return (
    <div className="properties-page">
      <h2 className="mb-4">Gestión de Propiedades</h2>

      {!showForm && (
        <button className="btn btn-primary mb-3" onClick={handleAddProperty}>
          Agregar Propiedad
        </button>
      )}

      {showForm ? (
        <PropertyForm
          propertyToEdit={propertyToEdit}
          onSave={handleSaveForm}
          onCancel={handleCancelForm}
        />
      ) : (
        <PropertyList
          onEdit={handleEditProperty}
          onDelete={handleDeleteProperty}
          refreshProperties={refreshProperties}
          setRefreshProperties={setRefreshProperties}
        />
      )}

      <Modal
        show={showDeleteModal}
        title="Confirmar Eliminación"
        onClose={handleCloseModal}
        onConfirm={handleConfirmDelete}
        variant="danger"
      >
        <p>¿Realmente desea eliminar esta propiedad?</p>
      </Modal>
    </div>
  );
};

export default PropertiesPage;
