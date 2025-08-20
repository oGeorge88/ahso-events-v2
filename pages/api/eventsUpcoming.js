import connectDB from "@/lib/mongodb";

export default async function handler(req, res) {
  try {
    const client = await connectDB();
    const db = client.db("AHSO_Event");
    const eventsCollection = db.collection("events");
    const categoriesCollection = db.collection("categories");

    const today = new Date();
    const page = Math.max(parseInt(req.query.page || "1", 10), 1);
    const limit = Math.min(parseInt(req.query.limit || "10", 10), 20); // capped max 20
    const skip = (page - 1) * limit;

    // Fetch categories & total count of upcoming events in parallel
    const [categories, total] = await Promise.all([
      categoriesCollection.find({}).toArray(),
      eventsCollection.countDocuments({ date: { $gte: today } }),
    ]);

    const categoryMap = Object.fromEntries(
      categories.map((cat) => [cat._id.toString(), cat.name])
    );

    // Fetch all event fields (no projection) for upcoming events
    const events = await eventsCollection
      .find({ date: { $gte: today } })
      .sort({ date: 1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    // Add category name and format date
    const enhancedEvents = events.map((event) => ({
      ...event,
      _id: event._id.toString(),
      date: event.date?.toISOString() || null,
      category: categoryMap[event.categoryId?.toString()] || "Uncategorized",
    }));

    res.status(200).json({
      success: true,
      data: enhancedEvents,
      pagination: {
        page,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching upcoming events:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
}
