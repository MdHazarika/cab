import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';

const RideHistory = () => {
  const navigate = useNavigate();
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRideHistory();
  }, []);

  const fetchRideHistory = async () => {
    try {
      const response = await api.get('/customer/rides');
      setRides(response.data.rides);
    } catch (error) {
      console.error('Error fetching ride history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRebook = (ride) => {
    navigate('/customer/home', {
      state: { dropAddress: ride.drop_address }
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#4CAF50';
      case 'cancelled': return '#F44336';
      case 'pending': return '#FF9800';
      default: return '#888';
    }
  };

  if (loading) {
    return <div style={styles.loading}>Loading ride history...</div>;
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <button onClick={() => navigate('/customer/home')} style={styles.backButton}>← Back</button>
        <h1 style={styles.title}>Ride History</h1>
        <div style={{ width: '80px' }}></div>
      </header>

      <main style={styles.main}>
        {rides.length === 0 ? (
          <div style={styles.empty}>
            <p style={styles.emptyText}>No rides yet</p>
            <button onClick={() => navigate('/customer/home')} style={styles.bookButton}>
              Book Your First Ride
            </button>
          </div>
        ) : (
          <div style={styles.rideList}>
            {rides.map((ride) => (
              <div key={ride.id} style={styles.rideCard}>
                <div style={styles.rideHeader}>
                  <div style={styles.rideDate}>
                    {new Date(ride.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                  <div style={{ ...styles.statusBadge, backgroundColor: getStatusColor(ride.status) }}>
                    {ride.status.toUpperCase()}
                  </div>
                </div>

                <div style={styles.route}>
                  <div style={styles.routePoint}>
                    <span style={styles.greenDot}>●</span>
                    <p>{ride.pickup_address}</p>
                  </div>
                  <div style={styles.routeLine}></div>
                  <div style={styles.routePoint}>
                    <span style={styles.redDot}>●</span>
                    <p>{ride.drop_address}</p>
                  </div>
                </div>

                <div style={styles.rideDetails}>
                  <div style={styles.detailItem}>
                    <span style={styles.detailLabel}>Vehicle:</span>
                    <strong>{ride.vehicle_type}</strong>
                  </div>
                  <div style={styles.detailItem}>
                    <span style={styles.detailLabel}>Distance:</span>
                    <strong>{ride.distance_km} km</strong>
                  </div>
                  <div style={styles.detailItem}>
                    <span style={styles.detailLabel}>Fare:</span>
                    <strong style={styles.fare}>₹{ride.fare}</strong>
                  </div>
                </div>

                {ride.driver_name && (
                  <div style={styles.driverInfo}>
                    <span>Driver: {ride.driver_name}</span>
                    <span style={styles.vehicleNumber}>{ride.vehicle_number}</span>
                  </div>
                )}

                {ride.status === 'completed' && (
                  <button onClick={() => handleRebook(ride)} style={styles.rebookButton}>
                    Rebook
                  </button>
                )}
              </div>
            ))}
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
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    fontSize: '18px'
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
  main: {
    padding: '20px',
    maxWidth: '600px',
    margin: '0 auto'
  },
  empty: {
    textAlign: 'center',
    padding: '60px 20px',
    backgroundColor: 'white',
    borderRadius: '15px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  emptyText: {
    fontSize: '18px',
    color: '#888',
    marginBottom: '20px'
  },
  bookButton: {
    padding: '12px 30px',
    border: 'none',
    backgroundColor: '#FF6B35',
    color: 'white',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '600'
  },
  rideList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
  rideCard: {
    backgroundColor: 'white',
    borderRadius: '15px',
    padding: '20px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  rideHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px'
  },
  rideDate: {
    fontSize: '14px',
    color: '#666'
  },
  statusBadge: {
    padding: '5px 12px',
    borderRadius: '15px',
    color: 'white',
    fontSize: '12px',
    fontWeight: '600'
  },
  route: {
    marginBottom: '15px',
    padding: '12px',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px'
  },
  routePoint: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    margin: '8px 0'
  },
  greenDot: {
    color: '#4CAF50',
    fontSize: '16px'
  },
  redDot: {
    color: '#F44336',
    fontSize: '16px'
  },
  routeLine: {
    height: '15px',
    width: '2px',
    backgroundColor: '#ddd',
    marginLeft: '7px'
  },
  rideDetails: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '15px',
    padding: '12px',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px'
  },
  detailItem: {
    textAlign: 'center'
  },
  detailLabel: {
    display: 'block',
    fontSize: '12px',
    color: '#666',
    marginBottom: '4px'
  },
  fare: {
    color: '#FF6B35',
    fontSize: '18px'
  },
  driverInfo: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '10px',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    marginBottom: '15px',
    fontSize: '14px'
  },
  vehicleNumber: {
    color: '#666'
  },
  rebookButton: {
    width: '100%',
    padding: '12px',
    border: '2px solid #FF6B35',
    backgroundColor: 'transparent',
    color: '#FF6B35',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '600'
  }
};

export default RideHistory;
