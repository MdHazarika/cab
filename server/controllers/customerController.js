const pool = require('../config/database');
const { calculateFare, applyCoupon, calculateDistance } = require('../utils/calculateFare');

const bookRide = async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const {
      pickup_latitude,
      pickup_longitude,
      pickup_address,
      drop_latitude,
      drop_longitude,
      drop_address,
      vehicle_type,
      payment_method,
      coupon_code
    } = req.body;

    if (!pickup_latitude || !pickup_longitude || !drop_latitude || !drop_longitude || !vehicle_type) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const distanceKm = calculateDistance(
      pickup_latitude, pickup_longitude,
      drop_latitude, drop_longitude
    );
    const durationMinutes = Math.round(distanceKm * 3);

    const fareData = await calculateFare(vehicle_type, distanceKm, durationMinutes);
    let finalFare = fareData.totalFare;
    let discountAmount = 0;
    let couponId = null;

    if (coupon_code) {
      try {
        const couponData = await applyCoupon(coupon_code, finalFare);
        finalFare = couponData.finalFare;
        discountAmount = couponData.discount;
        couponId = couponData.couponId;

        await client.query(
          'UPDATE coupons SET used_count = used_count + 1 WHERE id = $1',
          [couponId]
        );
      } catch (error) {
        console.error('Coupon error:', error.message);
      }
    }

    const result = await client.query(
      `INSERT INTO rides 
       (user_id, pickup_latitude, pickup_longitude, pickup_address, drop_latitude, drop_longitude, 
        drop_address, vehicle_type, distance_km, duration_minutes, fare, base_fare, per_km_fare, 
        per_minute_fare, payment_method, coupon_code, discount_amount, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, 'pending')
       RETURNING *`,
      [
        req.user.userId, pickup_latitude, pickup_longitude, pickup_address,
        drop_latitude, drop_longitude, drop_address, vehicle_type,
        distanceKm, durationMinutes, finalFare, fareData.baseFare,
        fareData.perKmFare, fareData.perMinuteFare, payment_method,
        coupon_code, discountAmount
      ]
    );

    await client.query('COMMIT');

    res.status(201).json({
      message: 'Ride booked successfully',
      ride: result.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Book ride error:', error);
    res.status(500).json({ message: 'Server error' });
  } finally {
    client.release();
  }
};

