const { supabase } = require('../config/supabase');

/**
 * GET /api/events
 * Fetch all events (can filter by category query param: ?category=past or ?category=upcoming)
 */
const getEvents = async (req, res) => {
  try {
    const { category, page, limit } = req.query;

    if (!supabase) {
      return res.status(200).json({
        success: true,
        message: 'Supabase credentials not configured yet. Returning empty list.',
        data: [],
      });
    }

    let query = supabase
      .from('events')
      .select('id, title, description, date, location, image_url, category, created_at', {
        count: 'exact',
      })
      .order('id', { ascending: false });

    if (category) {
      query = query.eq('category', category);
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    if (!Number.isNaN(pageNum) || !Number.isNaN(limitNum)) {
      const safePage = Math.max(1, Number.isNaN(pageNum) ? 1 : pageNum);
      const safeLimit = Math.min(100, Math.max(1, Number.isNaN(limitNum) ? 20 : limitNum));
      const from = (safePage - 1) * safeLimit;
      query = query.range(from, from + safeLimit - 1);
    }

    const { data, error, count } = await query;

    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    res.set('Cache-Control', 'public, max-age=60');
    return res.status(200).json({
      success: true,
      count: data.length,
      total: count ?? data.length,
      data,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * POST /api/events
 * Create a new event
 */
const createEvent = async (req, res) => {
  try {
    if (!supabase) {
      return res.status(503).json({
        success: false,
        message: 'Supabase is not configured yet. Please configure backend/.env.',
      });
    }

    const { title, desc, description, date, location, image_url, category = 'past' } = req.body;
    const eventDesc = description ?? desc;

    if (!title || !eventDesc || !date) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, and date are required fields.',
      });
    }

    if (String(title).trim().length > 200 || String(eventDesc).trim().length > 5000) {
      return res.status(400).json({
        success: false,
        message: 'Title (max 200 chars) or description (max 5000 chars) exceeds allowed length.',
      });
    }

    if (!['past', 'upcoming'].includes(category)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category. Must be "past" or "upcoming".',
      });
    }

    const { data, error } = await supabase
      .from('events')
      .insert([
        {
          title: String(title).trim(),
          description: String(eventDesc).trim(),
          date: String(date).trim(),
          location: location ? String(location).trim().slice(0, 300) : '',
          image_url: image_url ? String(image_url).trim() : '',
          category,
        },
      ])
      .select()
      .single();

    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    return res.status(201).json({
      success: true,
      message: 'Event created successfully.',
      data,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * PUT /api/events/:id
 * Update an existing event
 */
const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!supabase) {
      return res.status(503).json({ success: false, message: 'Supabase not configured.' });
    }

    const { title, desc, description, date, location, image_url, category } = req.body;
    const updates = { updated_at: new Date().toISOString() };

    if (title !== undefined) {
      if (String(title).trim().length > 200) {
        return res.status(400).json({ success: false, message: 'Title exceeds 200 characters.' });
      }
      updates.title = String(title).trim();
    }
    const eventDesc = description !== undefined ? description : desc;
    if (eventDesc !== undefined) {
      if (String(eventDesc).trim().length > 5000) {
        return res.status(400).json({ success: false, message: 'Description exceeds 5000 characters.' });
      }
      updates.description = String(eventDesc).trim();
    }
    if (date !== undefined) updates.date = String(date).trim();
    if (location !== undefined) updates.location = String(location).trim().slice(0, 300);
    if (image_url !== undefined) updates.image_url = String(image_url).trim();
    if (category !== undefined) {
      if (!['past', 'upcoming'].includes(category)) {
        return res.status(400).json({ success: false, message: 'Invalid category.' });
      }
      updates.category = category;
    }

    const { data, error } = await supabase
      .from('events')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    return res.status(200).json({
      success: true,
      message: 'Event updated successfully.',
      data,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * DELETE /api/events/:id
 * Delete an event
 */
const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!supabase) {
      return res.status(503).json({ success: false, message: 'Supabase not configured.' });
    }

    const { error } = await supabase.from('events').delete().eq('id', id);

    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    return res.status(200).json({
      success: true,
      message: `Event #${id} deleted successfully.`,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
};
