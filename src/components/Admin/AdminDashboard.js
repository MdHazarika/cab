import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/admin/dashboard-stats');
      setStats(response.data.stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.logo}>CABevo Admin</h1>
        <button onClick={() => navigate('/login')} style={styles.logoutButton}>Logout</button>
      </header>

      <div style={styles.layout}>
        <aside style={styles.sidebar}>
          <nav style={styles.nav}>
            <button
              onClick={() => setActiveTab('dashboard')}
              style={{ ...styles.navButton, backgroundColor: activeTab === 'dashboard' ? '#FF6B35' : 'transparent' }}
            >
              📊 Dashboard
            </button>
            <button
              onClick={() => setActiveTab('users')}
              style={{ ...styles.navButton, backgroundColor: activeTab === 'users' ? '#FF6B35' : 'transparent' }}
            >
              👥 Users
            </button>
            <button
              onClick={() => setActiveTab('drivers')}
              style={{ ...styles.navButton, backgroundColor: activeTab === 'drivers' ? '#FF6B35' : 'transparent' }}
            >
              🚗 Drivers
            </button>
            <button
              onClick={() => setActiveTab('rides')}
              style={{ ...styles.navButton, backgroundColor: activeTab === 'rides' ? '#FF6B35' : 'transparent' }}
            >
              📍 Rides
            </button>
            <button
              onClick={() => setActiveTab('pricing')}
              style={{ ...styles.navButton, backgroundColor: activeTab === 'pricing' ? '#FF6B35' : 'transparent' }}
            >
              💰 Pricing
            </button>
            <button
              onClick={() => setActiveTab('coupons')}
              style={{ ...styles.navButton, backgroundColor: activeTab === 'coupons' ? '#FF6B35' : 'transparent' }}
            >
              🎟️ Coupons
            </button>
            <button
              onClick={() => setActiveTab('support')}
              style={{ ...styles.navButton, backgroundColor: activeTab === 'support' ? '#FF6B35' : 'transparent' }}
            >
              🎫 Support
            </button>
          </nav>
        </aside>

        <main style={styles.main}>
          {activeTab === 'dashboard' && <DashboardStats stats={stats} />}
          {activeTab === 'users' && <UsersManagement />}
          {activeTab === 'drivers' && <DriversManagement />}
          {activeTab === 'rides' && <RidesManagement />}
          {activeTab === 'pricing' && <PricingManagement />}
          {activeTab === 'coupons' && <CouponsManagement />}
          {activeTab === 'support' && <SupportManagement />}
        </main>
      </div>
    </div>
  );
};

const DashboardStats = ({ stats }) => (
  <div>
    <h2 style={styles.pageTitle}>Dashboard Overview</h2>
    <div style={styles.statsGrid}>
      <div style={styles.statCard}>
        <p style={styles.statLabel}>Total Users</p>
        <p style={styles.statValue}>{stats?.totalUsers || 0}</p>
      </div>
      <div style={styles.statCard}>
        <p style={styles.statLabel}>Total Drivers</p>
        <p style={styles.statValue}>{stats?.totalDrivers || 0}</p>
      </div>
      <div style={styles.statCard}>
        <p style={styles.statLabel}>Verified Drivers</p>
        <p style={styles.statValue}>{stats?.verifiedDrivers || 0}</p>
      </div>
      <div style={styles.statCard}>
        <p style={styles.statLabel}>Total Rides</p>
        <p style={styles.statValue}>{stats?.totalRides || 0}</p>
      </div>
      <div style={styles.statCard}>
        <p style={styles.statLabel}>Completed Rides</p>
        <p style={styles.statValue}>{stats?.completedRides || 0}</p>
      </div>
      <div style={styles.statCard}>
        <p style={styles.statLabel}>Total Revenue</p>
        <p style={styles.statValue}>₹{stats?.totalRevenue?.toFixed(0) || 0}</p>
      </div>
    </div>
  </div>
);

