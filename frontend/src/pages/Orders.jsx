import React, { useState, useEffect } from 'react';
import api from '../api';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ customer_id: '', product_id: '', quantity: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ordersRes, productsRes, customersRes] = await Promise.all([
        api.get('/orders'),
        api.get('/products'),
        api.get('/customers')
      ]);
      setOrders(ordersRes.data);
      setProducts(productsRes.data);
      setCustomers(customersRes.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        customer_id: parseInt(formData.customer_id),
        product_id: parseInt(formData.product_id),
        quantity: parseInt(formData.quantity)
      };
      await api.post('/orders', payload);
      setFormData({ customer_id: '', product_id: '', quantity: '' });
      fetchData(); // Refresh all to get updated inventory
    } catch (error) {
      alert(error.response?.data?.detail || "Error creating order");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Cancel this order? (Inventory will not be automatically restored in this simple version)")) {
      try {
        await api.delete(`/orders/${id}`);
        fetchData();
      } catch (error) {
        console.error(error);
      }
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Orders</h1>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3>Create New Order</h3>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Customer</label>
              <select name="customer_id" className="form-input" value={formData.customer_id} onChange={handleInputChange} required>
                <option value="">Select Customer</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.full_name} ({c.email})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Product</label>
              <select name="product_id" className="form-input" value={formData.product_id} onChange={handleInputChange} required>
                <option value="">Select Product</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name} - ${p.price} (Stock: {p.quantity})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Quantity</label>
              <input type="number" name="quantity" className="form-input" value={formData.quantity} onChange={handleInputChange} required min="1" />
            </div>
          </div>
          <div>
            <button type="submit" className="btn btn-primary">Create Order</button>
          </div>
        </form>
      </div>

      <div className="card table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer ID</th>
              <th>Product ID</th>
              <th>Quantity</th>
              <th>Total Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>{o.customer_id}</td>
                <td>{o.product_id}</td>
                <td>{o.quantity}</td>
                <td>${o.total_amount.toFixed(2)}</td>
                <td>
                  <button className="btn btn-danger" style={{ padding: '0.25rem 0.5rem' }} onClick={() => handleDelete(o.id)}>Cancel</button>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan="6" style={{ textAlign: 'center' }}>No orders found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Orders;