const getRideHistory = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, 
       d.name as driver_name, d.phone as driver_phone, d.vehicle_number, d.rating as driver_rating,
       d.vehicle_model
       FROM rides r
       LEFT JOIN drivers d ON r.driver_id = d.id
       WHERE r.user_id = $1
       ORDER BY r.created_at DESC`,
      [req.user.userId]
    );

    res.json({ rides: result.rows });
  } catch (error) {
    console.error('Get ride history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getActiveRide = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, 
       d.name as driver_name, d.phone as driver_phone, d.vehicle_number, d.rating as driver_rating,
       d.vehicle_model, d.current_latitude, d.current_longitude
       FROM rides r
       LEFT JOIN drivers d ON r.driver_id = d.id
       WHERE r.user_id = $1 AND r.status IN ('pending', 'accepted', 'arriving', 'started')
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

const cancelRide = async (req, res) => {
  try {
    const { ride_id, reason } = req.body;

    const result = await pool.query(
      `UPDATE rides 
       SET status = 'cancelled', cancelled_at = CURRENT_TIMESTAMP, cancellation_reason = $1
       WHERE id = $2 AND user_id = $3 AND status IN ('pending', 'accepted')
       RETURNING *`,
      [reason, ride_id, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Ride not found or cannot be cancelled' });
    }

    res.json({ message: 'Ride cancelled successfully', ride: result.rows[0] });
  } catch (error) {
    console.error('Cancel ride error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const rateRide = async (req, res) => {
  try {
    const { ride_id, rating, comment } = req.body;

    if (!ride_id || !rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Valid rating (1-5) is required' });
    }

    const rideResult = await pool.query(
      'SELECT driver_id FROM rides WHERE id = $1 AND user_id = $2 AND status = $3',
      [ride_id, req.user.userId, 'completed']
    );

    if (rideResult.rows.length === 0) {
      return res.status(404).json({ message: 'Ride not found or not completed' });
    }

    await pool.query(
      'INSERT INTO reviews (ride_id, user_id, driver_id, rating, comment) VALUES ($1, $2, $3, $4, $5)',
      [ride_id, req.user.userId, rideResult.rows[0].driver_id, rating, comment]
    );

    const avgRatingResult = await pool.query(
      'SELECT AVG(rating) as avg_rating, COUNT(*) as count FROM reviews WHERE driver_id = $1',
      [rideResult.rows[0].driver_id]
    );

    const { avg_rating, count } = avgRatingResult.rows[0];

    await pool.query(
      'UPDATE drivers SET rating = $1, total_rides = $2 WHERE id = $3',
      [parseFloat(avg_rating).toFixed(2), count, rideResult.rows[0].driver_id]
    );

    res.json({ message: 'Rating submitted successfully' });
  } catch (error) {
    console.error('Rate ride error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const saveAddress = async (req, res) => {
  try {
    const { name, address, latitude, longitude } = req.body;

    const result = await pool.query(
      'INSERT INTO saved_addresses (user_id, name, address, latitude, longitude) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [req.user.userId, name, address, latitude, longitude]
    );

    res.status(201).json({ message: 'Address saved successfully', address: result.rows[0] });
  } catch (error) {
    console.error('Save address error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getSavedAddresses = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM saved_addresses WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.userId]
    );

    res.json({ addresses: result.rows });
  } catch (error) {
    console.error('Get saved addresses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteSavedAddress = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      'DELETE FROM saved_addresses WHERE id = $1 AND user_id = $2',
      [id, req.user.userId]
    );

    res.json({ message: 'Address deleted successfully' });
  } catch (error) {
    console.error('Delete saved address error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getWalletBalance = async (req, res) => {
  try {
    let result = await pool.query(
      'SELECT * FROM wallets WHERE user_id = $1',
      [req.user.userId]
    );

    if (result.rows.length === 0) {
      await pool.query(
        'INSERT INTO wallets (user_id, balance) VALUES ($1, 0)',
        [req.user.userId]
      );
      result = await pool.query(
        'SELECT * FROM wallets WHERE user_id = $1',
        [req.user.userId]
      );
    }

    res.json({ wallet: result.rows[0] });
  } catch (error) {
    console.error('Get wallet balance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const addMoneyToWallet = async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Valid amount is required' });
    }

    await pool.query(
      'INSERT INTO wallets (user_id, balance) VALUES ($1, $2) ON CONFLICT (user_id) DO UPDATE SET balance = wallets.balance + $2, updated_at = CURRENT_TIMESTAMP',
      [req.user.userId, amount]
    );

    res.json({ message: 'Money added to wallet successfully' });
  } catch (error) {
    console.error('Add money to wallet error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const createSupportTicket = async (req, res) => {
  try {
    const { subject, message, ride_id } = req.body;

    const result = await pool.query(
      'INSERT INTO support_tickets (user_id, subject, message, ride_id) VALUES ($1, $2, $3, $4) RETURNING *',
      [req.user.userId, subject, message, ride_id]
    );

    res.status(201).json({ message: 'Support ticket created successfully', ticket: result.rows[0] });
  } catch (error) {
    console.error('Create support ticket error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getSupportTickets = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM support_tickets WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.userId]
    );

    res.json({ tickets: result.rows });
  } catch (error) {
    console.error('Get support tickets error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  bookRide,
  getRideHistory,
  getActiveRide,
  cancelRide,
  rateRide,
  saveAddress,
  getSavedAddresses,
  deleteSavedAddress,
  getWalletBalance,
  addMoneyToWallet,
  createSupportTicket,
  getSupportTickets
};
