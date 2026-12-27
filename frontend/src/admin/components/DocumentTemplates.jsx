import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import nuaLogo from '../../assets/logo.png';
import {
  FileText,
  Calculator,
  Lightbulb,
  Plus,
  Download,
  Edit2,
  Trash2,
  X,
  Save,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

const DOC_TABS = [
  { id: 'report', label: 'Reports', buttonLabel: '+ Report', icon: FileText },
  { id: 'budget', label: 'Budgets', buttonLabel: '+ Budget', icon: Calculator },
  { id: 'proposal', label: 'Proposals', buttonLabel: '+ Proposal', icon: Lightbulb },
];

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getInitialPayload(docType, userName = '') {
  if (docType === 'budget') {
    return {
      eventName: '',
      preparedBy: userName,
      items: [{ description: '', qty: 1, unitCost: 0 }],
      notes: '',
    };
  }
  if (docType === 'proposal') {
    return {
      projectName: '',
      venue: '',
      preparedBy: userName,
      objectives: '',
      activities: '',
      estimatedBudget: '',
      expectedImpact: '',
    };
  }
  return {
    eventName: '',
    time: '',
    venue: '',
    preparedBy: userName,
    participants: '',
    body: '',
    outcomes: '',
  };
}

function calculateBudgetTotal(items = []) {
  return items.reduce((sum, item) => {
    const qty = Number(item.qty) || 0;
    const cost = Number(item.unitCost) || 0;
    return sum + qty * cost;
  }, 0);
}

function openPrintablePdf(doc) {
  const win = window.open('', '_blank', 'width=900,height=750');
  if (!win) {
    alert('Please allow pop-ups to download/save the PDF.');
    return;
  }

  const p = doc.payload || {};
  let bodyHtml = '';

  if (doc.doc_type === 'report') {
    bodyHtml = `
      <table class="meta">
        <tr><th>Event / Meeting</th><td>${escapeHtml(p.eventName || '—')}</td><th>Date</th><td>${escapeHtml(doc.doc_date || '—')}</td></tr>
        <tr><th>Time</th><td>${escapeHtml(p.time || '—')}</td><th>Venue</th><td>${escapeHtml(p.venue || '—')}</td></tr>
        <tr><th>Prepared By</th><td>${escapeHtml(p.preparedBy || doc.created_by || '—')}</td><th>Participants</th><td>${escapeHtml(p.participants || '—')}</td></tr>
      </table>
      <h3>Report Summary</h3>
      <div class="box">${escapeHtml(p.body || '').replace(/\n/g, '<br/>')}</div>
      ${p.outcomes ? `<h3>Key Outcomes</h3><div class="box">${escapeHtml(p.outcomes).replace(/\n/g, '<br/>')}</div>` : ''}
    `;
  } else if (doc.doc_type === 'budget') {
    const items = Array.isArray(p.items) ? p.items : [];
    const total = calculateBudgetTotal(items);
    const rows = items
      .map((item, i) => {
        const qty = Number(item.qty) || 0;
        const unit = Number(item.unitCost) || 0;
        return `<tr>
          <td>${i + 1}</td>
          <td>${escapeHtml(item.description || '—')}</td>
          <td style="text-align:right">${qty}</td>
          <td style="text-align:right">LKR ${unit.toLocaleString()}</td>
          <td style="text-align:right"><strong>LKR ${(qty * unit).toLocaleString()}</strong></td>
        </tr>`;
      })
      .join('');

    bodyHtml = `
      <table class="meta">
        <tr><th>Event / Project</th><td>${escapeHtml(p.eventName || '—')}</td><th>Date</th><td>${escapeHtml(doc.doc_date || '—')}</td></tr>
        <tr><th>Prepared By</th><td colspan="3">${escapeHtml(p.preparedBy || doc.created_by || '—')}</td></tr>
      </table>
      <h3>Budget Breakdown</h3>
      <table class="items">
        <thead><tr><th>#</th><th>Item Description</th><th style="text-align:right">Qty</th><th style="text-align:right">Unit Cost</th><th style="text-align:right">Subtotal</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr><td colspan="4" style="text-align:right"><strong>Total Estimated Budget</strong></td><td style="text-align:right"><strong>LKR ${total.toLocaleString()}</strong></td></tr></tfoot>
      </table>
      ${p.notes ? `<h3>Notes</h3><div class="box">${escapeHtml(p.notes).replace(/\n/g, '<br/>')}</div>` : ''}
    `;
  } else {
    bodyHtml = `
      <table class="meta">
        <tr><th>Project Name</th><td>${escapeHtml(p.projectName || '—')}</td><th>Date</th><td>${escapeHtml(doc.doc_date || '—')}</td></tr>
        <tr><th>Target Area / Venue</th><td>${escapeHtml(p.venue || '—')}</td><th>Estimated Budget</th><td>${escapeHtml(p.estimatedBudget ? `LKR ${p.estimatedBudget}` : '—')}</td></tr>
        <tr><th>Prepared By</th><td colspan="3">${escapeHtml(p.preparedBy || doc.created_by || '—')}</td></tr>
      </table>
      <h3>Objectives</h3>
      <div class="box">${escapeHtml(p.objectives || '').replace(/\n/g, '<br/>')}</div>
      <h3>Proposed Activities</h3>
      <div class="box">${escapeHtml(p.activities || '').replace(/\n/g, '<br/>')}</div>
      ${p.expectedImpact ? `<h3>Expected Impact</h3><div class="box">${escapeHtml(p.expectedImpact).replace(/\n/g, '<br/>')}</div>` : ''}
    `;
  }

  win.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>${escapeHtml(doc.title)} - NUA</title>
  <style>
    body { font-family: Arial, sans-serif; color: #1c1917; margin: 32px; line-height: 1.5; }
    .header { display: flex; align-items: center; gap: 16px; border-bottom: 3px solid #064e3b; padding-bottom: 14px; margin-bottom: 24px; }
    .header img { width: 52px; height: 52px; object-fit: contain; }
    .org { font-size: 18px; font-weight: 800; color: #064e3b; margin: 0; }
    .sub { font-size: 11px; color: #57534e; letter-spacing: 1px; text-transform: uppercase; margin: 2px 0 0; }
    .doc-type { display: inline-block; background: #ecfdf5; color: #065f46; font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 3px 10px; border-radius: 99px; border: 1px solid #a7f3d0; }
    h1 { font-size: 22px; margin: 10px 0 18px; color: #022c22; }
    h3 { font-size: 13px; text-transform: uppercase; color: #064e3b; margin: 20px 0 8px; letter-spacing: 0.5px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 13px; }
    th, td { border: 1px solid #d6d3d1; padding: 8px 10px; text-align: left; }
    table.meta th { background: #f5f5f4; width: 18%; color: #44403c; }
    table.items th { background: #064e3b; color: #ffffff; }
    table.items tfoot td { background: #ecfdf5; font-size: 14px; }
    .box { border: 1px solid #e7e5e4; background: #fafaf9; padding: 12px 14px; border-radius: 8px; font-size: 13px; min-height: 40px; }
    .footer { margin-top: 40px; padding-top: 12px; border-top: 1px solid #e7e5e4; font-size: 11px; color: #78716c; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <div class="header">
    <img src="${nuaLogo}" alt="NUA" />
    <div>
      <p class="org">Nuwara Eliya Undergraduate Association (NUA)</p>
      <p class="sub">Learn. Understand.. Teach... • Official Document</p>
    </div>
  </div>
  <span class="doc-type">${escapeHtml(doc.doc_type)}</span>
  <h1>${escapeHtml(doc.title)}</h1>
  ${bodyHtml}
  <div class="footer">
    <span>Generated via NUA Admin Portal</span>
    <span>Printed: ${new Date().toLocaleDateString()}</span>
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
  win.document.close();
}

export const DocumentTemplates = () => {
  const { token, apiBase, user } = useAuth();
  const [activeTab, setActiveTab] = useState('report');
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  // Editor Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState(null);
  const [title, setTitle] = useState('');
  const [docDate, setDocDate] = useState('');
  const [payload, setPayload] = useState(getInitialPayload('report', user?.name || ''));
  const [saving, setSaving] = useState(false);

  const fetchDocuments = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`${apiBase}/documents`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setDocs(data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch documents:', err);
    } finally {
      setLoading(false);
    }
  }, [apiBase, token]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const showToast = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  const openNewModal = () => {
    setEditingDoc(null);
    setTitle('');
    setDocDate(new Date().toISOString().split('T')[0]);
    setPayload(getInitialPayload(activeTab, user?.name || ''));
    setModalOpen(true);
  };

  const openEditModal = (doc) => {
    setEditingDoc(doc);
    setTitle(doc.title || '');
    setDocDate(doc.doc_date || '');
    setPayload({ ...getInitialPayload(doc.doc_type, user?.name || ''), ...(doc.payload || {}) });
    setModalOpen(true);
  };

  const handleSave = async (e, downloadAfter = false) => {
    if (e) e.preventDefault();
    if (!title.trim()) {
      showToast('error', 'Document title is required.');
      return;
    }

    const docType = editingDoc ? editingDoc.doc_type : activeTab;
    setSaving(true);
    try {
      const url = editingDoc ? `${apiBase}/documents/${editingDoc.id}` : `${apiBase}/documents`;
      const method = editingDoc ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doc_type: docType,
          title: title.trim(),
          doc_date: docDate,
          payload,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to save document');
      }

      showToast('success', data.message || 'Document saved.');
      setModalOpen(false);
      fetchDocuments();

      if (downloadAfter) {
        openPrintablePdf(data.data || { doc_type: docType, title, doc_date: docDate, payload });
      }
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this saved document?')) return;
    try {
      const res = await fetch(`${apiBase}/documents/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Delete failed');
      showToast('success', 'Document deleted.');
      fetchDocuments();
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const addBudgetRow = () => {
    setPayload((prev) => ({
      ...prev,
      items: [...(prev.items || []), { description: '', qty: 1, unitCost: 0 }],
    }));
  };

  const updateBudgetRow = (idx, field, value) => {
    setPayload((prev) => ({
      ...prev,
      items: (prev.items || []).map((row, i) => (i === idx ? { ...row, [field]: value } : row)),
    }));
  };

  const removeBudgetRow = (idx) => {
    setPayload((prev) => ({
      ...prev,
      items: (prev.items || []).filter((_, i) => i !== idx),
    }));
  };

  const currentTabMeta = DOC_TABS.find((t) => t.id === activeTab) || DOC_TABS[0];
  const filteredDocs = docs.filter((d) => d.doc_type === activeTab);
  const activeModalType = editingDoc ? editingDoc.doc_type : activeTab;

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
      {/* Header Row with Tabs & Context Create Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          {DOC_TABS.map((tab) => {
            const Icon = tab.icon;
            const count = docs.filter((d) => d.doc_type === tab.id).length;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  active
                    ? 'bg-emerald-500 text-slate-950 shadow-md'
                    : 'bg-slate-950/70 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    active ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={openNewModal}
          className="inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-emerald-500/20 transition-all text-xs sm:text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>{currentTabMeta.buttonLabel.replace('+ ', '')}</span>
        </button>
      </div>

      {/* Toast */}
      {message && (
        <div
          className={`p-3.5 rounded-xl border flex items-center gap-2.5 text-xs sm:text-sm ${
            message.type === 'success'
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Saved Documents List */}
      {loading ? (
        <div className="text-center py-10 text-slate-400 text-sm">Loading saved templates...</div>
      ) : filteredDocs.length === 0 ? (
        <div className="text-center py-12 bg-slate-950/40 rounded-2xl border border-dashed border-slate-800 text-slate-400">
          <currentTabMeta.icon className="w-9 h-9 mx-auto mb-2.5 opacity-40 text-emerald-400" />
          <p className="text-sm font-semibold text-slate-200">
            No {currentTabMeta.label.toLowerCase()} created yet
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Click &ldquo;{currentTabMeta.buttonLabel}&rdquo; to fill in the template, save compressed, and download PDF.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-800/80">
          {filteredDocs.map((doc) => (
            <div key={doc.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <h3 className="font-bold text-sm text-white truncate">{doc.title}</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {doc.doc_date || 'No date'} • By {doc.created_by || 'Admin'} •{' '}
                  <span className="text-emerald-400/80">
                    Compressed ({doc.compressed_bytes || 0} B)
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openPrintablePdf(doc)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => openEditModal(doc)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(doc.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                  aria-label="Delete document"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Template Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h2 className="text-lg font-bold text-white capitalize">
                {editingDoc ? `Edit ${activeModalType}` : `Create ${activeModalType}`}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={(e) => handleSave(e, false)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="doc-title" className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Title *
                  </label>
                  <input
                    id="doc-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={`Enter ${activeModalType} title`}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                  />
                </div>
                <div>
                  <label htmlFor="doc-date" className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Date
                  </label>
                  <input
                    id="doc-date"
                    type="date"
                    value={docDate}
                    onChange={(e) => setDocDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                  />
                </div>
              </div>

              {/* REPORT FIELDS */}
              {activeModalType === 'report' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Event / Meeting</label>
                      <input
                        type="text"
                        value={payload.eventName || ''}
                        onChange={(e) => setPayload({ ...payload, eventName: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Time</label>
                      <input
                        type="text"
                        placeholder="e.g. 9:00 AM - 1:00 PM"
                        value={payload.time || ''}
                        onChange={(e) => setPayload({ ...payload, time: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Venue</label>
                      <input
                        type="text"
                        value={payload.venue || ''}
                        onChange={(e) => setPayload({ ...payload, venue: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Prepared By</label>
                      <input
                        type="text"
                        value={payload.preparedBy || ''}
                        onChange={(e) => setPayload({ ...payload, preparedBy: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Participants / Attendance</label>
                      <input
                        type="text"
                        placeholder="e.g. 120 O/L Students"
                        value={payload.participants || ''}
                        onChange={(e) => setPayload({ ...payload, participants: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Report Body</label>
                    <textarea
                      rows={5}
                      value={payload.body || ''}
                      onChange={(e) => setPayload({ ...payload, body: e.target.value })}
                      placeholder="Paste or write the report details..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Key Outcomes</label>
                    <textarea
                      rows={2}
                      value={payload.outcomes || ''}
                      onChange={(e) => setPayload({ ...payload, outcomes: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white"
                    />
                  </div>
                </>
              )}

              {/* BUDGET FIELDS */}
              {activeModalType === 'budget' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Event / Project Name</label>
                      <input
                        type="text"
                        value={payload.eventName || ''}
                        onChange={(e) => setPayload({ ...payload, eventName: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Prepared By</label>
                      <input
                        type="text"
                        value={payload.preparedBy || ''}
                        onChange={(e) => setPayload({ ...payload, preparedBy: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Line Items (LKR)
                      </label>
                      <button
                        type="button"
                        onClick={addBudgetRow}
                        className="text-xs font-bold text-emerald-400 hover:text-emerald-300"
                      >
                        + Add Row
                      </button>
                    </div>

                    {(payload.items || []).map((row, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                        <input
                          type="text"
                          placeholder="Item description"
                          value={row.description}
                          onChange={(e) => updateBudgetRow(idx, 'description', e.target.value)}
                          className="col-span-6 bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white"
                        />
                        <input
                          type="number"
                          min="1"
                          placeholder="Qty"
                          value={row.qty}
                          onChange={(e) => updateBudgetRow(idx, 'qty', e.target.value)}
                          className="col-span-2 bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white"
                        />
                        <input
                          type="number"
                          min="0"
                          placeholder="Unit LKR"
                          value={row.unitCost}
                          onChange={(e) => updateBudgetRow(idx, 'unitCost', e.target.value)}
                          className="col-span-3 bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={() => removeBudgetRow(idx)}
                          className="col-span-1 text-slate-500 hover:text-rose-400 flex justify-center"
                          aria-label="Remove item"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}

                    <div className="text-right text-sm font-bold text-emerald-400 pt-2">
                      Total: LKR {calculateBudgetTotal(payload.items).toLocaleString()}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Notes</label>
                    <textarea
                      rows={2}
                      value={payload.notes || ''}
                      onChange={(e) => setPayload({ ...payload, notes: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white"
                    />
                  </div>
                </>
              )}

              {/* PROPOSAL FIELDS */}
              {activeModalType === 'proposal' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Project Name</label>
                      <input
                        type="text"
                        value={payload.projectName || ''}
                        onChange={(e) => setPayload({ ...payload, projectName: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Target Area / Venue</label>
                      <input
                        type="text"
                        value={payload.venue || ''}
                        onChange={(e) => setPayload({ ...payload, venue: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Prepared By</label>
                      <input
                        type="text"
                        value={payload.preparedBy || ''}
                        onChange={(e) => setPayload({ ...payload, preparedBy: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Estimated Budget (LKR)</label>
                      <input
                        type="text"
                        placeholder="e.g. 50,000"
                        value={payload.estimatedBudget || ''}
                        onChange={(e) => setPayload({ ...payload, estimatedBudget: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Objectives</label>
                    <textarea
                      rows={3}
                      value={payload.objectives || ''}
                      onChange={(e) => setPayload({ ...payload, objectives: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Proposed Activities</label>
                    <textarea
                      rows={3}
                      value={payload.activities || ''}
                      onChange={(e) => setPayload({ ...payload, activities: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Expected Impact</label>
                    <textarea
                      rows={2}
                      value={payload.expectedImpact || ''}
                      onChange={(e) => setPayload({ ...payload, expectedImpact: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white"
                    />
                  </div>
                </>
              )}

              <div className="pt-4 border-t border-slate-800 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? 'Saving...' : 'Save'}</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave(null, true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow-lg disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Save & Download PDF</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
