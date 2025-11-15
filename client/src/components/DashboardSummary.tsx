import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface DashboardData {
  totalClients: number;
  totalProperties: number;
  availableProperties: number;
  soldProperties: number;
  totalSales: number;
  totalDownPayments: number;
  totalMonthlyPayments: number;
}

const DashboardSummary: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const API_URL = 'http://localhost:3001/api'; // Base URL for API

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch total clients
      const clientsResponse = await axios.get<any[]>(`${API_URL}/clients`);
      const totalClients = clientsResponse.data.length;

      // Fetch total properties, available, and sold
      const propertiesResponse = await axios.get<any[]>(`${API_URL}/properties`);
      const totalProperties = propertiesResponse.data.length;
      const availableProperties = propertiesResponse.data.filter(p => p.status === 'Disponible').length;
      const soldProperties = totalProperties - availableProperties;

      // Fetch total sales and down payments
      const salesResponse = await axios.get<any[]>(`${API_URL}/sales`);
      const totalSales = salesResponse.data.length;
      const totalDownPayments = salesResponse.data.reduce((sum, sale) => sum + sale.downPayment, 0);

      // Fetch all monthly payments (this might be inefficient for very large datasets, but fine for MVP)
      let allMonthlyPayments = 0;
      for (const sale of salesResponse.data) {
        const monthlyPaymentsResponse = await axios.get<any[]>(`${API_URL}/sales/${sale.id}/payments`);
        allMonthlyPayments += monthlyPaymentsResponse.data.reduce((sum, payment) => sum + payment.amount, 0);
      }

      setDashboardData({
        totalClients,
        totalProperties,
        availableProperties,
        soldProperties,
        totalSales,
        totalDownPayments,
        totalMonthlyPayments: allMonthlyPayments,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  if (!dashboardData) {
    return <p>Cargando datos del Dashboard...</p>;
  }

  return (
    <div className="dashboard-summary">
      <h3 className="mb-4">Resumen General</h3>
      <div className="row">
        <div className="col-md-4 mb-4">
          <div className="card text-white bg-info">
            <div className="card-body">
              <h5 className="card-title">Total Clientes</h5>
              <p className="card-text fs-3">{dashboardData.totalClients}</p>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-4">
          <div className="card text-white bg-success">
            <div className="card-body">
              <h5 className="card-title">Propiedades Registradas</h5>
              <p className="card-text fs-3">{dashboardData.totalProperties}</p>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-4">
          <div className="card text-white bg-warning">
            <div className="card-body">
              <h5 className="card-title">Propiedades Disponibles</h5>
              <p className="card-text fs-3">{dashboardData.availableProperties}</p>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-4">
          <div className="card text-white bg-danger">
            <div className="card-body">
              <h5 className="card-title">Propiedades Vendidas</h5>
              <p className="card-text fs-3">{dashboardData.soldProperties}</p>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-4">
          <div className="card text-white bg-primary">
            <div className="card-body">
              <h5 className="card-title">Total Ventas</h5>
              <p className="card-text fs-3">{dashboardData.totalSales}</p>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-4">
          <div className="card text-white bg-secondary">
            <div className="card-body">
              <h5 className="card-title">Total Enganches</h5>
              <p className="card-text fs-3">${dashboardData.totalDownPayments.toLocaleString()}</p>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-4">
          <div className="card text-white bg-dark">
            <div className="card-body">
              <h5 className="card-title">Total Pagos Mensuales</h5>
              <p className="card-text fs-3">${dashboardData.totalMonthlyPayments.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardSummary;
