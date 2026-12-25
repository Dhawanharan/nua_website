const { supabase, bucketName } = require('../config/supabase');

const GRAPH_API_VERSION = 'v21.0';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function isDryRunEnabled() {
  return process.env.SOCIAL_DRY_RUN === 'true';
}

async function publishToFacebook({ imageUrl, caption }) {
  const pageId = process.env.FB_PAGE_ID;
  const token = process.env.FB_PAGE_ACCESS_TOKEN;

  if (isDryRunEnabled() || !pageId || !token) {
    return {
      ok: true,
      dryRun: true,
      platform: 'facebook',
      externalId: `dry_fb_${Date.now()}`,
      message: 'Simulated Facebook Page publish (set FB_PAGE_ID & FB_PAGE_ACCESS_TOKEN for live posting).',
    };
  }

  const endpoint = imageUrl
    ? `https://graph.facebook.com/${GRAPH_API_VERSION}/${pageId}/photos`
    : `https://graph.facebook.com/${GRAPH_API_VERSION}/${pageId}/feed`;

  const body = imageUrl
    ? { url: imageUrl, caption, access_token: token }
    : { message: caption, access_token: token };

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();

  if (!res.ok || data.error) {
    throw new Error(data.error?.message || `Facebook API error (${res.status})`);
  }

  return {
    ok: true,
    dryRun: false,
    platform: 'facebook',
    externalId: data.post_id || data.id,
    message: 'Published to Facebook Page.',
  };
}

async function publishToInstagram({ imageUrl, caption }) {
  const igUserId = process.env.IG_USER_ID;
  const token = process.env.IG_ACCESS_TOKEN || process.env.FB_PAGE_ACCESS_TOKEN;

  if (!imageUrl) {
    throw new Error('Instagram requires an image URL.');
  }

  if (isDryRunEnabled() || !igUserId || !token) {
    return {
      ok: true,
      dryRun: true,
      platform: 'instagram',
      externalId: `dry_ig_${Date.now()}`,
      message: 'Simulated Instagram publish (set IG_USER_ID & IG_ACCESS_TOKEN for live posting).',
    };
  }

  // Step 1: Create media container
  const createRes = await fetch(
    `https://graph.facebook.com/${GRAPH_API_VERSION}/${igUserId}/media`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image_url: imageUrl, caption, access_token: token }),
    }
  );
  const createData = await createRes.json();
  if (!createRes.ok || createData.error || !createData.id) {
    throw new Error(createData.error?.message || 'Instagram media container creation failed.');
  }

  // Step 2: Publish media container
  const publishRes = await fetch(
    `https://graph.facebook.com/${GRAPH_API_VERSION}/${igUserId}/media_publish`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ creation_id: createData.id, access_token: token }),
    }
  );
  const publishData = await publishRes.json();
  if (!publishRes.ok || publishData.error) {
    throw new Error(publishData.error?.message || 'Instagram media publish failed.');
  }

  return {
    ok: true,
    dryRun: false,
    platform: 'instagram',
    externalId: publishData.id,
    message: 'Published to Instagram.',
  };
}

async function publishToLinkedIn({ imageUrl, caption }) {
  const authorUrn = process.env.LINKEDIN_AUTHOR_URN;
  const token = process.env.LINKEDIN_ACCESS_TOKEN;

  if (isDryRunEnabled() || !authorUrn || !token) {
    return {
      ok: true,
      dryRun: true,
      platform: 'linkedin',
      externalId: `dry_li_${Date.now()}`,
      message: 'Simulated LinkedIn publish (set LINKEDIN_AUTHOR_URN & LINKEDIN_ACCESS_TOKEN for live posting).',
    };
  }

  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
    'LinkedIn-Version': '202405',
    'X-Restli-Protocol-Version': '2.0.0',
  };

  let mediaAssetUrn = null;
  if (imageUrl) {
    // 1. Initialize image upload
    const initRes = await fetch('https://api.linkedin.com/rest/images?action=initializeUpload', {
      method: 'POST',
      headers,
      body: JSON.stringify({ initializeUploadRequest: { owner: authorUrn } }),
    });
    const initData = await initRes.json();
    const uploadUrl = initData?.value?.uploadUrl;
    mediaAssetUrn = initData?.value?.image;

    if (!initRes.ok || !uploadUrl || !mediaAssetUrn) {
      throw new Error(initData?.message || 'LinkedIn image upload initialization failed.');
    }

    // 2. Download image bytes from Supabase Storage and upload to LinkedIn
    const imgRes = await fetch(imageUrl);
    if (!imgRes.ok) {
      throw new Error('Failed to fetch image for LinkedIn upload.');
    }
    const imgBuffer = Buffer.from(await imgRes.arrayBuffer());
    const putRes = await fetch(uploadUrl, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: imgBuffer,
    });
    if (!putRes.ok) {
      throw new Error(`LinkedIn binary upload failed (${putRes.status}).`);
    }
  }

  // 3. Create post
  const postPayload = {
    author: authorUrn,
    commentary: caption,
    visibility: 'PUBLIC',
    distribution: {
      feedDistribution: 'MAIN_FEED',
      targetEntities: [],
      thirdPartyDistributionChannels: [],
    },
    lifecycleState: 'PUBLISHED',
    isReshareDisabledByAuthor: false,
  };

  if (mediaAssetUrn) {
    postPayload.content = { media: { id: mediaAssetUrn } };
  }

  const postRes = await fetch('https://api.linkedin.com/rest/posts', {
    method: 'POST',
    headers,
    body: JSON.stringify(postPayload),
  });

  if (!postRes.ok) {
    const errText = await postRes.text();
    throw new Error(`LinkedIn post failed (${postRes.status}): ${errText}`);
  }

  const postId = postRes.headers.get('x-restli-id') || `li_${Date.now()}`;
  return {
    ok: true,
    dryRun: false,
    platform: 'linkedin',
    externalId: postId,
    message: 'Published to LinkedIn.',
  };
}

