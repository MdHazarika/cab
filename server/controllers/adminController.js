const pool = require('../config/database');

const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT id, name, email, phone, role, profile_photo, created_at FROM users';
    let countQuery = 'SELECT COUNT(*) FROM users';

    if (search) {
      query += ` WHERE name ILIKE '%${search}%' OR email ILIKE '%${search}%' OR phone ILIKE '%${search}%'`;
      countQuery += ` WHERE name ILIKE '%${search}%' OR email ILIKE '%${search}%' OR phone ILIKE '%${search}%'`;
    }

    query += ` ORDER BY created_at DESC LIMIT $1 OFFSET $2`;

    const result = await pool.query(query, [limit, offset]);
    const countResult = await pool.query(countQuery);

    res.json({
      users: result.rows,
      total: parseInt(countResult.rows[0].count),
      page: parseInt(page),
      totalPages: Math.ceil(countResult.rows[0].count / limit)
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getAllDrivers = async (req, res) => {
  try {
    const { page = 1, limit = 10, status = 'all', search = '' } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT d.*, u.name, u.email, u.phone 
      FROM drivers d 
      JOIN users u ON d.user_id = u.id
    `;
    let countQuery = `
      SELECT COUNT(*) FROM drivers d 
      JOIN users u ON d.user_id = u.id
    `;

    const conditions = [];
    const params = [];

    if (status !== 'all') {
      conditions.push(`d.is_verified = $${conditions.length + 1}`);
      params.push(status === 'verified');
    }

    if (search) {
      conditions.push(`(u.name ILIKE '%${search}%' OR u.email ILIKE '%${search}%' OR u.phone ILIKE '%${search}%' OR d.vehicle_number ILIKE '%${search}%')`);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
      countQuery += ' WHERE ' + conditions.join(' AND ');
    }

    query += ` ORDER BY d.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);
    const countResult = await pool.query(countQuery, params.slice(0, -2));

    res.json({
      drivers: result.rows,
      total: parseInt(countResult.rows[0].count),
      page: parseInt(page),
      totalPages: Math.ceil(countResult.rows[0].count / limit)
    });
  } catch (error) {
    console.error('Get all drivers error:', error);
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

const rejectDriver = async (req, res) => {
  try {
    const { driver_id } = req.params;

    const result = await pool.query(
      'UPDATE drivers SET is_verified = false, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *',
      [driver_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    res.json({ message: 'Driver rejected successfully', driver: result.rows[0] });
  } catch (error) {
    console.error('Reject driver error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getAllRides = async (req, res) => {
  try {
    const { page = 1, limit = 10, status = 'all' } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT r.*, 
             u.name as user_name, u.phone as user_phone,
             d.name as driver_name, d.vehicle_number
      FROM rides r
      LEFT JOIN users u ON r.user_id = u.id
      LEFT JOIN drivers d ON r.driver_id = d.id
    `;
    let countQuery = 'SELECT COUNT(*) FROM rides';

    if (status !== 'all') {
      query += ` WHERE r.status = $1`;
      countQuery += ` WHERE status = $1`;
    }

    query += ` ORDER BY r.created_at DESC LIMIT $2 OFFSET $3`;

    const params = status !== 'all' ? [status, limit, offset] : [limit, offset];
    const countParams = status !== 'all' ? [status] : [];

    const result = await pool.query(query, params);
    const countResult = await pool.query(countQuery, countParams);

    res.json({
      rides: result.rows,
      total: parseInt(countResult.rows[0].count),
      page: parseInt(page),
      totalPages: Math.ceil(countResult.rows[0].count / limit)
    });
  } catch (error) {
    console.error('Get all rides error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getPricingSettings = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM pricing_settings ORDER BY vehicle_type');

    res.json({ pricing: result.rows });
  } catch (error) {
    console.error('Get pricing settings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const updatePricingSettings = async (req, res) => {
  try {
    const { vehicle_type, base_fare, per_km_fare, per_minute_fare } = req.body;

    const result = await pool.query(
      `UPDATE pricing_settings 
       SET base_fare = $1, per_km_fare = $2, per_minute_fare = $3, updated_at = CURRENT_TIMESTAMP
       WHERE vehicle_type = $4
       RETURNING *`,
      [base_fare, per_km_fare, per_minute_fare, vehicle_type]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Vehicle type not found' });
    }

    res.json({ message: 'Pricing updated successfully', pricing: result.rows[0] });
  } catch (error) {
    console.error('Update pricing settings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const createCoupon = async (req, res) => {
  try {
    const {
      code, description, discount_type, discount_value,
      min_fare = 0, max_discount, usage_limit,
      valid_from, valid_until
    } = req.body;

    const result = await pool.query(
      `INSERT INTO coupons 
       (code, description, discount_type, discount_value, min_fare, max_discount, usage_limit, valid_from, valid_until)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [code, description, discount_type, discount_value, min_fare, max_discount, usage_limit, valid_from, valid_until]
    );

    res.status(201).json({ message: 'Coupon created successfully', coupon: result.rows[0] });
  } catch (error) {
    console.error('Create coupon error:', error);
    if (error.code === '23505') {
      return res.status(409).json({ message: 'Coupon code already exists' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

const getAllCoupons = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM coupons ORDER BY created_at DESC');

    res.json({ coupons: result.rows });
  } catch (error) {
    console.error('Get all coupons error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const updateCoupon = async (req, res) => {
  try {
    const { coupon_id } = req.params;
    const { is_active } = req.body;

    const result = await pool.query(
      'UPDATE coupons SET is_active = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [is_active, coupon_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    res.json({ message: 'Coupon updated successfully', coupon: result.rows[0] });
  } catch (error) {
    console.error('Update coupon error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalDrivers,
      verifiedDrivers,
      totalRides,
      completedRides,
      totalRevenue
    ] = await Promise.all([
      pool.query("SELECT COUNT(*) FROM users WHERE role = 'customer'"),
      pool.query('SELECT COUNT(*) FROM drivers'),
      pool.query("SELECT COUNT(*) FROM drivers WHERE is_verified = true"),
      pool.query('SELECT COUNT(*) FROM rides'),
      pool.query("SELECT COUNT(*) FROM rides WHERE status = 'completed'"),
      pool.query("SELECT COALESCE(SUM(fare), 0) FROM rides WHERE status = 'completed'")
    ]);

    res.json({
      stats: {
        totalUsers: parseInt(totalUsers.rows[0].count),
        totalDrivers: parseInt(totalDrivers.rows[0].count),
        verifiedDrivers: parseInt(verifiedDrivers.rows[0].count),
        totalRides: parseInt(totalRides.rows[0].count),
        completedRides: parseInt(completedRides.rows[0].count),
        totalRevenue: parseFloat(totalRevenue.rows[0].coalesce)
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getSupportTickets = async (req, res) => {
  try {
    const { status = 'all' } = req.query;

    let query = `
      SELECT st.*, u.name as user_name, u.phone as user_phone
      FROM support_tickets st
      LEFT JOIN users u ON st.user_id = u.id
    `;

    if (status !== 'all') {
      query += ` WHERE st.status = $1`;
    }

    query += ` ORDER BY st.created_at DESC`;

    const result = await pool.query(query, status !== 'all' ? [status] : []);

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

module.exports = {
  getAllUsers,
  getAllDrivers,
  approveDriver,
  rejectDriver,
  getAllRides,
  getPricingSettings,
  updatePricingSettings,
  createCoupon,
  getAllCoupons,
  updateCoupon,
  getDashboardStats,
  getSupportTickets,
  respondToTicket
};
