import React, { useState, useEffect } from 'react';
import api from '../api';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: '', sku: '', price: '', quantity: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data);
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
        ...formData,
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity)
      };
      
      if (isEditing) {
        await api.put(`/products/${editId}`, payload);
      } else {
        await api.post('/products', payload);
      }
      setFormData({ name: '', sku: '', price: '', quantity: '' });
      setIsEditing(false);
      setEditId(null);
      fetchProducts();
    } catch (error) {
      alert(error.response?.data?.detail || "Error saving product");
    }
  };

  const handleEdit = (product) => {
    setFormData({ name: product.name, sku: product.sku, price: product.price, quantity: product.quantity });
    setIsEditing(true);
    setEditId(product.id);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure?")) {
      try {
        await api.delete(`/products/${id}`);
        fetchProducts();
      } catch (error) {
        console.error(error);
      }
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Products</h1>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3>{isEditing ? 'Edit Product' : 'Add New Product'}</h3>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Name</label>
              <input type="text" name="name" className="form-input" value={formData.name} onChange={handleInputChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">SKU</label>
              <input type="text" name="sku" className="form-input" value={formData.sku} onChange={handleInputChange} required disabled={isEditing} />
            </div>
            <div className="form-group">
              <label className="form-label">Price</label>
              <input type="number" step="0.01" name="price" className="form-input" value={formData.price} onChange={handleInputChange} required min="0" />
            </div>
            <div className="form-group">
              <label className="form-label">Quantity</label>
              <input type="number" name="quantity" className="form-input" value={formData.quantity} onChange={handleInputChange} required min="0" />
            </div>
          </div>
          <div>
            <button type="submit" className="btn btn-primary">{isEditing ? 'Update Product' : 'Add Product'}</button>
            {isEditing && <button type="button" className="btn" style={{ marginLeft: '1rem', backgroundColor: 'var(--surface-hover)', color: 'white' }} onClick={() => { setIsEditing(false); setFormData({ name: '', sku: '', price: '', quantity: '' }); }}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="card table-container">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>SKU</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.name}</td>
                <td>{p.sku}</td>
                <td>${p.price.toFixed(2)}</td>
                <td>{p.quantity}</td>
                <td style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn" style={{ backgroundColor: 'var(--surface-hover)', color: 'white', padding: '0.25rem 0.5rem' }} onClick={() => handleEdit(p)}>Edit</button>
                  <button className="btn btn-danger" style={{ padding: '0.25rem 0.5rem' }} onClick={() => handleDelete(p.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr><td colSpan="6" style={{ textAlign: 'center' }}>No products found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Products;
