// pages/api/admin/events/[id].js
import connectDB from "@/lib/mongodb"; // Use original MongoDB connection for compatibility
import { ObjectId } from "mongodb";

// Security constants
const ADMIN_PASSCODE = "adminispowerful";

export default async function handler(req, res) {
  const { method } = req;
  const { id } = req.query;
  let client;

  // Validate HTTP method
  if (!['PUT', 'DELETE'].includes(method)) {
    res.setHeader('Allow', ['PUT', 'DELETE']);
    return res.status(405).json({ 
      success: false, 
      message: `Method ${method} not allowed. Only PUT and DELETE are supported.` 
    });
  }

  // Validate event ID format
  if (!id || !ObjectId.isValid(id)) {
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid or missing event ID. Please provide a valid MongoDB ObjectId.' 
    });
  }

  try {
    // Connect to database with error handling
    client = await connectDB();
    const db = client.db("AHSO_Event");
    const eventsCollection = db.collection("events");

    switch (method) {
      case 'PUT':
        return await handleEventUpdate(req, res, eventsCollection, id);
      
      case 'DELETE':
        return await handleEventDelete(req, res, eventsCollection, id);
      
      default:
        return res.status(405).json({ 
          success: false, 
          message: `Method ${method} not implemented.` 
        });
    }
  } catch (error) {
    console.error('Admin event API error:', {
      method,
      eventId: id,
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      timestamp: new Date().toISOString()
    });

    // Handle specific database errors
    if (error.name === 'MongoError' || error.name === 'MongooseError') {
      return res.status(500).json({
        success: false,
        message: 'Database connection error. Please try again later.'
      });
    }

    // Generic server error
    return res.status(500).json({
      success: false,
      message: 'Internal server error occurred while processing your request.',
      ...(process.env.NODE_ENV === 'development' && { error: error.message })
    });
  } finally {
    if (client) {
      await client.close();
    }
  }
}

/**
 * Handle event update operation
 */
async function handleEventUpdate(req, res, eventsCollection, id) {
  try {
    const { 
      name, 
      description, 
      date, 
      time,
      imageURL, 
      location,
      category,
      endDate,
      endTime,
      isMultiDay,
      hasEndTime,
      passcode
    } = req.body;

    // Validate admin passcode for security
    if (passcode !== ADMIN_PASSCODE) {
      console.log('Event update attempt with invalid passcode:', { eventId: id });
      return res.status(403).json({
        success: false,
        message: 'Invalid admin passcode. Access denied.'
      });
    }

    // Validate required fields
    const missingFields = [];
    if (!name?.trim()) missingFields.push('name');
    if (!description?.trim()) missingFields.push('description');
    if (!date) missingFields.push('date');

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missingFields.join(', ')}`,
        missingFields
      });
    }

    // Parse and validate date
    let parsedDate;
    try {
      // Handle DD/MM/YYYY format from frontend
      if (typeof date === 'string' && date.includes('/')) {
        const [day, month, year] = date.split('/');
        parsedDate = new Date(year, month - 1, day);
      } else {
        parsedDate = new Date(date);
      }
      
      if (isNaN(parsedDate.getTime())) {
        throw new Error('Invalid date format');
      }
    } catch (error) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid date format. Please provide a valid date.' 
      });
    }

    // Find event first to check if it exists
    const existingEvent = await eventsCollection.findOne({ _id: new ObjectId(id) });
    if (!existingEvent) {
      return res.status(404).json({ 
        success: false, 
        message: 'Event not found. It may have been deleted or the ID is incorrect.' 
      });
    }

    // Prepare update data
    const updateData = {
      name: name.trim(),
      description: description.trim(),
      date: parsedDate,
      imageURL: imageURL?.trim() || '',
      location: location?.trim() || '',
      updatedAt: new Date()
    };

    // Add optional enhanced fields
    if (category) {
      // Find category ID for compatibility
      const db = eventsCollection.s.db;
      const categoriesCollection = db.collection("categories");
      const categoryDoc = await categoriesCollection.findOne({ name: category });
      if (categoryDoc) {
        updateData.categoryId = categoryDoc._id;
      }
    }
    if (time) updateData.time = time.trim();
    if (endDate) updateData.endDate = endDate;
    if (endTime) updateData.endTime = endTime;
    if (typeof isMultiDay === 'boolean') updateData.isMultiDay = isMultiDay;
    if (typeof hasEndTime === 'boolean') updateData.hasEndTime = hasEndTime;

    // Update event using raw MongoDB
    const result = await eventsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Event not found during update.' 
      });
    }

    // Get updated event
    const updatedEvent = await eventsCollection.findOne({ _id: new ObjectId(id) });

    // Log successful update
    console.log('Event updated successfully:', {
      eventId: id,
      name: updatedEvent.name,
      updatedFields: Object.keys(updateData),
      timestamp: new Date().toISOString()
    });

    return res.status(200).json({ 
      success: true, 
      message: 'Event updated successfully',
      data: {
        id: updatedEvent._id.toString(),
        name: updatedEvent.name,
        description: updatedEvent.description,
        date: updatedEvent.date,
        updatedAt: updatedEvent.updatedAt
      }
    });

  } catch (error) {
    console.error('Event update error:', error);
    throw error; // Re-throw for main error handler
  }
}

/**
 * Handle event deletion operation
 */
async function handleEventDelete(req, res, eventsCollection, id) {
  try {
    const { passcode } = req.body;

    // Validate admin passcode for security
    if (passcode !== ADMIN_PASSCODE) {
      console.log('Event deletion attempt with invalid passcode:', { eventId: id });
      return res.status(403).json({
        success: false,
        message: 'Invalid admin passcode. Access denied.'
      });
    }

    // Find event first to check if it exists and get its details
    const existingEvent = await eventsCollection.findOne({ _id: new ObjectId(id) });
    if (!existingEvent) {
      return res.status(404).json({ 
        success: false, 
        message: 'Event not found. It may have already been deleted or the ID is incorrect.' 
      });
    }

    // Delete event using raw MongoDB
    const result = await eventsCollection.deleteOne({ _id: new ObjectId(id) });
    
    if (result.deletedCount === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Event could not be deleted. It may have already been removed.' 
      });
    }

    // Log successful deletion
    console.log('Event deleted successfully:', {
      eventId: id,
      eventName: existingEvent.name,
      timestamp: new Date().toISOString()
    });

    return res.status(200).json({ 
      success: true, 
      message: 'Event deleted successfully',
      data: {
        id: existingEvent._id.toString(),
        name: existingEvent.name
      }
    });

  } catch (error) {
    console.error('Event deletion error:', error);
    throw error; // Re-throw for main error handler
  }
}
