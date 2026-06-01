import React, { useState, useEffect } from 'react';
import api from '../api';
import { Package, Users, ShoppingCart, AlertTriangle } from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({
    products: 0,
    customers: 0,
    orders: 0,
    lowStock: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [productsRes, customersRes, ordersRes] = await Promise.all([
          api.get('/products'),
          api.get('/customers'),
          api.get('/orders')
        ]);
        
        const products = productsRes.data;
        const lowStock = products.filter(p => p.quantity < 10).length;

        setStats({
          products: products.length,
          customers: customersRes.data.length,
          orders: ordersRes.data.length,
          lowStock
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard Overview</h1>
      </div>
      
      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-icon"><Package size={24} /></div>
          <div className="stat-content">
            <h3>Total Products</h3>
            <p>{stats.products}</p>
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon"><Users size={24} /></div>
          <div className="stat-content">
            <h3>Total Customers</h3>
            <p>{stats.customers}</p>
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon"><ShoppingCart size={24} /></div>
          <div className="stat-content">
            <h3>Total Orders</h3>
            <p>{stats.orders}</p>
          </div>
        </div>
        <div className="card stat-card" style={{ borderColor: stats.lowStock > 0 ? 'var(--danger)' : '' }}>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' }}>
            <AlertTriangle size={24} />
          </div>
          <div className="stat-content">
            <h3>Low Stock Products</h3>
            <p>{stats.lowStock}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
