const pool = require('../config/database');
const { calculateDistance } = require('../utils/calculateFare');

const driverSignup = async (req, res) => {
  try {
    const {
      license_number, license_photo,
      rc_number, rc_photo,
      insurance_number, insurance_photo,
      id_proof_number, id_proof_photo,
      vehicle_type, vehicle_number, vehicle_model
    } = req.body;

    if (!license_number || !rc_number || !vehicle_type || !vehicle_number || !vehicle_model) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const result = await pool.query(
      `INSERT INTO drivers 
       (user_id, license_number, license_photo, rc_number, rc_photo, insurance_number, insurance_photo,
        id_proof_number, id_proof_photo, vehicle_type, vehicle_number, vehicle_model)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        req.user.userId, license_number, license_photo, rc_number, rc_photo,
        insurance_number, insurance_photo, id_proof_number, id_proof_photo,
        vehicle_type, vehicle_number, vehicle_model
      ]
    );

    res.status(201).json({
      message: 'Driver registration submitted for verification',
      driver: result.rows[0]
    });
  } catch (error) {
    console.error('Driver signup error:', error);
    if (error.code === '23505') {
      return res.status(409).json({ message: 'License number, RC number, or vehicle number already exists' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

const getDriverProfile = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM drivers WHERE user_id = $1',
      [req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Driver profile not found' });
    }

    res.json({ driver: result.rows[0] });
  } catch (error) {
    console.error('Get driver profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const updateLocation = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    const result = await pool.query(
      'UPDATE drivers SET current_latitude = $1, current_longitude = $2, updated_at = CURRENT_TIMESTAMP WHERE user_id = $3 RETURNING *',
      [latitude, longitude, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Driver profile not found' });
    }

    res.json({ message: 'Location updated successfully', driver: result.rows[0] });
  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const goOnline = async (req, res) => {
  try {
    const result = await pool.query(
      'UPDATE drivers SET is_online = true, updated_at = CURRENT_TIMESTAMP WHERE user_id = $1 AND is_verified = true RETURNING *',
      [req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ message: 'Driver not verified or profile not found' });
    }

    res.json({ message: 'Driver is now online', driver: result.rows[0] });
  } catch (error) {
    console.error('Go online error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const goOffline = async (req, res) => {
  try {
    const result = await pool.query(
      'UPDATE drivers SET is_online = false, updated_at = CURRENT_TIMESTAMP WHERE user_id = $1 RETURNING *',
      [req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Driver profile not found' });
    }

    res.json({ message: 'Driver is now offline', driver: result.rows[0] });
  } catch (error) {
    console.error('Go offline error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const acceptRide = async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { ride_id } = req.body;

    const driverResult = await client.query(
      'SELECT * FROM drivers WHERE user_id = $1',
      [req.user.userId]
    );

    if (driverResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Driver profile not found' });
    }

    const driver = driverResult.rows[0];

    if (!driver.is_online || !driver.is_verified) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Driver is not online or verified' });
    }

    const walletResult = await client.query(
      'SELECT balance FROM wallets WHERE driver_id = $1',
      [driver.id]
    );

    if (walletResult.rows.length === 0 || walletResult.rows[0].balance < 150) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Insufficient wallet balance (minimum ₹150 required)' });
    }

    const rideResult = await client.query(
      'SELECT * FROM rides WHERE id = $1 AND status = $2',
      [ride_id, 'pending']
    );

    if (rideResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Ride not found or not available' });
    }

    await client.query(
      'UPDATE rides SET driver_id = $1, status = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3',
      [driver.id, 'accepted', ride_id]
    );

    await client.query('COMMIT');

    res.json({ message: 'Ride accepted successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Accept ride error:', error);
    res.status(500).json({ message: 'Server error' });
  } finally {
    client.release();
  }
};

const rejectRide = async (req, res) => {
  try {
    const { ride_id } = req.body;

    res.json({ message: 'Ride rejected' });
  } catch (error) {
    console.error('Reject ride error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const startRide = async (req, res) => {
  try {
    const { ride_id } = req.body;

    const result = await pool.query(
      'UPDATE rides SET status = $1, started_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = $2 AND driver_id = (SELECT id FROM drivers WHERE user_id = $3) AND status = $4 RETURNING *',
      ['started', ride_id, req.user.userId, 'accepted']
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Ride not found or cannot be started' });
    }

    res.json({ message: 'Ride started successfully', ride: result.rows[0] });
  } catch (error) {
    console.error('Start ride error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const completeRide = async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { ride_id } = req.body;

    const rideResult = await client.query(
      'SELECT * FROM rides WHERE id = $1 AND driver_id = (SELECT id FROM drivers WHERE user_id = $2) AND status = $3',
      [ride_id, req.user.userId, 'started']
    );

    if (rideResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Ride not found or cannot be completed' });
    }

    const ride = rideResult.rows[0];
    const driverId = ride.driver_id;

    await client.query(
      'UPDATE rides SET status = $1, completed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      ['completed', ride_id]
    );

    const commission = ride.fare * 0.15;
    const driverEarning = ride.fare - commission;

    await client.query(
      'INSERT INTO payments (ride_id, user_id, driver_id, amount, payment_method, payment_status, commission) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [ride_id, ride.user_id, driverId, ride.fare, ride.payment_method, 'completed', commission]
    );

    await client.query(
      'INSERT INTO wallets (driver_id, balance) VALUES ($1, $2) ON CONFLICT (driver_id) DO UPDATE SET balance = wallets.balance + $2, updated_at = CURRENT_TIMESTAMP',
      [driverId, driverEarning]
    );

    await client.query('COMMIT');

    res.json({ message: 'Ride completed successfully', earning: driverEarning });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Complete ride error:', error);
    res.status(500).json({ message: 'Server error' });
  } finally {
    client.release();
  }
};

const getActiveRide = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, u.name as user_name, u.phone as user_phone, u.profile_photo as user_photo
       FROM rides r
       JOIN users u ON r.user_id = u.id
       WHERE r.driver_id = (SELECT id FROM drivers WHERE user_id = $1) 
       AND r.status IN ('accepted', 'arriving', 'started')
       ORDER BY r.created_at DESC LIMIT 1`,
      [req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.json({ ride: null });
    }

    res.json({ ride: result.rows[0] });
  } catch (error) {
    console.error('Get active ride error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getRideHistory = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, u.name as user_name, u.phone as user_phone
       FROM rides r
       JOIN users u ON r.user_id = u.id
       WHERE r.driver_id = (SELECT id FROM drivers WHERE user_id = $1)
       ORDER BY r.created_at DESC`,
      [req.user.userId]
    );

    res.json({ rides: result.rows });
  } catch (error) {
    console.error('Get ride history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getEarnings = async (req, res) => {
  try {
    const { period = 'daily' } = req.query;

    let dateFilter = '';
    if (period === 'daily') {
      dateFilter = "AND DATE(r.completed_at) = CURRENT_DATE";
    } else if (period === 'weekly') {
      dateFilter = "AND r.completed_at >= CURRENT_DATE - INTERVAL '7 days'";
    } else if (period === 'monthly') {
      dateFilter = "AND r.completed_at >= CURRENT_DATE - INTERVAL '30 days'";
    }

    const result = await pool.query(
      `SELECT 
        COUNT(*) as total_rides,
        SUM(r.fare) as total_fare,
        SUM(r.fare * 0.15) as total_commission,
        SUM(r.fare * 0.85) as total_earning
       FROM rides r
       WHERE r.driver_id = (SELECT id FROM drivers WHERE user_id = $1)
       AND r.status = 'completed' ${dateFilter}`,
      [req.user.userId]
    );

    const ridesResult = await pool.query(
      `SELECT r.*, u.name as user_name
       FROM rides r
       JOIN users u ON r.user_id = u.id
       WHERE r.driver_id = (SELECT id FROM drivers WHERE user_id = $1)
       AND r.status = 'completed' ${dateFilter}
       ORDER BY r.completed_at DESC`,
      [req.user.userId]
    );

    res.json({
      summary: result.rows[0],
      rides: ridesResult.rows
    });
  } catch (error) {
    console.error('Get earnings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getWalletBalance = async (req, res) => {
  try {
    const driverResult = await pool.query(
      'SELECT id FROM drivers WHERE user_id = $1',
      [req.user.userId]
    );

    if (driverResult.rows.length === 0) {
      return res.status(404).json({ message: 'Driver profile not found' });
    }

    const driverId = driverResult.rows[0].id;

    let result = await pool.query(
      'SELECT * FROM wallets WHERE driver_id = $1',
      [driverId]
    );

    if (result.rows.length === 0) {
      await pool.query(
        'INSERT INTO wallets (driver_id, balance) VALUES ($1, 0)',
        [driverId]
      );
      result = await pool.query(
        'SELECT * FROM wallets WHERE driver_id = $1',
        [driverId]
      );
    }

    res.json({ wallet: result.rows[0] });
  } catch (error) {
    console.error('Get wallet balance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  driverSignup,
  getDriverProfile,
  updateLocation,
  goOnline,
  goOffline,
  acceptRide,
  rejectRide,
  startRide,
  completeRide,
  getActiveRide,
  getRideHistory,
  getEarnings,
  getWalletBalance
};
