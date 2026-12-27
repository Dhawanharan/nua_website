const zlib = require('zlib');
const { supabase } = require('../config/supabase');

const VALID_DOC_TYPES = ['report', 'budget', 'proposal'];

function compressPayload(payloadObj) {
  const jsonStr = JSON.stringify(payloadObj || {});
  return zlib.gzipSync(Buffer.from(jsonStr, 'utf8')).toString('base64');
}

function decompressPayload(compressedStr) {
  if (!compressedStr) return {};
  try {
    const buf = Buffer.from(compressedStr, 'base64');
    const jsonStr = zlib.gunzipSync(buf).toString('utf8');
    return JSON.parse(jsonStr);
  } catch (err) {
    return {};
  }
}

/**
 * GET /api/documents?type=report|budget|proposal
 */
const getDocuments = async (req, res) => {
  try {
    if (!supabase) {
      return res.status(200).json({ success: true, count: 0, data: [] });
    }

    const { type } = req.query;
    let query = supabase
      .from('association_documents')
      .select('id, doc_type, title, doc_date, compressed_payload, created_by, created_at, updated_at')
      .order('updated_at', { ascending: false })
      .limit(100);

    if (type && VALID_DOC_TYPES.includes(type)) {
      query = query.eq('doc_type', type);
    }

    const { data, error } = await query;
    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    const formatted = (data || []).map((row) => ({
      id: row.id,
      doc_type: row.doc_type,
      title: row.title,
      doc_date: row.doc_date,
      payload: decompressPayload(row.compressed_payload),
      compressed_bytes: row.compressed_payload ? row.compressed_payload.length : 0,
      created_by: row.created_by,
      created_at: row.created_at,
      updated_at: row.updated_at,
    }));

    return res.status(200).json({ success: true, count: formatted.length, data: formatted });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * POST /api/documents
 */
const createDocument = async (req, res) => {
  try {
    const { doc_type, title, doc_date, payload = {} } = req.body || {};

    if (!VALID_DOC_TYPES.includes(doc_type)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid doc_type. Must be report, budget, or proposal.',
      });
    }

    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: 'Document title is required.' });
    }

    const cleanTitle = String(title).trim().slice(0, 200);
    const compressed = compressPayload(payload);

    if (!supabase) {
      return res.status(503).json({ success: false, message: 'Database is not configured.' });
    }

    const createdBy = req.user?.name || req.user?.email || 'Admin';

    const { data, error } = await supabase
      .from('association_documents')
      .insert([
        {
          doc_type,
          title: cleanTitle,
          doc_date: doc_date ? String(doc_date).trim().slice(0, 60) : '',
          compressed_payload: compressed,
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
      message: 'Document saved in compressed format.',
      data: {
        id: data.id,
        doc_type: data.doc_type,
        title: data.title,
        doc_date: data.doc_date,
        payload: decompressPayload(data.compressed_payload),
        compressed_bytes: compressed.length,
        created_by: data.created_by,
        created_at: data.created_at,
        updated_at: data.updated_at,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * PUT /api/documents/:id
 */
const updateDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, doc_date, payload } = req.body || {};

    if (!supabase) {
      return res.status(503).json({ success: false, message: 'Database is not configured.' });
    }

    const updates = { updated_at: new Date().toISOString() };
    if (title !== undefined) {
      if (!String(title).trim()) {
        return res.status(400).json({ success: false, message: 'Title cannot be empty.' });
      }
      updates.title = String(title).trim().slice(0, 200);
    }
    if (doc_date !== undefined) {
      updates.doc_date = String(doc_date).trim().slice(0, 60);
    }
    if (payload !== undefined) {
      updates.compressed_payload = compressPayload(payload);
    }

    const { data, error } = await supabase
      .from('association_documents')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    return res.status(200).json({
      success: true,
      message: 'Document updated.',
      data: {
        id: data.id,
        doc_type: data.doc_type,
        title: data.title,
        doc_date: data.doc_date,
        payload: decompressPayload(data.compressed_payload),
        compressed_bytes: data.compressed_payload ? data.compressed_payload.length : 0,
        created_by: data.created_by,
        created_at: data.created_at,
        updated_at: data.updated_at,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * DELETE /api/documents/:id
 */
const deleteDocument = async (req, res) => {
  try {
    const { id } = req.params;
    if (!supabase) {
      return res.status(503).json({ success: false, message: 'Database is not configured.' });
    }

    const { error } = await supabase.from('association_documents').delete().eq('id', id);
    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    return res.status(200).json({ success: true, message: 'Document deleted.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  compressPayload,
  decompressPayload,
  getDocuments,
  createDocument,
  updateDocument,
  deleteDocument,
};
