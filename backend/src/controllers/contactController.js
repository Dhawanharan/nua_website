const { supabase } = require('../config/supabase');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/contact
 * Public inquiry submission with validation and Supabase persistence
 */
const submitContactMessage = async (req, res) => {
  try {
    const { name, email, message } = req.body || {};

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and message are required.',
      });
    }

    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanMessage = String(message).trim();

    if (cleanName.length < 2 || cleanName.length > 150) {
      return res.status(400).json({
        success: false,
        message: 'Name must be between 2 and 150 characters.',
      });
    }

    if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 200) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    if (cleanMessage.length < 5 || cleanMessage.length > 3000) {
      return res.status(400).json({
        success: false,
        message: 'Message must be between 5 and 3000 characters.',
      });
    }

    if (!supabase) {
      return res.status(201).json({
        success: true,
        message: 'Message received (offline/demo mode).',
      });
    }

    const { data, error } = await supabase
      .from('contact_messages')
      .insert([{ name: cleanName, email: cleanEmail, message: cleanMessage }])
      .select('id, created_at')
      .single();

    if (error) {
      console.error('[Contact Submit Error]', error);
      return res.status(500).json({
        success: false,
        message: 'Unable to save message right now. Please try emailing us directly.',
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Thank you! Your message has been received by the NUA Secretarial Panel.',
      data,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * GET /api/contact
 * Admin-only endpoint to view submitted inquiries
 */
const getContactMessages = async (req, res) => {
  try {
    if (!supabase) {
      return res.status(200).json({ success: true, count: 0, data: [] });
    }

    const { data, error } = await supabase
      .from('contact_messages')
      .select('id, name, email, message, created_at')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    return res.status(200).json({ success: true, count: data.length, data });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  submitContactMessage,
  getContactMessages,
};
