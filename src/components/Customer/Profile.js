import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const Profile = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [wallet, setWallet] = useState(null);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({ name: '', address: '' });

  useEffect(() => {
    fetchWallet();
    fetchSavedAddresses();
  }, []);

  const fetchWallet = async () => {
    try {
      const response = await api.get('/customer/wallet');
      setWallet(response.data.wallet);
    } catch (error) {
      console.error('Error fetching wallet:', error);
    }
  };

  const fetchSavedAddresses = async () => {
    try {
      const response = await api.get('/customer/saved-addresses');
      setSavedAddresses(response.data.addresses);
    } catch (error) {
      console.error('Error fetching saved addresses:', error);
    }
  };

  const handleAddAddress = async () => {
    if (!newAddress.name || !newAddress.address) {
      alert('Please fill all fields');
      return;
    }

    try {
      await api.post('/customer/save-address', newAddress);
      setNewAddress({ name: '', address: '' });
      setShowAddAddress(false);
      fetchSavedAddresses();
    } catch (error) {
      console.error('Error adding address:', error);
      alert('Failed to add address');
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await api.delete(`/customer/saved-addresses/${id}`);
      fetchSavedAddresses();
    } catch (error) {
      console.error('Error deleting address:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <button onClick={() => navigate('/customer/home')} style={styles.backButton}>← Back</button>
        <h1 style={styles.title}>Profile</h1>
        <button onClick={handleLogout} style={styles.logoutButton}>Logout</button>
      </header>

      <main style={styles.main}>
        <div style={styles.section}>
          <div style={styles.userInfo}>
            <div style={styles.avatar}>
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div style={styles.userDetails}>
              <h2>{user?.name}</h2>
              <p>{user?.email}</p>
              <p>{user?.phone}</p>
            </div>
          </div>
        </div>

        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Wallet</h3>
          {wallet && (
            <div style={styles.walletCard}>
              <p style={styles.balanceLabel}>Balance</p>
              <p style={styles.balance}>₹{wallet.balance}</p>
              <button style={styles.addButton}>Add Money</button>
            </div>
          )}
        </div>

        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <h3 style={styles.sectionTitle}>Saved Addresses</h3>
            <button onClick={() => setShowAddAddress(!showAddAddress)} style={styles.addButton}>
              + Add
            </button>
          </div>

          {showAddAddress && (
            <div style={styles.addAddressForm}>
              <input
                type="text"
                placeholder="Name (e.g., Home, Office)"
                value={newAddress.name}
                onChange={(e) => setNewAddress({ ...newAddress, name: e.target.value })}
                style={styles.input}
              />
              <input
                type="text"
                placeholder="Address"
                value={newAddress.address}
                onChange={(e) => setNewAddress({ ...newAddress, address: e.target.value })}
                style={styles.input}
              />
              <div style={styles.formButtons}>
                <button onClick={() => setShowAddAddress(false)} style={styles.cancelButton}>Cancel</button>
                <button onClick={handleAddAddress} style={styles.saveButton}>Save</button>
              </div>
            </div>
          )}

          <div style={styles.addressList}>
            {savedAddresses.map((address) => (
              <div key={address.id} style={styles.addressCard}>
                <div>
                  <h4>{address.name}</h4>
                  <p>{address.address}</p>
                </div>
                <button onClick={() => handleDeleteAddress(address.id)} style={styles.deleteButton}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Support</h3>
          <button onClick={() => navigate('/customer/support')} style={styles.supportButton}>
            Contact Support
          </button>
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
    color: '#333',
    margin: 0
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px'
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
    marginBottom: '15px'
  },
  addButton: {
    padding: '8px 16px',
    border: 'none',
    backgroundColor: '#FF6B35',
    color: 'white',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  addAddressForm: {
    marginBottom: '15px',
    padding: '15px',
    backgroundColor: '#f9f9f9',
    borderRadius: '10px'
  },
  input: {
    width: '100%',
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    marginBottom: '10px',
    fontSize: '14px',
    boxSizing: 'border-box'
  },
  formButtons: {
    display: 'flex',
    gap: '10px'
  },
  cancelButton: {
    flex: 1,
    padding: '10px',
    border: '1px solid #ddd',
    backgroundColor: 'transparent',
    borderRadius: '6px',
    cursor: 'pointer'
  },
  saveButton: {
    flex: 1,
    padding: '10px',
    border: 'none',
    backgroundColor: '#FF6B35',
    color: 'white',
    borderRadius: '6px',
    cursor: 'pointer'
  },
  addressList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  addressCard: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px'
  },
  deleteButton: {
    padding: '6px 12px',
    border: '1px solid #F44336',
    backgroundColor: 'transparent',
    color: '#F44336',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px'
  },
  supportButton: {
    width: '100%',
    padding: '12px',
    border: 'none',
    backgroundColor: '#FF6B35',
    color: 'white',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px'
  }
};

export default Profile;
