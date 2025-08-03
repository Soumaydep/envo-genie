const express = require('express');
const router = express.Router();
const axios = require('axios');

// In-memory storage for demo (replace with database in production)
let environments = [
  {
    id: 1,
    name: 'Production',
    type: 'production',
    url: 'https://app.production.com',
    status: 'active',
    lastDeployment: '2024-01-15T10:30:00Z',
    version: 'v2.1.4',
    health: 'healthy',
    uptime: '99.9%',
    responseTime: '120ms'
  },
  {
    id: 2,
    name: 'Staging',
    type: 'staging',
    url: 'https://app.staging.com',
    status: 'active',
    lastDeployment: '2024-01-16T14:20:00Z',
    version: 'v2.2.0-rc1',
    health: 'healthy',
    uptime: '98.5%',
    responseTime: '85ms'
  },
  {
    id: 3,
    name: 'Development',
    type: 'development',
    url: 'https://app.dev.com',
    status: 'active',
    lastDeployment: '2024-01-16T16:45:00Z',
    version: 'v2.2.0-dev',
    health: 'warning',
    uptime: '95.2%',
    responseTime: '200ms'
  }
];

// In-memory bookings storage
let bookings = [
  {
    id: 1,
    environmentId: 2,
    environmentName: 'Staging',
    bookedBy: 'John Smith',
    team: 'Frontend Team',
    purpose: 'Feature Testing',
    startTime: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    endTime: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(), // 4 hours from now
    status: 'active',
    contact: 'john.smith@company.com',
    description: 'Testing new payment integration features',
    priority: 'high'
  },
  {
    id: 2,
    environmentId: 3,
    environmentName: 'Development',
    bookedBy: 'Sarah Johnson',
    team: 'Backend Team', 
    purpose: 'Database Migration',
    startTime: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago (now active)
    endTime: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(), // 6 hours from now
    status: 'active',
    contact: 'sarah.johnson@company.com',
    description: 'Migrating user table schema changes',
    priority: 'medium'
  }
];

let nextBookingId = 3;

// Get all environments
router.get('/', (req, res) => {
  // Add booking status to environments
  const environmentsWithBookings = environments.map(env => {
    const activeBooking = bookings.find(booking => 
      booking.environmentId === env.id && 
      booking.status === 'active'
    );
    
    const nextBooking = bookings.find(booking =>
      booking.environmentId === env.id &&
      booking.status === 'scheduled' &&
      new Date(booking.startTime) > new Date()
    );

    return {
      ...env,
      isBooked: !!activeBooking,
      currentBooking: activeBooking || null,
      nextBooking: nextBooking || null
    };
  });

  res.json(environmentsWithBookings);
});

// Booking Management Routes (MUST be before /:id route)

// Get all bookings
router.get('/bookings', (req, res) => {
  const { status, environmentId } = req.query;
  
  let filteredBookings = [...bookings];
  
  if (status) {
    filteredBookings = filteredBookings.filter(booking => booking.status === status);
  }
  
  if (environmentId) {
    filteredBookings = filteredBookings.filter(booking => booking.environmentId === parseInt(environmentId));
  }
  
  // Sort by start time
  filteredBookings.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
  
  res.json(filteredBookings);
});

// Get booking by ID
router.get('/bookings/:id', (req, res) => {
  const booking = bookings.find(b => b.id === parseInt(req.params.id));
  if (!booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }
  res.json(booking);
});

// Create new booking
router.post('/bookings', (req, res) => {
  const { environmentId, bookedBy, team, purpose, startTime, endTime, contact, description, priority } = req.body;
  
  // Validate required fields
  if (!environmentId || !bookedBy || !team || !purpose || !startTime || !endTime) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  // Find environment
  const environment = environments.find(env => env.id === environmentId);
  if (!environment) {
    return res.status(404).json({ error: 'Environment not found' });
  }
  
  // Check for booking conflicts
  const start = new Date(startTime);
  const end = new Date(endTime);
  
  if (start >= end) {
    return res.status(400).json({ error: 'End time must be after start time' });
  }
  
  const hasConflict = bookings.some(booking => {
    if (booking.environmentId !== environmentId || booking.status === 'cancelled') {
      return false;
    }
    
    const bookingStart = new Date(booking.startTime);
    const bookingEnd = new Date(booking.endTime);
    
    return (start < bookingEnd && end > bookingStart);
  });
  
  if (hasConflict) {
    return res.status(409).json({ 
      error: 'Booking conflict detected',
      message: 'The environment is already booked during this time period'
    });
  }
  
  // Determine status based on start time
  const now = new Date();
  const status = start <= now && end > now ? 'active' : 'scheduled';
  
  const newBooking = {
    id: nextBookingId++,
    environmentId,
    environmentName: environment.name,
    bookedBy,
    team,
    purpose,
    startTime,
    endTime,
    status,
    contact: contact || '',
    description: description || '',
    priority: priority || 'medium',
    createdAt: new Date().toISOString()
  };
  
  bookings.push(newBooking);
  
  // Emit real-time update
  const io = req.app.locals.io;
  if (io) {
    io.emit('bookingCreated', newBooking);
    io.emit('environmentUpdated', { id: environmentId, booking: newBooking });
  }
  
  res.status(201).json(newBooking);
});

