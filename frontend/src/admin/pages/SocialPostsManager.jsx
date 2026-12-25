import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Share2,
  Plus,
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  Clock,
  Trash2,
  RefreshCw,
  AlertTriangle,
  Calendar,
  User,
} from 'lucide-react';

const PLATFORMS = [
  { id: 'facebook', label: 'Facebook Page', short: 'FB', color: 'bg-blue-500/15 text-blue-300 border-blue-500/30' },
  { id: 'instagram', label: 'Instagram', short: 'IG', color: 'bg-pink-500/15 text-pink-300 border-pink-500/30' },
  { id: 'linkedin', label: 'LinkedIn', short: 'LI', color: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
];

const STATUS_BADGES = {
  published: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  partial: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  failed: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  scheduled: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  draft: 'bg-slate-700/60 text-slate-300 border-slate-600',
};

function isNonIgFriendlyImage(url = '') {
  if (!url) return false;
  const clean = url.split('?')[0].toLowerCase();
  return clean.endsWith('.webp') || clean.endsWith('.gif') || clean.endsWith('.svg');
}

export const SocialPostsManager = () => {
  const { token, apiBase } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [message, setMessage] = useState(null);

  // Composer Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [caption, setCaption] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePath, setImagePath] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState(['facebook', 'instagram', 'linkedin']);
  const [mode, setMode] = useState('publish'); // 'publish' | 'schedule' | 'draft'
  const [scheduledAt, setScheduledAt] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`${apiBase}/social-posts`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setPosts(data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch social posts:', err);
    } finally {
      setLoading(false);
    }
  }, [apiBase, token]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const showToast = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const resetComposer = () => {
    setCaption('');
    setImageUrl('');
    setImagePath('');
    setSelectedPlatforms(['facebook', 'instagram', 'linkedin']);
    setMode('publish');
    setScheduledAt('');
    setUploadError('');
  };

  const togglePlatform = (id) => {
    setSelectedPlatforms((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingImage(true);
    setUploadError('');
    try {
      const formData = new FormData();
      formData.append('photo', file);

      const res = await fetch(`${apiBase}/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Image upload failed');
      }
      setImageUrl(data.url);
      setImagePath(data.path || '');
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!caption.trim()) {
      showToast('error', 'Please enter a caption.');
      return;
    }
    if (selectedPlatforms.length === 0) {
      showToast('error', 'Select at least one social media platform.');
      return;
    }
    if (selectedPlatforms.includes('instagram') && !imageUrl) {
      showToast('error', 'Instagram requires an uploaded photo.');
      return;
    }
    if (mode === 'schedule' && !scheduledAt) {
      showToast('error', 'Please select a date and time to schedule.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${apiBase}/social-posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          caption: caption.trim(),
          image_url: imageUrl || null,
          image_path: imagePath || null,
          platforms: selectedPlatforms,
          mode,
          scheduled_at: mode === 'schedule' ? new Date(scheduledAt).toISOString() : null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to process social post');
      }
      showToast('success', data.message || 'Social post saved!');
      setModalOpen(false);
      resetComposer();
      fetchPosts();
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = async (id) => {
    try {
      const res = await fetch(`${apiBase}/social-posts/${id}/retry`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Retry failed');
      showToast('success', data.message);
      fetchPosts();
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this social post log entry?')) return;
    try {
      const res = await fetch(`${apiBase}/social-posts/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Delete failed');
      showToast('success', 'Post entry removed.');
      fetchPosts();
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const handleProcessScheduled = async () => {
    try {
      const res = await fetch(`${apiBase}/social-posts/process-scheduled`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Check failed');
      showToast(
        'success',
        `Scheduled check complete: ${data.processed} published, ${data.cleanedImages} old images cleaned.`
      );
      fetchPosts();
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const filteredPosts = posts.filter((p) => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'issues') return p.status === 'partial' || p.status === 'failed';
    return p.status === statusFilter;
  });

  const igFormatWarning =
    selectedPlatforms.includes('instagram') && isNonIgFriendlyImage(imageUrl);

  return (
    <div className="p-6 md:p-10 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Share2 className="w-6 h-6 text-emerald-400" />
            <span>Social Media Publisher</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Publish or schedule photos and captions to Facebook, Instagram, and LinkedIn. Images auto-clean 7 days after publish; audit logs remain.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleProcessScheduled}
            className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold px-3.5 py-2.5 rounded-xl text-xs transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Run Scheduled Check</span>
          </button>
          <button
            type="button"
            onClick={() => {
              resetComposer();
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-emerald-500/20 transition-all text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Create Social Post</span>
          </button>
        </div>
      </div>

      {/* Feedback Toast */}
      {message && (
        <div
          className={`p-4 rounded-xl border flex items-center gap-3 text-sm ${
            message.type === 'success'
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-900/60 border border-slate-800 rounded-2xl w-fit">
        {[
          { id: 'all', label: 'All Logs' },
          { id: 'published', label: 'Published' },
          { id: 'scheduled', label: 'Scheduled' },
          { id: 'issues', label: 'Partial / Failed' },
          { id: 'draft', label: 'Drafts' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setStatusFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              statusFilter === tab.id
                ? 'bg-emerald-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Posts & Audit Log List */}
      {loading ? (
        <div className="text-center py-16 text-slate-400 text-sm">Loading social posts...</div>
      ) : filteredPosts.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center text-slate-400">
          <Share2 className="w-10 h-10 mx-auto mb-3 text-slate-600" />
          <p className="font-semibold text-slate-200">No social posts found</p>
          <p className="text-xs mt-1">Click &ldquo;Create Social Post&rdquo; to publish or schedule across FB, IG, and LinkedIn.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredPosts.map((post) => (
            <div
              key={post.id}
              className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex gap-4">
                {post.image_url ? (
                  <img
                    src={post.image_url}
                    alt="Social post"
                    className="w-24 h-24 rounded-xl object-cover shrink-0 border border-slate-700"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center text-[10px] text-slate-400 text-center p-2 shrink-0">
                    {post.image_deleted_at ? 'Photo cleaned (7d)' : 'No Image'}
                  </div>
                )}

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full border ${
                        STATUS_BADGES[post.status] || STATUS_BADGES.draft
                      }`}
                    >
                      {post.status}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {(post.platforms || []).map((plat) => {
                        const meta = PLATFORMS.find((p) => p.id === plat);
                        const result = post.publish_results?.[plat];
                        return (
                          <span
                            key={plat}
                            title={result?.error || result?.message || plat}
                            className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                              meta?.color || 'bg-slate-800 text-slate-300 border-slate-700'
                            }`}
                          >
                            {meta?.short || plat}{' '}
                            {result ? (result.ok ? '✓' : '✗') : ''}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <p className="text-sm text-slate-200 line-clamp-3 whitespace-pre-line">
                    {post.caption}
                  </p>
                </div>
              </div>

              {/* Audit Metadata & Actions */}
              <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{post.created_by || 'Admin'}</span>
                  </span>
                  {post.published_at && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Published: {new Date(post.published_at).toLocaleString()}</span>
                    </span>
                  )}
                  {post.status === 'scheduled' && post.scheduled_at && (
                    <span className="inline-flex items-center gap-1 text-indigo-300">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Scheduled: {new Date(post.scheduled_at).toLocaleString()}</span>
                    </span>
                  )}
                  {post.image_deleted_at && (
                    <span className="text-amber-300/80">
                      Deleted: {new Date(post.image_deleted_at).toLocaleDateString()}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {(post.status === 'partial' || post.status === 'failed') && (
                    <button
                      type="button"
                      onClick={() => handleRetry(post.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-semibold transition-colors"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Retry Failed</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(post.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    aria-label="Delete post"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Composer Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h2 className="text-lg font-bold text-white">Create Social Media Post</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Target Platforms */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Target Platforms
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {PLATFORMS.map((p) => {
                    const active = selectedPlatforms.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => togglePlatform(p.id)}
                        className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                          active
                            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Photo Upload */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Post Photo (JPEG / PNG recommended for Instagram)
                </label>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white cursor-pointer">
                    <Upload className="w-4 h-4 text-emerald-400" />
                    <span>{uploadingImage ? 'Uploading...' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      className="hidden"
                      disabled={uploadingImage}
                    />
                  </label>
                  {imageUrl && (
                    <img
                      src={imageUrl}
                      alt="Preview"
                      className="w-12 h-12 rounded-lg object-cover border border-slate-700"
                    />
                  )}
                </div>
                {uploadError && <p className="text-xs text-rose-400 mt-1.5">{uploadError}</p>}

                {igFormatWarning && (
                  <div className="mt-2 p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Instagram Graph API works best with <strong>JPEG</strong> or <strong>PNG</strong> images. Please avoid WebP/GIF when publishing to Instagram.
                    </span>
                  </div>
                )}
              </div>

              {/* Caption */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="social-caption" className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Caption
                  </label>
                  <span className="text-[11px] text-slate-500">{caption.length} / 3000</span>
                </div>
                <textarea
                  id="social-caption"
                  rows={4}
                  required
                  maxLength={3000}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Write your announcement caption and hashtags..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                />
              </div>

              {/* Mode: Publish / Schedule / Draft */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Publishing Option
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'publish', label: 'Publish Now' },
                    { id: 'schedule', label: 'Schedule' },
                    { id: 'draft', label: 'Save Draft' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMode(m.id)}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                        mode === m.id
                          ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {mode === 'schedule' && (
                  <div className="mt-3">
                    <label htmlFor="social-schedule-at" className="block text-xs text-slate-400 mb-1">
                      Schedule Date & Time
                    </label>
                    <input
                      id="social-schedule-at"
                      type="datetime-local"
                      required
                      value={scheduledAt}
                      onChange={(e) => setScheduledAt(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    />
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || uploadingImage}
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow-lg disabled:opacity-50"
                >
                  {submitting
                    ? 'Processing...'
                    : mode === 'publish'
                    ? 'Publish Now'
                    : mode === 'schedule'
                    ? 'Schedule Post'
                    : 'Save Draft'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
