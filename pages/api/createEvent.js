// pages/api/createEvent.js
import dbConnect from "@/lib/dbConnect"; // ✅ Use consistent Mongoose connection
import Event from "@/models/Event";
import { ObjectId } from "mongodb";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "15mb", // Handle base64 encoded images and enhanced form data
    },
  },
};

// Validation constants
const MAX_NAME_LENGTH = 200;
const MAX_DESCRIPTION_LENGTH = 2000;
const MAX_LOCATION_LENGTH = 300;
const MIN_EVENT_DATE_HOURS = 1; // Minimum hours in advance for event creation
const SUPPORTED_IMAGE_FORMATS = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB max image size

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== "POST") {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ 
      success: false, 
      message: "Method not allowed. Only POST requests are accepted." 
    });
  }

  try {
    // Connect to database using consistent connection
    await dbConnect();

    // Enhanced field extraction with validation
    const { 
      name, 
      date, 
      time, 
      category, 
      description, 
      imageURL,
      location,
      endDate,
      endTime,
      isMultiDay,
      hasEndTime,
      videoFile,
      videoSize,
      maxParticipants = 500, // Default participant limit
      registrationDeadline,
      adminId // Track which admin created the event
    } = req.body;

    // Comprehensive input validation
    const missingFields = [];
    if (!name?.trim()) missingFields.push('name');
    if (!date?.trim()) missingFields.push('date');
    if (!time?.trim()) missingFields.push('time');
    if (!category?.trim()) missingFields.push('category');
    if (!description?.trim()) missingFields.push('description');

    if (missingFields.length > 0) {
      console.log('Missing required fields:', missingFields);
      return res.status(400).json({ 
        success: false, 
        message: `Missing required fields: ${missingFields.join(", ")}`,
        missingFields,
        received: Object.keys(req.body)
      });
    }

    // Validate field lengths
    const validationErrors = [];
    if (name.trim().length > MAX_NAME_LENGTH) {
      validationErrors.push(`Event name must be ${MAX_NAME_LENGTH} characters or less`);
    }
    if (description.trim().length > MAX_DESCRIPTION_LENGTH) {
      validationErrors.push(`Description must be ${MAX_DESCRIPTION_LENGTH} characters or less`);
    }
    if (location && location.trim().length > MAX_LOCATION_LENGTH) {
      validationErrors.push(`Location must be ${MAX_LOCATION_LENGTH} characters or less`);
    }

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    // Validate image if provided
    if (imageURL) {
      try {
        if (imageURL.startsWith('data:image/')) {
          // Base64 image validation
          const base64Data = imageURL.split(',')[1];
          const imageSizeBytes = (base64Data.length * 3) / 4;
          
          if (imageSizeBytes > MAX_IMAGE_SIZE) {
            return res.status(400).json({
              success: false,
              message: `Image size too large. Maximum ${MAX_IMAGE_SIZE / (1024 * 1024)}MB allowed.`
            });
          }
          
          // Check image format
          const mimeType = imageURL.split(';')[0].split(':')[1];
          const format = mimeType.split('/')[1];
          if (!SUPPORTED_IMAGE_FORMATS.includes(format.toLowerCase())) {
            return res.status(400).json({
              success: false,
              message: `Unsupported image format. Supported formats: ${SUPPORTED_IMAGE_FORMATS.join(', ')}`
            });
          }
        } else if (imageURL.startsWith('http')) {
          // URL validation
          new URL(imageURL); // This will throw if invalid
        } else {
          return res.status(400).json({
            success: false,
            message: 'Invalid image URL format. Must be a valid URL or base64 data.'
          });
        }
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: 'Invalid image URL provided.'
        });
      }
    }

    // Enhanced date parsing with validation
    let parsedDate;
    try {
      let day, month, year;
      
      if (date.includes("/")) {
        [day, month, year] = date.split("/").map(Number);
      } else if (date.length === 8) {
        day = parseInt(date.slice(0, 2));
        month = parseInt(date.slice(2, 4));
        year = parseInt(date.slice(4, 8));
      } else {
        return res.status(400).json({ 
          success: false, 
          message: "Invalid date format. Expected DD/MM/YYYY or DDMMYYYY" 
        });
      }

      // Enhanced time parsing
      let hour = 0, minute = 0;
      const timeLower = time.toLowerCase().trim();

      if (timeLower.includes(":")) {
        const [h, m] = timeLower.split(":").map(Number);
        hour = h;
        minute = m || 0;
      } else if (timeLower.endsWith("am") || timeLower.endsWith("pm")) {
        const isPM = timeLower.endsWith("pm");
        let timeNumber = parseInt(timeLower.replace(/am|pm/, ""));
        if (isPM && timeNumber < 12) timeNumber += 12;
        if (!isPM && timeNumber === 12) timeNumber = 0;
        hour = timeNumber;
        minute = 0;
      } else {
        const timeNumber = parseInt(timeLower);
        if (isNaN(timeNumber)) {
          return res.status(400).json({ 
            success: false, 
            message: "Invalid time format. Expected HH:MM, 12am/pm, or numeric hour" 
          });
        }
        hour = timeNumber;
        minute = 0;
      }

      // Validate parsed values
      if (isNaN(day) || isNaN(month) || isNaN(year) || isNaN(hour) || isNaN(minute)) {
        return res.status(400).json({ 
          success: false, 
          message: "Invalid date or time values" 
        });
      }

      if (day < 1 || day > 31 || month < 1 || month > 12 || year < 2000 || 
          hour < 0 || hour > 23 || minute < 0 || minute > 59) {
        return res.status(400).json({ 
          success: false, 
          message: "Date or time values are out of valid range" 
        });
      }

      parsedDate = new Date(Date.UTC(year, month - 1, day, hour, minute));

      if (isNaN(parsedDate.getTime())) {
        return res.status(400).json({ 
          success: false, 
          message: "Invalid date/time combination" 
        });
      }

      // Validate event is in the future
      const now = new Date();
      const minEventTime = new Date(now.getTime() + (MIN_EVENT_DATE_HOURS * 60 * 60 * 1000));
      
      if (parsedDate < minEventTime) {
        return res.status(400).json({
          success: false,
          message: `Event must be scheduled at least ${MIN_EVENT_DATE_HOURS} hour(s) in advance.`
        });
      }

    } catch (error) {
      console.log('Date/time parsing error:', error.message);
      return res.status(400).json({ 
        success: false, 
        message: "Error parsing date or time values" 
      });
    }

    // Validate category exists (using Mongoose for consistency)
    const categoryExists = await Event.findOne({ 'category': category }).select('_id');
    // Note: This assumes categories are stored as strings in events or we have a Category model
    // For now, we'll create the event and let the Event model handle category validation

    // Validate max participants
    const maxParticipantsNum = parseInt(maxParticipants);
    if (isNaN(maxParticipantsNum) || maxParticipantsNum < 1 || maxParticipantsNum > 10000) {
      return res.status(400).json({
        success: false,
        message: 'Maximum participants must be between 1 and 10,000.'
      });
    }

    // Parse registration deadline if provided
    let registrationDeadlineDate = null;
    if (registrationDeadline) {
      try {
        registrationDeadlineDate = new Date(registrationDeadline);
        if (isNaN(registrationDeadlineDate.getTime())) {
          return res.status(400).json({
            success: false,
            message: 'Invalid registration deadline format.'
          });
        }
        
        // Registration deadline must be before event date
        if (registrationDeadlineDate >= parsedDate) {
          return res.status(400).json({
            success: false,
            message: 'Registration deadline must be before the event date.'
          });
        }
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: 'Error parsing registration deadline.'
        });
      }
    }

    // Create event object with Mongoose model
    const eventData = {
      name: name.trim(),
      description: description.trim(),
      date: parsedDate,
      category: category.trim(),
      maxParticipants: maxParticipantsNum,
      participants: [], // Initialize empty participants array
      participantCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      status: 'active',
      ...(location && { location: location.trim() }),
      ...(imageURL && { imageURL }),
      ...(endDate && { endDate }),
      ...(endTime && { endTime }),
      ...(isMultiDay && { isMultiDay }),
      ...(hasEndTime && { hasEndTime }),
      ...(videoFile && { videoFile }),
      ...(videoSize && { videoSize }),
      ...(adminId && { createdBy: adminId }),
      ...(registrationDeadlineDate && { registrationDeadline: registrationDeadlineDate })
    };

    console.log('Creating event with validated data:', {
      ...eventData,
      date: eventData.date.toISOString(),
      imageURL: eventData.imageURL ? 'Provided' : 'Not provided'
    });

    // Create event using Mongoose
    const newEvent = new Event(eventData);
    const savedEvent = await newEvent.save();

    console.log('Event created successfully with ID:', savedEvent._id);

    // Return success response with created event data
    return res.status(201).json({ 
      success: true, 
      message: "Event created successfully",
      data: {
        _id: savedEvent._id,
        name: savedEvent.name,
        description: savedEvent.description,
        date: savedEvent.date,
        category: savedEvent.category,
        location: savedEvent.location,
        maxParticipants: savedEvent.maxParticipants,
        participantCount: savedEvent.participantCount,
        createdAt: savedEvent.createdAt,
        status: savedEvent.status
      }
    });

  } catch (error) {
    console.error('Create event error:', {
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      requestBody: req.body,
      timestamp: new Date().toISOString()
    });

    // Handle specific Mongoose validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Event validation failed.',
        errors: validationErrors
      });
    }

    // Handle duplicate key errors
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An event with similar details already exists.'
      });
    }

    // Handle database connection errors
    if (error.name === 'MongoError' || error.name === 'MongooseError') {
      return res.status(500).json({
        success: false,
        message: 'Database connection error. Please try again later.'
      });
    }

    // Generic server error
    return res.status(500).json({ 
      success: false, 
      message: "Internal server error occurred while creating event.",
      ...(process.env.NODE_ENV === 'development' && { error: error.message })
    });
  }
}
