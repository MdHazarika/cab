import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSocket } from '../../context/SocketContext';
import api from '../../utils/api';

const CustomerHome = () => {
  const navigate = useNavigate();
  const { socket } = useSocket();
  const routerLocation = useLocation();
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [pickupCoords, setPickupCoords] = useState(null);
  const [dropCoords, setDropCoords] = useState(null);
  const [showRideOptions, setShowRideOptions] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [rideEstimate, setRideEstimate] = useState(null);
  const [searchingDriver, setSearchingDriver] = useState(false);
  const [activeRide, setActiveRide] = useState(null);

  const vehicleTypes = [
    { type: 'bike', name: 'Bike', icon: '🏍️', baseFare: 20, perKm: 8 },
    { type: 'auto', name: 'Auto', icon: '🛺', baseFare: 30, perKm: 12 },
    { type: 'mini', name: 'Mini', icon: '🚗', baseFare: 50, perKm: 15 },
    { type: 'sedan', name: 'Sedan', icon: '🚙', baseFare: 70, perKm: 18 },
    { type: 'suv', name: 'SUV', icon: '🚙', baseFare: 100, perKm: 25 }
  ];

  useEffect(() => {
    fetchActiveRide();
    getCurrentLocation();

    if (routerLocation.state?.vehicleType) {
      const preSelectedVehicle = vehicleTypes.find(v => v.type === routerLocation.state.vehicleType);
      if (preSelectedVehicle) {
        setSelectedVehicle(preSelectedVehicle);
      }
    }

    if (socket) {
      socket.on('ride_accepted', (data) => {
        setActiveRide(data.ride);
        setSearchingDriver(false);
        navigate('/customer/tracking');
      });

      socket.on('driver_search_status', (data) => {
        if (data.status === 'not_found' || data.status === 'timeout') {
          setSearchingDriver(false);
          alert(data.message);
        }
      });

      return () => {
        socket.off('ride_accepted');
        socket.off('driver_search_status');
      };
    }
  }, [socket, navigate, routerLocation.state]);

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setPickupCoords({ lat: latitude, lng: longitude });
          setPickup('Current Location');
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  };

  const fetchActiveRide = async () => {
    try {
      const response = await api.get('/customer/active-ride');
      if (response.data.ride) {
        setActiveRide(response.data.ride);
        if (response.data.ride.status !== 'pending') {
          navigate('/customer/tracking');
        }
      }
    } catch (error) {
      console.error('Error fetching active ride:', error);
    }
  };

  const handleDropLocation = (e) => {
    setDrop(e.target.value);
  };

  const calculateEstimate = (vehicle) => {
    if (!pickupCoords || !dropCoords) return null;

    const distance = calculateDistance(
      pickupCoords.lat, pickupCoords.lng,
      dropCoords.lat, dropCoords.lng
    );
    const duration = Math.round(distance * 3);
    const fare = vehicle.baseFare + (distance * vehicle.perKm) + (duration * 2);

    return {
      distance: distance.toFixed(2),
      duration,
      fare: Math.round(fare)
    };
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const handleFindRide = () => {
    if (!drop) {
      alert('Please enter drop location');
      return;
    }

    setDropCoords({ lat: 28.6139 + Math.random() * 0.1, lng: 77.2090 + Math.random() * 0.1 });
    setShowRideOptions(true);
  };

  const handleSelectVehicle = (vehicle) => {
    setSelectedVehicle(vehicle);
    const estimate = calculateEstimate(vehicle);
    setRideEstimate(estimate);
  };

  const handleBookRide = async () => {
    if (!selectedVehicle || !rideEstimate) {
      alert('Please select a vehicle');
      return;
    }

    try {
      const response = await api.post('/customer/ride', {
        pickup_latitude: pickupCoords?.lat || 28.6139,
        pickup_longitude: pickupCoords?.lng || 77.2090,
        pickup_address: pickup || 'Current Location',
        drop_latitude: dropCoords?.lat || 28.6239,
        drop_longitude: dropCoords?.lng || 77.2190,
        drop_address: drop,
        vehicle_type: selectedVehicle.type,
        payment_method: 'cash'
      });

      const ride = response.data.ride;
      setActiveRide(ride);
      setShowRideOptions(false);
      setSearchingDriver(true);

      if (socket) {
        socket.emit('find_driver', {
          rideId: ride.id,
          pickupLat: ride.pickup_latitude,
          pickupLon: ride.pickup_longitude,
          vehicleType: selectedVehicle.type
        });
      }
    } catch (error) {
      console.error('Error booking ride:', error);
      alert('Failed to book ride. Please try again.');
    }
  };

  if (activeRide && activeRide.status !== 'pending') {
    navigate('/customer/tracking');
    return null;
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.logo}>CABevo</h1>
        <button onClick={() => navigate('/customer/history')} style={styles.headerButton}>Ride History</button>
      </header>

      <main style={styles.main}>
        {searchingDriver ? (
          <div style={styles.searchingContainer}>
            <div style={styles.searchingAnimation}>
              <div style={styles.spinner}></div>
            </div>
            <h2 style={styles.searchingTitle}>Finding nearby drivers...</h2>
            <p style={styles.searchingText}>This may take a few moments</p>
          </div>
        ) : (
          <>
            <div style={styles.locationInput}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Pickup Location</label>
                <input
                  type="text"
                  value={pickup}
                  onChange={(e) => setPickup(e.target.value)}
                  placeholder="Enter pickup location"
                  style={styles.input}
                />
                <button onClick={getCurrentLocation} style={styles.locationButton}>
                  📍 Use Current Location
                </button>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Drop Location</label>
                <input
                  type="text"
                  value={drop}
                  onChange={handleDropLocation}
                  placeholder="Enter drop location"
                  style={styles.input}
                />
              </div>

              <button onClick={handleFindRide} style={styles.findButton}>
                Find Ride
              </button>
            </div>

            {showRideOptions && !rideEstimate && (
              <div style={styles.vehicleOptions}>
                <h3 style={styles.optionsTitle}>Select Vehicle Type</h3>
                {vehicleTypes.map((vehicle) => (
                  <div
                    key={vehicle.type}
                    onClick={() => handleSelectVehicle(vehicle)}
                    style={styles.vehicleCard}
                  >
                    <span style={styles.vehicleIcon}>{vehicle.icon}</span>
                    <div style={styles.vehicleInfo}>
                      <h4 style={styles.vehicleName}>{vehicle.name}</h4>
                      <p style={styles.vehiclePricing}>Base: ₹{vehicle.baseFare} | ₹{vehicle.perKm}/km</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {rideEstimate && (
              <div style={styles.estimateContainer}>
                <h3 style={styles.estimateTitle}>Ride Estimate</h3>
                <div style={styles.estimateDetails}>
                  <p><strong>Vehicle:</strong> {selectedVehicle.icon} {selectedVehicle.name}</p>
                  <p><strong>Distance:</strong> {rideEstimate.distance} km</p>
                  <p><strong>Duration:</strong> ~{rideEstimate.duration} mins</p>
                  <p style={styles.fare}><strong>Estimated Fare:</strong> ₹{rideEstimate.fare}</p>
                </div>
                <div style={styles.estimateActions}>
                  <button onClick={() => { setRideEstimate(null); setSelectedVehicle(null); }} style={styles.backButton}>
                    Back
                  </button>
                  <button onClick={handleBookRide} style={styles.bookButton}>
                    Confirm Booking
                  </button>
                </div>
              </div>
            )}
          </>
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
  headerButton: {
    padding: '10px 20px',
    border: '2px solid #FF6B35',
    backgroundColor: 'transparent',
    color: '#FF6B35',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  main: {
    padding: '30px',
    maxWidth: '600px',
    margin: '0 auto'
  },
  locationInput: {
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '15px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  inputGroup: {
    marginBottom: '20px'
  },
  label: {
    display: 'block',
    marginBottom: '8px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#333'
  },
  input: {
    width: '100%',
    padding: '12px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    fontSize: '16px',
    boxSizing: 'border-box'
  },
  locationButton: {
    marginTop: '10px',
    padding: '8px 16px',
    border: 'none',
    backgroundColor: '#e0e0e0',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  findButton: {
    width: '100%',
    padding: '15px',
    border: 'none',
    backgroundColor: '#FF6B35',
    color: 'white',
    borderRadius: '10px',
    fontSize: '18px',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  vehicleOptions: {
    marginTop: '20px',
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '15px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  optionsTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    marginBottom: '15px',
    color: '#333'
  },
  vehicleCard: {
    display: 'flex',
    alignItems: 'center',
    padding: '15px',
    marginBottom: '10px',
    border: '1px solid #eee',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  vehicleIcon: {
    fontSize: '32px',
    marginRight: '15px'
  },
  vehicleInfo: {
    flex: 1
  },
  vehicleName: {
    margin: '0 0 5px 0',
    fontSize: '16px',
    color: '#333'
  },
  vehiclePricing: {
    margin: 0,
    fontSize: '14px',
    color: '#666'
  },
  estimateContainer: {
    marginTop: '20px',
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '15px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  estimateTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    marginBottom: '20px',
    color: '#333'
  },
  estimateDetails: {
    marginBottom: '20px',
    fontSize: '16px',
    lineHeight: '2'
  },
  fare: {
    fontSize: '20px',
    color: '#FF6B35'
  },
  estimateActions: {
    display: 'flex',
    gap: '10px'
  },
  backButton: {
    flex: 1,
    padding: '12px',
    border: '2px solid #ddd',
    backgroundColor: 'transparent',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px'
  },
  bookButton: {
    flex: 1,
    padding: '12px',
    border: 'none',
    backgroundColor: '#FF6B35',
    color: 'white',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold'
  },
  searchingContainer: {
    textAlign: 'center',
    padding: '60px 20px',
    backgroundColor: 'white',
    borderRadius: '15px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  searchingAnimation: {
    marginBottom: '30px'
  },
  spinner: {
    width: '60px',
    height: '60px',
    border: '4px solid #f3f3f3',
    borderTop: '4px solid #FF6B35',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    margin: '0 auto'
  },
  searchingTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#333',
    marginBottom: '10px'
  },
  searchingText: {
    fontSize: '16px',
    color: '#666'
  }
};

export default CustomerHome;