const ADAPTERS = {
  facebook: publishToFacebook,
  instagram: publishToInstagram,
  linkedin: publishToLinkedIn,
};

/**
 * Dispatches a post to each requested platform concurrently and summarizes status.
 */
async function dispatchPostToPlatforms({ imageUrl, caption, platforms = [] }) {
  const results = {};
  let successCount = 0;

  await Promise.all(
    platforms.map(async (platform) => {
      const adapter = ADAPTERS[platform];
      if (!adapter) {
        results[platform] = { ok: false, error: `Unsupported platform: ${platform}` };
        return;
      }
      try {
        const res = await adapter({ imageUrl, caption });
        results[platform] = res;
        successCount += 1;
      } catch (err) {
        results[platform] = { ok: false, error: err.message };
      }
    })
  );

  let status = 'failed';
  if (successCount === platforms.length && successCount > 0) {
    status = 'published';
  } else if (successCount > 0) {
    status = 'partial';
  }

  return { status, publish_results: results };
}

/**
 * Deletes Supabase Storage images for posts published more than 7 days ago,
 * preserving the audit log (published_at, image_deleted_at, created_by, platforms, publish_results).
 */
async function cleanupExpiredSocialImages() {
  if (!supabase) return 0;

  const cutoffIso = new Date(Date.now() - SEVEN_DAYS_MS).toISOString();
  const { data: expiredPosts, error } = await supabase
    .from('social_posts')
    .select('id, image_path')
    .in('status', ['published', 'partial'])
    .lte('published_at', cutoffIso)
    .not('image_path', 'is', null)
    .is('image_deleted_at', null)
    .limit(25);

  if (error || !expiredPosts || expiredPosts.length === 0) {
    return 0;
  }

  let cleanedCount = 0;
  for (const post of expiredPosts) {
    try {
      if (post.image_path) {
        await supabase.storage.from(bucketName).remove([post.image_path]);
      }
      await supabase
        .from('social_posts')
        .update({
          image_url: null,
          image_deleted_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', post.id);
      cleanedCount += 1;
    } catch (err) {
      console.warn(`[Social Cleanup Warning] Post #${post.id}:`, err.message);
    }
  }

  return cleanedCount;
}

/**
 * Processes all due scheduled posts and cleans up >7-day-old published images.
 */
async function processDueScheduledPosts() {
  if (!supabase) {
    return { processed: 0, pendingScheduled: 0, cleanedImages: 0 };
  }

  const nowIso = new Date().toISOString();
  const { data: duePosts, error } = await supabase
    .from('social_posts')
    .select('*')
    .eq('status', 'scheduled')
    .lte('scheduled_at', nowIso)
    .order('scheduled_at', { ascending: true })
    .limit(10);

  let processed = 0;
  if (!error && duePosts && duePosts.length > 0) {
    for (const post of duePosts) {
      const { status, publish_results } = await dispatchPostToPlatforms({
        imageUrl: post.image_url,
        caption: post.caption,
        platforms: post.platforms || [],
      });

      await supabase
        .from('social_posts')
        .update({
          status,
          publish_results,
          published_at: status === 'published' || status === 'partial' ? new Date().toISOString() : null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', post.id);
      processed += 1;
    }
  }

  const { count: remaining } = await supabase
    .from('social_posts')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'scheduled');

  const cleanedImages = await cleanupExpiredSocialImages();

  return {
    processed,
    pendingScheduled: remaining || 0,
    cleanedImages,
  };
}

module.exports = {
  dispatchPostToPlatforms,
  cleanupExpiredSocialImages,
  processDueScheduledPosts,
};
