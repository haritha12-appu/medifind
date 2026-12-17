
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './HospitalDashboard.css';

function HospitalDashboard() {
  const navigate = useNavigate();

  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const [form, setForm] = useState({
    bloodGroup: '',
    unitsAvailable: '',
    location: ''
  });

  const [editingId, setEditingId] = useState(null);

  const user = JSON.parse(
    localStorage.getItem('medifindUser') || 'null'
  );

  const token = localStorage.getItem('medifindToken');

  // Check hospital login
  useEffect(() => {
    if (!token || !user || user.role !== 'hospital') {
      navigate('/');
      return;
    }

    fetchInventory();
  }, []);

  // Fetch hospital blood inventory
  const fetchInventory = async () => {
    try {
      const response = await fetch(
        'https://medifind-backend-0zxj.onrender.com/api/hospital/inventory',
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

      setInventory(data.bloodInventory || []);

    } catch (error) {
      setMessage(error.message || 'Unable to load blood inventory.');
    } finally {
      setLoading(false);
    }
  };

  // Handle form inputs
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Add or update blood inventory
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    const url = editingId
      ? `https://medifind-backend-0zxj.onrender.com/api/hospital/inventory/${editingId}`
      : 'https://medifind-backend-0zxj.onrender.com/api/hospital/inventory';

    try {
      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...form,
          unitsAvailable: Number(form.unitsAvailable)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setMessage(data.message);

      setForm({
        bloodGroup: '',
        unitsAvailable: '',
        location: ''
      });

      setEditingId(null);

      await fetchInventory();

    } catch (error) {
      setMessage(error.message || 'Something went wrong.');
    }
  };

  // Edit inventory
  const handleEdit = (item) => {
    setEditingId(item._id);

    setForm({
      bloodGroup: item.bloodGroup,
      unitsAvailable: item.unitsAvailable,
      location: item.location
    });

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // Delete inventory
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this blood inventory record?'
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `https://medifind-backend-0zxj.onrender.com/api/hospital/inventory/${id}`,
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

      await fetchInventory();

    } catch (error) {
      setMessage(error.message || 'Unable to delete inventory.');
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('medifindToken');
    localStorage.removeItem('medifindUser');
    navigate('/');
  };

  const totalUnits = inventory.reduce(
    (total, item) => total + item.unitsAvailable,
    0
  );

  return (
    <div className="hospital-dashboard">

      <nav className="hospital-navbar">
        <h2>✚ MediFind</h2>

        <div>
          <span>Welcome, {user?.name}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <main className="hospital-container">

        <div className="hospital-heading">
          <h1>Hospital Dashboard</h1>
          <p>Manage your blood availability and inventory.</p>
        </div>

        <div className="hospital-stats">
          <div className="hospital-stat">
            <h3>{inventory.length}</h3>
            <p>Blood Records</p>
          </div>

          <div className="hospital-stat">
            <h3>{totalUnits}</h3>
            <p>Total Blood Units</p>
          </div>
        </div>

        <section className="blood-form-section">

          <h2>
            {editingId ? 'Update Blood Inventory' : 'Add Blood Inventory'}
          </h2>

          <form onSubmit={handleSubmit} className="blood-form">

            <select
              name="bloodGroup"
              value={form.bloodGroup}
              onChange={handleChange}
              required
            >
              <option value="">Select Blood Group</option>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
            </select>

            <input
              type="number"
              name="unitsAvailable"
              placeholder="Available Units"
              min="0"
              step="1"
              value={form.unitsAvailable}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="location"
              placeholder="Hospital Location"
              value={form.location}
              onChange={handleChange}
              required
            />

            <button type="submit">
              {editingId ? 'Update Inventory' : 'Add Inventory'}
            </button>

            {editingId && (
              <button
                type="button"
                className="hospital-cancel-button"
                onClick={() => {
                  setEditingId(null);
                  setForm({
                    bloodGroup: '',
                    unitsAvailable: '',
                    location: ''
                  });
                }}
              >
                Cancel
              </button>
            )}

          </form>

          {message && (
            <p className="hospital-message">{message}</p>
          )}

        </section>

        <section className="blood-list-section">

          <h2>Your Blood Inventory</h2>

          {loading ? (
            <p>Loading blood inventory...</p>
          ) : inventory.length === 0 ? (
            <p>No blood inventory added yet. Add your first record above.</p>
          ) : (

            <div className="blood-inventory-grid">

              {inventory.map((item) => (

                <div className="blood-inventory-card" key={item._id}>

                  <div className="blood-icon">🩸</div>

                  <h3>{item.bloodGroup}</h3>

                  <p>
                    <strong>Available Units:</strong> {item.unitsAvailable}
                  </p>

                  <p>
                    <strong>Hospital:</strong> {item.hospital}
                  </p>

                  <p>
                    <strong>Location:</strong> {item.location}
                  </p>

                  <div className="blood-actions">

                    <button onClick={() => handleEdit(item)}>
                      Edit
                    </button>

                    <button
                      className="blood-delete-button"
                      onClick={() => handleDelete(item._id)}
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
          className="hospital-back-button"
          onClick={() => navigate('/')}
        >
          ← Back to Home
        </button>

      </main>
    </div>
  );
}

export default HospitalDashboard;
