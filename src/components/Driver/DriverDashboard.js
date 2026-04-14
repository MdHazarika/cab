import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '../../context/SocketContext';
import api from '../../utils/api';

const DriverDashboard = () => {
  const navigate = useNavigate();
  const { socket } = useSocket();
  const [isOnline, setIsOnline] = useState(false);
  const [activeRide, setActiveRide] = useState(null);
  const [rideRequest, setRideRequest] = useState(null);
  const [earnings, setEarnings] = useState(null);
  const [wallet, setWallet] = useState(null);

  useEffect(() => {
    fetchDriverStatus();
    fetchActiveRide();
    fetchEarnings();
    fetchWallet();

    if (socket) {
      socket.on('ride_request', (data) => {
        setRideRequest(data);
      });

      socket.on('ride_status', (data) => {
        if (data.status === 'completed') {
          fetchEarnings();
          fetchActiveRide();
        }
      });

      return () => {
        socket.off('ride_request');
        socket.off('ride_status');
      };
    }
  }, [socket]);

  const fetchDriverStatus = async () => {
    try {
      const response = await api.get('/driver/profile');
      setIsOnline(response.data.driver.is_online);
    } catch (error) {
      console.error('Error fetching driver status:', error);
    }
  };

  const fetchActiveRide = async () => {
    try {
      const response = await api.get('/driver/active-ride');
      setActiveRide(response.data.ride);
    } catch (error) {
      console.error('Error fetching active ride:', error);
    }
  };

  const fetchEarnings = async () => {
    try {
      const response = await api.get('/driver/earnings?period=daily');
      setEarnings(response.data.summary);
    } catch (error) {
      console.error('Error fetching earnings:', error);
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

  const handleGoOnline = async () => {
    try {
      await api.put('/driver/online');
      setIsOnline(true);
    } catch (error) {
      console.error('Error going online:', error);
      alert('Failed to go online. Please check your wallet balance (min ₹150 required)');
    }
  };

  const handleGoOffline = async () => {
    try {
      await api.put('/driver/offline');
      setIsOnline(false);
    } catch (error) {
      console.error('Error going offline:', error);
    }
  };

  const handleAcceptRide = async () => {
    if (!rideRequest) return;

    try {
      await api.post('/driver/accept-ride', { ride_id: rideRequest.rideId });
      setRideRequest(null);
      fetchActiveRide();

      if (socket) {
        socket.emit('ride_response', { rideId: rideRequest.rideId, accepted: true });
      }
    } catch (error) {
      console.error('Error accepting ride:', error);
      alert('Failed to accept ride');
    }
  };

  const handleRejectRide = async () => {
    if (!rideRequest) return;

    try {
      setRideRequest(null);

      if (socket) {
        socket.emit('ride_response', { rideId: rideRequest.rideId, accepted: false });
      }
    } catch (error) {
      console.error('Error rejecting ride:', error);
    }
  };

  const handleStartRide = async () => {
    if (!activeRide) return;

    try {
      await api.post('/driver/start-ride', { ride_id: activeRide.id });
      fetchActiveRide();

      if (socket) {
        socket.emit('ride_status_update', { rideId: activeRide.id, status: 'started' });
      }
    } catch (error) {
      console.error('Error starting ride:', error);
    }
  };

  const handleCompleteRide = async () => {
    if (!activeRide) return;

    try {
      await api.post('/driver/complete-ride', { ride_id: activeRide.id });
      localStorage.setItem('lastRideId', activeRide.id);
      fetchActiveRide();
      fetchWallet();
      fetchEarnings();

      if (socket) {
        socket.emit('ride_status_update', { rideId: activeRide.id, status: 'completed' });
      }

      navigate('/driver/ride-complete');
    } catch (error) {
      console.error('Error completing ride:', error);
    }
  };

  if (rideRequest) {
    return (
      <div style={styles.container}>
        <div style={styles.rideRequestCard}>
          <h2 style={styles.requestTitle}>New Ride Request!</h2>
          <div style={styles.requestDetails}>
            <p><strong>Pickup:</strong> {rideRequest.pickupLat?.toFixed(4)}, {rideRequest.pickupLon?.toFixed(4)}</p>
            <p><strong>Vehicle:</strong> {rideRequest.vehicleType}</p>
            <p><strong>User:</strong> {rideRequest.user?.name}</p>
          </div>
          <div style={styles.requestActions}>
            <button onClick={handleRejectRide} style={styles.rejectButton}>Reject</button>
            <button onClick={handleAcceptRide} style={styles.acceptButton}>Accept</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.logo}>CABevo Driver</h1>
        <div style={styles.headerActions}>
          <button onClick={() => navigate('/driver/history')} style={styles.headerButton}>History</button>
          <button onClick={() => navigate('/driver/profile')} style={styles.headerButton}>Profile</button>
        </div>
      </header>

      <main style={styles.main}>
        <div style={styles.statusCard}>
          <div style={styles.statusIndicator}>
            <div style={{ ...styles.dot, backgroundColor: isOnline ? '#4CAF50' : '#888' }}></div>
            <span style={styles.statusText}>{isOnline ? 'Online' : 'Offline'}</span>
          </div>
          <button
            onClick={isOnline ? handleGoOffline : handleGoOnline}
            style={{
              ...styles.toggleButton,
              backgroundColor: isOnline ? '#F44336' : '#4CAF50'
            }}
          >
            {isOnline ? 'Go Offline' : 'Go Online'}
          </button>
        </div>

        {activeRide && (
          <div style={styles.activeRideCard}>
            <h3 style={styles.cardTitle}>Active Ride</h3>
            <div style={styles.rideInfo}>
              <p><strong>User:</strong> {activeRide.user_name}</p>
              <p><strong>Phone:</strong> {activeRide.user_phone}</p>
              <p><strong>Pickup:</strong> {activeRide.pickup_address}</p>
              <p><strong>Drop:</strong> {activeRide.drop_address}</p>
              <p><strong>Fare:</strong> ₹{activeRide.fare}</p>
              <p><strong>Status:</strong> {activeRide.status.toUpperCase()}</p>
            </div>
            {activeRide.status === 'accepted' && (
              <button onClick={handleStartRide} style={styles.actionButton}>Start Ride</button>
            )}
            {activeRide.status === 'started' && (
              <button onClick={handleCompleteRide} style={styles.actionButton}>Complete Ride</button>
            )}
          </div>
        )}

        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <p style={styles.statLabel}>Today's Rides</p>
            <p style={styles.statValue}>{earnings?.total_rides || 0}</p>
          </div>
          <div style={styles.statCard}>
            <p style={styles.statLabel}>Today's Earning</p>
            <p style={styles.statValue}>₹{earnings?.total_earning?.toFixed(0) || 0}</p>
          </div>
          <div style={styles.statCard}>
            <p style={styles.statLabel}>Wallet Balance</p>
            <p style={styles.statValue}>₹{wallet?.balance || 0}</p>
          </div>
        </div>

        {!isOnline && (
          <div style={styles.infoCard}>
            <p style={styles.infoText}>Go online to receive ride requests</p>
            <p style={styles.infoSubtext}>Minimum wallet balance: ₹150</p>
          </div>
        )}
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
  logo: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#FF6B35',
    margin: 0
  },
  headerActions: {
    display: 'flex',
    gap: '10px'
  },
  headerButton: {
    padding: '8px 16px',
    border: '1px solid #FF6B35',
    backgroundColor: 'transparent',
    color: '#FF6B35',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  main: {
    padding: '20px',
    maxWidth: '600px',
    margin: '0 auto'
  },
  statusCard: {
    backgroundColor: 'white',
    borderRadius: '15px',
    padding: '20px',
    marginBottom: '20px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  statusIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  dot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%'
  },
  statusText: {
    fontSize: '16px',
    fontWeight: '600'
  },
  toggleButton: {
    padding: '10px 20px',
    border: 'none',
    color: 'white',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600'
  },
  activeRideCard: {
    backgroundColor: 'white',
    borderRadius: '15px',
    padding: '20px',
    marginBottom: '20px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    marginBottom: '15px',
    color: '#333'
  },
  rideInfo: {
    marginBottom: '15px',
    lineHeight: '2'
  },
  actionButton: {
    width: '100%',
    padding: '12px',
    border: 'none',
    backgroundColor: '#FF6B35',
    color: 'white',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '600'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '15px',
    marginBottom: '20px'
  },
  statCard: {
    backgroundColor: 'white',
    borderRadius: '10px',
    padding: '15px',
    textAlign: 'center',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  statLabel: {
    fontSize: '12px',
    color: '#666',
    marginBottom: '5px'
  },
  statValue: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#FF6B35'
  },
  infoCard: {
    backgroundColor: 'white',
    borderRadius: '10px',
    padding: '15px',
    textAlign: 'center',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  infoText: {
    fontSize: '14px',
    color: '#333',
    marginBottom: '5px'
  },
  infoSubtext: {
    fontSize: '12px',
    color: '#888'
  },
  rideRequestCard: {
    position: 'fixed',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    backgroundColor: 'white',
    borderRadius: '20px',
    padding: '30px',
    boxShadow: '0 4px 30px rgba(0,0,0,0.3)',
    zIndex: 1000,
    minWidth: '400px'
  },
  requestTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#333',
    marginBottom: '20px',
    textAlign: 'center'
  },
  requestDetails: {
    marginBottom: '25px',
    lineHeight: '2'
  },
  requestActions: {
    display: 'flex',
    gap: '15px'
  },
  rejectButton: {
    flex: 1,
    padding: '12px',
    border: '2px solid #F44336',
    backgroundColor: 'transparent',
    color: '#F44336',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '600'
  },
  acceptButton: {
    flex: 1,
    padding: '12px',
    border: 'none',
    backgroundColor: '#4CAF50',
    color: 'white',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '600'
  }
};

export default DriverDashboard;
