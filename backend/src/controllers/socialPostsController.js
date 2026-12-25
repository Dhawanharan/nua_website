const { supabase } = require('../config/supabase');
const {
  dispatchPostToPlatforms,
  cleanupExpiredSocialImages,
  processDueScheduledPosts,
} = require('../services/socialPublisher');

const VALID_PLATFORMS = ['facebook', 'instagram', 'linkedin'];
const VALID_MODES = ['publish', 'schedule', 'draft'];

/**
 * GET /api/social-posts
 * Admin-only: returns all posts and audit logs newest-first.
 */
const getSocialPosts = async (req, res) => {
  try {
    if (!supabase) {
      return res.status(200).json({ success: true, count: 0, data: [] });
    }

    // Opportunistically clean up expired (>7d) images in background
    cleanupExpiredSocialImages().catch(() => {});

    const { status } = req.query;
    let query = supabase
      .from('social_posts')
      .select(
        'id, caption, image_url, image_path, image_deleted_at, platforms, status, scheduled_at, published_at, publish_results, created_by, created_at, updated_at'
      )
      .order('created_at', { ascending: false })
      .limit(100);

    if (status && status !== 'all') {
      query = query.eq('status', status);
    }

    const { data, error } = await query;
    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    return res.status(200).json({ success: true, count: data.length, data });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * POST /api/social-posts
 * Create and immediately publish, schedule, or save as draft.
 */
const createSocialPost = async (req, res) => {
  try {
    const {
      caption,
      image_url,
      image_path,
      platforms = [],
      mode = 'publish',
      scheduled_at,
    } = req.body || {};

    if (!caption || !String(caption).trim()) {
      return res.status(400).json({ success: false, message: 'Caption is required.' });
    }

    const cleanCaption = String(caption).trim();
    if (cleanCaption.length > 3000) {
      return res.status(400).json({
        success: false,
        message: 'Caption must be 3000 characters or fewer.',
      });
    }

    if (!Array.isArray(platforms) || platforms.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Select at least one social media platform (Facebook, Instagram, or LinkedIn).',
      });
    }

    const validPlatforms = platforms.filter((p) => VALID_PLATFORMS.includes(p));
    if (validPlatforms.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid social media platform.' });
    }

    if (!VALID_MODES.includes(mode)) {
      return res.status(400).json({ success: false, message: 'Invalid action mode.' });
    }

    if (validPlatforms.includes('instagram') && !image_url) {
      return res.status(400).json({
        success: false,
        message: 'Instagram posts require an uploaded photo.',
      });
    }

    let scheduledIso = null;
    if (mode === 'schedule') {
      if (!scheduled_at || Number.isNaN(Date.parse(scheduled_at))) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid scheduled date and time.',
        });
      }
      scheduledIso = new Date(scheduled_at).toISOString();
    }

    if (!supabase) {
      return res.status(503).json({ success: false, message: 'Database is not configured.' });
    }

    // Trigger 7-day old image cleanup when creating/scheduling a new post
    cleanupExpiredSocialImages().catch(() => {});

    const createdBy = req.user?.name || req.user?.email || 'Admin';
    let initialStatus = mode === 'schedule' ? 'scheduled' : mode === 'draft' ? 'draft' : 'publishing';
    let publishResults = {};
    let publishedAt = null;

    if (mode === 'publish') {
      const dispatch = await dispatchPostToPlatforms({
        imageUrl: image_url || null,
        caption: cleanCaption,
        platforms: validPlatforms,
      });
      initialStatus = dispatch.status;
      publishResults = dispatch.publish_results;
      if (initialStatus === 'published' || initialStatus === 'partial') {
        publishedAt = new Date().toISOString();
      }
    }

    const { data, error } = await supabase
      .from('social_posts')
      .insert([
        {
          caption: cleanCaption,
          image_url: image_url || null,
          image_path: image_path || null,
          platforms: validPlatforms,
          status: initialStatus,
          scheduled_at: scheduledIso,
          published_at: publishedAt,
          publish_results: publishResults,
          created_by: createdBy,
        },
      ])
      .select()
      .single();

    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    return res.status(201).json({
      success: true,
      message:
        mode === 'publish'
          ? `Post processed (${initialStatus}).`
          : mode === 'schedule'
          ? 'Post scheduled successfully.'
          : 'Draft saved.',
      data,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * POST /api/social-posts/:id/retry
 * Retries publishing any failed platforms on a partial/failed post.
 */
const retrySocialPost = async (req, res) => {
  try {
    const { id } = req.params;
    if (!supabase) {
      return res.status(503).json({ success: false, message: 'Database not configured.' });
    }

    const { data: post, error: fetchErr } = await supabase
      .from('social_posts')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (fetchErr || !post) {
      return res.status(404).json({ success: false, message: 'Social post not found.' });
    }

    const existingResults = post.publish_results || {};
    const failedPlatforms = (post.platforms || []).filter(
      (p) => !existingResults[p] || !existingResults[p].ok
    );

    if (failedPlatforms.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'All platforms already succeeded.',
        data: post,
      });
    }

    const retryDispatch = await dispatchPostToPlatforms({
      imageUrl: post.image_url,
      caption: post.caption,
      platforms: failedPlatforms,
    });

    const mergedResults = { ...existingResults, ...retryDispatch.publish_results };
    const allSucceeded = (post.platforms || []).every((p) => mergedResults[p]?.ok);
    const anySucceeded = (post.platforms || []).some((p) => mergedResults[p]?.ok);
    const nextStatus = allSucceeded ? 'published' : anySucceeded ? 'partial' : 'failed';

    const { data: updated, error: updateErr } = await supabase
      .from('social_posts')
      .update({
        status: nextStatus,
        publish_results: mergedResults,
        published_at:
          post.published_at || (anySucceeded ? new Date().toISOString() : null),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (updateErr) {
      return res.status(500).json({ success: false, message: updateErr.message });
    }

    return res.status(200).json({
      success: true,
      message: `Retry completed (${nextStatus}).`,
      data: updated,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * POST /api/social-posts/process-scheduled
 * Protected by CRON_SECRET header or admin JWT.
 */
const processScheduledHandler = async (req, res) => {
  try {
    const result = await processDueScheduledPosts();
    return res.status(200).json({ success: true, ...result });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * DELETE /api/social-posts/:id
 */
const deleteSocialPost = async (req, res) => {
  try {
    const { id } = req.params;
    if (!supabase) {
      return res.status(503).json({ success: false, message: 'Database not configured.' });
    }

    const { error } = await supabase.from('social_posts').delete().eq('id', id);
    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    return res.status(200).json({ success: true, message: 'Social post deleted.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getSocialPosts,
  createSocialPost,
  retrySocialPost,
  processScheduledHandler,
  deleteSocialPost,
};
