const pool = require('../config/database');

const getActiveRides = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, 
             u.name as user_name, u.phone as user_phone,
             d.name as driver_name, d.phone as driver_phone, d.vehicle_number
      FROM rides r
      LEFT JOIN users u ON r.user_id = u.id
      LEFT JOIN drivers d ON r.driver_id = d.id
      WHERE r.status IN ('pending', 'accepted', 'arriving', 'started')
      ORDER BY r.created_at DESC`
    );

    res.json({ rides: result.rows });
  } catch (error) {
    console.error('Get active rides error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getRecentRides = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, 
             u.name as user_name, u.phone as user_phone,
             d.name as driver_name, d.vehicle_number
      FROM rides r
      LEFT JOIN users u ON r.user_id = u.id
      LEFT JOIN drivers d ON r.driver_id = d.id
      ORDER BY r.created_at DESC
      LIMIT 50`
    );

    res.json({ rides: result.rows });
  } catch (error) {
    console.error('Get recent rides error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getDriverPerformance = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT d.*, u.name, u.phone, 
       COUNT(r.id) as completed_rides,
       AVG(r.fare) as avg_fare
       FROM drivers d
       JOIN users u ON d.user_id = u.id
       LEFT JOIN rides r ON d.id = r.driver_id AND r.status = 'completed'
       WHERE d.is_verified = true
       GROUP BY d.id, u.name, u.phone
       ORDER BY d.rating DESC`
    );

    res.json({ drivers: result.rows });
  } catch (error) {
    console.error('Get driver performance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getPendingDriverApprovals = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT d.*, u.name, u.email, u.phone
       FROM drivers d
       JOIN users u ON d.user_id = u.id
       WHERE d.is_verified = false
       ORDER BY d.created_at DESC`
    );

    res.json({ drivers: result.rows });
  } catch (error) {
    console.error('Get pending driver approvals error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const approveDriver = async (req, res) => {
  try {
    const { driver_id } = req.params;

    const result = await pool.query(
      'UPDATE drivers SET is_verified = true, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *',
      [driver_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    res.json({ message: 'Driver approved successfully', driver: result.rows[0] });
  } catch (error) {
    console.error('Approve driver error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getSupportTickets = async (req, res) => {
  try {
    const { status = 'open' } = req.query;

    const result = await pool.query(
      `SELECT st.*, u.name as user_name, u.phone as user_phone
       FROM support_tickets st
       LEFT JOIN users u ON st.user_id = u.id
       WHERE st.status = $1
       ORDER BY st.created_at DESC`,
      [status]
    );

    res.json({ tickets: result.rows });
  } catch (error) {
    console.error('Get support tickets error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const respondToTicket = async (req, res) => {
  try {
    const { ticket_id } = req.params;
    const { response, status } = req.body;

    const result = await pool.query(
      'UPDATE support_tickets SET response = $1, status = $2, assigned_to = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING *',
      [response, status, req.user.userId, ticket_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    res.json({ message: 'Response submitted successfully', ticket: result.rows[0] });
  } catch (error) {
    console.error('Respond to ticket error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const [
      activeRides,
      todayRides,
      todayRevenue,
      openTickets,
      pendingDrivers
    ] = await Promise.all([
      pool.query("SELECT COUNT(*) FROM rides WHERE status IN ('pending', 'accepted', 'arriving', 'started')"),
      pool.query("SELECT COUNT(*) FROM rides WHERE DATE(created_at) = CURRENT_DATE"),
      pool.query("SELECT COALESCE(SUM(fare), 0) FROM rides WHERE DATE(created_at) = CURRENT_DATE AND status = 'completed'"),
      pool.query("SELECT COUNT(*) FROM support_tickets WHERE status = 'open'"),
      pool.query("SELECT COUNT(*) FROM drivers WHERE is_verified = false")
    ]);

    res.json({
      stats: {
        activeRides: parseInt(activeRides.rows[0].count),
        todayRides: parseInt(todayRides.rows[0].count),
        todayRevenue: parseFloat(todayRevenue.rows[0].coalesce),
        openTickets: parseInt(openTickets.rows[0].count),
        pendingDrivers: parseInt(pendingDrivers.rows[0].count)
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getActiveRides,
  getRecentRides,
  getDriverPerformance,
  getPendingDriverApprovals,
  approveDriver,
  getSupportTickets,
  respondToTicket,
  getDashboardStats
};
