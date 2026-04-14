import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const DriverProfile = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [driverProfile, setDriverProfile] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [showSignup, setShowSignup] = useState(false);
  const [formData, setFormData] = useState({
    license_number: '',
    license_photo: '',
    rc_number: '',
    rc_photo: '',
    insurance_number: '',
    insurance_photo: '',
    id_proof_number: '',
    id_proof_photo: '',
    vehicle_type: 'mini',
    vehicle_number: '',
    vehicle_model: ''
  });

  useEffect(() => {
    fetchDriverProfile();
    fetchWallet();
  }, []);

  const fetchDriverProfile = async () => {
    try {
      const response = await api.get('/driver/profile');
      setDriverProfile(response.data.driver);
      setShowSignup(!response.data.driver);
    } catch (error) {
      console.error('Error fetching driver profile:', error);
      setShowSignup(true);
    }
  };

  const fetchWallet = async () => {
    try {
      const response = await api.get('/driver/wallet');
      setWallet(response.data.wallet);
    } catch (error) {
      console.error('Error fetching wallet:', error);
    }
  };

  const handleSignup = async () => {
    try {
      await api.post('/driver/signup', formData);
      alert('Driver registration submitted for verification');
      setShowSignup(false);
      fetchDriverProfile();
    } catch (error) {
      console.error('Error submitting driver signup:', error);
      alert('Failed to submit registration');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (showSignup) {
    return (
      <div style={styles.container}>
        <header style={styles.header}>
          <button onClick={() => navigate('/driver/dashboard')} style={styles.backButton}>← Back</button>
          <h1 style={styles.title}>Driver Registration</h1>
          <div style={{ width: '80px' }}></div>
        </header>

        <main style={styles.main}>
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>Complete Your Profile</h2>
            <p style={styles.subtitle}>Submit your documents to become a verified driver</p>

            <div style={styles.form}>
              <div style={styles.formSection}>
                <h3 style={styles.sectionTitle}>Vehicle Details</h3>
                <select
                  value={formData.vehicle_type}
                  onChange={(e) => setFormData({ ...formData, vehicle_type: e.target.value })}
                  style={styles.input}
                >
                  <option value="bike">Bike</option>
                  <option value="auto">Auto</option>
                  <option value="mini">Mini</option>
                  <option value="sedan">Sedan</option>
                  <option value="suv">SUV</option>
                </select>
                <input
                  type="text"
                  placeholder="Vehicle Number (e.g., MH01AB1234)"
                  value={formData.vehicle_number}
                  onChange={(e) => setFormData({ ...formData, vehicle_number: e.target.value })}
                  style={styles.input}
                />
                <input
                  type="text"
                  placeholder="Vehicle Model"
                  value={formData.vehicle_model}
                  onChange={(e) => setFormData({ ...formData, vehicle_model: e.target.value })}
                  style={styles.input}
                />
              </div>

              <div style={styles.formSection}>
                <h3 style={styles.sectionTitle}>Documents</h3>
                <input
                  type="text"
                  placeholder="Driving License Number"
                  value={formData.license_number}
                  onChange={(e) => setFormData({ ...formData, license_number: e.target.value })}
                  style={styles.input}
                />
                <input
                  type="text"
                  placeholder="License Photo URL"
                  value={formData.license_photo}
                  onChange={(e) => setFormData({ ...formData, license_photo: e.target.value })}
                  style={styles.input}
                />
                <input
                  type="text"
                  placeholder="RC Number"
                  value={formData.rc_number}
                  onChange={(e) => setFormData({ ...formData, rc_number: e.target.value })}
                  style={styles.input}
                />
                <input
                  type="text"
                  placeholder="RC Photo URL"
                  value={formData.rc_photo}
                  onChange={(e) => setFormData({ ...formData, rc_photo: e.target.value })}
                  style={styles.input}
                />
                <input
                  type="text"
                  placeholder="Insurance Number"
                  value={formData.insurance_number}
                  onChange={(e) => setFormData({ ...formData, insurance_number: e.target.value })}
                  style={styles.input}
                />
                <input
                  type="text"
                  placeholder="ID Proof Number"
                  value={formData.id_proof_number}
                  onChange={(e) => setFormData({ ...formData, id_proof_number: e.target.value })}
                  style={styles.input}
                />
              </div>

              <button onClick={handleSignup} style={styles.submitButton}>
                Submit for Verification
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <button onClick={() => navigate('/driver/dashboard')} style={styles.backButton}>← Back</button>
        <h1 style={styles.title}>Profile</h1>
        <button onClick={handleLogout} style={styles.logoutButton}>Logout</button>
      </header>

      <main style={styles.main}>
        <div style={styles.section}>
          <div style={styles.userInfo}>
            <div style={styles.avatar}>
              {user?.name?.charAt(0) || 'D'}
            </div>
            <div style={styles.userDetails}>
              <h2>{user?.name}</h2>
              <p>{user?.email}</p>
              <p>{user?.phone}</p>
            </div>
          </div>
        </div>

        {driverProfile && (
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Driver Status</h3>
            <div style={styles.statusCard}>
              <div style={{ ...styles.statusBadge, backgroundColor: driverProfile.is_verified ? '#4CAF50' : '#FF9800' }}>
                {driverProfile.is_verified ? '✓ Verified' : '⏳ Pending Verification'}
              </div>
              <div style={styles.driverDetails}>
                <p><strong>Vehicle:</strong> {driverProfile.vehicle_type} - {driverProfile.vehicle_model}</p>
                <p><strong>Vehicle Number:</strong> {driverProfile.vehicle_number}</p>
                <p><strong>Rating:</strong> ⭐ {driverProfile.rating}</p>
                <p><strong>Total Rides:</strong> {driverProfile.total_rides}</p>
              </div>
            </div>
          </div>
        )}

        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Wallet</h3>
          {wallet && (
            <div style={styles.walletCard}>
              <p style={styles.balanceLabel}>Balance</p>
              <p style={styles.balance}>₹{wallet.balance}</p>
              <p style={styles.balanceNote}>Minimum ₹150 required to receive rides</p>
            </div>
          )}
        </div>
      </main>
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
  backButton: {
    padding: '8px 16px',
    border: 'none',
    backgroundColor: 'transparent',
    color: '#FF6B35',
    fontSize: '16px',
    cursor: 'pointer'
  },
  title: {
    fontSize: '20px',
    fontWeight: 'bold',
    margin: 0,
    color: '#333'
  },
  logoutButton: {
    padding: '8px 16px',
    border: '1px solid #F44336',
    backgroundColor: 'transparent',
    color: '#F44336',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  main: {
    padding: '20px',
    maxWidth: '600px',
    margin: '0 auto'
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '15px',
    padding: '30px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  cardTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
    marginBottom: '10px',
    color: '#333'
  },
  subtitle: {
    fontSize: '14px',
    color: '#666',
    marginBottom: '25px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  formSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
  sectionTitle: {
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#333',
    marginBottom: '5px'
  },
  input: {
    width: '100%',
    padding: '12px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '14px',
    boxSizing: 'border-box'
  },
  submitButton: {
    width: '100%',
    padding: '15px',
    border: 'none',
    backgroundColor: '#FF6B35',
    color: 'white',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold'
  },
  section: {
    backgroundColor: 'white',
    borderRadius: '15px',
    padding: '20px',
    marginBottom: '20px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px'
  },
  avatar: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    backgroundColor: '#FF6B35',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '32px',
    fontWeight: 'bold'
  },
  userDetails: {
    flex: 1
  },
  sectionTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    marginBottom: '15px',
    color: '#333'
  },
  statusCard: {
    backgroundColor: '#f9f9f9',
    padding: '20px',
    borderRadius: '10px'
  },
  statusBadge: {
    display: 'inline-block',
    padding: '8px 16px',
    borderRadius: '20px',
    color: 'white',
    fontSize: '14px',
    fontWeight: '600',
    marginBottom: '15px'
  },
  driverDetails: {
    lineHeight: '2'
  },
  walletCard: {
    backgroundColor: '#f9f9f9',
    padding: '20px',
    borderRadius: '10px',
    textAlign: 'center'
  },
  balanceLabel: {
    fontSize: '14px',
    color: '#666',
    marginBottom: '5px'
  },
  balance: {
    fontSize: '36px',
    fontWeight: 'bold',
    color: '#FF6B35',
    marginBottom: '10px'
  },
  balanceNote: {
    fontSize: '12px',
    color: '#888'
  }
};

export default DriverProfile;
