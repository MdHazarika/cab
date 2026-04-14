import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';

const ManagingTeamDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/managing-team/dashboard-stats');
      setStats(response.data.stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.logo}>CABevo Operations</h1>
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
              onClick={() => setActiveTab('active-rides')}
              style={{ ...styles.navButton, backgroundColor: activeTab === 'active-rides' ? '#FF6B35' : 'transparent' }}
            >
              🚗 Active Rides
            </button>
            <button
              onClick={() => setActiveTab('recent-rides')}
              style={{ ...styles.navButton, backgroundColor: activeTab === 'recent-rides' ? '#FF6B35' : 'transparent' }}
            >
              📍 Recent Rides
            </button>
            <button
              onClick={() => setActiveTab('drivers')}
              style={{ ...styles.navButton, backgroundColor: activeTab === 'drivers' ? '#FF6B35' : 'transparent' }}
            >
              👨‍✈️ Drivers
            </button>
            <button
              onClick={() => setActiveTab('approvals')}
              style={{ ...styles.navButton, backgroundColor: activeTab === 'approvals' ? '#FF6B35' : 'transparent' }}
            >
              ✓ Approvals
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
          {activeTab === 'active-rides' && <ActiveRides />}
          {activeTab === 'recent-rides' && <RecentRides />}
          {activeTab === 'drivers' && <DriverPerformance />}
          {activeTab === 'approvals' && <PendingApprovals />}
          {activeTab === 'support' && <SupportTickets />}
        </main>
      </div>
    </div>
  );
};

const DashboardStats = ({ stats }) => (
  <div>
    <h2 style={styles.pageTitle}>Operations Dashboard</h2>
    <div style={styles.statsGrid}>
      <div style={styles.statCard}>
        <p style={styles.statLabel}>Active Rides</p>
        <p style={styles.statValue}>{stats?.activeRides || 0}</p>
      </div>
      <div style={styles.statCard}>
        <p style={styles.statLabel}>Today's Rides</p>
        <p style={styles.statValue}>{stats?.todayRides || 0}</p>
      </div>
      <div style={styles.statCard}>
        <p style={styles.statLabel}>Today's Revenue</p>
        <p style={styles.statValue}>₹{stats?.todayRevenue?.toFixed(0) || 0}</p>
      </div>
      <div style={styles.statCard}>
        <p style={styles.statLabel}>Open Tickets</p>
        <p style={styles.statValue}>{stats?.openTickets || 0}</p>
      </div>
      <div style={styles.statCard}>
        <p style={styles.statLabel}>Pending Approvals</p>
        <p style={styles.statValue}>{stats?.pendingDrivers || 0}</p>
      </div>
    </div>
  </div>
);

