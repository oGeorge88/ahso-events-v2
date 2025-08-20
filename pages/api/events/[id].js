/*import connectDB from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export default async function handler(req, res) {
  const { id } = req.query;

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ success: false, message: 'Invalid event ID' });
  }

  let client;
  try {
    client = await connectDB();
  } catch (error) {
    console.error('DB connection error:', error);
    return res.status(500).json({ success: false, message: 'DB connection failed' });
  }

  const db = client.db('AHSO_Event');
  const events = db.collection('events');

  try {
    const event = await events.findOne({ _id: new ObjectId(id) });
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    // Convert MongoDB date object to ISO string for JSON serialization
    event.date = event.date ? event.date.toISOString() : null;
    return res.status(200).json({ success: true, event });
  } catch (error) {
    console.error('Fetch event error:', error);
    return res.status(500).json({ success: false, message: 'Server error fetching event' });
  }
}
*/