const UsersManagement = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/admin/users');
      setUsers(response.data.users);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  return (
    <div>
      <h2 style={styles.pageTitle}>Users Management</h2>
      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Email</th>
              <th style={styles.th}>Phone</th>
              <th style={styles.th}>Role</th>
              <th style={styles.th}>Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td style={styles.td}>{user.name}</td>
                <td style={styles.td}>{user.email}</td>
                <td style={styles.td}>{user.phone}</td>
                <td style={styles.td}>{user.role}</td>
                <td style={styles.td}>{new Date(user.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const DriversManagement = () => {
  const [drivers, setDrivers] = useState([]);

  useEffect(() => {
    fetchDrivers();
  }, []);

  const fetchDrivers = async () => {
    try {
      const response = await api.get('/admin/drivers');
      setDrivers(response.data.drivers);
    } catch (error) {
      console.error('Error fetching drivers:', error);
    }
  };

  const handleApprove = async (driverId) => {
    try {
      await api.put(`/admin/drivers/${driverId}/approve`);
      fetchDrivers();
    } catch (error) {
      console.error('Error approving driver:', error);
    }
  };

  const handleReject = async (driverId) => {
    try {
      await api.put(`/admin/drivers/${driverId}/reject`);
      fetchDrivers();
    } catch (error) {
      console.error('Error rejecting driver:', error);
    }
  };

  return (
    <div>
      <h2 style={styles.pageTitle}>Drivers Management</h2>
      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Vehicle</th>
              <th style={styles.th}>Vehicle No</th>
              <th style={styles.th}>Rating</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {drivers.map((driver) => (
              <tr key={driver.id}>
                <td style={styles.td}>{driver.name}</td>
                <td style={styles.td}>{driver.vehicle_type}</td>
                <td style={styles.td}>{driver.vehicle_number}</td>
                <td style={styles.td}>⭐ {driver.rating}</td>
                <td style={styles.td}>
                  <span style={{ ...styles.statusBadge, backgroundColor: driver.is_verified ? '#4CAF50' : '#FF9800' }}>
                    {driver.is_verified ? 'Verified' : 'Pending'}
                  </span>
                </td>
                <td style={styles.td}>
                  {!driver.is_verified && (
                    <>
                      <button onClick={() => handleApprove(driver.id)} style={styles.approveButton}>Approve</button>
                      <button onClick={() => handleReject(driver.id)} style={styles.rejectButton}>Reject</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const RidesManagement = () => {
  const [rides, setRides] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchRides();
  }, [filter]);

  const fetchRides = async () => {
    try {
      const response = await api.get(`/admin/rides?status=${filter}`);
      setRides(response.data.rides);
    } catch (error) {
      console.error('Error fetching rides:', error);
    }
  };

  return (
    <div>
      <h2 style={styles.pageTitle}>Rides Management</h2>
      <div style={styles.filterBar}>
        {['all', 'pending', 'accepted', 'started', 'completed', 'cancelled'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            style={{ ...styles.filterButton, backgroundColor: filter === status ? '#FF6B35' : '#f0f0f0' }}
          >
            {status.toUpperCase()}
          </button>
        ))}
      </div>
      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>User</th>
              <th style={styles.th}>Driver</th>
              <th style={styles.th}>Vehicle</th>
              <th style={styles.th}>Fare</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Date</th>
            </tr>
          </thead>
          <tbody>
            {rides.map((ride) => (
              <tr key={ride.id}>
                <td style={styles.td}>#{ride.id}</td>
                <td style={styles.td}>{ride.user_name}</td>
                <td style={styles.td}>{ride.driver_name || '-'}</td>
                <td style={styles.td}>{ride.vehicle_type}</td>
                <td style={styles.td}>₹{ride.fare}</td>
                <td style={styles.td}>{ride.status}</td>
                <td style={styles.td}>{new Date(ride.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const PricingManagement = () => {
  const [pricing, setPricing] = useState([]);

  useEffect(() => {
    fetchPricing();
  }, []);

  const fetchPricing = async () => {
    try {
      const response = await api.get('/admin/pricing');
      setPricing(response.data.pricing);
    } catch (error) {
      console.error('Error fetching pricing:', error);
    }
  };

  const handleUpdate = async (item) => {
    try {
      await api.put('/admin/pricing', item);
      alert('Pricing updated');
    } catch (error) {
      console.error('Error updating pricing:', error);
    }
  };

  return (
    <div>
      <h2 style={styles.pageTitle}>Pricing Settings</h2>
      <div style={styles.pricingGrid}>
        {pricing.map((item) => (
          <div key={item.id} style={styles.pricingCard}>
            <h3 style={styles.vehicleTitle}>{item.vehicle_type.toUpperCase()}</h3>
            <div style={styles.pricingForm}>
              <label style={styles.label}>Base Fare (₹)</label>
              <input
                type="number"
                value={item.base_fare}
                onChange={(e) => {
                  const updated = pricing.map(p => p.id === item.id ? { ...p, base_fare: parseFloat(e.target.value) } : p);
                  setPricing(updated);
                }}
                style={styles.input}
              />
              <label style={styles.label}>Per KM (₹)</label>
              <input
                type="number"
                value={item.per_km_fare}
                onChange={(e) => {
                  const updated = pricing.map(p => p.id === item.id ? { ...p, per_km_fare: parseFloat(e.target.value) } : p);
                  setPricing(updated);
                }}
                style={styles.input}
              />
              <label style={styles.label}>Per Minute (₹)</label>
              <input
                type="number"
                value={item.per_minute_fare}
                onChange={(e) => {
                  const updated = pricing.map(p => p.id === item.id ? { ...p, per_minute_fare: parseFloat(e.target.value) } : p);
                  setPricing(updated);
                }}
                style={styles.input}
              />
              <button onClick={() => handleUpdate(item)} style={styles.updateButton}>Update</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const CouponsManagement = () => {
  const [coupons, setCoupons] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discount_type: 'percentage',
    discount_value: '',
    min_fare: '',
    max_discount: '',
    usage_limit: '',
    valid_from: '',
    valid_until: ''
  });

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      const response = await api.get('/admin/coupons');
      setCoupons(response.data.coupons);
    } catch (error) {
      console.error('Error fetching coupons:', error);
    }
  };

  const handleCreate = async () => {
    try {
      await api.post('/admin/coupons', formData);
      setShowForm(false);
      fetchCoupons();
    } catch (error) {
      console.error('Error creating coupon:', error);
    }
  };

  const handleToggle = async (couponId, isActive) => {
    try {
      await api.put(`/admin/coupons/${couponId}`, { is_active: !isActive });
      fetchCoupons();
    } catch (error) {
      console.error('Error toggling coupon:', error);
    }
  };

  return (
    <div>
      <h2 style={styles.pageTitle}>Coupons Management</h2>
      <button onClick={() => setShowForm(true)} style={styles.createButton}>+ Create Coupon</button>

      {showForm && (
        <div style={styles.formCard}>
          <h3 style={styles.formTitle}>Create New Coupon</h3>
          <div style={styles.formGrid}>
            <input
              placeholder="Coupon Code"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              style={styles.input}
            />
            <input
              placeholder="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              style={styles.input}
            />
            <select
              value={formData.discount_type}
              onChange={(e) => setFormData({ ...formData, discount_type: e.target.value })}
              style={styles.input}
            >
              <option value="percentage">Percentage</option>
              <option value="flat">Flat Amount</option>
            </select>
            <input
              type="number"
              placeholder="Discount Value"
              value={formData.discount_value}
              onChange={(e) => setFormData({ ...formData, discount_value: e.target.value })}
              style={styles.input}
            />
            <input
              type="number"
              placeholder="Min Fare"
              value={formData.min_fare}
              onChange={(e) => setFormData({ ...formData, min_fare: e.target.value })}
              style={styles.input}
            />
            <input
              type="number"
              placeholder="Max Discount"
              value={formData.max_discount}
              onChange={(e) => setFormData({ ...formData, max_discount: e.target.value })}
              style={styles.input}
            />
            <input
              type="number"
              placeholder="Usage Limit"
              value={formData.usage_limit}
              onChange={(e) => setFormData({ ...formData, usage_limit: e.target.value })}
              style={styles.input}
            />
            <input
              type="date"
              placeholder="Valid From"
              value={formData.valid_from}
              onChange={(e) => setFormData({ ...formData, valid_from: e.target.value })}
              style={styles.input}
            />
            <input
              type="date"
              placeholder="Valid Until"
              value={formData.valid_until}
              onChange={(e) => setFormData({ ...formData, valid_until: e.target.value })}
              style={styles.input}
            />
          </div>
          <div style={styles.formActions}>
            <button onClick={() => setShowForm(false)} style={styles.cancelButton}>Cancel</button>
            <button onClick={handleCreate} style={styles.submitButton}>Create</button>
          </div>
        </div>
      )}

      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Code</th>
              <th style={styles.th}>Type</th>
              <th style={styles.th}>Value</th>
              <th style={styles.th}>Min Fare</th>
              <th style={styles.th}>Usage</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((coupon) => (
              <tr key={coupon.id}>
                <td style={styles.td}>{coupon.code}</td>
                <td style={styles.td}>{coupon.discount_type}</td>
                <td style={styles.td}>{coupon.discount_value}</td>
                <td style={styles.td}>₹{coupon.min_fare}</td>
                <td style={styles.td}>{coupon.used_count}/{coupon.usage_limit || '∞'}</td>
                <td style={styles.td}>
                  <span style={{ ...styles.statusBadge, backgroundColor: coupon.is_active ? '#4CAF50' : '#888' }}>
                    {coupon.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td style={styles.td}>
                  <button onClick={() => handleToggle(coupon.id, coupon.is_active)} style={styles.toggleButton}>
                    {coupon.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const SupportManagement = () => {
  const [tickets, setTickets] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchTickets();
  }, [filter]);

  const fetchTickets = async () => {
    try {
      const response = await api.get(`/admin/support-tickets?status=${filter}`);
      setTickets(response.data.tickets);
    } catch (error) {
      console.error('Error fetching tickets:', error);
    }
  };

  const handleRespond = async (ticketId) => {
    const response = prompt('Enter your response:');
    if (response) {
      try {
        await api.put(`/admin/support-tickets/${ticketId}/respond`, {
          response,
          status: 'resolved'
        });
        fetchTickets();
      } catch (error) {
        console.error('Error responding to ticket:', error);
      }
    }
  };

  return (
    <div>
      <h2 style={styles.pageTitle}>Support Tickets</h2>
      <div style={styles.filterBar}>
        {['all', 'open', 'in_progress', 'resolved'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            style={{ ...styles.filterButton, backgroundColor: filter === status ? '#FF6B35' : '#f0f0f0' }}
          >
            {status.replace('_', ' ').toUpperCase()}
          </button>
        ))}
      </div>
      <div style={styles.ticketList}>
        {tickets.map((ticket) => (
          <div key={ticket.id} style={styles.ticketCard}>
            <div style={styles.ticketHeader}>
              <h3>{ticket.subject}</h3>
              <span style={{ ...styles.statusBadge, backgroundColor: ticket.status === 'open' ? '#F44336' : ticket.status === 'in_progress' ? '#FF9800' : '#4CAF50' }}>
                {ticket.status}
              </span>
            </div>
            <p style={styles.ticketMessage}>{ticket.message}</p>
            <div style={styles.ticketMeta}>
              <span>User: {ticket.user_name}</span>
              <span>{new Date(ticket.created_at).toLocaleDateString()}</span>
            </div>
            {ticket.response && (
              <div style={styles.responseBox}>
                <strong>Response:</strong> {ticket.response}
              </div>
            )}
            {ticket.status !== 'resolved' && (
              <button onClick={() => handleRespond(ticket.id)} style={styles.respondButton}>Respond</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f5f5f5'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 30px',
    backgroundColor: 'white',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  logo: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#FF6B35',
    margin: 0
  },
  logoutButton: {
    padding: '8px 16px',
    border: '1px solid #F44336',
    backgroundColor: 'transparent',
    color: '#F44336',
    borderRadius: '6px',
    cursor: 'pointer'
  },
  layout: {
    display: 'flex',
    minHeight: 'calc(100vh - 70px)'
  },
  sidebar: {
    width: '250px',
    backgroundColor: 'white',
    padding: '20px',
    boxShadow: '2px 0 10px rgba(0,0,0,0.1)'
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  navButton: {
    padding: '12px 15px',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    textAlign: 'left',
    color: '#333'
  },
  main: {
    flex: 1,
    padding: '30px',
    overflowY: 'auto'
  },
  pageTitle: {
    fontSize: '28px',
    fontWeight: 'bold',
    marginBottom: '25px',
    color: '#333'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px'
  },
  statCard: {
    backgroundColor: 'white',
    padding: '25px',
    borderRadius: '15px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  statLabel: {
    fontSize: '14px',
    color: '#666',
    marginBottom: '10px'
  },
  statValue: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#FF6B35'
  },
  tableContainer: {
    backgroundColor: 'white',
    borderRadius: '15px',
    padding: '20px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    overflowX: 'auto'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse'
  },
  th: {
    textAlign: 'left',
    padding: '12px',
    borderBottom: '2px solid #eee',
    fontSize: '14px',
    fontWeight: '600',
    color: '#333'
  },
  td: {
    padding: '12px',
    borderBottom: '1px solid #eee',
    fontSize: '14px'
  },
  statusBadge: {
    padding: '5px 12px',
    borderRadius: '15px',
    color: 'white',
    fontSize: '12px',
    fontWeight: '600'
  },
  approveButton: {
    padding: '6px 12px',
    border: 'none',
    backgroundColor: '#4CAF50',
    color: 'white',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
    marginRight: '5px'
  },
  rejectButton: {
    padding: '6px 12px',
    border: 'none',
    backgroundColor: '#F44336',
    color: 'white',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px'
  },
  filterBar: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
    flexWrap: 'wrap'
  },
  filterButton: {
    padding: '8px 16px',
    border: 'none',
    borderRadius: '20px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  pricingGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px'
  },
  pricingCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '15px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  vehicleTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    marginBottom: '15px',
    color: '#333'
  },
  pricingForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  label: {
    fontSize: '12px',
    color: '#666',
    marginBottom: '5px'
  },
  input: {
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '14px',
    boxSizing: 'border-box'
  },
  updateButton: {
    padding: '10px',
    border: 'none',
    backgroundColor: '#FF6B35',
    color: 'white',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    marginTop: '10px'
  },
  createButton: {
    padding: '12px 24px',
    border: 'none',
    backgroundColor: '#FF6B35',
    color: 'white',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    marginBottom: '20px'
  },
  formCard: {
    backgroundColor: 'white',
    padding: '25px',
    borderRadius: '15px',
    marginBottom: '20px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  formTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    marginBottom: '20px'
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '15px',
    marginBottom: '20px'
  },
  formActions: {
    display: 'flex',
    gap: '10px'
  },
  cancelButton: {
    padding: '10px 20px',
    border: '1px solid #ddd',
    backgroundColor: 'transparent',
    borderRadius: '8px',
    cursor: 'pointer'
  },
  submitButton: {
    padding: '10px 20px',
    border: 'none',
    backgroundColor: '#FF6B35',
    color: 'white',
    borderRadius: '8px',
    cursor: 'pointer'
  },
  toggleButton: {
    padding: '6px 12px',
    border: '1px solid #FF6B35',
    backgroundColor: 'transparent',
    color: '#FF6B35',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px'
  },
  ticketList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
  ticketCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '15px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  ticketHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px'
  },
  ticketMessage: {
    color: '#666',
    marginBottom: '15px',
    lineHeight: '1.6'
  },
  ticketMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '12px',
    color: '#888',
    marginBottom: '10px'
  },
  responseBox: {
    backgroundColor: '#f9f9f9',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '15px',
    fontSize: '14px'
  },
  respondButton: {
    padding: '8px 16px',
    border: 'none',
    backgroundColor: '#FF6B35',
    color: 'white',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px'
  }
};

export default AdminDashboard;