const ActiveRides = () => {
  const [rides, setRides] = useState([]);

  useEffect(() => {
    fetchActiveRides();
    const interval = setInterval(fetchActiveRides, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchActiveRides = async () => {
    try {
      const response = await api.get('/managing-team/active-rides');
      setRides(response.data.rides);
    } catch (error) {
      console.error('Error fetching active rides:', error);
    }
  };

  return (
    <div>
      <h2 style={styles.pageTitle}>Active Rides (Live)</h2>
      <div style={styles.rideGrid}>
        {rides.length === 0 ? (
          <p style={styles.emptyText}>No active rides</p>
        ) : (
          rides.map((ride) => (
            <div key={ride.id} style={styles.rideCard}>
              <div style={styles.rideHeader}>
                <span style={styles.rideId}>#{ride.id}</span>
                <span style={{ ...styles.statusBadge, backgroundColor: ride.status === 'started' ? '#4CAF50' : '#FF9800' }}>
                  {ride.status.toUpperCase()}
                </span>
              </div>
              <div style={styles.rideDetails}>
                <p><strong>User:</strong> {ride.user_name}</p>
                <p><strong>Phone:</strong> {ride.user_phone}</p>
                {ride.driver_name && (
                  <>
                    <p><strong>Driver:</strong> {ride.driver_name}</p>
                    <p><strong>Vehicle:</strong> {ride.vehicle_number}</p>
                  </>
                )}
                <p><strong>Pickup:</strong> {ride.pickup_address}</p>
                <p><strong>Drop:</strong> {ride.drop_address}</p>
                <p><strong>Fare:</strong> ₹{ride.fare}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const RecentRides = () => {
  const [rides, setRides] = useState([]);

  useEffect(() => {
    fetchRecentRides();
  }, []);

  const fetchRecentRides = async () => {
    try {
      const response = await api.get('/managing-team/recent-rides');
      setRides(response.data.rides);
    } catch (error) {
      console.error('Error fetching recent rides:', error);
    }
  };

  return (
    <div>
      <h2 style={styles.pageTitle}>Recent Rides</h2>
      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>User</th>
              <th style={styles.th}>Driver</th>
              <th style={styles.th}>Vehicle</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Fare</th>
              <th style={styles.th}>Time</th>
            </tr>
          </thead>
          <tbody>
            {rides.map((ride) => (
              <tr key={ride.id}>
                <td style={styles.td}>#{ride.id}</td>
                <td style={styles.td}>{ride.user_name}</td>
                <td style={styles.td}>{ride.driver_name || '-'}</td>
                <td style={styles.td}>{ride.vehicle_number || '-'}</td>
                <td style={styles.td}>
                  <span style={{ ...styles.statusBadge, backgroundColor: ride.status === 'completed' ? '#4CAF50' : ride.status === 'cancelled' ? '#F44336' : '#FF9800' }}>
                    {ride.status}
                  </span>
                </td>
                <td style={styles.td}>₹{ride.fare}</td>
                <td style={styles.td}>{new Date(ride.created_at).toLocaleTimeString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const DriverPerformance = () => {
  const [drivers, setDrivers] = useState([]);

  useEffect(() => {
    fetchDriverPerformance();
  }, []);

  const fetchDriverPerformance = async () => {
    try {
      const response = await api.get('/managing-team/driver-performance');
      setDrivers(response.data.drivers);
    } catch (error) {
      console.error('Error fetching driver performance:', error);
    }
  };

  return (
    <div>
      <h2 style={styles.pageTitle}>Driver Performance</h2>
      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Driver</th>
              <th style={styles.th}>Phone</th>
              <th style={styles.th}>Vehicle</th>
              <th style={styles.th}>Rating</th>
              <th style={styles.th}>Completed Rides</th>
              <th style={styles.th}>Avg Fare</th>
            </tr>
          </thead>
          <tbody>
            {drivers.map((driver) => (
              <tr key={driver.id}>
                <td style={styles.td}>{driver.name}</td>
                <td style={styles.td}>{driver.phone}</td>
                <td style={styles.td}>{driver.vehicle_number}</td>
                <td style={styles.td}>⭐ {driver.rating}</td>
                <td style={styles.td}>{driver.completed_rides || 0}</td>
                <td style={styles.td}>₹{driver.avg_fare?.toFixed(0) || 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const PendingApprovals = () => {
  const [drivers, setDrivers] = useState([]);

  useEffect(() => {
    fetchPendingApprovals();
  }, []);

  const fetchPendingApprovals = async () => {
    try {
      const response = await api.get('/managing-team/pending-approvals');
      setDrivers(response.data.drivers);
    } catch (error) {
      console.error('Error fetching pending approvals:', error);
    }
  };

  const handleApprove = async (driverId) => {
    try {
      await api.put(`/managing-team/drivers/${driverId}/approve`);
      fetchPendingApprovals();
    } catch (error) {
      console.error('Error approving driver:', error);
    }
  };

  return (
    <div>
      <h2 style={styles.pageTitle}>Pending Driver Approvals</h2>
      <div style={styles.driverGrid}>
        {drivers.length === 0 ? (
          <p style={styles.emptyText}>No pending approvals</p>
        ) : (
          drivers.map((driver) => (
            <div key={driver.id} style={styles.driverCard}>
              <h3 style={styles.driverName}>{driver.name}</h3>
              <p><strong>Email:</strong> {driver.email}</p>
              <p><strong>Phone:</strong> {driver.phone}</p>
              <p><strong>Vehicle Type:</strong> {driver.vehicle_type}</p>
              <p><strong>Vehicle Model:</strong> {driver.vehicle_model}</p>
              <p><strong>Vehicle Number:</strong> {driver.vehicle_number}</p>
              <p><strong>License:</strong> {driver.license_number}</p>
              <button onClick={() => handleApprove(driver.id)} style={styles.approveButton}>
                ✓ Approve Driver
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const SupportTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [filter, setFilter] = useState('open');

  useEffect(() => {
    fetchTickets();
  }, [filter]);

  const fetchTickets = async () => {
    try {
      const response = await api.get(`/managing-team/support-tickets?status=${filter}`);
      setTickets(response.data.tickets);
    } catch (error) {
      console.error('Error fetching tickets:', error);
    }
  };

  const handleRespond = async (ticketId) => {
    const response = prompt('Enter your response:');
    if (response) {
      try {
        await api.put(`/managing-team/support-tickets/${ticketId}/respond`, {
          response,
          status: 'in_progress'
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
        {['open', 'in_progress', 'resolved'].map((status) => (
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
            {ticket.status === 'open' && (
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
  rideGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '20px'
  },
  emptyText: {
    textAlign: 'center',
    color: '#888',
    padding: '40px'
  },
  rideCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '15px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  rideHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px'
  },
  rideId: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#FF6B35'
  },
  statusBadge: {
    padding: '5px 12px',
    borderRadius: '15px',
    color: 'white',
    fontSize: '12px',
    fontWeight: '600'
  },
  rideDetails: {
    lineHeight: '2',
    fontSize: '14px'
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
  driverGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '20px'
  },
  driverCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '15px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  driverName: {
    fontSize: '18px',
    fontWeight: 'bold',
    marginBottom: '15px',
    color: '#333'
  },
  approveButton: {
    width: '100%',
    padding: '12px',
    border: 'none',
    backgroundColor: '#4CAF50',
    color: 'white',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    marginTop: '15px'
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

export default ManagingTeamDashboard;