// Update booking
router.put('/bookings/:id', (req, res) => {
  const bookingId = parseInt(req.params.id);
  const bookingIndex = bookings.findIndex(b => b.id === bookingId);
  
  if (bookingIndex === -1) {
    return res.status(404).json({ error: 'Booking not found' });
  }
  
  const { environmentId, bookedBy, team, purpose, startTime, endTime, contact, description, priority, status } = req.body;
  
  // If changing time or environment, check for conflicts
  if ((startTime && startTime !== bookings[bookingIndex].startTime) ||
      (endTime && endTime !== bookings[bookingIndex].endTime) ||
      (environmentId && environmentId !== bookings[bookingIndex].environmentId)) {
    
    const start = new Date(startTime || bookings[bookingIndex].startTime);
    const end = new Date(endTime || bookings[bookingIndex].endTime);
    const envId = environmentId || bookings[bookingIndex].environmentId;
    
    const hasConflict = bookings.some((booking, index) => {
      if (index === bookingIndex || booking.environmentId !== envId || booking.status === 'cancelled') {
        return false;
      }
      
      const bookingStart = new Date(booking.startTime);
      const bookingEnd = new Date(booking.endTime);
      
      return (start < bookingEnd && end > bookingStart);
    });
    
    if (hasConflict) {
      return res.status(409).json({ 
        error: 'Booking conflict detected',
        message: 'The environment is already booked during this time period'
      });
    }
  }
  
  // Update booking
  const updatedBooking = {
    ...bookings[bookingIndex],
    ...(environmentId && { environmentId, environmentName: environments.find(e => e.id === environmentId)?.name }),
    ...(bookedBy && { bookedBy }),
    ...(team && { team }),
    ...(purpose && { purpose }),
    ...(startTime && { startTime }),
    ...(endTime && { endTime }),
    ...(contact !== undefined && { contact }),
    ...(description !== undefined && { description }),
    ...(priority && { priority }),
    ...(status && { status }),
    updatedAt: new Date().toISOString()
  };
  
  bookings[bookingIndex] = updatedBooking;
  
  // Emit real-time update
  const io = req.app.locals.io;
  if (io) {
    io.emit('bookingUpdated', updatedBooking);
    io.emit('environmentUpdated', { id: updatedBooking.environmentId });
  }
  
  res.json(updatedBooking);
});

// Cancel booking
router.delete('/bookings/:id', (req, res) => {
  const bookingId = parseInt(req.params.id);
  const bookingIndex = bookings.findIndex(b => b.id === bookingId);
  
  if (bookingIndex === -1) {
    return res.status(404).json({ error: 'Booking not found' });
  }
  
  const booking = bookings[bookingIndex];
  booking.status = 'cancelled';
  booking.cancelledAt = new Date().toISOString();
  
  // Emit real-time update
  const io = req.app.locals.io;
  if (io) {
    io.emit('bookingCancelled', booking);
    io.emit('environmentUpdated', { id: booking.environmentId });
  }
  
  res.json({ message: 'Booking cancelled successfully', booking });
});

