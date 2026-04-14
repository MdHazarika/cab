const pool = require('../config/database');

async function calculateFare(vehicleType, distanceKm, durationMinutes) {
  try {
    const result = await pool.query(
      'SELECT base_fare, per_km_fare, per_minute_fare FROM pricing_settings WHERE vehicle_type = $1',
      [vehicleType]
    );

    if (result.rows.length === 0) {
      throw new Error('Vehicle type not found');
    }

    const { base_fare, per_km_fare, per_minute_fare } = result.rows[0];

    const fare = base_fare + (distanceKm * per_km_fare) + (durationMinutes * per_minute_fare);

    return {
      baseFare: base_fare,
      perKmFare: per_km_fare,
      perMinuteFare: per_minute_fare,
      totalFare: Math.round(fare * 100) / 100
    };
  } catch (error) {
    throw error;
  }
}

async function applyCoupon(couponCode, fare) {
  try {
    const result = await pool.query(
      'SELECT * FROM coupons WHERE code = $1 AND is_active = true AND valid_from <= NOW() AND valid_until >= NOW()',
      [couponCode]
    );

    if (result.rows.length === 0) {
      throw new Error('Invalid or expired coupon');
    }

    const coupon = result.rows[0];

    if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
      throw new Error('Coupon usage limit exceeded');
    }

    if (fare < coupon.min_fare) {
      throw new Error(`Minimum fare of ₹${coupon.min_fare} required`);
    }

    let discount = 0;
    if (coupon.discount_type === 'percentage') {
      discount = (fare * coupon.discount_value) / 100;
      if (coupon.max_discount && discount > coupon.max_discount) {
        discount = coupon.max_discount;
      }
    } else {
      discount = coupon.discount_value;
    }

    discount = Math.round(discount * 100) / 100;
    const finalFare = Math.max(0, fare - discount);

    return {
      couponId: coupon.id,
      discount,
      finalFare
    };
  } catch (error) {
    throw error;
  }
}

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

module.exports = {
  calculateFare,
  applyCoupon,
  calculateDistance
};
