// pages/api/eventsAll.js
import connectDB from "@/lib/mongodb"; // Use original MongoDB connection for compatibility

let cachedCategories = null;
let cachedCategoriesTimestamp = 0;
const CACHE_DURATION_MS = 10 * 60 * 1000; // 10 minutes cache for categories

let cachedTotalCount = 0;
let cachedCountTimestamp = 0;
const CACHE_COUNT_DURATION_MS = 5 * 60 * 1000; // 5 minutes cache for total count

export default async function handler(req, res) {
  let client;

  try {
    client = await connectDB();
    const db = client.db("AHSO_Event");
    const eventsCollection = db.collection("events");

    if (process.env.NODE_ENV === "development") {
      await eventsCollection.createIndex({ date: 1 });
    }

    const page = Math.max(parseInt(req.query.page || "1", 10), 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit || "20", 10), 1), 20);
    const skip = (page - 1) * limit;

    const now = Date.now();
    const bustCache = req.query._t; // Check if cache busting is requested

    // Cache categories (but allow cache busting)
    if (!cachedCategories || now - cachedCategoriesTimestamp > CACHE_DURATION_MS || bustCache) {
      const categoriesCollection = db.collection("categories");
      const categories = await categoriesCollection.find({})
        .project({ _id: 1, name: 1 })
        .toArray();

      cachedCategories = {};
      categories.forEach((cat) => {
        cachedCategories[cat._id.toString()] = cat.name;
      });

      cachedCategoriesTimestamp = now;
    }

    // Cache total count (but allow cache busting)
    if (!cachedTotalCount || now - cachedCountTimestamp > CACHE_COUNT_DURATION_MS || bustCache) {
      cachedTotalCount = await eventsCollection.countDocuments({});
      cachedCountTimestamp = now;
    }

    const total = cachedTotalCount;

    // Exclude only 'participants' (adjust if you have other large fields)
    const eventsCursor = eventsCollection.find({})
      .project({
        participants: 0,  // exclude participants array to reduce size
        // add more exclusions here if needed
      })
      .skip(skip)
      .limit(limit)
      .sort({ date: 1 });

    const events = await eventsCursor.toArray();

    // Add category name to each event
    const enhancedEvents = events.map((event) => ({
      ...event,
      _id: event._id.toString(),
      date: event.date ? event.date.toISOString() : null,
      category: cachedCategories[event.categoryId?.toString()] || "Uncategorized",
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
    console.error("Error in /api/eventsAll:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  } finally {
    if (client) await client.close();
  }
}
