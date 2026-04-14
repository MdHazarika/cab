const { calculateDistance } = require('../utils/calculateFare');

const setupSocket = (io, pool) => {
  const onlineDrivers = new Map();
  const onlineUsers = new Map();
  const pendingRideRequests = new Map();

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('join', async ({ userId, role }) => {
      socket.userId = userId;
      socket.role = role;

      if (role === 'customer') {
        onlineUsers.set(userId, socket.id);
        socket.join(`user_${userId}`);
      } else if (role === 'driver') {
        const driverResult = await pool.query(
          'SELECT id FROM drivers WHERE user_id = $1',
          [userId]
        );

        if (driverResult.rows.length > 0) {
          const driverId = driverResult.rows[0].id;
          socket.driverId = driverId;
          onlineDrivers.set(driverId, socket.id);
          socket.join(`driver_${driverId}`);
        }
      }
    });

    socket.on('driver_location_update', async (data) => {
      if (socket.driverId) {
        const { latitude, longitude } = data;

        await pool.query(
          'UPDATE drivers SET current_latitude = $1, current_longitude = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3',
          [latitude, longitude, socket.driverId]
        );

        const activeRideResult = await pool.query(
          'SELECT user_id FROM rides WHERE driver_id = $1 AND status IN ($2, $3, $4)',
          [socket.driverId, 'accepted', 'arriving', 'started']
        );

        if (activeRideResult.rows.length > 0) {
          io.to(`user_${activeRideResult.rows[0].user_id}`).emit('driver_location', {
            driverId: socket.driverId,
            latitude,
            longitude
          });
        }
      }
    });

    socket.on('find_driver', async (data) => {
      const { rideId, pickupLat, pickupLon, vehicleType } = data;

      const searchRadius = [3, 6, 9];
      let driversFound = [];

      for (const radius of searchRadius) {
        const result = await pool.query(
          `SELECT d.id, d.user_id, d.name, d.rating, d.vehicle_number, d.vehicle_model,
                  d.current_latitude, d.current_longitude, u.phone
           FROM drivers d
           JOIN users u ON d.user_id = u.id
           WHERE d.is_online = true 
           AND d.is_verified = true
           AND d.vehicle_type = $1
           AND d.current_latitude BETWEEN $2 AND $3
           AND d.current_longitude BETWEEN $4 AND $5`,
          [
            vehicleType,
            pickupLat - (radius / 111),
            pickupLat + (radius / 111),
            pickupLon - (radius / 111),
            pickupLon + (radius / 111)
          ]
        );

        if (result.rows.length > 0) {
          driversFound = result.rows.map(driver => ({
            ...driver,
            distance: calculateDistance(pickupLat, pickupLon, driver.current_latitude, driver.current_longitude)
          })).sort((a, b) => a.distance - b.distance);

          break;
        }
      }

      if (driversFound.length > 0) {
        const driver = driversFound[0];
        const driverSocketId = onlineDrivers.get(driver.id);

        if (driverSocketId) {
          pendingRideRequests.set(rideId, {
            driverId: driver.id,
            userId: socket.userId,
            requestedAt: Date.now()
          });

          io.to(driverSocketId).emit('ride_request', {
            rideId,
            pickupLat,
            pickupLon,
            vehicleType,
            user: {
              name: driver.name,
              phone: driver.phone
            }
          });

          io.to(`user_${socket.userId}`).emit('driver_search_status', {
            status: 'requesting',
            message: 'Finding nearby driver...'
          });

          setTimeout(() => {
            const request = pendingRideRequests.get(rideId);
            if (request && Date.now() - request.requestedAt > 15000) {
              pendingRideRequests.delete(rideId);
              io.to(`user_${socket.userId}`).emit('driver_search_status', {
                status: 'timeout',
                message: 'No drivers available. Please try again.'
              });
            }
          }, 15000);
        }
      } else {
        io.to(`user_${socket.userId}`).emit('driver_search_status', {
          status: 'not_found',
          message: 'No drivers available in your area. Please try again later.'
        });
      }
    });

    socket.on('ride_response', async (data) => {
      const { rideId, accepted } = data;
      const request = pendingRideRequests.get(rideId);

      if (request) {
        if (accepted) {
          await pool.query(
            'UPDATE rides SET driver_id = $1, status = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3',
            [request.driverId, 'accepted', rideId]
          );

          const rideResult = await pool.query(
            'SELECT * FROM rides WHERE id = $1',
            [rideId]
          );

          io.to(`user_${request.userId}`).emit('ride_accepted', {
            ride: rideResult.rows[0],
            driverId: request.driverId
          });

          pendingRideRequests.delete(rideId);
        } else {
          pendingRideRequests.delete(rideId);

          io.to(`user_${request.userId}`).emit('driver_search_status', {
            status: 'rejected',
            message: 'Driver rejected. Searching for another driver...'
          });

          socket.emit('find_driver', {
            rideId,
            pickupLat: data.pickupLat,
            pickupLon: data.pickupLon,
            vehicleType: data.vehicleType
          });
        }
      }
    });

    socket.on('ride_status_update', async (data) => {
      const { rideId, status } = data;

      await pool.query(
        'UPDATE rides SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        [status, rideId]
      );

      const rideResult = await pool.query(
        'SELECT user_id, driver_id FROM rides WHERE id = $1',
        [rideId]
      );

      if (rideResult.rows.length > 0) {
        const { user_id, driver_id } = rideResult.rows[0];
        io.to(`user_${user_id}`).emit('ride_status', { rideId, status });

        if (driver_id) {
          io.to(`driver_${driver_id}`).emit('ride_status', { rideId, status });
        }
      }
    });

    socket.on('send_message', (data) => {
      const { recipientId, message } = data;
      io.to(`user_${recipientId}`).emit('new_message', {
        senderId: socket.userId,
        message
      });
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);

      if (socket.userId && socket.role === 'customer') {
        onlineUsers.delete(socket.userId);
      }

      if (socket.driverId) {
        onlineDrivers.delete(socket.driverId);
      }
    });
  });

  return { onlineDrivers, onlineUsers };
};

module.exports = setupSocket;
