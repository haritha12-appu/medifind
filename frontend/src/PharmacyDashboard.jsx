
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './PharmacyDashboard.css';

function PharmacyDashboard() {
  const navigate = useNavigate();

  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const [form, setForm] = useState({
    name: '',
    category: '',
    price: '',
    quantity: '',
    location: ''
  });

  const [editingId, setEditingId] = useState(null);

  const user = JSON.parse(
    localStorage.getItem('medifindUser') || 'null'
  );

  const token = localStorage.getItem('medifindToken');

  // Check pharmacy login
  useEffect(() => {
    if (!token || !user || user.role !== 'pharmacy') {
      navigate('/');
      return;
    }

    fetchMedicines();
  }, []);

  // Fetch pharmacy inventory
  const fetchMedicines = async () => {
    try {
      const response = await fetch(
        'https://medifind-backend-0zxj.onrender.com/api/pharmacy/inventory',
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setMedicines(data.medicines || []);
    } catch (error) {
      setMessage(error.message || 'Unable to load inventory.');
    } finally {
      setLoading(false);
    }
  };

  // Handle form input
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Add or update medicine
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    const url = editingId
      ? `https://medifind-backend-0zxj.onrender.com/api/pharmacy/inventory/${editingId}`
      : 'https://medifind-backend-0zxj.onrender.com/api/pharmacy/inventory';

    try {
      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          quantity: Number(form.quantity)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setMessage(data.message);

      setForm({
        name: '',
        category: '',
        price: '',
        quantity: '',
        location: ''
      });

      setEditingId(null);

      await fetchMedicines();

    } catch (error) {
      setMessage(error.message || 'Something went wrong.');
    }
  };

  // Edit medicine
  const handleEdit = (medicine) => {
    setEditingId(medicine._id);

    setForm({
      name: medicine.name,
      category: medicine.category,
      price: medicine.price,
      quantity: medicine.quantity,
      location: medicine.location
    });

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // Delete medicine
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this medicine?'
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `https://medifind-backend-0zxj.onrender.com/api/pharmacy/inventory/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setMessage(data.message);

      await fetchMedicines();

    } catch (error) {
      setMessage(error.message || 'Unable to delete medicine.');
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('medifindToken');
    localStorage.removeItem('medifindUser');
    navigate('/');
  };

  return (
    <div className="pharmacy-dashboard">

      <nav className="dashboard-navbar">
        <h2>✚ MediFind</h2>

        <div>
          <span>Welcome, {user?.name}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <main className="dashboard-container">

        <div className="dashboard-heading">
          <h1>Pharmacy Dashboard</h1>
          <p>Manage your medicine inventory easily.</p>
        </div>

        <div className="dashboard-stats">
          <div className="dashboard-stat">
            <h3>{medicines.length}</h3>
            <p>Total Medicines</p>
          </div>

          <div className="dashboard-stat">
            <h3>
              {medicines.reduce(
                (total, medicine) => total + medicine.quantity,
                0
              )}
            </h3>
            <p>Total Stock Units</p>
          </div>
        </div>

        <section className="inventory-form-section">

          <h2>
            {editingId ? 'Update Medicine' : 'Add New Medicine'}
          </h2>

          <form onSubmit={handleSubmit} className="inventory-form">

            <input
              name="name"
              type="text"
              placeholder="Medicine Name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required
            >
              <option value="">Select Category</option>
              <option value="Tablet">Tablet</option>
              <option value="Capsule">Capsule</option>
              <option value="Syrup">Syrup</option>
              <option value="Injection">Injection</option>
              <option value="Ointment">Ointment</option>
              <option value="Other">Other</option>
            </select>

            <input
              name="price"
              type="number"
              placeholder="Price (₹)"
              min="0"
              step="0.01"
              value={form.price}
              onChange={handleChange}
              required
            />

            <input
              name="quantity"
              type="number"
              placeholder="Available Quantity"
              min="0"
              step="1"
              value={form.quantity}
              onChange={handleChange}
              required
            />

            <input
              name="location"
              type="text"
              placeholder="Pharmacy Location"
              value={form.location}
              onChange={handleChange}
              required
            />

            <button type="submit">
              {editingId ? 'Update Medicine' : 'Add Medicine'}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-button"
                onClick={() => {
                  setEditingId(null);
                  setForm({
                    name: '',
                    category: '',
                    price: '',
                    quantity: '',
                    location: ''
                  });
                }}
              >
                Cancel
              </button>
            )}

          </form>

          {message && (
            <p className="dashboard-message">{message}</p>
          )}

        </section>

        <section className="inventory-list-section">

          <h2>Your Medicine Inventory</h2>

          {loading ? (
            <p>Loading inventory...</p>
          ) : medicines.length === 0 ? (
            <p>No medicines added yet. Add your first medicine above.</p>
          ) : (

            <div className="inventory-grid">

              {medicines.map((medicine) => (

                <div className="inventory-card" key={medicine._id}>

                  <div className="inventory-icon">💊</div>

                  <h3>{medicine.name}</h3>

                  <p><strong>Category:</strong> {medicine.category}</p>
                  <p><strong>Price:</strong> ₹{medicine.price}</p>
                  <p><strong>Quantity:</strong> {medicine.quantity}</p>
                  <p><strong>Location:</strong> {medicine.location}</p>

                  <div className="inventory-actions">

                    <button onClick={() => handleEdit(medicine)}>
                      Edit
                    </button>

                    <button
                      className="delete-button"
                      onClick={() => handleDelete(medicine._id)}
                    >
                      Delete
                    </button>

                  </div>

                </div>

              ))}

            </div>
          )}

        </section>

        <button
          className="back-home-button"
          onClick={() => navigate('/')}
        >
          ← Back to Home
        </button>

      </main>
    </div>
  );
}

export default PharmacyDashboard;
