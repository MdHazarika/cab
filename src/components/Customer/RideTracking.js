import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '../../context/SocketContext';
import api from '../../utils/api';

const RideTracking = () => {
  const navigate = useNavigate();
  const { socket } = useSocket();
  const [ride, setRide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  useEffect(() => {
    fetchActiveRide();

    if (socket) {
      socket.on('ride_status', (data) => {
        if (data.status === 'completed') {
          navigate('/customer/ride-complete');
        }
        fetchActiveRide();
      });

      socket.on('driver_location', (data) => {
        console.log('Driver location updated:', data);
      });

      return () => {
        socket.off('ride_status');
        socket.off('driver_location');
      };
    }
  }, [socket, navigate]);

  const fetchActiveRide = async () => {
    try {
      const response = await api.get('/customer/active-ride');
      if (response.data.ride) {
        setRide(response.data.ride);
      } else {
        navigate('/customer/home');
      }
    } catch (error) {
      console.error('Error fetching ride:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRide = async () => {
    setShowCancelConfirm(true);
  };

  const confirmCancelRide = async () => {
    try {
      await api.post('/customer/cancel-ride', {
        ride_id: ride.id,
        reason: 'Customer cancelled'
      });
      navigate('/customer/home');
    } catch (error) {
      console.error('Error cancelling ride:', error);
      alert('Failed to cancel ride');
    }
    setShowCancelConfirm(false);
  };

  if (loading) {
    return <div style={styles.loading}>Loading...</div>;
  }

  if (!ride) {
    return <div style={styles.container}>No active ride found</div>;
  }

  const getStatusMessage = () => {
    switch (ride.status) {
      case 'accepted': return 'Driver assigned. Arriving soon...';
      case 'arriving': return 'Driver is arriving at your location';
      case 'started': return 'Ride in progress';
      default: return 'Ride in progress';
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.logo}>CABevo</h1>
      </header>

      <main style={styles.main}>
        <div style={styles.mapContainer}>
          <div style={styles.mapPlaceholder}>
            <div style={styles.mapIcon}>🗺️</div>
            <p>Live Map Tracking</p>
          </div>
        </div>

        <div style={styles.rideInfo}>
          <div style={styles.statusBadge}>
            {getStatusMessage()}
          </div>

          <div style={styles.routeInfo}>
            <div style={styles.locationPoint}>
              <span style={styles.greenDot}>●</span>
              <p>{ride.pickup_address}</p>
            </div>
            <div style={styles.line}></div>
            <div style={styles.locationPoint}>
              <span style={styles.redDot}>●</span>
              <p>{ride.drop_address}</p>
            </div>
          </div>

          {ride.driver_name && (
            <div style={styles.driverInfo}>
              <div style={styles.driverAvatar}>
                {ride.driver_name?.charAt(0) || 'D'}
              </div>
              <div style={styles.driverDetails}>
                <h3>{ride.driver_name}</h3>
                <p>{ride.vehicle_number}</p>
                <p style={styles.rating}>⭐ {ride.driver_rating || '4.5'}</p>
              </div>
              <div style={styles.driverActions}>
                <button style={styles.actionButton}>📞 Call</button>
                <button style={styles.actionButton}>💬 Chat</button>
              </div>
            </div>
          )}

          <div style={styles.rideDetails}>
            <div style={styles.detailRow}>
              <span>Vehicle Type:</span>
              <strong>{ride.vehicle_type}</strong>
            </div>
            <div style={styles.detailRow}>
              <span>Distance:</span>
              <strong>{ride.distance_km} km</strong>
            </div>
            <div style={styles.detailRow}>
              <span>Estimated Fare:</span>
              <strong style={styles.fare}>₹{ride.fare}</strong>
            </div>
          </div>

          {ride.status === 'accepted' && (
            <button onClick={handleCancelRide} style={styles.cancelButton}>
              Cancel Ride
            </button>
          )}

          {showCancelConfirm && (
            <div style={styles.modalOverlay}>
              <div style={styles.modal}>
                <h3 style={styles.modalTitle}>Cancel Ride?</h3>
                <p style={styles.modalText}>Are you sure you want to cancel this ride?</p>
                <div style={styles.modalActions}>
                  <button onClick={() => setShowCancelConfirm(false)} style={styles.modalButtonCancel}>
                    No, Keep Ride
                  </button>
                  <button onClick={confirmCancelRide} style={styles.modalButtonConfirm}>
                    Yes, Cancel
                  </button>
                </div>
              </div>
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
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    fontSize: '18px'
  },
  header: {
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
  main: {
    padding: '20px'
  },
  mapContainer: {
    height: '300px',
    backgroundColor: '#e0e0e0',
    borderRadius: '15px',
    marginBottom: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  mapPlaceholder: {
    textAlign: 'center',
    color: '#888'
  },
  mapIcon: {
    fontSize: '48px',
    marginBottom: '10px'
  },
  rideInfo: {
    backgroundColor: 'white',
    borderRadius: '15px',
    padding: '20px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  statusBadge: {
    backgroundColor: '#4CAF50',
    color: 'white',
    padding: '10px 20px',
    borderRadius: '20px',
    textAlign: 'center',
    marginBottom: '20px',
    fontSize: '16px',
    fontWeight: '600'
  },
  routeInfo: {
    marginBottom: '20px',
    padding: '15px',
    backgroundColor: '#f9f9f9',
    borderRadius: '10px'
  },
  locationPoint: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    margin: '10px 0'
  },
  greenDot: {
    color: '#4CAF50',
    fontSize: '20px'
  },
  redDot: {
    color: '#F44336',
    fontSize: '20px'
  },
  line: {
    height: '20px',
    width: '2px',
    backgroundColor: '#ddd',
    marginLeft: '9px'
  },
  driverInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    padding: '15px',
    backgroundColor: '#f9f9f9',
    borderRadius: '10px',
    marginBottom: '20px'
  },
  driverAvatar: {
    width: '50px',
    height: '50px',
    borderRadius: '50%',
    backgroundColor: '#FF6B35',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px',
    fontWeight: 'bold'
  },
  driverDetails: {
    flex: 1
  },
  rating: {
    color: '#FFA000',
    margin: '5px 0 0 0'
  },
  driverActions: {
    display: 'flex',
    gap: '10px'
  },
  actionButton: {
    padding: '8px 15px',
    border: '1px solid #ddd',
    backgroundColor: 'white',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  rideDetails: {
    marginBottom: '20px',
    padding: '15px',
    backgroundColor: '#f9f9f9',
    borderRadius: '10px'
  },
  detailRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '8px 0',
    fontSize: '16px'
  },
  fare: {
    color: '#FF6B35',
    fontSize: '20px'
  },
  cancelButton: {
    width: '100%',
    padding: '15px',
    border: '2px solid #F44336',
    backgroundColor: 'transparent',
    color: '#F44336',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '600'
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: '15px',
    padding: '30px',
    maxWidth: '400px',
    width: '90%',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)'
  },
  modalTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    marginBottom: '10px',
    color: '#333'
  },
  modalText: {
    fontSize: '16px',
    color: '#666',
    marginBottom: '20px'
  },
  modalActions: {
    display: 'flex',
    gap: '10px'
  },
  modalButtonCancel: {
    flex: 1,
    padding: '12px',
    border: '1px solid #ddd',
    backgroundColor: 'transparent',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  modalButtonConfirm: {
    flex: 1,
    padding: '12px',
    border: 'none',
    backgroundColor: '#F44336',
    color: 'white',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600'
  }
};

export default RideTracking;