// Extend booking
router.post('/bookings/:id/extend', (req, res) => {
  const bookingId = parseInt(req.params.id);
  const { newEndTime, reason } = req.body;
  
  const bookingIndex = bookings.findIndex(b => b.id === bookingId);
  if (bookingIndex === -1) {
    return res.status(404).json({ error: 'Booking not found' });
  }
  
  const booking = bookings[bookingIndex];
  
  if (booking.status !== 'active') {
    return res.status(400).json({ error: 'Can only extend active bookings' });
  }
  
  // Check for conflicts with the extension
  const newEnd = new Date(newEndTime);
  const hasConflict = bookings.some((otherBooking, index) => {
    if (index === bookingIndex || otherBooking.environmentId !== booking.environmentId || otherBooking.status === 'cancelled') {
      return false;
    }
    
    const otherStart = new Date(otherBooking.startTime);
    const otherEnd = new Date(otherBooking.endTime);
    
    return (new Date(booking.startTime) < otherEnd && newEnd > otherStart);
  });
  
  if (hasConflict) {
    return res.status(409).json({ 
      error: 'Extension conflict detected',
      message: 'Cannot extend booking due to conflicting reservation'
    });
  }
  
  booking.endTime = newEndTime;
  booking.extensionReason = reason || '';
  booking.extendedAt = new Date().toISOString();
  
  // Emit real-time update
  const io = req.app.locals.io;
  if (io) {
    io.emit('bookingExtended', booking);
  }
  
  res.json(booking);
});

// Get environment by ID
router.get('/:id', (req, res) => {
  const environment = environments.find(env => env.id === parseInt(req.params.id));
  if (!environment) {
    return res.status(404).json({ error: 'Environment not found' });
  }
  res.json(environment);
});

// Create new environment
router.post('/', (req, res) => {
  const { name, type, url } = req.body;
  
  if (!name || !type || !url) {
    return res.status(400).json({ error: 'Missing required fields: name, type, url' });
  }

  const newEnvironment = {
    id: environments.length + 1,
    name,
    type,
    url,
    status: 'inactive',
    lastDeployment: null,
    version: null,
    health: 'unknown',
    uptime: '0%',
    responseTime: null
  };

  environments.push(newEnvironment);
  
  // Emit real-time update
  const io = req.app.locals.io;
  if (io) {
    io.emit('environmentAdded', newEnvironment);
  }
  
  res.status(201).json(newEnvironment);
});

// Update environment
router.put('/:id', (req, res) => {
  const envIndex = environments.findIndex(env => env.id === parseInt(req.params.id));
  if (envIndex === -1) {
    return res.status(404).json({ error: 'Environment not found' });
  }

  environments[envIndex] = { ...environments[envIndex], ...req.body };
  
  // Emit real-time update
  const io = req.app.locals.io;
  if (io) {
    io.emit('environmentUpdated', environments[envIndex]);
  }
  
  res.json(environments[envIndex]);
});

// Delete environment
router.delete('/:id', (req, res) => {
  const envIndex = environments.findIndex(env => env.id === parseInt(req.params.id));
  if (envIndex === -1) {
    return res.status(404).json({ error: 'Environment not found' });
  }

  const deletedEnv = environments.splice(envIndex, 1)[0];
  
  // Emit real-time update
  const io = req.app.locals.io;
  if (io) {
    io.emit('environmentDeleted', deletedEnv.id);
  }
  
  res.json({ message: 'Environment deleted successfully' });
});

// Check environment health
router.post('/:id/health-check', async (req, res) => {
  const environment = environments.find(env => env.id === parseInt(req.params.id));
  if (!environment) {
    return res.status(404).json({ error: 'Environment not found' });
  }

  try {
    const startTime = Date.now();
    const response = await axios.get(environment.url, { timeout: 5000 });
    const responseTime = Date.now() - startTime;
    
    const envIndex = environments.findIndex(env => env.id === parseInt(req.params.id));
    environments[envIndex].health = response.status === 200 ? 'healthy' : 'unhealthy';
    environments[envIndex].responseTime = `${responseTime}ms`;
    
    // Emit real-time update
    const io = req.app.locals.io;
    if (io) {
      io.emit('healthCheckUpdate', environments[envIndex]);
    }
    
    res.json({
      status: 'success',
      health: environments[envIndex].health,
      responseTime: environments[envIndex].responseTime,
      statusCode: response.status
    });
  } catch (error) {
    const envIndex = environments.findIndex(env => env.id === parseInt(req.params.id));
    environments[envIndex].health = 'unhealthy';
    environments[envIndex].responseTime = 'timeout';
    
    // Emit real-time update
    const io = req.app.locals.io;
    if (io) {
      io.emit('healthCheckUpdate', environments[envIndex]);
    }
    
    res.json({
      status: 'error',
      health: 'unhealthy',
      error: error.message
    });
  }
});

module.exports = router; 