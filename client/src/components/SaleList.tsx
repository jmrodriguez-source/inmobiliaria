import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface Sale {
  id: number;
  clientId: number;
  propertyId: number;
  downPayment: number;
  financingPlan: number;
  saleDate: string;
  clientName: string;
  clientLastName: string;
  lotNumber: string;
  blockNumber: string;
  propertyPrice: number;
}

interface SaleListProps {
  onViewDetails: (sale: Sale) => void;
  refreshSales: boolean;
  setRefreshSales: (refresh: boolean) => void;
}

const SaleList: React.FC<SaleListProps> = ({ onViewDetails, refreshSales, setRefreshSales }) => {
  const [sales, setSales] = useState<Sale[]>([]);
  const API_URL = 'http://localhost:3001/api/sales';

  useEffect(() => {
    fetchSales();
  }, [refreshSales]);

  const fetchSales = async () => {
    try {
      const response = await axios.get<Sale[]>(API_URL);
      setSales(response.data);
      setRefreshSales(false); // Reset refresh flag
    } catch (error) {
      console.error('Error fetching sales:', error);
    }
  };

  return (
    <div className="card mt-4">
      <div className="card-header">
        <h3>Lista de Ventas</h3>
      </div>
      <div className="card-body">
        {sales.length === 0 ? (
          <p>No hay ventas registradas.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-striped table-hover">
              <thead>
                <tr>
                  <th>ID Venta</th>
                  <th>Cliente</th>
                  <th>Propiedad</th>
                  <th>Enganche</th>
                  <th>Financiamiento</th>
                  <th>Fecha Venta</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((sale) => (
                  <tr key={sale.id}>
                    <td>{sale.id}</td>
                    <td>{sale.clientName} {sale.clientLastName}</td>
                    <td>Lote {sale.lotNumber} - Manzana {sale.blockNumber}</td>
                    <td>${sale.downPayment.toLocaleString()}</td>
                    <td>{sale.financingPlan} meses</td>
                    <td>{new Date(sale.saleDate).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="btn btn-info btn-sm"
                        onClick={() => onViewDetails(sale)}
                      >
                        Ver Detalles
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

export default SaleList;
