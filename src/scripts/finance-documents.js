/**
 * Rayan Group — Operations & Contracts Document Modules
 * 1. WORK COMPLETION CERTIFICATE (شهادة اتمام العمل)
 * 2. Material Delivery Note (إذن تسليم مواد)
 * 3. Subcontractor Undertaking Letter (خطاب تعهد مقاول من الباطن)
 * 4. Corporate Official Letter (Editable Letterhead / Latter Editable)
 * 5. Commercial Proposal / Quotation (4-page editable format)
 */

import { buildQuotationSeed, getNextQuotationNumber, DEFAULT_CONTRACT_CLAUSES, QUOTATION_PREFIX } from './quotation-seed.js';

export function registerDocumentModules(FinanceApp) {
  const proto = FinanceApp.prototype;

  const escapeHtml = (str) => {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };
  proto.escapeHtml = escapeHtml;

  const getNextSequenceNumber = (items, fields, minBase) => {
    let maxNum = minBase;
    (Array.isArray(items) ? items : []).forEach(item => {
      if (!item) return;
      for (const f of fields) {
        const val = String(item[f] || '').trim();
        const m = val.match(/(\d+)\s*$/);
        if (m) {
          const n = parseInt(m[1], 10);
          if (Number.isFinite(n) && n > maxNum) maxNum = n;
          break;
        }
      }
    });
    return maxNum + 1;
  };

  // ==========================================================================
  // CUSTOM MODAL CONTROLS (SHOW & CLOSE MODAL DIALOGS)
  // ==========================================================================
  proto.getModalContainer = function () {
    let container = document.getElementById('fin-modal-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'fin-modal-container';
      document.body.appendChild(container);
    }
    return container;
  };

  proto.ensureDocumentSeedData = function () {
    if (!this.db) this.db = {};
    if (!Array.isArray(this.db.work_completion_certificates)) {
      this.db.work_completion_certificates = [];
    }
    if (!Array.isArray(this.db.delivery_notes)) {
      this.db.delivery_notes = [];
    }
    if (!Array.isArray(this.db.undertaking_letters)) {
      this.db.undertaking_letters = [];
    }
    if (!Array.isArray(this.db.custom_letters)) {
      this.db.custom_letters = [];
    }
  };

  proto.showCustomModal = function (html) {
    const container = this.getModalContainer();
    container.innerHTML = html;
    document.body.classList.add('fin-doc-open');
  };

  proto.closeCustomModal = function (id) {
    if (id) {
      this.closeModal(id);
    } else {
      const container = document.getElementById('fin-modal-container');
      if (container) container.innerHTML = '';
      document.body.classList.remove('fin-doc-open');
    }
  };

  // ==========================================================================
  // 1. WORK COMPLETION CERTIFICATES (شهادة اتمام العمل)
  // ==========================================================================
  proto.renderWorkCompletionRows = function (certs, query = '') {
    if (!certs || !certs.length) {
      return `
        <tr>
          <td colspan="9" style="text-align:center; padding:2.5rem 1rem; color:#94a3b8;">
            <div style="font-size:1.8rem; margin-bottom:0.5rem;">📜</div>
            <div style="font-weight:700; font-size:1rem; color:#f8fafc;">No Work Completion Certificates found ${query ? `matching "${query.replace(/</g, '&lt;').replace(/>/g, '&gt;')}"` : ''}</div>
            <div style="font-size:0.8rem; margin-top:0.25rem;">Click "+ Create Completion Certificate" to issue a certified completion handover.</div>
          </td>
        </tr>
      `;
    }

    return certs.map((c, idx) => {
      const isApp = (c.status || '').toLowerCase() === 'approved';
      const hasSigned = Boolean(c.signed_document_url || c.signed_document_base64);
      return `
        <tr style="border-bottom:1px solid rgba(255,255,255,0.06); transition:background 0.15s ease;">
          <td style="text-align:center; font-weight:700; color:#64748b; white-space:nowrap; width:45px; font-size:0.82rem;">${idx + 1}</td>
          <td style="white-space:nowrap !important; min-width:185px;" class="fin-inv-number-cell">
            <div style="display:flex; align-items:center; gap:6px; cursor:pointer;" onclick="window.finApp.openWorkCompletionPrintModal('${c.id}')" title="View Official Certificate">
              <span style="font-size:1rem;">📜</span>
              <span style="font-weight:800; color:#38bdf8; font-size:0.88rem; letter-spacing:0.01em;">${c.cert_no || c.reference_no}</span>
            </div>
            ${c.subcontract_agreement ? `
              <div style="margin-top:3px; display:inline-flex; align-items:center; gap:4px; font-size:0.70rem; color:#94a3b8; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.08); padding:1px 6px; border-radius:4px;">
                <span style="color:#64748b; font-weight:600;">Agr:</span>
                <span style="color:#cbd5e1; font-weight:700;">${c.subcontract_agreement}</span>
              </div>
            ` : ''}
          </td>
          <td style="white-space:nowrap !important; min-width:125px;">
            <div style="font-weight:700; color:#f1f5f9; font-size:0.84rem;">${this.formatDate(c.date || c.created_at)}</div>
            ${c.time ? `<div style="font-size:0.72rem; color:#94a3b8; margin-top:2px; font-weight:500;">🕒 ${c.time}</div>` : ''}
          </td>
          <td style="white-space:nowrap; min-width:220px;">
            <div style="font-weight:800; color:#ffffff; font-size:0.88rem; letter-spacing:0.01em;">${c.client_name || 'Client'}</div>
            ${c.contact_person ? `<div style="font-size:0.72rem; color:#38bdf8; font-weight:600; margin-top:2px;">👤 Attn: ${c.contact_person}</div>` : ''}
          </td>
          <td style="white-space:nowrap; color:#e2e8f0; font-size:0.82rem; font-weight:600; min-width:190px;">
            ${c.main_client || '—'}
          </td>
          <td style="white-space:nowrap; min-width:190px;">
            <div style="color:#f8fafc; font-weight:700; font-size:0.84rem; display:flex; align-items:flex-start; gap:4px;">
              <span style="color:#38bdf8; font-size:0.8rem; margin-top:1px;">📍</span>
              <span>${c.project_name || 'Al Foah Mall Alain'}</span>
            </div>
          </td>
          <td style="color:#cbd5e1; font-size:0.80rem; line-height:1.45; min-width:220px; max-width:320px; white-space:normal;">
            ${c.scope_description || 'Scope of works executed according to PO'}
          </td>
          <td style="text-align:center; white-space:nowrap; min-width:125px;">
            <div style="display:flex; flex-direction:column; align-items:center; gap:4px;">
              <span style="background:rgba(16,185,129,0.16); border:1px solid rgba(16,185,129,0.45); color:#34d399; font-weight:700; font-size:0.74rem; padding:3px 10px; border-radius:12px; display:inline-flex; align-items:center; gap:5px; letter-spacing:0.02em;">
                <span style="display:inline-block; width:6px; height:6px; border-radius:50%; background:#10b981; box-shadow:0 0 6px #10b981;"></span>
                ${c.status || 'Approved'}
              </span>
              ${hasSigned ? `
                <span style="background:rgba(56,189,248,0.14); border:1px solid rgba(56,189,248,0.38); color:#38bdf8; font-weight:700; font-size:0.68rem; padding:2px 7px; border-radius:10px; display:inline-flex; align-items:center; gap:3px;" title="Client signed & stamped certificate attached">
                  📎 Client Signed
                </span>
              ` : `
                <span style="color:#64748b; font-size:0.67rem; font-weight:500;">Pending Sign Copy</span>
              `}
            </div>
          </td>
          <td style="text-align:right; white-space:nowrap !important; min-width:275px;">
            <div style="display:inline-flex; align-items:center; gap:6px; justify-content:flex-end;">
              <button type="button" class="fin-btn-row-action" style="color:#00e5d2; font-weight:700; background:rgba(0,229,210,0.1); border:1px solid rgba(0,229,210,0.3); border-radius:6px; padding:4px 9px; font-size:0.74rem; display:inline-flex; align-items:center; gap:4px;" onclick="window.finApp.openWorkCompletionPrintModal('${c.id}')" title="Print &amp; View Official Document">
                <span>🖨️</span><span>Print / View</span>
              </button>
              ${hasSigned ? `
                <button type="button" class="fin-btn-row-action" style="color:#34d399; font-weight:700; background:rgba(16,185,129,0.16); border:1px solid rgba(16,185,129,0.45); border-radius:6px; padding:4px 9px; font-size:0.74rem; display:inline-flex; align-items:center; gap:4px;" onclick="window.finApp.openSignedWorkCompletionModal('${c.id}')" title="View or Download Signed Certificate from Client">
                  <span>📎</span><span>Signed Copy</span>
                </button>
              ` : `
                <button type="button" class="fin-btn-row-action" style="color:#38bdf8; font-weight:600; background:rgba(56,189,248,0.1); border:1px solid rgba(56,189,248,0.3); border-radius:6px; padding:4px 9px; font-size:0.74rem; display:inline-flex; align-items:center; gap:4px;" onclick="window.finApp.openSignedWorkCompletionModal('${c.id}')" title="Attach Client-Signed Certificate (PDF / Image)">
                  <span>📎</span><span>Attach Signed</span>
                </button>
              `}
              <button type="button" class="fin-btn-row-action" style="color:#f59e0b; font-weight:700; background:rgba(245,158,11,0.1); border:1px solid rgba(245,158,11,0.3); border-radius:6px; padding:4px 8px; font-size:0.74rem; display:inline-flex; align-items:center; gap:4px;" onclick="window.finApp.openWorkCompletionModal('${c.id}')" title="Edit Certificate Details">
                <span>✏️</span><span>Edit</span>
              </button>
              <button type="button" class="fin-btn-row-action" style="color:#ef4444; background:rgba(239,68,68,0.08); border:1px solid rgba(239,68,68,0.25); border-radius:6px; padding:4px 8px; font-size:0.74rem;" onclick="window.finApp.deleteWorkCompletion('${c.id}')" title="Delete Certificate">
                <span>🗑️</span>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  };

  proto.renderWorkCompletionTab = function (root) {
    const certs = this.db?.work_completion_certificates || [];
    this.wccSearchQuery = this.wccSearchQuery || '';
    this.wccFilterStatus = this.wccFilterStatus || 'all';
    this.wccSort = this.wccSort || 'serial-desc';

    const approvedCount = certs.filter(c => (c.status || '').toLowerCase() === 'approved').length;
    const pendingCount = certs.filter(c => (c.status || '').toLowerCase() === 'pending').length;

    const html = `
      <div class="fin-tab-pane active" id="pane-work-completion">
        <div class="fin-panel-card" style="margin-bottom:1.5rem;">
          <div class="fin-panel-header" style="flex-wrap:wrap; gap:1rem; align-items:flex-start;">
            <div>
              <h2 class="fin-panel-title" style="font-size:1.35rem; display:flex; align-items:center; gap:0.6rem;">
                <span>📜</span>
                <span>Work Completion Certificates</span>
                <span class="fin-badge fin-badge-issued" style="font-size:0.75rem;">${certs.length} Total</span>
              </h2>
              <p style="color:#94a3b8; font-size:0.82rem; margin-top:0.25rem;">
                Official client handover sign-offs, subcontract execution certifications, and project completion certificates with dual-authorization stamps.
              </p>
            </div>
            <div class="fin-panel-actions" style="display:flex; gap:0.6rem; align-items:center; flex-wrap:wrap;">
              <button type="button" class="fin-btn-quick" style="border-color:rgba(255,255,255,0.2); color:#cbd5e1;" onclick="window.finApp.refreshDatabaseAndRender()">
                🔄 Sync &amp; Refresh
              </button>
              <button type="button" class="fin-btn-quick" style="border-color:#10b981; color:#10b981;" onclick="window.finApp.openWorkCompletionPrintModal()">
                📜 Sample Certificate
              </button>
              <button type="button" class="fin-btn-quick primary" onclick="window.finApp.openWorkCompletionModal()">
                + Create Completion Certificate
              </button>
              <button type="button" class="fin-btn-quick" style="border-color:#38bdf8; color:#38bdf8;" onclick="window.finApp.exportWorkCompletionCSV()">
                📥 Export CSV
              </button>
            </div>
          </div>

          <!-- Summary Stats -->
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:1rem; margin-top:1.25rem; margin-bottom:1.25rem;">
            <div style="background:rgba(15,23,42,0.6); border:1px solid rgba(255,255,255,0.08); border-radius:8px; padding:1rem;">
              <div style="font-size:0.75rem; color:#94a3b8; text-transform:uppercase; font-weight:700;">Total Handover Certificates</div>
              <div style="font-size:1.6rem; font-weight:800; color:#f8fafc; margin-top:0.25rem;">${certs.length}</div>
            </div>
            <div style="background:rgba(16,185,129,0.08); border:1px solid rgba(16,185,129,0.3); border-radius:8px; padding:1rem;">
              <div style="font-size:0.75rem; color:#34d399; text-transform:uppercase; font-weight:700;">Approved &amp; Certified</div>
              <div style="font-size:1.6rem; font-weight:800; color:#10b981; margin-top:0.25rem;">${approvedCount}</div>
            </div>
            <div style="background:rgba(245,158,11,0.08); border:1px solid rgba(245,158,11,0.3); border-radius:8px; padding:1rem;">
              <div style="font-size:0.75rem; color:#fbbf24; text-transform:uppercase; font-weight:700;">Under Review / Pending</div>
              <div style="font-size:1.6rem; font-weight:800; color:#f59e0b; margin-top:0.25rem;">${pendingCount}</div>
            </div>
          </div>

          <!-- Search & Filter Controls -->
          <div class="fin-table-filter-bar" style="display:flex; flex-wrap:wrap; gap:0.6rem; align-items:center; margin-bottom:1.15rem;">
            <div style="position:relative; flex:1; min-width:280px; max-width:480px;">
              <input type="text" id="wcc-filter-search" class="fin-filter-input" placeholder="🔍 Search cert #, ref #, client, contractor, project..." value="${this.wccSearchQuery || ''}" style="width:100%; padding-left:2.2rem; padding-right:2rem; box-sizing:border-box;">
              <span style="position:absolute; left:0.75rem; top:50%; transform:translateY(-50%); color:#64748b; font-size:0.9rem; pointer-events:none;">🔍</span>
              <button type="button" id="wcc-search-clear" style="display:${this.wccSearchQuery ? 'block' : 'none'}; position:absolute; right:0.6rem; top:50%; transform:translateY(-50%); background:none; border:none; color:#94a3b8; cursor:pointer; font-size:0.9rem; padding:0;" title="Clear search">✕</button>
            </div>
            <select id="wcc-filter-status" class="fin-select-pill">
              <option value="all" ${this.wccFilterStatus === 'all' ? 'selected' : ''}>All Statuses (${certs.length})</option>
              <option value="approved" ${this.wccFilterStatus === 'approved' ? 'selected' : ''}>Approved &amp; Certified (${approvedCount})</option>
              <option value="pending" ${this.wccFilterStatus === 'pending' ? 'selected' : ''}>Under Review (${pendingCount})</option>
            </select>
            <select id="wcc-filter-sort" class="fin-select-pill" title="Order Certificates">
              <option value="serial-desc" ${this.wccSort === 'serial-desc' ? 'selected' : ''}>🔢 Cert # (High to Low)</option>
              <option value="serial-asc" ${this.wccSort === 'serial-asc' ? 'selected' : ''}>🔢 Cert # (Low to High)</option>
              <option value="date-desc" ${this.wccSort === 'date-desc' ? 'selected' : ''}>📅 Date (Newest First)</option>
              <option value="date-asc" ${this.wccSort === 'date-asc' ? 'selected' : ''}>📅 Date (Oldest First)</option>
              <option value="client-asc" ${this.wccSort === 'client-asc' ? 'selected' : ''}>🔤 Client Name (A to Z)</option>
              <option value="client-desc" ${this.wccSort === 'client-desc' ? 'selected' : ''}>🔤 Client Name (Z to A)</option>
            </select>
            <div id="wcc-count-badge" style="font-size:0.75rem; color:#94a3b8; font-weight:600; margin-left:auto;">
              Showing <span id="wcc-showing-count">${certs.length}</span> of ${certs.length} certificates
            </div>
          </div>

          <!-- Register Table with Responsive Horizontal Scroll -->
          <div class="fin-table-responsive">
            <table class="fin-data-table" id="wcc-data-table">
              <thead>
                <tr>
                  <th style="width:45px; text-align:center; white-space:nowrap;">#</th>
                  <th style="white-space:nowrap; min-width:185px;">CERT / REF #</th>
                  <th style="white-space:nowrap; min-width:125px;">DATE &amp; TIME</th>
                  <th style="white-space:nowrap; min-width:220px;">CLIENT / SUBCONTRACTOR</th>
                  <th style="white-space:nowrap; min-width:190px;">MAIN CLIENT / CONTRACTOR</th>
                  <th style="white-space:nowrap; min-width:190px;">PROJECT &amp; LOCATION</th>
                  <th style="white-space:nowrap; min-width:220px;">SCOPE / MATERIAL SUMMARY</th>
                  <th style="text-align:center; white-space:nowrap; min-width:125px;">STATUS</th>
                  <th style="text-align:right; white-space:nowrap; min-width:275px;">ACTIONS</th>
                </tr>
              </thead>
              <tbody id="wcc-table-tbody">
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    root.innerHTML = html;

    const tbody = document.getElementById('wcc-table-tbody');
    const sInput = document.getElementById('wcc-filter-search');
    const sClear = document.getElementById('wcc-search-clear');
    const fStatus = document.getElementById('wcc-filter-status');
    const fSort = document.getElementById('wcc-filter-sort');
    const countBadge = document.getElementById('wcc-showing-count');

    const updateFilter = () => {
      const q = (sInput?.value || '').toLowerCase().trim();
      const status = fStatus?.value || 'all';
      const sort = fSort?.value || 'serial-desc';
      this.wccSearchQuery = q;
      this.wccFilterStatus = status;
      this.wccSort = sort;

      if (sClear) sClear.style.display = q ? 'block' : 'none';

      let list = certs.filter(c => {
        const matchQuery = !q ||
          (c.cert_no || '').toLowerCase().includes(q) ||
          (c.reference_no || '').toLowerCase().includes(q) ||
          (c.client_name || '').toLowerCase().includes(q) ||
          (c.project_name || '').toLowerCase().includes(q) ||
          (c.main_client || '').toLowerCase().includes(q) ||
          (c.po_no || '').toLowerCase().includes(q) ||
          (c.subcontract_agreement || '').toLowerCase().includes(q) ||
          (c.contact_person || '').toLowerCase().includes(q);
        const matchStatus = status === 'all' || (c.status || '').toLowerCase() === status.toLowerCase();
        return matchQuery && matchStatus;
      });

      list.sort((a, b) => {
        if (sort === 'serial-desc') return (b.cert_no || b.reference_no || '').localeCompare(a.cert_no || a.reference_no || '', undefined, { numeric: true });
        if (sort === 'serial-asc') return (a.cert_no || a.reference_no || '').localeCompare(b.cert_no || b.reference_no || '', undefined, { numeric: true });
        if (sort === 'date-desc') return new Date(b.date || b.created_at || 0) - new Date(a.date || a.created_at || 0);
        if (sort === 'date-asc') return new Date(a.date || a.created_at || 0) - new Date(b.date || b.created_at || 0);
        if (sort === 'client-asc') return (a.client_name || '').localeCompare(b.client_name || '');
        if (sort === 'client-desc') return (b.client_name || '').localeCompare(a.client_name || '');
        return 0;
      });

      if (tbody) tbody.innerHTML = this.renderWorkCompletionRows(list, q);
      if (countBadge) countBadge.textContent = list.length;
    };

    if (sInput) {
      sInput.oninput = () => updateFilter();
    }
    if (sClear) {
      sClear.onclick = () => {
        if (sInput) {
          sInput.value = '';
          updateFilter();
          sInput.focus();
        }
      };
    }
    if (fStatus) fStatus.onchange = () => updateFilter();
    if (fSort) fSort.onchange = () => updateFilter();

    updateFilter();
  };

  // ==========================================================================
  // 2. MATERIAL DELIVERY NOTES (إذن تسليم مواد)
  // ==========================================================================
  proto.renderDeliveryNoteRows = function (notes, query = '') {
    if (!notes || !notes.length) {
      return `
        <tr>
          <td colspan="9" style="text-align:center; padding:2.5rem 1rem; color:#94a3b8;">
            <div style="font-size:1.8rem; margin-bottom:0.5rem;">🚚</div>
            <div style="font-weight:700; font-size:1rem; color:#f8fafc;">No Delivery Notes recorded ${query ? `matching "${query.replace(/</g, '&lt;').replace(/>/g, '&gt;')}"` : ''}</div>
            <div style="font-size:0.8rem; margin-top:0.25rem;">Click "+ Create Delivery Note" to issue a material dispatch slip.</div>
          </td>
        </tr>
      `;
    }

    return notes.map((n, idx) => {
      const isDel = (n.status || '').toLowerCase() === 'delivered';
      const itemsCount = (n.items || []).length;
      return `
        <tr>
          <td style="text-align:center; font-weight:700; color:#94a3b8; white-space:nowrap; width:45px;">${idx + 1}</td>
          <td style="white-space:nowrap !important; min-width:160px; font-weight:800; color:#38bdf8;" class="fin-inv-number-cell">
            <div style="cursor:pointer;" onclick="window.finApp.openDeliveryNotePrintModal('${n.id}')" title="View Delivery Note">
              ${n.dn_no}
            </div>
            ${n.po_reference ? `<div style="font-size:0.7rem; color:#94a3b8; font-weight:500;">PO: ${n.po_reference}</div>` : ''}
          </td>
          <td style="white-space:nowrap !important; color:#cbd5e1; font-size:0.82rem; min-width:125px;">
            ${this.formatDate(n.date || n.created_at)}
            ${n.time ? `<div style="font-size:0.7rem; color:#94a3b8;">${n.time}</div>` : ''}
          </td>
          <td style="white-space:nowrap; min-width:220px; font-weight:700; color:#f8fafc;">
            <div class="fin-customer-cell">${n.client_name || 'Client'}</div>
            ${n.receiver_name ? `<div style="font-size:0.72rem; color:#94a3b8; font-weight:500;">Recv: ${n.receiver_name}</div>` : ''}
          </td>
          <td style="white-space:nowrap; min-width:200px; color:#cbd5e1; font-size:0.82rem;">
            <div style="font-weight:600; color:#f8fafc;">${n.project_name || 'Project Site'}</div>
            <div style="font-size:0.72rem; color:#94a3b8;">${n.site_location || 'Site Gate'}</div>
          </td>
          <td style="white-space:nowrap; text-align:center; font-weight:700; color:#38bdf8; min-width:120px;">
            ${itemsCount} Line Item${itemsCount === 1 ? '' : 's'}
          </td>
          <td style="white-space:nowrap; color:#cbd5e1; font-size:0.8rem; min-width:180px;">
            <div style="font-weight:600; color:#f8fafc;">${n.vehicle_no || 'AUH-49210'}</div>
            <div style="font-size:0.72rem; color:#94a3b8;">${n.driver_name || 'Driver'} ${n.driver_contact ? `(${n.driver_contact})` : ''}</div>
          </td>
          <td style="text-align:center; white-space:nowrap; min-width:110px;">
            <span class="fin-badge ${isDel ? 'fin-badge-approved' : 'fin-badge-pending'}" style="font-size:0.72rem;">
              ${n.status || 'Delivered'}
            </span>
          </td>
          <td style="text-align:right; white-space:nowrap !important; min-width:190px;">
            <button type="button" class="fin-btn-row-action" style="color:#00e5d2; font-weight:700;" onclick="window.finApp.openDeliveryNotePrintModal('${n.id}')" title="Print &amp; View Delivery Note">Print / View</button>
            <button type="button" class="fin-btn-row-action" style="color:#f59e0b; font-weight:700;" onclick="window.finApp.openDeliveryNoteModal('${n.id}')" title="Edit Delivery Note">Edit</button>
            <button type="button" class="fin-btn-row-action" style="color:#ef4444;" onclick="window.finApp.deleteDeliveryNote('${n.id}')" title="Delete Delivery Note">Delete</button>
          </td>
        </tr>
      `;
    }).join('');
  };

  proto.renderDeliveryNotesTab = function (root) {
    const notes = this.db?.delivery_notes || [];
    this.dnSearchQuery = this.dnSearchQuery || '';
    this.dnFilterStatus = this.dnFilterStatus || 'all';
    this.dnSort = this.dnSort || 'serial-desc';

    const deliveredCount = notes.filter(n => (n.status || '').toLowerCase() === 'delivered').length;
    const transitCount = notes.filter(n => (n.status || '').toLowerCase() === 'in transit').length;

    const html = `
      <div class="fin-tab-pane active" id="pane-delivery-notes">
        <div class="fin-panel-card" style="margin-bottom:1.5rem;">
          <div class="fin-panel-header" style="flex-wrap:wrap; gap:1rem; align-items:flex-start;">
            <div>
              <h2 class="fin-panel-title" style="font-size:1.35rem; display:flex; align-items:center; gap:0.6rem;">
                <span>🚚</span>
                <span>Material Delivery Notes</span>
                <span class="fin-badge fin-badge-issued" style="font-size:0.75rem;">${notes.length} Total</span>
              </h2>
              <p style="color:#94a3b8; font-size:0.82rem; margin-top:0.25rem;">
                Dispatch receipts, site material delivery tracking, and storekeeper receipt acknowledgements with dual-signatory verification.
              </p>
            </div>
            <div class="fin-panel-actions" style="display:flex; gap:0.6rem; align-items:center; flex-wrap:wrap;">
              <button type="button" class="fin-btn-quick" style="border-color:rgba(255,255,255,0.2); color:#cbd5e1;" onclick="window.finApp.refreshDatabaseAndRender()">
                🔄 Sync &amp; Refresh
              </button>
              <button type="button" class="fin-btn-quick" style="border-color:#10b981; color:#10b981;" onclick="window.finApp.openDeliveryNotePrintModal()">
                🚚 Sample Delivery Note
              </button>
              <button type="button" class="fin-btn-quick primary" onclick="window.finApp.openDeliveryNoteModal()">
                + Create Delivery Note
              </button>
              <button type="button" class="fin-btn-quick" style="border-color:#38bdf8; color:#38bdf8;" onclick="window.finApp.exportDeliveryNotesCSV()">
                📥 Export CSV
              </button>
            </div>
          </div>

          <!-- Summary Stats -->
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:1rem; margin-top:1.25rem; margin-bottom:1.25rem;">
            <div style="background:rgba(15,23,42,0.6); border:1px solid rgba(255,255,255,0.08); border-radius:8px; padding:1rem;">
              <div style="font-size:0.75rem; color:#94a3b8; text-transform:uppercase; font-weight:700;">Total Dispatches</div>
              <div style="font-size:1.6rem; font-weight:800; color:#f8fafc; margin-top:0.25rem;">${notes.length}</div>
            </div>
            <div style="background:rgba(16,185,129,0.08); border:1px solid rgba(16,185,129,0.3); border-radius:8px; padding:1rem;">
              <div style="font-size:0.75rem; color:#34d399; text-transform:uppercase; font-weight:700;">Delivered &amp; Stamped</div>
              <div style="font-size:1.6rem; font-weight:800; color:#10b981; margin-top:0.25rem;">${deliveredCount}</div>
            </div>
            <div style="background:rgba(56,189,248,0.08); border:1px solid rgba(56,189,248,0.3); border-radius:8px; padding:1rem;">
              <div style="font-size:0.75rem; color:#38bdf8; text-transform:uppercase; font-weight:700;">In Transit / Dispatched</div>
              <div style="font-size:1.6rem; font-weight:800; color:#38bdf8; margin-top:0.25rem;">${transitCount}</div>
            </div>
          </div>

          <!-- Search & Filter Controls -->
          <div class="fin-table-filter-bar" style="display:flex; flex-wrap:wrap; gap:0.6rem; align-items:center; margin-bottom:1.15rem;">
            <div style="position:relative; flex:1; min-width:280px; max-width:480px;">
              <input type="text" id="dn-filter-search" class="fin-filter-input" placeholder="🔍 Search DN #, client, project, vehicle, driver..." value="${this.dnSearchQuery || ''}" style="width:100%; padding-left:2.2rem; padding-right:2rem; box-sizing:border-box;">
              <span style="position:absolute; left:0.75rem; top:50%; transform:translateY(-50%); color:#64748b; font-size:0.9rem; pointer-events:none;">🔍</span>
              <button type="button" id="dn-search-clear" style="display:${this.dnSearchQuery ? 'block' : 'none'}; position:absolute; right:0.6rem; top:50%; transform:translateY(-50%); background:none; border:none; color:#94a3b8; cursor:pointer; font-size:0.9rem; padding:0;" title="Clear search">✕</button>
            </div>
            <select id="dn-filter-status" class="fin-select-pill">
              <option value="all" ${this.dnFilterStatus === 'all' ? 'selected' : ''}>All Statuses (${notes.length})</option>
              <option value="delivered" ${this.dnFilterStatus === 'delivered' ? 'selected' : ''}>Delivered (${deliveredCount})</option>
              <option value="in transit" ${this.dnFilterStatus === 'in transit' ? 'selected' : ''}>In Transit (${transitCount})</option>
            </select>
            <select id="dn-filter-sort" class="fin-select-pill" title="Order Delivery Notes">
              <option value="serial-desc" ${this.dnSort === 'serial-desc' ? 'selected' : ''}>🔢 DN # (High to Low)</option>
              <option value="serial-asc" ${this.dnSort === 'serial-asc' ? 'selected' : ''}>🔢 DN # (Low to High)</option>
              <option value="date-desc" ${this.dnSort === 'date-desc' ? 'selected' : ''}>📅 Date (Newest First)</option>
              <option value="date-asc" ${this.dnSort === 'date-asc' ? 'selected' : ''}>📅 Date (Oldest First)</option>
              <option value="client-asc" ${this.dnSort === 'client-asc' ? 'selected' : ''}>🔤 Consignee (A to Z)</option>
              <option value="client-desc" ${this.dnSort === 'client-desc' ? 'selected' : ''}>🔤 Consignee (Z to A)</option>
            </select>
            <div id="dn-count-badge" style="font-size:0.75rem; color:#94a3b8; font-weight:600; margin-left:auto;">
              Showing <span id="dn-showing-count">${notes.length}</span> of ${notes.length} delivery notes
            </div>
          </div>

          <!-- Register Table with Responsive Horizontal Scroll -->
          <div class="fin-table-responsive">
            <table class="fin-data-table" id="dn-data-table">
              <thead>
                <tr>
                  <th style="width:45px; text-align:center; white-space:nowrap;">#</th>
                  <th style="white-space:nowrap; min-width:160px;">DN NUMBER</th>
                  <th style="white-space:nowrap; min-width:125px;">DISPATCH DATE</th>
                  <th style="white-space:nowrap; min-width:220px;">CONSIGNEE / CLIENT</th>
                  <th style="white-space:nowrap; min-width:200px;">DESTINATION PROJECT SITE</th>
                  <th style="text-align:center; white-space:nowrap; min-width:120px;">ITEMS (QTY)</th>
                  <th style="white-space:nowrap; min-width:180px;">VEHICLE &amp; DRIVER</th>
                  <th style="text-align:center; white-space:nowrap; min-width:110px;">STATUS</th>
                  <th style="text-align:right; white-space:nowrap; min-width:190px;">ACTIONS</th>
                </tr>
              </thead>
              <tbody id="dn-table-tbody">
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    root.innerHTML = html;

    const tbody = document.getElementById('dn-table-tbody');
    const sInput = document.getElementById('dn-filter-search');
    const sClear = document.getElementById('dn-search-clear');
    const fStatus = document.getElementById('dn-filter-status');
    const fSort = document.getElementById('dn-filter-sort');
    const countBadge = document.getElementById('dn-showing-count');

    const updateFilter = () => {
      const q = (sInput?.value || '').toLowerCase().trim();
      const status = fStatus?.value || 'all';
      const sort = fSort?.value || 'serial-desc';
      this.dnSearchQuery = q;
      this.dnFilterStatus = status;
      this.dnSort = sort;

      if (sClear) sClear.style.display = q ? 'block' : 'none';

      let list = notes.filter(n => {
        const matchQuery = !q ||
          (n.dn_no || '').toLowerCase().includes(q) ||
          (n.client_name || '').toLowerCase().includes(q) ||
          (n.project_name || '').toLowerCase().includes(q) ||
          (n.site_location || '').toLowerCase().includes(q) ||
          (n.vehicle_no || '').toLowerCase().includes(q) ||
          (n.driver_name || '').toLowerCase().includes(q) ||
          (n.po_reference || '').toLowerCase().includes(q) ||
          (n.receiver_name || '').toLowerCase().includes(q) ||
          (n.items || []).some(it => (it.description || '').toLowerCase().includes(q));
        const matchStatus = status === 'all' || (n.status || '').toLowerCase() === status.toLowerCase();
        return matchQuery && matchStatus;
      });

      list.sort((a, b) => {
        if (sort === 'serial-desc') return (b.dn_no || '').localeCompare(a.dn_no || '', undefined, { numeric: true });
        if (sort === 'serial-asc') return (a.dn_no || '').localeCompare(b.dn_no || '', undefined, { numeric: true });
        if (sort === 'date-desc') return new Date(b.date || b.created_at || 0) - new Date(a.date || a.created_at || 0);
        if (sort === 'date-asc') return new Date(a.date || a.created_at || 0) - new Date(b.date || b.created_at || 0);
        if (sort === 'client-asc') return (a.client_name || '').localeCompare(b.client_name || '');
        if (sort === 'client-desc') return (b.client_name || '').localeCompare(a.client_name || '');
        return 0;
      });

      if (tbody) tbody.innerHTML = this.renderDeliveryNoteRows(list, q);
      if (countBadge) countBadge.textContent = list.length;
    };

    if (sInput) {
      sInput.oninput = () => updateFilter();
    }
    if (sClear) {
      sClear.onclick = () => {
        if (sInput) {
          sInput.value = '';
          updateFilter();
          sInput.focus();
        }
      };
    }
    if (fStatus) fStatus.onchange = () => updateFilter();
    if (fSort) fSort.onchange = () => updateFilter();

    updateFilter();
  };

  // ==========================================================================
  // 3. SUBCONTRACTOR UNDERTAKING LETTERS (خطاب تعهد مقاول من الباطن)
  // ==========================================================================
  proto.renderUndertakingLetterRows = function (letters, query = '') {
    if (!letters || !letters.length) {
      return `
        <tr>
          <td colspan="9" style="text-align:center; padding:2.5rem 1rem; color:#94a3b8;">
            <div style="font-size:1.8rem; margin-bottom:0.5rem;">🛡️</div>
            <div style="font-weight:700; font-size:1rem; color:#f8fafc;">No Undertaking Letters found ${query ? `matching "${query.replace(/</g, '&lt;').replace(/>/g, '&gt;')}"` : ''}</div>
            <div style="font-size:0.8rem; margin-top:0.25rem;">Click "+ Create Undertaking Letter" to draft a legal safety undertaking letter.</div>
          </td>
        </tr>
      `;
    }

    return letters.map((l, idx) => {
      const empCount = (l.employees || []).length;
      return `
        <tr>
          <td style="text-align:center; font-weight:700; color:#94a3b8; white-space:nowrap; width:45px;">${idx + 1}</td>
          <td style="white-space:nowrap !important; min-width:180px; font-weight:800; color:#38bdf8;" class="fin-inv-number-cell">
            <div style="cursor:pointer;" onclick="window.finApp.openUndertakingLetterPrintModal('${l.id}')" title="View 2-Page Undertaking Document">
              ${l.ref_no}
            </div>
          </td>
          <td style="white-space:nowrap !important; color:#cbd5e1; font-size:0.82rem; min-width:110px;">
            ${this.formatDate(l.date || l.created_at)}
          </td>
          <td style="white-space:nowrap; min-width:220px; font-weight:700; color:#f8fafc;">
            <div class="fin-customer-cell">${l.client_name || l.attention_company || 'Client'}</div>
            ${l.attention ? `<div style="font-size:0.72rem; color:#94a3b8; font-weight:500;">Attn: ${l.attention}</div>` : ''}
          </td>
          <td style="white-space:nowrap; color:#f8fafc; font-weight:600; font-size:0.82rem; min-width:200px;">
            ${l.project_name || 'Project Site'}
          </td>
          <td style="white-space:nowrap; color:#cbd5e1; font-size:0.82rem; min-width:180px;">
            <span style="background:rgba(56,189,248,0.12); color:#38bdf8; padding:2px 8px; border-radius:4px; font-weight:600;">
              ${l.activity_type || 'Interiors Work'}
            </span>
          </td>
          <td style="text-align:center; white-space:nowrap; font-weight:800; color:#10b981; min-width:120px;">
            ${empCount} Personnel
          </td>
          <td style="white-space:nowrap; color:#cbd5e1; font-size:0.82rem; min-width:180px;">
            <div style="font-weight:700; color:#f8fafc;">${l.responsible_person || 'Eng. Bakhteyar Alam'}</div>
            <div style="font-size:0.7rem; color:#94a3b8;">${l.designation || 'Construction Manager'}</div>
          </td>
          <td style="text-align:right; white-space:nowrap !important; min-width:190px;">
            <button type="button" class="fin-btn-row-action" style="color:#00e5d2; font-weight:700;" onclick="window.finApp.openUndertakingLetterPrintModal('${l.id}')" title="Print &amp; View Official 2-Page Undertaking Letter">Print / View</button>
            <button type="button" class="fin-btn-row-action" style="color:#f59e0b; font-weight:700;" onclick="window.finApp.openUndertakingLetterModal('${l.id}')" title="Edit Letter &amp; Employee List">Edit</button>
            <button type="button" class="fin-btn-row-action" style="color:#ef4444;" onclick="window.finApp.deleteUndertakingLetter('${l.id}')" title="Delete Undertaking Letter">Delete</button>
          </td>
        </tr>
      `;
    }).join('');
  };

  proto.renderUndertakingLettersTab = function (root) {
    const letters = this.db?.undertaking_letters || [];
    this.ultSearchQuery = this.ultSearchQuery || '';
    this.ultFilterStatus = this.ultFilterStatus || 'all';
    this.ultSort = this.ultSort || 'serial-desc';

    const totalWorkers = letters.reduce((sum, l) => sum + ((l.employees || []).length), 0);

    const html = `
      <div class="fin-tab-pane active" id="pane-undertaking-letters">
        <div class="fin-panel-card" style="margin-bottom:1.5rem;">
          <div class="fin-panel-header" style="flex-wrap:wrap; gap:1rem; align-items:flex-start;">
            <div>
              <h2 class="fin-panel-title" style="font-size:1.35rem; display:flex; align-items:center; gap:0.6rem;">
                <span>🛡️</span>
                <span>Subcontractor Undertaking Letters</span>
                <span class="fin-badge fin-badge-issued" style="font-size:0.75rem;">${letters.length} Total</span>
              </h2>
              <p style="color:#94a3b8; font-size:0.82rem; margin-top:0.25rem;">
                Official DM/Trakhees statutory HSE undertakings, workforce deputations, and safety indemnity letters under UAE Federal Decree-Law No. 33 of 2021.
              </p>
            </div>
            <div class="fin-panel-actions" style="display:flex; gap:0.6rem; align-items:center; flex-wrap:wrap;">
              <button type="button" class="fin-btn-quick" style="border-color:rgba(255,255,255,0.2); color:#cbd5e1;" onclick="window.finApp.refreshDatabaseAndRender()">
                🔄 Sync &amp; Refresh
              </button>
              <button type="button" class="fin-btn-quick" style="border-color:#10b981; color:#10b981;" onclick="window.finApp.openUndertakingLetterPrintModal()">
                🛡️ Sample Undertaking
              </button>
              <button type="button" class="fin-btn-quick primary" onclick="window.finApp.openUndertakingLetterModal()">
                + Create Undertaking Letter
              </button>
              <button type="button" class="fin-btn-quick" style="border-color:#38bdf8; color:#38bdf8;" onclick="window.finApp.exportUndertakingLettersCSV()">
                📥 Export CSV
              </button>
            </div>
          </div>

          <!-- Summary Stats -->
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:1rem; margin-top:1.25rem; margin-bottom:1.25rem;">
            <div style="background:rgba(15,23,42,0.6); border:1px solid rgba(255,255,255,0.08); border-radius:8px; padding:1rem;">
              <div style="font-size:0.75rem; color:#94a3b8; text-transform:uppercase; font-weight:700;">Active Undertakings</div>
              <div style="font-size:1.6rem; font-weight:800; color:#f8fafc; margin-top:0.25rem;">${letters.length}</div>
            </div>
            <div style="background:rgba(56,189,248,0.08); border:1px solid rgba(56,189,248,0.3); border-radius:8px; padding:1rem;">
              <div style="font-size:0.75rem; color:#38bdf8; text-transform:uppercase; font-weight:700;">Total Deputed Personnel</div>
              <div style="font-size:1.6rem; font-weight:800; color:#38bdf8; margin-top:0.25rem;">${totalWorkers} Workers</div>
            </div>
            <div style="background:rgba(16,185,129,0.08); border:1px solid rgba(16,185,129,0.3); border-radius:8px; padding:1rem;">
              <div style="font-size:0.75rem; color:#34d399; text-transform:uppercase; font-weight:700;">HSE &amp; Labor Law Compliance</div>
              <div style="font-size:1.6rem; font-weight:800; color:#10b981; margin-top:0.25rem;">100% Certified</div>
            </div>
          </div>

          <!-- Search & Filter Controls -->
          <div class="fin-table-filter-bar" style="display:flex; flex-wrap:gap:0.6rem; align-items:center; margin-bottom:1.15rem;">
            <div style="position:relative; flex:1; min-width:280px; max-width:480px;">
              <input type="text" id="ult-filter-search" class="fin-filter-input" placeholder="🔍 Search ref #, client, project, worker name, Emirates ID..." value="${this.ultSearchQuery || ''}" style="width:100%; padding-left:2.2rem; padding-right:2rem; box-sizing:border-box;">
              <span style="position:absolute; left:0.75rem; top:50%; transform:translateY(-50%); color:#64748b; font-size:0.9rem; pointer-events:none;">🔍</span>
              <button type="button" id="ult-search-clear" style="display:${this.ultSearchQuery ? 'block' : 'none'}; position:absolute; right:0.6rem; top:50%; transform:translateY(-50%); background:none; border:none; color:#94a3b8; cursor:pointer; font-size:0.9rem; padding:0;" title="Clear search">✕</button>
            </div>
            <select id="ult-filter-status" class="fin-select-pill">
              <option value="all" ${this.ultFilterStatus === 'all' ? 'selected' : ''}>All Undertakings (${letters.length})</option>
              <option value="active" ${this.ultFilterStatus === 'active' ? 'selected' : ''}>Active / Compliant</option>
            </select>
            <select id="ult-filter-sort" class="fin-select-pill" title="Order Undertakings">
              <option value="serial-desc" ${this.ultSort === 'serial-desc' ? 'selected' : ''}>🔢 Ref # (High to Low)</option>
              <option value="serial-asc" ${this.ultSort === 'serial-asc' ? 'selected' : ''}>🔢 Ref # (Low to High)</option>
              <option value="date-desc" ${this.ultSort === 'date-desc' ? 'selected' : ''}>📅 Date (Newest First)</option>
              <option value="date-asc" ${this.ultSort === 'date-asc' ? 'selected' : ''}>📅 Date (Oldest First)</option>
              <option value="client-asc" ${this.ultSort === 'client-asc' ? 'selected' : ''}>🔤 Contractor (A to Z)</option>
              <option value="client-desc" ${this.ultSort === 'client-desc' ? 'selected' : ''}>🔤 Contractor (Z to A)</option>
            </select>
            <div id="ult-count-badge" style="font-size:0.75rem; color:#94a3b8; font-weight:600; margin-left:auto;">
              Showing <span id="ult-showing-count">${letters.length}</span> of ${letters.length} letters
            </div>
          </div>

          <!-- Register Table with Responsive Horizontal Scroll -->
          <div class="fin-table-responsive">
            <table class="fin-data-table" id="ult-data-table">
              <thead>
                <tr>
                  <th style="width:45px; text-align:center; white-space:nowrap;">#</th>
                  <th style="white-space:nowrap; min-width:180px;">REF NUMBER</th>
                  <th style="white-space:nowrap; min-width:110px;">DATE</th>
                  <th style="white-space:nowrap; min-width:220px;">CONTRACTOR / CLIENT</th>
                  <th style="white-space:nowrap; min-width:200px;">PROJECT / SITE</th>
                  <th style="white-space:nowrap; min-width:180px;">WORK ACTIVITY</th>
                  <th style="text-align:center; white-space:nowrap; min-width:120px;">WORKERS DEPUTED</th>
                  <th style="white-space:nowrap; min-width:180px;">RESPONSIBLE PERSON</th>
                  <th style="text-align:right; white-space:nowrap; min-width:190px;">ACTIONS</th>
                </tr>
              </thead>
              <tbody id="ult-table-tbody">
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    root.innerHTML = html;

    const tbody = document.getElementById('ult-table-tbody');
    const sInput = document.getElementById('ult-filter-search');
    const sClear = document.getElementById('ult-search-clear');
    const fStatus = document.getElementById('ult-filter-status');
    const fSort = document.getElementById('ult-filter-sort');
    const countBadge = document.getElementById('ult-showing-count');

    const updateFilter = () => {
      const q = (sInput?.value || '').toLowerCase().trim();
      const status = fStatus?.value || 'all';
      const sort = fSort?.value || 'serial-desc';
      this.ultSearchQuery = q;
      this.ultFilterStatus = status;
      this.ultSort = sort;

      if (sClear) sClear.style.display = q ? 'block' : 'none';

      let list = letters.filter(l => {
        const matchQuery = !q ||
          (l.ref_no || '').toLowerCase().includes(q) ||
          (l.client_name || '').toLowerCase().includes(q) ||
          (l.attention_company || '').toLowerCase().includes(q) ||
          (l.attention || '').toLowerCase().includes(q) ||
          (l.project_name || '').toLowerCase().includes(q) ||
          (l.subject || '').toLowerCase().includes(q) ||
          (l.activity_type || '').toLowerCase().includes(q) ||
          (l.responsible_person || '').toLowerCase().includes(q) ||
          (l.employees || []).some(emp => (emp.name || '').toLowerCase().includes(q) || (emp.emirates_id || '').toLowerCase().includes(q));
        const matchStatus = status === 'all' || (l.status || '').toLowerCase() === status.toLowerCase();
        return matchQuery && matchStatus;
      });

      list.sort((a, b) => {
        if (sort === 'serial-desc') return (b.ref_no || '').localeCompare(a.ref_no || '', undefined, { numeric: true });
        if (sort === 'serial-asc') return (a.ref_no || '').localeCompare(b.ref_no || '', undefined, { numeric: true });
        if (sort === 'date-desc') return new Date(b.date || b.created_at || 0) - new Date(a.date || a.created_at || 0);
        if (sort === 'date-asc') return new Date(a.date || a.created_at || 0) - new Date(b.date || b.created_at || 0);
        if (sort === 'client-asc') return (a.client_name || a.attention_company || '').localeCompare(b.client_name || b.attention_company || '');
        if (sort === 'client-desc') return (b.client_name || b.attention_company || '').localeCompare(a.client_name || a.attention_company || '');
        return 0;
      });

      if (tbody) tbody.innerHTML = this.renderUndertakingLetterRows(list, q);
      if (countBadge) countBadge.textContent = list.length;
    };

    if (sInput) {
      sInput.oninput = () => updateFilter();
    }
    if (sClear) {
      sClear.onclick = () => {
        if (sInput) {
          sInput.value = '';
          updateFilter();
          sInput.focus();
        }
      };
    }
    if (fStatus) fStatus.onchange = () => updateFilter();
    if (fSort) fSort.onchange = () => updateFilter();

    updateFilter();
  };

  // ==========================================================================
  // 4. CORPORATE LETTERS TAB (LATTER EDITABLE / OFFICIAL CORRESPONDENCE)
  // ==========================================================================
  proto.renderCustomLetterRows = function (letters, query = '') {
    if (!letters || !letters.length) {
      return `
        <tr>
          <td colspan="9" style="text-align:center; padding:2.5rem 1rem; color:#94a3b8;">
            <div style="font-size:1.8rem; margin-bottom:0.5rem;">✉️</div>
            <div style="font-weight:700; font-size:1rem; color:#f8fafc;">No Official Letters drafted ${query ? `matching "${query.replace(/</g, '&lt;').replace(/>/g, '&gt;')}"` : ''}</div>
            <div style="font-size:0.8rem; margin-top:0.25rem;">Click "+ Draft New Letter" to compose an official letterhead document.</div>
          </td>
        </tr>
      `;
    }

    return letters.map((l, idx) => {
      const isIssued = (l.status || '').toLowerCase() === 'issued';
      return `
        <tr>
          <td style="text-align:center; font-weight:700; color:#94a3b8; white-space:nowrap; width:45px;">${idx + 1}</td>
          <td style="white-space:nowrap !important; min-width:180px; font-weight:800; color:#38bdf8;" class="fin-inv-number-cell">
            <div style="cursor:pointer;" onclick="window.finApp.openCustomLetterPrintModal('${l.id}')" title="View Letter Document">
              ${l.ref_no}
            </div>
          </td>
          <td style="white-space:nowrap !important; color:#cbd5e1; font-size:0.82rem; min-width:110px;">
            ${this.formatDate(l.date || l.created_at)}
          </td>
          <td style="white-space:nowrap; min-width:220px; font-weight:700; color:#f8fafc;">
            <div class="fin-customer-cell">${l.recipient_company || l.recipient_name || 'Recipient'}</div>
            ${l.attention ? `<div style="font-size:0.72rem; color:#94a3b8; font-weight:500;">Attn: ${l.attention}</div>` : ''}
          </td>
          <td style="white-space:nowrap; color:#cbd5e1; font-size:0.82rem; min-width:200px;">
            ${l.project_name || 'General Corporate'}
          </td>
          <td style="color:#f8fafc; font-weight:600; font-size:0.82rem; min-width:240px;">
            ${l.subject || 'Official Communication'}
          </td>
          <td style="white-space:nowrap; color:#cbd5e1; font-size:0.82rem; min-width:170px;">
            <div style="font-weight:700; color:#f8fafc;">${l.signatory_name || 'Authorized Signatory'}</div>
            <div style="font-size:0.7rem; color:#94a3b8;">${l.designation || 'Construction Manager'}</div>
          </td>
          <td style="text-align:center; white-space:nowrap; min-width:100px;">
            <span class="fin-badge ${isIssued ? 'fin-badge-approved' : 'fin-badge-pending'}" style="font-size:0.72rem;">
              ${l.status || 'Issued'}
            </span>
          </td>
          <td style="text-align:right; white-space:nowrap !important; min-width:190px;">
            <button type="button" class="fin-btn-row-action" style="color:#00e5d2; font-weight:700;" onclick="window.finApp.openCustomLetterPrintModal('${l.id}')" title="Print &amp; View Letter">Print / View</button>
            <button type="button" class="fin-btn-row-action" style="color:#f59e0b; font-weight:700;" onclick="window.finApp.openCustomLetterModal('${l.id}')" title="Edit Letter Content">Edit</button>
            <button type="button" class="fin-btn-row-action" style="color:#ef4444;" onclick="window.finApp.deleteCustomLetter('${l.id}')" title="Delete Letter">Delete</button>
          </td>
        </tr>
      `;
    }).join('');
  };

  proto.renderLettersTab = function (root) {
    const letters = this.db?.custom_letters || [];
    this.ltrSearchQuery = this.ltrSearchQuery || '';
    this.ltrFilterStatus = this.ltrFilterStatus || 'all';
    this.ltrSort = this.ltrSort || 'serial-desc';

    const html = `
      <div class="fin-tab-pane active" id="pane-letters">
        <div class="fin-panel-card" style="margin-bottom:1.5rem;">
          <div class="fin-panel-header" style="flex-wrap:wrap; gap:1rem; align-items:flex-start;">
            <div>
              <h2 class="fin-panel-title" style="font-size:1.35rem; display:flex; align-items:center; gap:0.6rem;">
                <span>✉️</span>
                <span>Corporate Letters &amp; Correspondence</span>
                <span class="fin-badge fin-badge-issued" style="font-size:0.75rem;">${letters.length} Total</span>
              </h2>
              <p style="color:#94a3b8; font-size:0.82rem; margin-top:0.25rem;">
                Fully editable official corporate correspondence, commercial notices, mobilization letters, and authority submissions on Rayan letterhead.
              </p>
            </div>
            <div class="fin-panel-actions" style="display:flex; gap:0.6rem; align-items:center; flex-wrap:wrap;">
              <button type="button" class="fin-btn-quick" style="border-color:rgba(255,255,255,0.2); color:#cbd5e1;" onclick="window.finApp.refreshDatabaseAndRender()">
                🔄 Sync &amp; Refresh
              </button>
              <button type="button" class="fin-btn-quick" style="border-color:#10b981; color:#10b981;" onclick="window.finApp.openCustomLetterPrintModal()">
                ✉️ Sample Letter
              </button>
              <button type="button" class="fin-btn-quick primary" onclick="window.finApp.openCustomLetterModal()">
                + Draft New Letter
              </button>
              <button type="button" class="fin-btn-quick" style="border-color:#38bdf8; color:#38bdf8;" onclick="window.finApp.exportLettersCSV()">
                📥 Export CSV
              </button>
            </div>
          </div>

          <!-- Summary Stats -->
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:1rem; margin-top:1.25rem; margin-bottom:1.25rem;">
            <div style="background:rgba(15,23,42,0.6); border:1px solid rgba(255,255,255,0.08); border-radius:8px; padding:1rem;">
              <div style="font-size:0.75rem; color:#94a3b8; text-transform:uppercase; font-weight:700;">Total Letters Drafted</div>
              <div style="font-size:1.6rem; font-weight:800; color:#f8fafc; margin-top:0.25rem;">${letters.length}</div>
            </div>
            <div style="background:rgba(16,185,129,0.08); border:1px solid rgba(16,185,129,0.3); border-radius:8px; padding:1rem;">
              <div style="font-size:0.75rem; color:#34d399; text-transform:uppercase; font-weight:700;">Official Letterhead Format</div>
              <div style="font-size:1.6rem; font-weight:800; color:#10b981; margin-top:0.25rem;">100% Ready</div>
            </div>
            <div style="background:rgba(56,189,248,0.08); border:1px solid rgba(56,189,248,0.3); border-radius:8px; padding:1rem;">
              <div style="font-size:0.75rem; color:#38bdf8; text-transform:uppercase; font-weight:700;">Dual Auth &amp; Official Seal</div>
              <div style="font-size:1.6rem; font-weight:800; color:#38bdf8; margin-top:0.25rem;">Included</div>
            </div>
          </div>

          <!-- Search & Filter Controls -->
          <div class="fin-table-filter-bar" style="display:flex; flex-wrap:wrap; gap:0.6rem; align-items:center; margin-bottom:1.15rem;">
            <div style="position:relative; flex:1; min-width:280px; max-width:480px;">
              <input type="text" id="ltr-filter-search" class="fin-filter-input" placeholder="🔍 Search letters by ref #, recipient, subject, project..." value="${this.ltrSearchQuery || ''}" style="width:100%; padding-left:2.2rem; padding-right:2rem; box-sizing:border-box;">
              <span style="position:absolute; left:0.75rem; top:50%; transform:translateY(-50%); color:#64748b; font-size:0.9rem; pointer-events:none;">🔍</span>
              <button type="button" id="ltr-search-clear" style="display:${this.ltrSearchQuery ? 'block' : 'none'}; position:absolute; right:0.6rem; top:50%; transform:translateY(-50%); background:none; border:none; color:#94a3b8; cursor:pointer; font-size:0.9rem; padding:0;" title="Clear search">✕</button>
            </div>
            <select id="ltr-filter-sort" class="fin-select-pill" title="Order Letters">
              <option value="serial-desc" ${this.ltrSort === 'serial-desc' ? 'selected' : ''}>🔢 Ref # (High to Low)</option>
              <option value="serial-asc" ${this.ltrSort === 'serial-asc' ? 'selected' : ''}>🔢 Ref # (Low to High)</option>
              <option value="date-desc" ${this.ltrSort === 'date-desc' ? 'selected' : ''}>📅 Date (Newest First)</option>
              <option value="date-asc" ${this.ltrSort === 'date-asc' ? 'selected' : ''}>📅 Date (Oldest First)</option>
              <option value="client-asc" ${this.ltrSort === 'client-asc' ? 'selected' : ''}>🔤 Recipient (A to Z)</option>
              <option value="client-desc" ${this.ltrSort === 'client-desc' ? 'selected' : ''}>🔤 Recipient (Z to A)</option>
            </select>
            <div id="ltr-count-badge" style="font-size:0.75rem; color:#94a3b8; font-weight:600; margin-left:auto;">
              Showing <span id="ltr-showing-count">${letters.length}</span> of ${letters.length} letters
            </div>
          </div>

          <!-- Register Table with Responsive Horizontal Scroll -->
          <div class="fin-table-responsive">
            <table class="fin-data-table" id="ltr-data-table">
              <thead>
                <tr>
                  <th style="width:45px; text-align:center; white-space:nowrap;">#</th>
                  <th style="white-space:nowrap; min-width:180px;">REF NUMBER</th>
                  <th style="white-space:nowrap; min-width:110px;">DATE</th>
                  <th style="white-space:nowrap; min-width:220px;">RECIPIENT / TO</th>
                  <th style="white-space:nowrap; min-width:200px;">PROJECT REFERENCE</th>
                  <th style="white-space:nowrap; min-width:240px;">SUBJECT LINE</th>
                  <th style="white-space:nowrap; min-width:170px;">SIGNATORY</th>
                  <th style="text-align:center; white-space:nowrap; min-width:100px;">STATUS</th>
                  <th style="text-align:right; white-space:nowrap; min-width:190px;">ACTIONS</th>
                </tr>
              </thead>
              <tbody id="ltr-table-tbody">
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    root.innerHTML = html;

    const tbody = document.getElementById('ltr-table-tbody');
    const sInput = document.getElementById('ltr-filter-search');
    const sClear = document.getElementById('ltr-search-clear');
    const fSort = document.getElementById('ltr-filter-sort');
    const countBadge = document.getElementById('ltr-showing-count');

    const updateFilter = () => {
      const q = (sInput?.value || '').toLowerCase().trim();
      const sort = fSort?.value || 'serial-desc';
      this.ltrSearchQuery = q;
      this.ltrSort = sort;

      if (sClear) sClear.style.display = q ? 'block' : 'none';

      let list = letters.filter(l => {
        const matchQuery = !q ||
          (l.ref_no || '').toLowerCase().includes(q) ||
          (l.recipient_company || '').toLowerCase().includes(q) ||
          (l.recipient_name || '').toLowerCase().includes(q) ||
          (l.attention || '').toLowerCase().includes(q) ||
          (l.subject || '').toLowerCase().includes(q) ||
          (l.project_name || '').toLowerCase().includes(q) ||
          (l.signatory_name || '').toLowerCase().includes(q);
        return matchQuery;
      });

      list.sort((a, b) => {
        if (sort === 'serial-desc') return (b.ref_no || '').localeCompare(a.ref_no || '', undefined, { numeric: true });
        if (sort === 'serial-asc') return (a.ref_no || '').localeCompare(b.ref_no || '', undefined, { numeric: true });
        if (sort === 'date-desc') return new Date(b.date || b.created_at || 0) - new Date(a.date || a.created_at || 0);
        if (sort === 'date-asc') return new Date(a.date || a.created_at || 0) - new Date(b.date || b.created_at || 0);
        if (sort === 'client-asc') return (a.recipient_company || a.recipient_name || '').localeCompare(b.recipient_company || b.recipient_name || '');
        if (sort === 'client-desc') return (b.recipient_company || b.recipient_name || '').localeCompare(a.recipient_company || a.recipient_name || '');
        return 0;
      });

      if (tbody) tbody.innerHTML = this.renderCustomLetterRows(list, q);
      if (countBadge) countBadge.textContent = list.length;
    };

    if (sInput) {
      sInput.oninput = () => updateFilter();
    }
    if (sClear) {
      sClear.onclick = () => {
        if (sInput) {
          sInput.value = '';
          updateFilter();
          sInput.focus();
        }
      };
    }
    if (fSort) fSort.onchange = () => updateFilter();

    updateFilter();
  };

  // ==========================================================================
  // 5. WORK COMPLETION CERTIFICATE EDIT MODAL
  // ==========================================================================
  proto.openWorkCompletionModal = function (certId = null) {
    const isEdit = Boolean(certId);
    let cert = null;
    if (isEdit) {
      cert = (this.db?.work_completion_certificates || []).find(c => c.id === certId || c.cert_no === certId);
    }
    if (!cert) {
      const nextNum = getNextSequenceNumber(this.db?.work_completion_certificates, ['cert_no', 'reference_no'], 11000);
      cert = {
        id: `wcc-${Date.now()}`,
        cert_no: `REC-JOB COM-${nextNum}`,
        reference_no: `REC-JOB COM-${nextNum}`,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        subcontract_agreement: 'IB-037-136',
        client_name: 'M/s IRON BEAM BUILDING CONTRACTING L.L.C',
        main_client: 'M/s Emirates Driving Company',
        contact_person: 'Mr. Mohamed Abuelgasim',
        email: 'mohamed.a@ironbeam.ae',
        project_name: 'Al Foah Mall Alain',
        scope_work_ref: 'IB-037-136',
        scope_description: 'Total Screed Work 160 Sqm',
        body_text: `With respect to the subjected agreement We, Rayan Engineering and Contracting LLC-SPC Confirm and Certify that all the works mentioned in the attached scope of work (IB-037-136) Have been Satisfactorily Executed and Completed.\n(Total Screed Work 160 Sqm)\n\nWe wish to take this opportunity to request a work completion certificate.\nIt would also be great if you detailed my accomplishment in this project to make it more powerful and we will be forever grateful for doing this\n\nI accept the above works on behalf of M/s IRON BEAM BUILDING CONTRACTING L.L.C, to be complete and to my satisfaction by Rayan Engineering and Contracting LLC-SPC as specified in the PO.`,
        acceptance_statement: `I accept the above works on behalf of M/s IRON BEAM BUILDING CONTRACTING L.L.C, to be complete and to my satisfaction by Rayan Engineering and Contracting LLC-SPC as specified in the PO.`,
        authorized_signatory_client: 'Mr. Mohamed Abuelgasim',
        authorized_signatory_rayan: 'Eng. Bakhteyar Alam',
        include_stamp: true,
        include_signature: true,
        status: 'Approved'
      };
    }

    const modalHtml = `
      <div class="fin-modal-backdrop open" id="modal-wcc-edit">
        <div class="fin-modal-dialog" style="max-width:920px; max-height:92vh; background:#0d1527; border:1px solid rgba(56,189,248,0.25); box-shadow:0 25px 70px rgba(0,0,0,0.85), 0 0 40px rgba(0,153,230,0.12); display:flex; flex-direction:column; border-radius:16px; overflow:hidden;">
          <div class="fin-modal-header" style="background:linear-gradient(180deg, rgba(30,41,59,0.7) 0%, rgba(15,23,42,0.85) 100%); padding:1.25rem 1.75rem; border-bottom:1px solid rgba(255,255,255,0.1); display:flex; justify-content:space-between; align-items:center;">
            <div style="display:flex; align-items:center; gap:0.75rem;">
              <div style="width:38px; height:38px; border-radius:10px; background:linear-gradient(135deg, rgba(56,189,248,0.2) 0%, rgba(0,153,230,0.3) 100%); border:1px solid rgba(56,189,248,0.35); display:flex; align-items:center; justify-content:center; font-size:1.3rem;">📜</div>
              <div>
                <h3 class="fin-modal-title" style="margin:0; font-size:1.25rem; font-weight:800; color:#f8fafc; letter-spacing:-0.01em;">
                  ${isEdit ? 'Edit Work Completion Certificate' : 'Create Work Completion Certificate'}
                </h3>
                <p style="margin:2px 0 0; font-size:0.78rem; color:#94a3b8;">Client Handover Sign-Off &amp; Subcontract Certification • شهادة اتمام العمل</p>
              </div>
            </div>
            <button type="button" class="fin-modal-close" onclick="window.finApp.closeModal('modal-wcc-edit')" style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1); width:32px; height:32px; border-radius:8px; color:#cbd5e1; font-size:1.1rem; display:flex; align-items:center; justify-content:center; cursor:pointer; transition:all 0.2s ease;">&times;</button>
          </div>
          <form id="form-wcc-edit" class="fin-modal-body" style="padding:1.5rem 1.75rem; overflow-y:auto; flex:1; display:flex; flex-direction:column; gap:1.25rem;">
            <input type="hidden" id="wcc-id" value="${cert.id}">

            <!-- Card 1: Certificate Reference & Timeline -->
            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title">
                  <span>📋</span>
                  <span>Certificate Reference &amp; Execution Timeline</span>
                </div>
              </div>
              <div class="fin-form-grid-3">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Certificate / Job Ref # <span style="color:#ef4444;">*</span></label>
                  <input type="text" id="wcc-cert-no" class="fin-form-input" value="${cert.cert_no || cert.reference_no}" required style="font-weight:700; color:#38bdf8;">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Completion Date <span style="color:#ef4444;">*</span></label>
                  <input type="date" id="wcc-date" class="fin-form-input" value="${cert.date || new Date().toISOString().split('T')[0]}" required>
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Execution Time</label>
                  <input type="text" id="wcc-time" class="fin-form-input" value="${cert.time || '6:27 PM'}" placeholder="e.g. 6:27 PM">
                </div>
              </div>
            </div>

            <!-- Card 2: Client & Subcontracting Entities -->
            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title">
                  <span>🏢</span>
                  <span>Client &amp; Contracting Parties</span>
                </div>
              </div>
              <div class="fin-form-grid-2" style="margin-bottom:1.15rem;">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Client / Subcontractor Name <span style="color:#ef4444;">*</span></label>
                  <input type="text" id="wcc-client-name" class="fin-form-input" value="${cert.client_name}" required placeholder="M/s IRON BEAM BUILDING CONTRACTING L.L.C">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Main Contractor / Client</label>
                  <input type="text" id="wcc-main-client" class="fin-form-input" value="${cert.main_client || ''}" placeholder="M/s Emirates Driving Company">
                </div>
              </div>
              <div class="fin-form-grid-3">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Contact Person</label>
                  <input type="text" id="wcc-contact-person" class="fin-form-input" value="${cert.contact_person || ''}" placeholder="Mr. Mohamed Abuelgasim">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Contact Email</label>
                  <input type="email" id="wcc-email" class="fin-form-input" value="${cert.email || ''}" placeholder="mohamed.a@ironbeam.ae">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Sub-contract Agr / PO Ref</label>
                  <input type="text" id="wcc-subcontract-agreement" class="fin-form-input" value="${cert.subcontract_agreement || ''}" placeholder="IB-037-136">
                </div>
              </div>
            </div>

            <!-- Card 3: Project Location & Scope -->
            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title">
                  <span>🏗️</span>
                  <span>Project Location &amp; Scope Overview</span>
                </div>
              </div>
              <div style="display:grid; grid-template-columns:1.5fr 1fr; gap:1.15rem;">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Project Name &amp; Site <span style="color:#ef4444;">*</span></label>
                  <input type="text" id="wcc-project-name" class="fin-form-input" value="${cert.project_name}" required placeholder="Al Foah Mall Alain">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Scope Description (Short)</label>
                  <input type="text" id="wcc-scope-desc" class="fin-form-input" value="${cert.scope_description || ''}" placeholder="Total Screed Work 160 Sqm">
                </div>
              </div>
            </div>

            <!-- Card 4: Handover Declarations & Statements -->
            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title">
                  <span>📝</span>
                  <span>Handover Declarations &amp; Scope Details</span>
                </div>
              </div>
              <div class="fin-form-group" style="margin-bottom:1.15rem;">
                <label class="fin-form-label">Certificate Body &amp; Handover Declarations <span style="color:#ef4444;">*</span></label>
                <textarea id="wcc-body-text" class="fin-form-textarea" rows="6" style="resize:vertical; font-family:inherit; line-height:1.55;" required>${cert.body_text}</textarea>
              </div>
              <div class="fin-form-group" style="margin-bottom:0;">
                <label class="fin-form-label">Client Acceptance Statement</label>
                <textarea id="wcc-acceptance" class="fin-form-textarea" rows="2" style="resize:vertical; font-family:inherit; line-height:1.45;">${cert.acceptance_statement || ''}</textarea>
              </div>
            </div>

            <!-- Card 5: Dual Signatories & Status -->
            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title">
                  <span>✍️</span>
                  <span>Dual Signatories &amp; Certification Status</span>
                </div>
              </div>
              <div class="fin-form-grid-3">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Client Signatory</label>
                  <input type="text" id="wcc-client-sig" class="fin-form-input" value="${cert.authorized_signatory_client || cert.contact_person || ''}" placeholder="Mr. Mohamed Abuelgasim">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Rayan Authorized Signatory</label>
                  <input type="text" id="wcc-rayan-sig" class="fin-form-input" value="${cert.authorized_signatory_rayan || 'Eng. Bakhteyar Alam'}" placeholder="Eng. Bakhteyar Alam">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Approval Status</label>
                  <select id="wcc-status" class="fin-form-select" style="width:100%;">
                    <option value="Approved" ${cert.status === 'Approved' ? 'selected' : ''}>Approved &amp; Certified</option>
                    <option value="Pending" ${cert.status === 'Pending' ? 'selected' : ''}>Pending Review</option>
                    <option value="Draft" ${cert.status === 'Draft' ? 'selected' : ''}>Draft</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Card 6: Dual Authorization Seals -->
            <div class="fin-auth-badge-card">
              <label class="fin-auth-checkbox-label">
                <input type="checkbox" id="wcc-inc-stamp" ${cert.include_stamp !== false ? 'checked' : ''}>
                <span>Include Official Company Stamp (Blue Rayan Round Stamp)</span>
              </label>
              <label class="fin-auth-checkbox-label">
                <input type="checkbox" id="wcc-inc-sig" ${cert.include_signature !== false ? 'checked' : ''}>
                <span>Include Authorized Signatures</span>
              </label>
            </div>

            <!-- Card 7: Client-Signed Certificate Attachment -->
            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title">
                  <span>📎</span>
                  <span>Client-Signed Certificate (Verified Attachment)</span>
                </div>
              </div>
              <div style="font-size:0.80rem; color:#94a3b8; margin-bottom:0.75rem;">
                Attach or review the stamped &amp; signed certificate received back from the client.
              </div>
              ${(cert.signed_document_url || cert.signed_document_base64) ? `
                <div style="background:rgba(16,185,129,0.12); border:1px solid rgba(16,185,129,0.35); border-radius:8px; padding:0.75rem 1rem; display:flex; justify-content:space-between; align-items:center; margin-bottom:0.75rem; flex-wrap:wrap; gap:0.5rem;">
                  <div style="display:flex; align-items:center; gap:0.6rem;">
                    <span style="color:#10b981; font-size:1.1rem;">✓</span>
                    <div>
                      <div style="color:#34d399; font-weight:700; font-size:0.85rem;">${cert.signed_document_name || 'Signed Copy Attached'}</div>
                      <div style="color:#94a3b8; font-size:0.72rem;">${cert.signed_document_size || ''} ${cert.signed_document_date ? '&bull; Attached ' + this.formatDate(cert.signed_document_date) : ''}</div>
                    </div>
                  </div>
                  <div style="display:flex; gap:0.5rem;">
                    <a href="${cert.signed_document_url || cert.signed_document_base64}" target="_blank" class="fin-btn-quick" style="text-decoration:none; color:#38bdf8; border-color:rgba(56,189,248,0.4); padding:3px 8px; font-size:0.74rem;">👁️ View</a>
                    <button type="button" class="fin-btn-quick" style="color:#38bdf8; border-color:rgba(56,189,248,0.4); padding:3px 8px; font-size:0.74rem;" onclick="window.finApp.openSignedWorkCompletionModal('${cert.id}')">🔄 Manage / Replace</button>
                  </div>
                </div>
              ` : `
                <div style="background:rgba(15,23,42,0.5); border:1px dashed rgba(56,189,248,0.3); border-radius:8px; padding:0.9rem 1rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.6rem;">
                  <div style="font-size:0.80rem; color:#cbd5e1;">
                    No client-signed copy attached yet.
                  </div>
                  <button type="button" class="fin-btn-quick" style="color:#38bdf8; border-color:rgba(56,189,248,0.4); font-size:0.75rem;" onclick="window.finApp.openSignedWorkCompletionModal('${cert.id}')">
                    <span>📎</span><span>Upload &amp; Attach Signed Copy</span>
                  </button>
                </div>
              `}
            </div>

            <div class="fin-modal-footer" style="padding:1.25rem 0 0 0; display:flex; justify-content:flex-end; gap:0.85rem; border-top:1px solid rgba(255,255,255,0.1); background:transparent;">
              <button type="button" class="fin-btn-quick" onclick="window.finApp.closeModal('modal-wcc-edit')">Cancel</button>
              <button type="submit" class="fin-btn-quick primary">💾 ${isEdit ? 'Save & Update Certificate' : 'Save & Issue Certificate'}</button>
            </div>
          </form>
        </div>
      </div>`;

    this.showCustomModal(modalHtml);

    const form = document.getElementById('form-wcc-edit');
    if (form) {
      form.onsubmit = async (e) => {
        e.preventDefault();
        const updated = {
          ...cert,
          id: document.getElementById('wcc-id').value,
          cert_no: document.getElementById('wcc-cert-no').value.trim(),
          reference_no: document.getElementById('wcc-cert-no').value.trim(),
          date: document.getElementById('wcc-date').value,
          time: document.getElementById('wcc-time').value.trim(),
          client_name: document.getElementById('wcc-client-name').value.trim(),
          main_client: document.getElementById('wcc-main-client').value.trim(),
          contact_person: document.getElementById('wcc-contact-person').value.trim(),
          email: document.getElementById('wcc-email').value.trim(),
          subcontract_agreement: document.getElementById('wcc-subcontract-agreement').value.trim(),
          po_no: document.getElementById('wcc-subcontract-agreement').value.trim(),
          project_name: document.getElementById('wcc-project-name').value.trim(),
          scope_description: document.getElementById('wcc-scope-desc').value.trim(),
          body_text: document.getElementById('wcc-body-text').value.trim(),
          acceptance_statement: document.getElementById('wcc-acceptance').value.trim(),
          authorized_signatory_client: document.getElementById('wcc-client-sig').value.trim(),
          authorized_signatory_rayan: document.getElementById('wcc-rayan-sig').value.trim(),
          status: document.getElementById('wcc-status').value,
          include_stamp: document.getElementById('wcc-inc-stamp').checked,
          include_signature: document.getElementById('wcc-inc-sig').checked,
          updated_at: new Date().toISOString()
        };

        if (!this.db.work_completion_certificates) {
          this.db.work_completion_certificates = [];
        }

        const idx = this.db.work_completion_certificates.findIndex(c => c.id === updated.id);
        if (idx >= 0) {
          this.db.work_completion_certificates[idx] = { ...this.db.work_completion_certificates[idx], ...updated };
        } else {
          this.db.work_completion_certificates.unshift(updated);
        }

        try {
          localStorage.setItem('rayan_fin_db_cache', JSON.stringify(this.db));
        } catch (err) { }

        this.closeModal('modal-wcc-edit');
        this.renderActiveTab();
        this.showNotification(`Work Completion Certificate ${updated.cert_no} saved successfully.`, 'success');

        await this.syncApi('save_work_completion', { certificate: updated });
      };
    }
  };

  // ==========================================================================
  // 6. DELIVERY NOTE EDIT MODAL
  // ==========================================================================
  proto.openDeliveryNoteModal = function (dnId = null) {
    const isEdit = Boolean(dnId);
    let dn = null;
    if (isEdit) {
      dn = (this.db?.delivery_notes || []).find(n => n.id === dnId || n.dn_no === dnId);
    }
    if (!dn) {
      const nextNum = getNextSequenceNumber(this.db?.delivery_notes, ['dn_no'], 1000);
      dn = {
        id: `dn-${Date.now()}`,
        dn_no: `DN-REC-${nextNum}`,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        po_reference: 'PODSUB-2026/0810',
        client_name: 'M/S TOP ROCK INTERIORS LLC',
        project_name: 'The New Dubai Police Academy @ Alrowaiyah, Dubai Fit out Work',
        site_location: 'Alrowaiyah, Dubai - Sector 4 Gate 2',
        vehicle_no: 'DXB-54219',
        driver_name: 'Abdul Rashid',
        driver_contact: '+971 55 819 4022',
        dispatch_from: 'Rayan Central Fabrication & Storage Yard - Mussafah M-36',
        receiver_name: 'Site Supervisor Tariq',
        receiver_eid: '784-1988-4459201-1',
        status: 'Delivered',
        notes: 'All materials inspected at dispatch and unloaded in verified sound structural condition.',
        items: [
          { srl: 1, description: 'Gypsum Board 12.5mm Moisture Resistant Standard', unit: 'Sheets', qty_ordered: 250, qty_delivered: 250, remarks: 'Prime Quality' },
          { srl: 2, description: 'Galvanized Steel Studs 70mm x 3.0m Heavy Duty', unit: 'Pcs', qty_ordered: 180, qty_delivered: 180, remarks: 'Verified Gauge' },
          { srl: 3, description: 'Acoustic Insulation Mineral Wool 50mm 48kg/m3', unit: 'Rolls', qty_ordered: 45, qty_delivered: 45, remarks: 'Standard Fire Rated' }
        ],
        dispatched_by: 'Logistics Supervisor Rashid Khan',
        include_stamp: true,
        include_signature: true
      };
    }

    const items = dn.items && dn.items.length ? dn.items : [
      { srl: 1, description: 'Materials / Subcontracting Procurement Items', unit: 'LS', qty_ordered: 1, qty_delivered: 1, remarks: 'Good Condition' }
    ];

    const modalHtml = `
      <div class="fin-modal-backdrop open" id="modal-dn-edit">
        <div class="fin-modal-dialog" style="max-width:960px; max-height:92vh; background:#0d1527; border:1px solid rgba(56,189,248,0.25); box-shadow:0 25px 70px rgba(0,0,0,0.85), 0 0 40px rgba(0,153,230,0.12); display:flex; flex-direction:column; border-radius:16px; overflow:hidden;">
          <div class="fin-modal-header" style="background:linear-gradient(180deg, rgba(30,41,59,0.7) 0%, rgba(15,23,42,0.85) 100%); padding:1.25rem 1.75rem; border-bottom:1px solid rgba(255,255,255,0.1); display:flex; justify-content:space-between; align-items:center;">
            <div style="display:flex; align-items:center; gap:0.75rem;">
              <div style="width:38px; height:38px; border-radius:10px; background:linear-gradient(135deg, rgba(56,189,248,0.2) 0%, rgba(0,153,230,0.3) 100%); border:1px solid rgba(56,189,248,0.35); display:flex; align-items:center; justify-content:center; font-size:1.3rem;">🚚</div>
              <div>
                <h3 class="fin-modal-title" style="margin:0; font-size:1.25rem; font-weight:800; color:#f8fafc; letter-spacing:-0.01em;">
                  ${isEdit ? 'Edit Material Delivery Note' : 'Create Material Delivery Note'}
                </h3>
                <p style="margin:2px 0 0; font-size:0.78rem; color:#94a3b8;">Official Material Dispatch Voucher &amp; Storekeeper Receipt • إذن تسليم مواد</p>
              </div>
            </div>
            <button type="button" class="fin-modal-close" onclick="window.finApp.closeModal('modal-dn-edit')" style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1); width:32px; height:32px; border-radius:8px; color:#cbd5e1; font-size:1.1rem; display:flex; align-items:center; justify-content:center; cursor:pointer; transition:all 0.2s ease;">&times;</button>
          </div>
          <form id="form-dn-edit" class="fin-modal-body" style="padding:1.5rem 1.75rem; overflow-y:auto; flex:1; display:flex; flex-direction:column; gap:1.25rem;">
            <input type="hidden" id="dn-id" value="${dn.id}">

            <!-- Card 1: Dispatch & Reference Info -->
            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title">
                  <span>📋</span>
                  <span>Dispatch &amp; Reference Information</span>
                </div>
              </div>
              <div class="fin-form-grid-3">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Delivery Note # <span style="color:#ef4444;">*</span></label>
                  <input type="text" id="dn-number" class="fin-form-input" value="${dn.dn_no}" required style="font-weight:700; color:#38bdf8;">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Dispatch Date <span style="color:#ef4444;">*</span></label>
                  <input type="date" id="dn-date" class="fin-form-input" value="${dn.date}" required>
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">PO / LPO Reference</label>
                  <input type="text" id="dn-po-ref" class="fin-form-input" value="${dn.po_reference || ''}" placeholder="PODSUB-2026/0810">
                </div>
              </div>
            </div>

            <!-- Card 2: Consignee & Project Delivery Site -->
            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title">
                  <span>🏢</span>
                  <span>Consignee &amp; Project Site Details</span>
                </div>
              </div>
              <div class="fin-form-grid-2" style="margin-bottom:1.15rem;">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Consignee / Client Name <span style="color:#ef4444;">*</span></label>
                  <input type="text" id="dn-client-name" class="fin-form-input" value="${dn.client_name}" required placeholder="M/S TOP ROCK INTERIORS LLC">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Project Name <span style="color:#ef4444;">*</span></label>
                  <input type="text" id="dn-project-name" class="fin-form-input" value="${dn.project_name}" required placeholder="The New Dubai Police Academy">
                </div>
              </div>
              <div class="fin-form-grid-2">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Dispatch Yard / Storage Origin</label>
                  <input type="text" id="dn-dispatch-from" class="fin-form-input" value="${dn.dispatch_from || ''}" placeholder="Rayan Central Storage Yard - Mussafah M-36">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Site Delivery Gate / Location <span style="color:#ef4444;">*</span></label>
                  <input type="text" id="dn-site-location" class="fin-form-input" value="${dn.site_location || ''}" required placeholder="Alrowaiyah, Dubai Gate 2">
                </div>
              </div>
            </div>

            <!-- Card 3: Logistics, Vehicle & Driver Information -->
            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title">
                  <span>🚛</span>
                  <span>Logistics, Vehicle &amp; Driver Information</span>
                </div>
              </div>
              <div class="fin-form-grid-3">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Vehicle / Truck Plate #</label>
                  <input type="text" id="dn-vehicle-no" class="fin-form-input" value="${dn.vehicle_no || ''}" placeholder="DXB-54219">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Driver Name</label>
                  <input type="text" id="dn-driver-name" class="fin-form-input" value="${dn.driver_name || ''}" placeholder="Abdul Rashid">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Driver Mobile Contact</label>
                  <input type="text" id="dn-driver-contact" class="fin-form-input" value="${dn.driver_contact || ''}" placeholder="+971 55 819 4022">
                </div>
              </div>
            </div>

            <!-- Card 4: Delivered Material Line Items -->
            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div>
                  <div class="fin-form-section-title">
                    <span>📦</span>
                    <span>Delivered Material Items</span>
                  </div>
                  <div class="fin-form-section-desc">Itemize materials, specifications, and verified dispatched quantities</div>
                </div>
                <button type="button" class="fin-btn-quick" style="padding:6px 14px; font-size:0.78rem; border-color:#38bdf8; color:#38bdf8; display:flex; align-items:center; gap:0.4rem; font-weight:700;" onclick="window.finApp.addDeliveryItemRow()">
                  <span>+</span>
                  <span>Add Material Item</span>
                </button>
              </div>

              <div style="overflow-x:auto; border:1px solid rgba(255,255,255,0.08); border-radius:10px; background:rgba(11,17,30,0.65);">
                <table class="fin-line-item-table" style="width:100%; border-collapse:collapse; margin:0;" id="table-dn-items">
                  <thead>
                    <tr>
                      <th style="padding:0.75rem 0.85rem; width:44%;">Material Description / Specification</th>
                      <th style="padding:0.75rem 0.85rem; width:13%;">Unit</th>
                      <th style="padding:0.75rem 0.85rem; width:12%; text-align:right;">Qty Ordered</th>
                      <th style="padding:0.75rem 0.85rem; width:12%; text-align:right;">Qty Delivered</th>
                      <th style="padding:0.75rem 0.85rem; width:15%;">Condition / Remarks</th>
                      <th style="padding:0.75rem 0.85rem; width:4%; text-align:center;"></th>
                    </tr>
                  </thead>
                  <tbody id="dn-items-body">
                    ${items.map((item, idx) => `
                      <tr class="dn-item-row">
                        <td style="padding:0.5rem 0.65rem;">
                          <input type="text" class="fin-form-input dn-item-desc" value="${item.description || ''}" placeholder="Material description / specification" required style="width:100%; font-size:0.83rem;">
                        </td>
                        <td style="padding:0.5rem 0.65rem;">
                          <input type="text" class="fin-form-input dn-item-unit" value="${item.unit || 'Nos'}" placeholder="Unit (Sheets, Pcs)" style="width:100%; font-size:0.83rem;">
                        </td>
                        <td style="padding:0.5rem 0.65rem;">
                          <input type="number" step="any" class="fin-form-input dn-item-ordered" value="${item.qty_ordered || 1}" style="width:100%; text-align:right; font-size:0.83rem; font-weight:600;">
                        </td>
                        <td style="padding:0.5rem 0.65rem;">
                          <input type="number" step="any" class="fin-form-input dn-item-delivered" value="${item.qty_delivered || 1}" style="width:100%; text-align:right; font-size:0.83rem; font-weight:700; color:#10b981;">
                        </td>
                        <td style="padding:0.5rem 0.65rem;">
                          <input type="text" class="fin-form-input dn-item-remarks" value="${item.remarks || 'Prime Quality'}" placeholder="Sound Condition" style="width:100%; font-size:0.83rem;">
                        </td>
                        <td style="padding:0.5rem 0.65rem; text-align:center;">
                          <button type="button" class="fin-row-del-btn" onclick="window.finApp.removeDeliveryItemRow(this)" title="Remove Item">&times;</button>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Card 5: Receiver & Logistics Verification -->
            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title">
                  <span>✍️</span>
                  <span>Site Receiving &amp; Logistics Verification</span>
                </div>
              </div>
              <div class="fin-form-grid-2" style="margin-bottom:1.15rem;">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Receiver Name &amp; Designation</label>
                  <input type="text" id="dn-receiver-name" class="fin-form-input" value="${dn.receiver_name || ''}" placeholder="Site Supervisor Tariq">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Receiver Emirates ID</label>
                  <input type="text" id="dn-receiver-eid" class="fin-form-input" value="${dn.receiver_eid || ''}" placeholder="784-1988-4459201-1">
                </div>
              </div>
              <div class="fin-form-group" style="margin-bottom:0;">
                <label class="fin-form-label">Dispatched By &amp; Verification Remarks</label>
                <input type="text" id="dn-dispatched-by" class="fin-form-input" value="${dn.dispatched_by || 'Logistics Supervisor Rashid Khan'}">
              </div>
            </div>

            <!-- Card 6: Dual Authorization Seals -->
            <div class="fin-auth-badge-card">
              <label class="fin-auth-checkbox-label">
                <input type="checkbox" id="dn-inc-stamp" ${dn.include_stamp !== false ? 'checked' : ''}>
                <span>Include Official Company Stamp (Blue Rayan Round Stamp)</span>
              </label>
              <label class="fin-auth-checkbox-label">
                <input type="checkbox" id="dn-inc-sig" ${dn.include_signature !== false ? 'checked' : ''}>
                <span>Include Authorized Signatures</span>
              </label>
            </div>

            <div class="fin-modal-footer" style="padding:1.25rem 0 0 0; display:flex; justify-content:flex-end; gap:0.85rem; border-top:1px solid rgba(255,255,255,0.1); background:transparent;">
              <button type="button" class="fin-btn-quick" onclick="window.finApp.closeModal('modal-dn-edit')">Cancel</button>
              <button type="submit" class="fin-btn-quick primary">💾 ${isEdit ? 'Save & Update Delivery Note' : 'Save & Issue Delivery Note'}</button>
            </div>
          </form>
        </div>
      </div>`;

    this.showCustomModal(modalHtml);

    const form = document.getElementById('form-dn-edit');
    if (form) {
      form.onsubmit = async (e) => {
        e.preventDefault();
        const rows = Array.from(document.querySelectorAll('#dn-items-body .dn-item-row'));
        const items = rows.map((r, i) => ({
          srl: i + 1,
          description: r.querySelector('.dn-item-desc')?.value.trim() || '',
          unit: r.querySelector('.dn-item-unit')?.value.trim() || 'Nos',
          qty_ordered: parseFloat(r.querySelector('.dn-item-ordered')?.value) || 1,
          qty_delivered: parseFloat(r.querySelector('.dn-item-delivered')?.value) || 1,
          remarks: r.querySelector('.dn-item-remarks')?.value.trim() || 'Sound Condition'
        })).filter(it => it.description);

        const updated = {
          id: document.getElementById('dn-id').value,
          dn_no: document.getElementById('dn-number').value.trim(),
          reference_no: document.getElementById('dn-number').value.trim(),
          date: document.getElementById('dn-date').value,
          po_reference: document.getElementById('dn-po-ref').value.trim(),
          client_name: document.getElementById('dn-client-name').value.trim(),
          project_name: document.getElementById('dn-project-name').value.trim(),
          dispatch_from: document.getElementById('dn-dispatch-from').value.trim(),
          site_location: document.getElementById('dn-site-location').value.trim(),
          vehicle_no: document.getElementById('dn-vehicle-no').value.trim(),
          driver_name: document.getElementById('dn-driver-name').value.trim(),
          driver_contact: document.getElementById('dn-driver-contact').value.trim(),
          items: items,
          receiver_name: document.getElementById('dn-receiver-name').value.trim(),
          receiver_eid: document.getElementById('dn-receiver-eid').value.trim(),
          dispatched_by: document.getElementById('dn-dispatched-by').value.trim(),
          include_stamp: document.getElementById('dn-inc-stamp').checked,
          include_signature: document.getElementById('dn-inc-sig').checked,
          status: 'Delivered',
          updated_at: new Date().toISOString()
        };

        if (!this.db.delivery_notes) {
          this.db.delivery_notes = [];
        }

        const idx = this.db.delivery_notes.findIndex(n => n.id === updated.id);
        if (idx >= 0) {
          this.db.delivery_notes[idx] = { ...this.db.delivery_notes[idx], ...updated };
        } else {
          this.db.delivery_notes.unshift(updated);
        }

        try {
          localStorage.setItem('rayan_fin_db_cache', JSON.stringify(this.db));
        } catch (err) { }

        this.closeModal('modal-dn-edit');
        this.renderActiveTab();
        this.showNotification(`Delivery Note ${updated.dn_no} saved successfully.`, 'success');

        await this.syncApi('save_delivery_note', { delivery_note: updated });
      };
    }
  };

  proto.addDeliveryItemRow = function () {
    const tbody = document.getElementById('dn-items-body');
    if (!tbody) return;
    const tr = document.createElement('tr');
    tr.className = 'dn-item-row';
    tr.innerHTML = `
      <td style="padding:0.5rem 0.65rem;">
        <input type="text" class="fin-form-input dn-item-desc" value="" placeholder="Material description / specification" required style="width:100%; font-size:0.83rem;">
      </td>
      <td style="padding:0.5rem 0.65rem;">
        <input type="text" class="fin-form-input dn-item-unit" value="Nos" placeholder="Unit (Sheets, Pcs)" style="width:100%; font-size:0.83rem;">
      </td>
      <td style="padding:0.5rem 0.65rem;">
        <input type="number" step="any" class="fin-form-input dn-item-ordered" value="1" style="width:100%; text-align:right; font-size:0.83rem; font-weight:600;">
      </td>
      <td style="padding:0.5rem 0.65rem;">
        <input type="number" step="any" class="fin-form-input dn-item-delivered" value="1" style="width:100%; text-align:right; font-size:0.83rem; font-weight:700; color:#10b981;">
      </td>
      <td style="padding:0.5rem 0.65rem;">
        <input type="text" class="fin-form-input dn-item-remarks" value="Prime Quality" placeholder="Sound Condition" style="width:100%; font-size:0.83rem;">
      </td>
      <td style="padding:0.5rem 0.65rem; text-align:center;">
        <button type="button" class="fin-row-del-btn" onclick="window.finApp.removeDeliveryItemRow(this)" title="Remove Item">&times;</button>
      </td>
    `;
    tbody.appendChild(tr);
  };

  proto.removeDeliveryItemRow = function (btn) {
    const row = btn.closest('.dn-item-row');
    if (row) row.remove();
  };

  // ==========================================================================
  // 7. SUBCONTRACTOR UNDERTAKING LETTER EDIT MODAL
  // ==========================================================================
  proto.openUndertakingLetterModal = function (letterId = null) {
    const isEdit = Boolean(letterId);
    let ult = null;
    if (isEdit) {
      ult = (this.db?.undertaking_letters || []).find(l => l.id === letterId || l.ref_no === letterId);
    }
    if (!ult) {
      const nextNum = getNextSequenceNumber(this.db?.undertaking_letters, ['ref_no', 'reference_no'], 11005);
      ult = {
        id: `ult-${Date.now()}`,
        ref_no: `REC-RG-ULT-${nextNum}`,
        date: new Date().toISOString().split('T')[0],
        attention: 'Project Manager',
        attention_company: 'M/S TOP ROCK INTERIORS LLC',
        client_name: 'M/S TOP ROCK INTERIORS LLC',
        project_name: 'The New Dubai Police Academy @ Alrowaiyah, Dubai Fit out Work',
        activity_type: 'Interiors Work',
        subject: 'Subcontractor Undertaking letter M/S RAYAN ENGINEERING AND CONTRACTING L.L.C – S.P.C,',
        body_text: `With reference to the above-mentioned project/ subject we hereby confirm that we have subcontractor agreement with M/S TOP ROCK INTERIORS LLC,\n\nUpon terms and conditions in line with our contract being deputed for (Interiors Work) activities in your project M/S RAYAN ENGINEERING AND CONTRACTING L.L.C – S.P.C,,, will be responsible for any precautionary measures as far as safety is concerned and also agree that we will follow M/S TOP ROCK INTERIORS LLC \`s safety policy, M/S TOP ROCK INTERIORS LLC, HSE Plan and site safety rules based on DM/Trakhees regulations and Workmen Compensation Policy against all sums payable under the UAE Federal Decree - Law No. 33 of 2021, Article 37, also we agree that in case of any accidents or incidents occurred to any of the above company\`s workers or our employees we will take full responsibility of the person\`s treatments and any consequences like penalty or any legal complications related to the accident/incident also we agree that we can terminate above companies at any time if the violate HSE regulations set by the authorities.`,
        responsible_person: 'Eng. Bakhteyar Alam',
        designation: 'Construction Manager',
        include_stamp: true,
        include_signature: true,
        status: 'Active',
        employees: [
          { srl: 1, name: 'BHAGWAN DEEN MOLEY', emirates_id: '784-1983-8618357-2', nationality: 'Indian', profession: 'RG/JUMA ALROKN' },
          { srl: 2, name: 'CHAETU PRASAD YADAV MOLE YADAV', emirates_id: '784-1980-0879530-8', nationality: 'Indian', profession: 'RG/JUMA ALROKN' },
          { srl: 3, name: 'SHAHBAN ALI AKBAR ALI', emirates_id: '784-2003-1266689-2', nationality: 'Indian', profession: 'RG/JUMA ALROKN' },
          { srl: 4, name: 'ELIUS MOROL MD ALAM MOROL', emirates_id: '784-1999-8851573-2', nationality: 'Bangladesh', profession: 'RG/JUMA ALROKN' },
          { srl: 5, name: 'ASHOK KUMAR BABU LAL', emirates_id: '784-1982-6097953-3', nationality: 'Indian', profession: 'RG/JUMA ALROKN' },
          { srl: 6, name: 'OM PRAKASH KANHAIYA LAL', emirates_id: '784-1998-2546929-1', nationality: 'Indian', profession: 'RG/JUMA ALROKN' },
          { srl: 7, name: 'WAJID ALI SOLAHU', emirates_id: '784-1991-5410265-3', nationality: 'Indian', profession: 'RG/JUMA ALROKN' },
          { srl: 8, name: 'BIRENDRA YADAV', emirates_id: '784-2001-5776745-8', nationality: 'Nepal', profession: 'RG/TRUST WAY' },
          { srl: 9, name: 'FOOL CHANDRA SALIKRAM', emirates_id: '784-1998-5293711-1', nationality: 'Indian', profession: 'RG/TRUST WAY' }
        ]
      };
    }

    const employees = ult.employees && ult.employees.length ? ult.employees : [
      { srl: 1, name: 'BHAGWAN DEEN MOLEY', emirates_id: '784-1983-8618357-2', nationality: 'Indian', profession: 'RG/JUMA ALROKN' }
    ];

    const modalHtml = `
      <div class="fin-modal-backdrop open" id="modal-ult-edit">
        <div class="fin-modal-dialog" style="max-width:960px; max-height:92vh; background:#0d1527; border:1px solid rgba(56,189,248,0.25); box-shadow:0 25px 70px rgba(0,0,0,0.85), 0 0 40px rgba(0,153,230,0.12); display:flex; flex-direction:column; border-radius:16px; overflow:hidden;">
          <div class="fin-modal-header" style="background:linear-gradient(180deg, rgba(30,41,59,0.7) 0%, rgba(15,23,42,0.85) 100%); padding:1.25rem 1.75rem; border-bottom:1px solid rgba(255,255,255,0.1); display:flex; justify-content:space-between; align-items:center;">
            <div style="display:flex; align-items:center; gap:0.75rem;">
              <div style="width:38px; height:38px; border-radius:10px; background:linear-gradient(135deg, rgba(56,189,248,0.2) 0%, rgba(0,153,230,0.3) 100%); border:1px solid rgba(56,189,248,0.35); display:flex; align-items:center; justify-content:center; font-size:1.3rem;">🛡️</div>
              <div>
                <h3 class="fin-modal-title" style="margin:0; font-size:1.25rem; font-weight:800; color:#f8fafc; letter-spacing:-0.01em;">
                  ${isEdit ? 'Edit Subcontractor Undertaking Letter' : 'Create Subcontractor Undertaking Letter'}
                </h3>
                <p style="margin:2px 0 0; font-size:0.78rem; color:#94a3b8;">UAE Federal Decree Law 33 of 2021 Legal Compliance Undertaking • خطاب تعهد</p>
              </div>
            </div>
            <button type="button" class="fin-modal-close" onclick="window.finApp.closeModal('modal-ult-edit')" style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1); width:32px; height:32px; border-radius:8px; color:#cbd5e1; font-size:1.1rem; display:flex; align-items:center; justify-content:center; cursor:pointer; transition:all 0.2s ease;">&times;</button>
          </div>
          <form id="form-ult-edit" class="fin-modal-body" style="padding:1.5rem 1.75rem; overflow-y:auto; flex:1; display:flex; flex-direction:column; gap:1.25rem;">
            <input type="hidden" id="ult-id" value="${ult.id}">

            <!-- Card 1: Document Reference & Date -->
            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title">
                  <span>📋</span>
                  <span>Document Reference &amp; Date</span>
                </div>
              </div>
              <div class="fin-form-grid-2">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Reference Number <span style="color:#ef4444;">*</span></label>
                  <input type="text" id="ult-ref-no" class="fin-form-input" value="${ult.ref_no}" required style="font-weight:700; color:#38bdf8;">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Letter Date <span style="color:#ef4444;">*</span></label>
                  <input type="date" id="ult-date" class="fin-form-input" value="${ult.date}" required>
                </div>
              </div>
            </div>

            <!-- Card 2: Contractor & Project Details -->
            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title">
                  <span>🏢</span>
                  <span>Recipient Contractor &amp; Project Details</span>
                </div>
              </div>
              <div class="fin-form-grid-2" style="margin-bottom:1.15rem;">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Attention (Contact / Title)</label>
                  <input type="text" id="ult-attention" class="fin-form-input" value="${ult.attention || 'Project Manager'}" placeholder="Project Manager">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Contractor / Client Company <span style="color:#ef4444;">*</span></label>
                  <input type="text" id="ult-client-name" class="fin-form-input" value="${ult.client_name || ult.attention_company}" required placeholder="M/S TOP ROCK INTERIORS LLC">
                </div>
              </div>
              <div style="display:grid; grid-template-columns:1.5fr 1fr; gap:1.15rem; margin-bottom:1.15rem;">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Project Name &amp; Fit-Out Scope <span style="color:#ef4444;">*</span></label>
                  <input type="text" id="ult-project-name" class="fin-form-input" value="${ult.project_name}" required placeholder="The New Dubai Police Academy @ Alrowaiyah">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Activity Type (in parentheses)</label>
                  <input type="text" id="ult-activity-type" class="fin-form-input" value="${ult.activity_type || 'Interiors Work'}" placeholder="Interiors Work">
                </div>
              </div>
              <div class="fin-form-group" style="margin-bottom:0;">
                <label class="fin-form-label">Subject Line <span style="color:#ef4444;">*</span></label>
                <input type="text" id="ult-subject" class="fin-form-input" value="${ult.subject}" required>
              </div>
            </div>

            <!-- Card 3: Legal Declarations -->
            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title">
                  <span>⚖️</span>
                  <span>Undertaking Legal Declarations (UAE Federal Decree Law 33 of 2021)</span>
                </div>
              </div>
              <div class="fin-form-group" style="margin-bottom:0;">
                <label class="fin-form-label">Mandatory Legal Clauses &amp; Wage Protection Declarations <span style="color:#ef4444;">*</span></label>
                <textarea id="ult-body-text" class="fin-form-textarea" rows="7" style="resize:vertical; font-family:inherit; line-height:1.55;" required>${ult.body_text}</textarea>
              </div>
            </div>

            <!-- Card 4: Deputed Workforce Table -->
            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div>
                  <div class="fin-form-section-title">
                    <span>👷</span>
                    <span>Deputed Workforce / Employee List</span>
                  </div>
                  <div class="fin-form-section-desc">Certified personnel roster under corporate sponsorship with verified Emirates IDs</div>
                </div>
                <button type="button" class="fin-btn-quick" style="padding:6px 14px; font-size:0.78rem; border-color:#38bdf8; color:#38bdf8; display:flex; align-items:center; gap:0.4rem; font-weight:700;" onclick="window.finApp.addUndertakingEmployeeRow()">
                  <span>+</span>
                  <span>Add Deputed Worker</span>
                </button>
              </div>

              <div style="overflow-x:auto; border:1px solid rgba(255,255,255,0.08); border-radius:10px; background:rgba(11,17,30,0.65);">
                <table class="fin-line-item-table" style="width:100%; border-collapse:collapse; margin:0;" id="table-ult-employees">
                  <thead>
                    <tr>
                      <th style="padding:0.75rem 0.85rem; width:32%;">Worker Full Name</th>
                      <th style="padding:0.75rem 0.85rem; width:26%;">Emirates ID</th>
                      <th style="padding:0.75rem 0.85rem; width:18%;">Nationality</th>
                      <th style="padding:0.75rem 0.85rem; width:20%;">Profession / Trade</th>
                      <th style="padding:0.75rem 0.85rem; width:4%; text-align:center;"></th>
                    </tr>
                  </thead>
                  <tbody id="ult-employees-body">
                    ${employees.map((emp, idx) => `
                      <tr class="ult-emp-row">
                        <td style="padding:0.5rem 0.65rem;">
                          <input type="text" class="fin-form-input ult-emp-name" value="${emp.name || ''}" placeholder="Full Name" required style="width:100%; font-size:0.83rem;">
                        </td>
                        <td style="padding:0.5rem 0.65rem;">
                          <input type="text" class="fin-form-input ult-emp-eid" value="${emp.emirates_id || ''}" placeholder="784-XXXX-XXXXXXX-X" required style="width:100%; font-size:0.83rem; font-weight:600;">
                        </td>
                        <td style="padding:0.5rem 0.65rem;">
                          <input type="text" class="fin-form-input ult-emp-nat" value="${emp.nationality || 'Indian'}" placeholder="Nationality" style="width:100%; font-size:0.83rem;">
                        </td>
                        <td style="padding:0.5rem 0.65rem;">
                          <input type="text" class="fin-form-input ult-emp-prof" value="${emp.profession || 'RG/JUMA ALROKN'}" placeholder="Profession" style="width:100%; font-size:0.83rem;">
                        </td>
                        <td style="padding:0.5rem 0.65rem; text-align:center;">
                          <button type="button" class="fin-row-del-btn" onclick="window.finApp.removeUndertakingEmployeeRow(this)" title="Remove Worker">&times;</button>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Card 5: Rayan Responsible Signatory -->
            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title">
                  <span>✍️</span>
                  <span>Rayan Responsible Management Signatory</span>
                </div>
              </div>
              <div class="fin-form-grid-2">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Responsible Person (Signatory) <span style="color:#ef4444;">*</span></label>
                  <input type="text" id="ult-resp-person" class="fin-form-input" value="${ult.responsible_person || 'Eng. Bakhteyar Alam'}" required>
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Designation</label>
                  <input type="text" id="ult-designation" class="fin-form-input" value="${ult.designation || 'Construction Manager'}">
                </div>
              </div>
            </div>

            <!-- Card 6: Official Authorization Seals -->
            <div class="fin-auth-badge-card">
              <label class="fin-auth-checkbox-label">
                <input type="checkbox" id="ult-inc-stamp" ${ult.include_stamp !== false ? 'checked' : ''}>
                <span>Include Official Company Stamp (Blue Rayan Round Stamp)</span>
              </label>
              <label class="fin-auth-checkbox-label">
                <input type="checkbox" id="ult-inc-sig" ${ult.include_signature !== false ? 'checked' : ''}>
                <span>Include Construction Manager Signature</span>
              </label>
            </div>

            <div class="fin-modal-footer" style="padding:1.25rem 0 0 0; display:flex; justify-content:flex-end; gap:0.85rem; border-top:1px solid rgba(255,255,255,0.1); background:transparent;">
              <button type="button" class="fin-btn-quick" onclick="window.finApp.closeModal('modal-ult-edit')">Cancel</button>
              <button type="submit" class="fin-btn-quick primary">💾 ${isEdit ? 'Save & Update Undertaking Letter' : 'Save & Issue Undertaking Letter'}</button>
            </div>
          </form>
        </div>
      </div>`;

    this.showCustomModal(modalHtml);

    const form = document.getElementById('form-ult-edit');
    if (form) {
      form.onsubmit = async (e) => {
        e.preventDefault();
        const rows = Array.from(document.querySelectorAll('#ult-employees-body .ult-emp-row'));
        const employees = rows.map((r, i) => ({
          srl: i + 1,
          name: r.querySelector('.ult-emp-name')?.value.trim() || '',
          emirates_id: r.querySelector('.ult-emp-eid')?.value.trim() || '',
          nationality: r.querySelector('.ult-emp-nat')?.value.trim() || 'Indian',
          profession: r.querySelector('.ult-emp-prof')?.value.trim() || 'Technician'
        })).filter(emp => emp.name);

        const updated = {
          id: document.getElementById('ult-id').value,
          ref_no: document.getElementById('ult-ref-no').value.trim(),
          reference_no: document.getElementById('ult-ref-no').value.trim(),
          date: document.getElementById('ult-date').value,
          attention: document.getElementById('ult-attention').value.trim(),
          attention_company: document.getElementById('ult-client-name').value.trim(),
          client_name: document.getElementById('ult-client-name').value.trim(),
          project_name: document.getElementById('ult-project-name').value.trim(),
          activity_type: document.getElementById('ult-activity-type').value.trim(),
          subject: document.getElementById('ult-subject').value.trim(),
          body_text: document.getElementById('ult-body-text').value.trim(),
          responsible_person: document.getElementById('ult-resp-person').value.trim(),
          designation: document.getElementById('ult-designation').value.trim(),
          include_stamp: document.getElementById('ult-inc-stamp').checked,
          include_signature: document.getElementById('ult-inc-sig').checked,
          status: 'Active',
          employees: employees,
          updated_at: new Date().toISOString()
        };

        if (!this.db.undertaking_letters) {
          this.db.undertaking_letters = [];
        }

        const idx = this.db.undertaking_letters.findIndex(l => l.id === updated.id);
        if (idx >= 0) {
          this.db.undertaking_letters[idx] = { ...this.db.undertaking_letters[idx], ...updated };
        } else {
          this.db.undertaking_letters.unshift(updated);
        }

        try {
          localStorage.setItem('rayan_fin_db_cache', JSON.stringify(this.db));
        } catch (err) { }

        this.closeModal('modal-ult-edit');
        this.renderActiveTab();
        this.showNotification(`Undertaking Letter ${updated.ref_no} saved successfully.`, 'success');

        await this.syncApi('save_undertaking_letter', { undertaking_letter: updated });
      };
    }
  };

  proto.addUndertakingEmployeeRow = function () {
    const tbody = document.getElementById('ult-employees-body');
    if (!tbody) return;
    const tr = document.createElement('tr');
    tr.className = 'ult-emp-row';
    tr.innerHTML = `
      <td style="padding:0.5rem 0.65rem;">
        <input type="text" class="fin-form-input ult-emp-name" value="" placeholder="Full Name" required style="width:100%; font-size:0.83rem;">
      </td>
      <td style="padding:0.5rem 0.65rem;">
        <input type="text" class="fin-form-input ult-emp-eid" value="784-" placeholder="784-XXXX-XXXXXXX-X" required style="width:100%; font-size:0.83rem; font-weight:600;">
      </td>
      <td style="padding:0.5rem 0.65rem;">
        <input type="text" class="fin-form-input ult-emp-nat" value="Indian" placeholder="Nationality" style="width:100%; font-size:0.83rem;">
      </td>
      <td style="padding:0.5rem 0.65rem;">
        <input type="text" class="fin-form-input ult-emp-prof" value="RG/JUMA ALROKN" placeholder="Trade / Designation" style="width:100%; font-size:0.83rem;">
      </td>
      <td style="padding:0.5rem 0.65rem; text-align:center;">
        <button type="button" class="fin-row-del-btn" onclick="window.finApp.removeUndertakingEmployeeRow(this)" title="Remove Worker">&times;</button>
      </td>
    `;
    tbody.appendChild(tr);
  };

  proto.removeUndertakingEmployeeRow = function (btn) {
    const row = btn.closest('.ult-emp-row');
    if (row) row.remove();
  };

  // ==========================================================================
  // 8. CORPORATE LETTER EDIT MODAL (LATTER EDITABLE)
  // ==========================================================================
  proto.openCustomLetterModal = function (letterId = null) {
    const isEdit = Boolean(letterId);
    let ltr = null;
    if (isEdit) {
      ltr = (this.db?.custom_letters || []).find(l => l.id === letterId || l.ref_no === letterId);
    }
    if (!ltr) {
      const nextNum = getNextSequenceNumber(this.db?.custom_letters, ['ref_no', 'reference_no'], 100);
      ltr = {
        id: `let-${Date.now()}`,
        ref_no: `REC-LTR-2026-${nextNum}`,
        reference_no: `REC-LTR-2026-${nextNum}`,
        date: new Date().toISOString().split('T')[0],
        attention: 'The Project Director',
        recipient_name: 'Eng. Tariq Mansoor',
        recipient_company: 'M/S BUILDARA GENERAL CONTRACTING - L.L.C',
        address: 'Sector E-25, Abu Dhabi, United Arab Emirates',
        project_name: 'Commercial & Residential Tower Fit-Out - Sector E-25',
        subject: 'Mobilization Notice & Safety Compliance Certification for Tower Fit-Out Package',
        body_text: `Dear Sir,\n\nWe are pleased to inform you that M/S RAYAN ENGINEERING AND CONTRACTING L.L.C – S.P.C has completed all pre-mobilization formalities, statutory HSE approvals, and workforce inductions for the Commercial & Residential Tower Fit-Out project at Sector E-25, Abu Dhabi.\n\nOur specialized site MEP & civil installation teams along with necessary equipment, certified scaffolding, and approved safety gears have been deployed on site effective from today. All works will strictly adhere to the approved project specifications, DM/Civil Defense regulations, and quality standards.\n\nWe assure you of our highest standard of workmanship and timely project milestone delivery. Kindly acknowledge receipt of this letter.`,
        signatory_name: 'Eng. Bakhteyar Alam',
        designation: 'Construction Manager',
        include_stamp: true,
        include_signature: true,
        status: 'Issued'
      };
    }

    const modalHtml = `
      <div class="fin-modal-backdrop open" id="modal-ltr-edit">
        <div class="fin-modal-dialog" style="max-width:900px; max-height:92vh; background:#0d1527; border:1px solid rgba(56,189,248,0.25); box-shadow:0 25px 70px rgba(0,0,0,0.85), 0 0 40px rgba(0,153,230,0.12); display:flex; flex-direction:column; border-radius:16px; overflow:hidden;">
          <div class="fin-modal-header" style="background:linear-gradient(180deg, rgba(30,41,59,0.7) 0%, rgba(15,23,42,0.85) 100%); padding:1.25rem 1.75rem; border-bottom:1px solid rgba(255,255,255,0.1); display:flex; justify-content:space-between; align-items:center;">
            <div style="display:flex; align-items:center; gap:0.75rem;">
              <div style="width:38px; height:38px; border-radius:10px; background:linear-gradient(135deg, rgba(56,189,248,0.2) 0%, rgba(0,153,230,0.3) 100%); border:1px solid rgba(56,189,248,0.35); display:flex; align-items:center; justify-content:center; font-size:1.3rem;">✉️</div>
              <div>
                <h3 class="fin-modal-title" style="margin:0; font-size:1.25rem; font-weight:800; color:#f8fafc; letter-spacing:-0.01em;">
                  ${isEdit ? 'Edit Official Letter' : 'Compose Corporate Letter (Latter Editable)'}
                </h3>
                <p style="margin:2px 0 0; font-size:0.78rem; color:#94a3b8;">Official Company Letterhead Document &amp; Formal Notice • خطاب رسمي</p>
              </div>
            </div>
            <button type="button" class="fin-modal-close" onclick="window.finApp.closeModal('modal-ltr-edit')" style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1); width:32px; height:32px; border-radius:8px; color:#cbd5e1; font-size:1.1rem; display:flex; align-items:center; justify-content:center; cursor:pointer; transition:all 0.2s ease;">&times;</button>
          </div>
          <form id="form-ltr-edit" class="fin-modal-body" style="padding:1.5rem 1.75rem; overflow-y:auto; flex:1; display:flex; flex-direction:column; gap:1.25rem;">
            <input type="hidden" id="ltr-id" value="${ltr.id}">

            <!-- Card 1: Dispatch Reference & Date -->
            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title">
                  <span>📋</span>
                  <span>Dispatch Reference &amp; Date</span>
                </div>
              </div>
              <div class="fin-form-grid-2">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Reference Number <span style="color:#ef4444;">*</span></label>
                  <input type="text" id="ltr-ref-no" class="fin-form-input" value="${ltr.ref_no}" required style="font-weight:700; color:#38bdf8;">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Letter Date <span style="color:#ef4444;">*</span></label>
                  <input type="date" id="ltr-date" class="fin-form-input" value="${ltr.date}" required>
                </div>
              </div>
            </div>

            <!-- Card 2: Recipient Details & Project Reference -->
            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title">
                  <span>🏢</span>
                  <span>Recipient &amp; Entity Information</span>
                </div>
              </div>
              <div class="fin-form-grid-2" style="margin-bottom:1.15rem;">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Attention / Contact Name</label>
                  <input type="text" id="ltr-attention" class="fin-form-input" value="${ltr.attention || ''}" placeholder="The Project Director / General Manager">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Recipient Company <span style="color:#ef4444;">*</span></label>
                  <input type="text" id="ltr-recipient-company" class="fin-form-input" value="${ltr.recipient_company}" required placeholder="Company / Authority Name">
                </div>
              </div>
              <div class="fin-form-grid-2">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Recipient Address / City</label>
                  <input type="text" id="ltr-address" class="fin-form-input" value="${ltr.address || ''}" placeholder="Abu Dhabi, United Arab Emirates">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Project / Contract Reference</label>
                  <input type="text" id="ltr-project-name" class="fin-form-input" value="${ltr.project_name || ''}" placeholder="Project Name / Tender #">
                </div>
              </div>
            </div>

            <!-- Card 3: Letter Subject & Body -->
            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title">
                  <span>✍️</span>
                  <span>Letter Subject &amp; Paragraphs</span>
                </div>
              </div>
              <div class="fin-form-group" style="margin-bottom:1.15rem;">
                <label class="fin-form-label">Subject Line <span style="color:#ef4444;">*</span></label>
                <input type="text" id="ltr-subject" class="fin-form-input" value="${ltr.subject}" required placeholder="Subject: - ...">
              </div>
              <div class="fin-form-group" style="margin-bottom:0;">
                <label class="fin-form-label">Letter Body Text (Fully Editable Paragraphs) <span style="color:#ef4444;">*</span></label>
                <textarea id="ltr-body-text" class="fin-form-textarea" rows="9" style="resize:vertical; font-family:inherit; line-height:1.6;" required>${ltr.body_text}</textarea>
              </div>
            </div>

            <!-- Card 4: Signatory Designation -->
            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title">
                  <span>🖋️</span>
                  <span>Corporate Signatory Designation</span>
                </div>
              </div>
              <div class="fin-form-grid-2">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Signatory Name <span style="color:#ef4444;">*</span></label>
                  <input type="text" id="ltr-signatory-name" class="fin-form-input" value="${ltr.signatory_name || 'Eng. Bakhteyar Alam'}" required>
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Designation</label>
                  <input type="text" id="ltr-designation" class="fin-form-input" value="${ltr.designation || 'Construction Manager'}">
                </div>
              </div>
            </div>

            <!-- Card 5: Official Authorization Seals -->
            <div class="fin-auth-badge-card">
              <label class="fin-auth-checkbox-label">
                <input type="checkbox" id="ltr-inc-stamp" ${ltr.include_stamp !== false ? 'checked' : ''}>
                <span>Include Official Company Stamp (Blue Rayan Round Stamp)</span>
              </label>
              <label class="fin-auth-checkbox-label">
                <input type="checkbox" id="ltr-inc-sig" ${ltr.include_signature !== false ? 'checked' : ''}>
                <span>Include Authorized Signature</span>
              </label>
            </div>

            <div class="fin-modal-footer" style="padding:1.25rem 0 0 0; display:flex; justify-content:flex-end; gap:0.85rem; border-top:1px solid rgba(255,255,255,0.1); background:transparent;">
              <button type="button" class="fin-btn-quick" onclick="window.finApp.closeModal('modal-ltr-edit')">Cancel</button>
              <button type="submit" class="fin-btn-quick primary">💾 ${isEdit ? 'Save & Update Letter' : 'Save & Issue Letter'}</button>
            </div>
          </form>
        </div>
      </div>`;

    this.showCustomModal(modalHtml);

    const form = document.getElementById('form-ltr-edit');
    if (form) {
      form.onsubmit = async (e) => {
        e.preventDefault();
        const updated = {
          id: document.getElementById('ltr-id').value,
          ref_no: document.getElementById('ltr-ref-no').value.trim(),
          reference_no: document.getElementById('ltr-ref-no').value.trim(),
          date: document.getElementById('ltr-date').value,
          attention: document.getElementById('ltr-attention').value.trim(),
          recipient_company: document.getElementById('ltr-recipient-company').value.trim(),
          address: document.getElementById('ltr-address').value.trim(),
          project_name: document.getElementById('ltr-project-name').value.trim(),
          subject: document.getElementById('ltr-subject').value.trim(),
          body_text: document.getElementById('ltr-body-text').value.trim(),
          signatory_name: document.getElementById('ltr-signatory-name').value.trim(),
          designation: document.getElementById('ltr-designation').value.trim(),
          include_stamp: document.getElementById('ltr-inc-stamp').checked,
          include_signature: document.getElementById('ltr-inc-sig').checked,
          status: 'Issued',
          updated_at: new Date().toISOString()
        };

        if (!this.db.custom_letters) {
          this.db.custom_letters = [];
        }

        const idx = this.db.custom_letters.findIndex(l => l.id === updated.id);
        if (idx >= 0) {
          this.db.custom_letters[idx] = { ...this.db.custom_letters[idx], ...updated };
        } else {
          this.db.custom_letters.unshift(updated);
        }

        try {
          localStorage.setItem('rayan_fin_db_cache', JSON.stringify(this.db));
        } catch (err) { }

        this.closeModal('modal-ltr-edit');
        this.renderActiveTab();
        this.showNotification(`Letter ${updated.ref_no} saved successfully.`, 'success');

        await this.syncApi('save_custom_letter', { custom_letter: updated });
      };
    }
  };

  // ==========================================================================
  // 9. PRINT & VIEW MODALS (MATCHING EXACT UPLOADED DESIGNS)
  // ==========================================================================

  // --- Work Completion Certificate Print Modal ---
  proto.openWorkCompletionPrintModal = function (certId) {
    let cert = (this.db?.work_completion_certificates || []).find(c => c.id === certId || c.cert_no === certId);
    if (!cert && this.db?.work_completion_certificates?.length) {
      cert = this.db.work_completion_certificates[0];
    }
    if (!cert) {
      this.ensureDocumentSeedData();
      cert = this.db.work_completion_certificates[0];
    }

    const modalHtml = `
      <div class="fin-doc-modal-backdrop" id="fin-doc-print-modal" data-doc-no="${escapeHtml(cert.cert_no)}" data-doc-type="Work Completion Certificate">
        <style>
          #fin-doc-print-modal [contenteditable="true"]:hover {
            background: rgba(56, 189, 248, 0.12) !important;
            outline: 1px dashed #0284c7 !important;
            cursor: text;
          }
          #fin-doc-print-modal [contenteditable="true"]:focus {
            background: rgba(56, 189, 248, 0.22) !important;
            outline: 1.5px solid #0284c7 !important;
          }
          @media print {
            #fin-doc-print-modal [contenteditable="true"] {
              outline: none !important;
              background: transparent !important;
              padding: 0 !important;
            }
            #fin-doc-print-modal .fin-document-paper {
              min-height: 0 !important;
              height: auto !important;
              padding: 4mm 8mm 3mm 8mm !important;
              margin: 0 auto !important;
              page-break-inside: avoid !important;
              break-inside: avoid !important;
              page-break-after: avoid !important;
              break-after: avoid !important;
            }
          }
        </style>
        <div class="fin-doc-toolbar">
          <div class="fin-doc-toolbar-left">
            <div class="fin-doc-title-badge">
              <span>📜</span>
              <span>Work Completion Certificate — ${cert.cert_no || 'REC-JOB COM-11020'}</span>
            </div>
            <div class="fin-doc-type-pills">
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openInvoicePrintModal()">Tax Invoice</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openReceiptPrintModal()">Receipt Voucher</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openPaymentPrintModal()">Payment Voucher</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openBillPrintModal()">Purchase Bill</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openPOPrintModal()">Purchase Order</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openCreditNotePrintModal()">Credit Note</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openDebitNotePrintModal()">Debit Note</button>
              <button type="button" class="fin-doc-pill-btn active" onclick="window.finApp.openWorkCompletionPrintModal('${cert.id}')">Completion Cert</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openDeliveryNotePrintModal()">Delivery Note</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openUndertakingLetterPrintModal()">Undertaking Letter</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openCustomLetterPrintModal()">Official Letter</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openPayslipPrintModal()">Employee Pay Slip</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openEmploymentCertificatePrintModal()">Emp Cert</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openLetterOfAssignmentPrintModal()">Assignment Letter</button>
            </div>
          </div>
          <div class="fin-doc-toolbar-right">
            ${(cert.signed_document_url || cert.signed_document_base64) ? `
              <button type="button" class="fin-btn-print-action" style="color:#34d399; border-color:rgba(16,185,129,0.5); background:rgba(16,185,129,0.15); font-weight:700;" onclick="window.finApp.openSignedWorkCompletionModal('${cert.id}')" title="View Client-Signed &amp; Stamped Certificate">
                <span>📎</span><span>Client Signed Copy</span>
              </button>
            ` : `
              <button type="button" class="fin-btn-print-action" style="color:#38bdf8; border-color:rgba(56,189,248,0.4); background:rgba(56,189,248,0.1);" onclick="window.finApp.openSignedWorkCompletionModal('${cert.id}')" title="Attach Client-Signed Certificate">
                <span>📎</span><span>Attach Signed Cert</span>
              </button>
            `}
            <button type="button" class="fin-btn-print-action fin-btn-toggle-stamp" id="btn-toggle-stamp-sign" onclick="window.finApp.toggleDocStampSign()" title="Toggle Stamp & Signature On / Off">
              <span>🔲</span> Toggle Stamp &amp; Sign
            </button>
            <button type="button" class="fin-btn-print-action fin-btn-print-primary" onclick="window.finApp.printDocument()">
              🖨️ Print / Save as PDF
            </button>
            <button type="button" class="fin-btn-print-action fin-btn-print-ghost" onclick="window.finApp.downloadWorkCompletionDocument('${cert.id}')">
              📥 Download Document
            </button>
            <button type="button" class="fin-btn-print-action fin-btn-print-ghost" onclick="window.finApp.closeDocPrintModal(); window.finApp.openWorkCompletionModal('${cert.id}')" style="color:#f59e0b; border-color:rgba(245,158,11,0.4);">
              ✏️ Edit Certificate
            </button>
            <button type="button" class="fin-btn-print-action fin-btn-print-ghost" onclick="window.finApp.closeDocPrintModal()">
              ✕ Close
            </button>
          </div>
        </div>

        <div class="fin-doc-viewport">
          <div class="fin-document-paper" style="background:#ffffff; color:#111827; padding:7mm 12mm 6mm 12mm; font-family:'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; box-sizing:border-box; width:100%; max-width:820px; margin:0 auto 2rem auto; box-shadow:0 4px 20px rgba(0,0,0,0.08); border-radius:4px; position:relative; overflow:hidden; min-height:auto; display:flex; flex-direction:column; justify-content:space-between;">

            <!-- Center Watermark (Rayan Engineering Symbol) -->
            ${this.getRayanWatermark ? this.getRayanWatermark() : ''}

            <!-- Main Document Layer (Flex container with space-between) -->
            <div style="position:relative; z-index:1; flex:1; display:flex; flex-direction:column; justify-content:space-between;">

              <div>
                <!-- Top 3-Column Corporate Bilingual Header (No cyan strip) -->
                <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:0.45rem; gap:12px; width:100%; border-bottom:1.5px solid #0f172a; padding-bottom:4px;">
                  <!-- Column 1: Left (Logo, Company, TRN, Dynamic QR/Barcode) -->
                  <div style="flex:0 0 215px; max-width:220px; text-align:left;">
                    <div style="margin-bottom:0.25rem;">
                      <img src="/assets/docs/rayan-doc-logo.svg" alt="RAYAN ENGINEERING" style="height:38px; width:auto; display:block;">
                    </div>
                    <div style="font-size:0.72rem; font-weight:800; color:#0f172a; text-transform:uppercase; letter-spacing:0.01em; line-height:1.2; margin-bottom:2px;">
                      RAYAN ENGINEERING AND CONTRACTING LLC SPC
                    </div>
                    <div style="font-size:0.65rem; font-weight:700; color:#64748b; line-height:1.2; margin-bottom:2px;">
                      TRN: 104937380400003
                    </div>
                    ${this.getRayanDynamicVerificationCode ? this.getRayanDynamicVerificationCode(cert, 'wcc') : ''}
                  </div>

                  <!-- Column 2: Center Exact Bilingual Title -->
                  <div style="flex:1 1 auto; text-align:center; padding-top:2px; min-width:180px;">
                    <div style="font-family:'Amiri', serif; font-size:1.30rem; font-weight:700; color:#0284c7; line-height:1.15;">شهادة اتمام العمل</div>
                    <div style="font-family:'Outfit', -apple-system, sans-serif; font-size:1.20rem; font-weight:800; color:#0f172a; letter-spacing:0.02em; line-height:1.1;">WORK COMPLETION CERTIFICATE</div>
                    <div style="font-size:0.60rem; color:#64748b; font-weight:700; margin-top:2px; letter-spacing:0.04em; text-transform:uppercase;">OFFICIAL PROJECT HANDOVER &amp; SIGN-OFF</div>
                  </div>

                  <!-- Column 3: Right (Metadata & Dates) -->
                  <div style="flex:0 0 210px; max-width:215px; text-align:right;">
                    <div style="font-size:0.86rem; font-weight:800; color:#0f172a; font-family:monospace; margin-bottom:3px; white-space:nowrap;" contenteditable="true" spellcheck="false" title="Click to edit cert no">
                      # ${escapeHtml(cert.cert_no || cert.reference_no || 'REC-JOB COM-11021')}
                    </div>
                    <table style="font-size:0.66rem; border-collapse:collapse; margin-left:auto; white-space:nowrap;">
                      <tr>
                        <td style="font-weight:700; color:#64748b; padding:1px 3px 1px 0; text-align:right;">Date:</td>
                        <td style="font-weight:700; color:#0f172a; text-align:right; padding:0 3px;" contenteditable="true" spellcheck="false">${this.formatDate(cert.date)} ${cert.time || ''}</td>
                        <td style="font-family:'Amiri', serif; font-weight:700; color:#64748b; padding:1px 0 1px 3px; text-align:right; font-size:0.72rem;">:التاريخ</td>
                      </tr>
                      <tr>
                        <td style="font-weight:700; color:#64748b; padding:1px 3px 1px 0; text-align:right;">Sub-Contract:</td>
                        <td style="font-weight:800; color:#0f172a; text-align:right; padding:0 3px;" contenteditable="true" spellcheck="false">${escapeHtml(cert.subcontract_agreement || cert.po_no || 'PODSUB-2026/0810')}</td>
                        <td style="font-family:'Amiri', serif; font-weight:700; color:#64748b; padding:1px 0 1px 3px; text-align:right; font-size:0.72rem;">:العقد</td>
                      </tr>
                      <tr>
                        <td style="font-weight:700; color:#64748b; padding:1px 3px 1px 0; text-align:right;">Status:</td>
                        <td style="font-weight:800; color:#15803d; text-align:right; padding:0 3px;">COMPLETED</td>
                        <td style="font-family:'Amiri', serif; font-weight:700; color:#64748b; padding:1px 0 1px 3px; text-align:right; font-size:0.72rem;">:الحالة</td>
                      </tr>
                    </table>
                  </div>
                </div>

                <!-- Addressee / Client Section -->
                <div style="margin-bottom:0.55rem; padding:4px 8px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:4px; display:flex; justify-content:space-between; align-items:center;">
                  <div>
                    <div style="font-size:0.65rem; font-weight:700; color:#64748b;">To :</div>
                    <div style="font-size:0.78rem; font-weight:800; color:#0f172a;" contenteditable="true" spellcheck="false">${cert.contact_person || cert.to_name || 'Project Manager'}</div>
                    <div style="font-size:0.74rem; font-weight:700; color:#0284c7;" contenteditable="true" spellcheck="false">${cert.client_name || cert.to_company || 'M/S TOP ROCK INTERIORS LLC'}</div>
                  </div>
                  <div style="text-align:right; font-size:0.66rem; color:#64748b;">
                    <div>Contract Execution Handover</div>
                    <div style="font-weight:700; color:#10b981;">Final Work Completion</div>
                  </div>
                </div>

                <!-- Project Information Bilingual Box (Rayan Corporate Styling) -->
                <div style="border:1px solid #cbd5e1; border-radius:4px; overflow:hidden; margin-bottom:0.65rem; box-shadow:0 1px 3px rgba(0,0,0,0.04);">
                  <div style="background:#0f172a; color:#ffffff; padding:4px 10px; font-size:0.68rem; font-weight:800; letter-spacing:0.04em; text-transform:uppercase; display:flex; justify-content:space-between; align-items:center;">
                    <span>Project Information &amp; Technical Scope</span>
                    <span style="font-family:'Amiri', serif; font-weight:700; font-size:0.74rem;">معلومات المشروع و نطاق العمل</span>
                  </div>
                  <table style="width:100%; font-size:0.68rem; border-collapse:collapse; background:#ffffff;">
                    <tr style="border-bottom:1px solid #e2e8f0;">
                      <td style="width:16%; font-weight:700; color:#475569; padding:3px 8px; background:#f8fafc;">Project # :</td>
                      <td style="font-weight:700; color:#111827; padding:3px 8px;" contenteditable="true" spellcheck="false">${cert.project_name || 'The New Dubai Police Academy @ Alrowaiyah, Dubai Fit out Work'}</td>
                      <td style="width:18%; text-align:right; font-family:'Amiri', serif; font-weight:700; color:#64748b; padding:3px 8px;">المشروع#</td>
                    </tr>
                    <tr style="border-bottom:1px solid #e2e8f0;">
                      <td style="font-weight:700; color:#475569; padding:3px 8px; background:#f8fafc;">Client Name :</td>
                      <td style="font-weight:800; color:#111827; padding:3px 8px;" contenteditable="true" spellcheck="false">${cert.client_name || 'M/S TOP ROCK INTERIORS LLC'}</td>
                      <td style="text-align:right; font-family:'Amiri', serif; font-weight:700; color:#64748b; padding:3px 8px;">اسم كلينت</td>
                    </tr>
                    <tr style="border-bottom:1px solid #e2e8f0;">
                      <td style="font-weight:700; color:#475569; padding:3px 8px; background:#f8fafc;">Main Client :</td>
                      <td style="font-weight:700; color:#111827; padding:3px 8px;" contenteditable="true" spellcheck="false">${cert.main_client || 'Dubai Police General HQ / Engineering Department'}</td>
                      <td style="text-align:right; font-family:'Amiri', serif; font-weight:700; color:#64748b; padding:3px 8px;">كلينت الرئيسي</td>
                    </tr>
                    <tr style="border-bottom:1px solid #e2e8f0;">
                      <td style="font-weight:700; color:#475569; padding:3px 8px; background:#f8fafc;">Contact Person :</td>
                      <td style="font-weight:700; color:#111827; padding:3px 8px;" contenteditable="true" spellcheck="false">${cert.contact_person || 'Project Manager'}</td>
                      <td style="text-align:right; font-family:'Amiri', serif; font-weight:700; color:#64748b; padding:3px 8px;">اتصال شخص</td>
                    </tr>
                    <tr>
                      <td style="font-weight:700; color:#475569; padding:3px 8px; background:#f8fafc;">Email :</td>
                      <td style="font-weight:700; color:#0284c7; padding:3px 8px;" contenteditable="true" spellcheck="false">${cert.email || 'procurementofficer@toprockinteriors.com'}</td>
                      <td style="text-align:right; font-family:'Amiri', serif; font-weight:700; color:#64748b; padding:3px 8px;">بريد إلكتروني</td>
                    </tr>
                  </table>
                </div>

                <!-- Dear Sir & Certification Declarations -->
                <div style="font-size:0.74rem; line-height:1.42; color:#111827; margin-bottom:0.7rem;" contenteditable="true" spellcheck="false">
                  <div style="font-weight:700; margin-bottom:6px;">Dear Sir,</div>
                  <div style="white-space:pre-line; margin-bottom:8px;">${cert.body_text || `With respect to the subjected agreement We, Rayan Engineering and Contracting LLC-SPC Confirm and Certify that all the works mentioned in the attached scope of work (PODSUB-2026/0810) Have been Satisfactorily Executed and Completed.
(Wall Lining with Stud 50mm & Furring Channel Installation 567 Sqm)

We wish to take this opportunity to request a work completion certificate.
It would also be great if you detailed my accomplishment in this project to make it more powerful and we will be forever grateful for doing this

I accept the above works on behalf of M/S TOP ROCK INTERIORS LLC, to be complete and to my satisfaction by Rayan Engineering and Contracting LLC-SPC as specified in the PO.`}</div>
                </div>

                <!-- Two Signature Boxes Side-by-Side (Client & Rayan Engineering Official) -->
                <table style="width:100%; table-layout:fixed; border-collapse:collapse; margin-top:0.45rem; border:1.5px solid #0f172a; border-radius:4px; overflow:hidden; page-break-inside:avoid !important; break-inside:avoid !important;">
                  <colgroup>
                    <col style="width:50%;">
                    <col style="width:50%;">
                  </colgroup>
                  <tr>
                    <!-- Left: Client Signatory -->
                    <td style="vertical-align:top; padding:7px 10px; border-right:1.5px solid #0f172a; background:#fcfdfe;">
                      <div style="font-size:0.74rem; font-weight:800; color:#0f172a; margin-bottom:2px;" contenteditable="true" spellcheck="false">
                        ${cert.client_name || 'M/S TOP ROCK INTERIORS LLC'}
                      </div>
                      <div style="font-size:0.66rem; font-weight:700; color:#64748b; margin-bottom:4px;">
                        Authorized Signatory:
                      </div>
                      <div style="position:relative; width:180px; height:60px; margin:2px auto; display:flex; align-items:center; justify-content:center;">
                        <div style="border:1.5px dashed #94a3b8; border-radius:4px; width:170px; height:48px; display:flex; align-items:center; justify-content:center; color:#64748b; font-size:0.58rem; font-weight:700; background:#f8fafc; white-space:nowrap; box-sizing:border-box;">
                          [ Acceptance &amp; Official Stamp ]
                        </div>
                      </div>
                      <div style="border-top:1.5px solid #111827; width:155px; margin:3px auto 2px auto;"></div>
                      <div style="font-size:0.66rem; font-weight:800; color:#111827; text-align:center;" contenteditable="true" spellcheck="false">Client Representative</div>
                      <div style="font-size:0.59rem; color:#64748b; text-align:center;">Signature &amp; Stamp</div>
                    </td>

                    <!-- Right: Rayan Engineering Signatory with Signature First & Official Corner Stamp -->
                    <td style="vertical-align:top; padding:7px 10px; background:#ffffff;">
                      <div style="font-size:0.74rem; font-weight:800; color:#0f172a; margin-bottom:2px;" contenteditable="true" spellcheck="false">
                        RAYAN ENGINEERING AND CONTRACTING LLC SPC
                      </div>
                      <div style="font-size:0.66rem; font-weight:700; color:#64748b; margin-bottom:2px;">
                        Authorized Signatory:
                      </div>
                      ${this.renderSignatureStampBlock ? this.renderSignatureStampBlock({
                        wrapId: 'wcc-stamp-sign-wrap',
                        title: 'Authorised Signatory',
                        subtitle: 'Arshad Alam Shaikh &bull; Managing Director',
                        showSig: cert.include_signature !== false,
                        showStamp: cert.include_stamp !== false,
                        editable: true
                      }) : ''}
                    </td>
                  </tr>
                </table>
              </div>

              <!-- Bottom Section Pushed Down to Page Bottom (Notes, Best Wishes, System Footer) -->
              <div style="margin-top:auto; padding-top:0.45rem;">
                <!-- Record Keeping Notice -->
                <div style="border-top:1px solid #111827; border-bottom:1px solid #111827; padding:3px 0; margin-bottom:0.4rem; font-size:0.70rem; font-weight:700; color:#111827;">
                  Please keep a copy of this Work Completion Certificate for your records
                </div>

                <!-- Best Wishes & Contacts (Matching Sales Invoice Format) -->
                <div style="font-size:0.70rem; line-height:1.35; color:#4b5563; margin-bottom:0.45rem;">
                  <div style="color:#111827; margin-bottom:1px;">Best wishes</div>
                  <div style="font-weight:700; color:#111827; margin-bottom:1px;">RAYAN Group Team</div>
                  <div>Abu Dhabi, U.A.E</div>
                  <div>Hotline : +971 2 565 4497</div>
                  <div><a href="mailto:info@rayan-group.com" style="color:#0284c7; text-decoration:underline;">info@rayan-group.com</a></div>
                  <div><a href="http://rayan-group.com" style="color:#0284c7; text-decoration:underline;">http://rayan-group.com</a></div>
                </div>

                <!-- Clean Fixed System Generated Footer Below the Line -->
                <div style="padding-top:0.35rem; border-top:1px solid #e5e7eb; display:flex; justify-content:space-between; align-items:center; font-size:0.66rem; color:#64748b; font-family:'Plus Jakarta Sans', -apple-system, sans-serif;">
                  <div style="min-width:60px; font-weight:600; color:#9ca3af;">${cert.cert_no || cert.reference_no || 'REC-JOB COM-11021'}</div>
                  <div style="flex:1; text-align:center; letter-spacing:0.01em; font-weight:500;">
                    This is a system-generated Work Completion Certificate.
                  </div>
                  <div style="min-width:60px; text-align:right; font-weight:700; color:#9ca3af;">Page 1 of 1</div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    `;

    this.getModalContainer().innerHTML = modalHtml;
    document.body.classList.add('fin-doc-open');
    if (this.setActiveDocumentTitle) this.setActiveDocumentTitle(cert.cert_no, 'Work Completion Certificate', cert.client_name);
  };

  proto.downloadWorkCompletionDocument = function (certId) {
    let cert = (this.db?.work_completion_certificates || []).find(c => c.id === certId || c.cert_no === certId);
    if (!cert) return;
    const paperHtml = document.querySelector('#fin-doc-print-modal .fin-document-paper')?.outerHTML;
    if (paperHtml) {
      const fullDoc = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(this.sanitizeFilename ? this.sanitizeFilename(cert.cert_no) : cert.cert_no)} - Work Completion Certificate</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Amiri:wght@400;700&display=swap" rel="stylesheet">
  <style>
    body { background: #f1f5f9; padding: 2rem; display: flex; justify-content: center; margin: 0; font-family: 'Plus Jakarta Sans', sans-serif; }
    .fin-document-paper { max-width: 820px; width: 100%; box-shadow: 0 10px 30px rgba(0,0,0,0.1); border-radius: 8px; box-sizing: border-box; }
    @media print {
      @page { size: A4 portrait; margin: 6mm 8mm; }
      body { background: #fff; padding: 0; }
      .fin-document-paper { box-shadow: none; border-radius: 0; max-width: 100%; width: 100%; min-height: 0 !important; height: auto !important; padding: 6mm 8mm !important; }
    }
  </style>
</head>
<body>
  ${paperHtml}
</body>
</html>`;
      const cleanDocNo = this.sanitizeFilename ? this.sanitizeFilename(cert.cert_no) : cert.cert_no.replace(/[/\\?%*:|"<>]/g, '-');
      this.downloadFile(`${cleanDocNo} - Work Completion Certificate.html`, fullDoc, 'text/html');
      this.showNotification(`Downloaded ${cert.cert_no} Work Completion Certificate.`, 'success');
    }
  };

  // --- Client-Signed Work Completion Certificate Attachment Modal ---
  proto.openSignedWorkCompletionModal = function (certId) {
    const cert = (this.db?.work_completion_certificates || []).find(c => c.id === certId || c.cert_no === certId);
    if (!cert) {
      this.showNotification(`Work Completion Certificate "${certId}" could not be found.`, 'warning');
      return;
    }

    const hasAttachment = Boolean(cert.signed_document_url || cert.signed_document_base64);
    const fileSrc = cert.signed_document_url || cert.signed_document_base64 || '';
    const isPdf = Boolean(fileSrc.toLowerCase().includes('.pdf') || (cert.signed_document_type || '').includes('pdf') || fileSrc.startsWith('data:application/pdf'));

    const modalHtml = `
      <div class="fin-modal-backdrop open" id="modal-wcc-signed-attachment">
        <div class="fin-modal-dialog" style="max-width:760px; max-height:92vh; background:#0d1527; border:1px solid rgba(56,189,248,0.3); box-shadow:0 25px 70px rgba(0,0,0,0.85), 0 0 40px rgba(0,153,230,0.15); display:flex; flex-direction:column; border-radius:16px; overflow:hidden;">
          <div class="fin-modal-header" style="background:linear-gradient(180deg, rgba(30,41,59,0.85) 0%, rgba(15,23,42,0.95) 100%); padding:1.25rem 1.75rem; border-bottom:1px solid rgba(255,255,255,0.1); display:flex; justify-content:space-between; align-items:center;">
            <div style="display:flex; align-items:center; gap:0.75rem;">
              <div style="width:40px; height:40px; border-radius:10px; background:linear-gradient(135deg, rgba(16,185,129,0.25) 0%, rgba(0,229,210,0.2) 100%); border:1px solid rgba(16,185,129,0.45); display:flex; align-items:center; justify-content:center; font-size:1.35rem;">📎</div>
              <div>
                <h3 class="fin-modal-title" style="margin:0; font-size:1.2rem; font-weight:800; color:#f8fafc; letter-spacing:-0.01em;">
                  Client-Signed Work Completion Certificate
                </h3>
                <p style="margin:2px 0 0; font-size:0.78rem; color:#94a3b8;">
                  ${cert.cert_no || cert.reference_no} &bull; ${cert.client_name || 'Client Handover'}
                </p>
              </div>
            </div>
            <button type="button" class="fin-modal-close" onclick="window.finApp.closeModal('modal-wcc-signed-attachment')" style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1); width:32px; height:32px; border-radius:8px; color:#cbd5e1; font-size:1.1rem; display:flex; align-items:center; justify-content:center; cursor:pointer;">&times;</button>
          </div>

          <div class="fin-modal-body" style="padding:1.5rem 1.75rem; overflow-y:auto; flex:1; display:flex; flex-direction:column; gap:1.25rem;">
            <!-- Certificate Summary Metadata -->
            <div style="background:rgba(15,23,42,0.65); border:1px solid rgba(255,255,255,0.08); border-radius:10px; padding:0.9rem 1.2rem; display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:0.75rem; font-size:0.8rem;">
              <div>
                <div style="color:#64748b; font-size:0.7rem; text-transform:uppercase; font-weight:700;">Certificate #</div>
                <div style="color:#38bdf8; font-weight:800; font-family:monospace; font-size:0.9rem; margin-top:2px;">${cert.cert_no || cert.reference_no}</div>
              </div>
              <div>
                <div style="color:#64748b; font-size:0.7rem; text-transform:uppercase; font-weight:700;">Client</div>
                <div style="color:#f8fafc; font-weight:700; margin-top:2px;">${cert.client_name}</div>
              </div>
              <div>
                <div style="color:#64748b; font-size:0.7rem; text-transform:uppercase; font-weight:700;">Sub-Contract / PO</div>
                <div style="color:#cbd5e1; font-weight:600; margin-top:2px;">${cert.subcontract_agreement || cert.po_no || '—'}</div>
              </div>
              <div>
                <div style="color:#64748b; font-size:0.7rem; text-transform:uppercase; font-weight:700;">Project</div>
                <div style="color:#cbd5e1; font-weight:600; margin-top:2px;">${cert.project_name || '—'}</div>
              </div>
            </div>

            ${hasAttachment ? `
              <!-- Section A: Current Attached Document -->
              <div style="background:rgba(16,185,129,0.08); border:1px solid rgba(16,185,129,0.3); border-radius:12px; padding:1.25rem;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem; margin-bottom:1rem;">
                  <div style="display:flex; align-items:center; gap:0.6rem;">
                    <span style="display:inline-flex; align-items:center; justify-content:center; width:28px; height:28px; border-radius:50%; background:rgba(16,185,129,0.2); color:#10b981; font-weight:800; font-size:0.9rem;">✓</span>
                    <div>
                      <div style="font-weight:800; color:#34d399; font-size:0.95rem;">Client-Signed Certificate Attached</div>
                      <div style="font-size:0.75rem; color:#94a3b8; margin-top:2px;">
                        ${cert.signed_document_name || 'signed_work_completion_certificate.pdf'} 
                        ${cert.signed_document_size ? `&bull; ${cert.signed_document_size}` : ''}
                        ${cert.signed_document_date ? `&bull; Attached ${this.formatDate(cert.signed_document_date)}` : ''}
                      </div>
                    </div>
                  </div>
                  <div style="display:flex; gap:0.5rem; align-items:center; flex-wrap:wrap;">
                    <a href="${fileSrc}" target="_blank" rel="noopener noreferrer" class="fin-btn-quick" style="text-decoration:none; color:#38bdf8; border-color:rgba(56,189,248,0.4); padding:5px 10px; font-size:0.76rem; display:inline-flex; align-items:center; gap:4px;">
                      <span>👁️</span><span>Open Full Screen</span>
                    </a>
                    <button type="button" class="fin-btn-quick" style="color:#00e5d2; border-color:rgba(0,229,210,0.4); padding:5px 10px; font-size:0.76rem;" onclick="window.finApp.downloadSignedWorkCompletion('${cert.id}')">
                      <span>📥</span><span>Download</span>
                    </button>
                    <button type="button" class="fin-btn-quick" style="color:#f59e0b; border-color:rgba(245,158,11,0.4); padding:5px 10px; font-size:0.76rem;" onclick="document.getElementById('wcc-upload-box').style.display='block'; this.style.display='none';">
                      <span>🔄</span><span>Replace File</span>
                    </button>
                    <button type="button" class="fin-btn-quick" style="color:#ef4444; border-color:rgba(239,68,68,0.4); padding:5px 10px; font-size:0.76rem;" onclick="window.finApp.removeSignedWorkCompletion('${cert.id}')">
                      <span>🗑️</span><span>Remove</span>
                    </button>
                  </div>
                </div>

                ${cert.signed_document_notes ? `
                  <div style="font-size:0.78rem; color:#cbd5e1; background:rgba(0,0,0,0.25); border-radius:6px; padding:6px 10px; margin-bottom:1rem; border-left:3px solid #10b981;">
                    <strong style="color:#f8fafc;">Remarks:</strong> ${cert.signed_document_notes}
                  </div>
                ` : ''}

                <!-- Live Document Viewer Area -->
                <div style="background:#020617; border:1px solid rgba(255,255,255,0.1); border-radius:8px; overflow:hidden; min-height:280px; display:flex; align-items:center; justify-content:center;">
                  ${isPdf ? `
                    <iframe src="${fileSrc}" style="width:100%; height:420px; border:none; background:#ffffff;"></iframe>
                  ` : `
                    <div style="padding:1rem; width:100%; text-align:center;">
                      <img src="${fileSrc}" alt="Client Signed Certificate" style="max-width:100%; max-height:420px; object-fit:contain; border-radius:6px; box-shadow:0 10px 25px rgba(0,0,0,0.5);">
                    </div>
                  `}
                </div>
              </div>
            ` : ''}

            <!-- Section B: Upload / Replace Dropzone -->
            <div id="wcc-upload-box" style="display:${hasAttachment ? 'none' : 'block'}; background:rgba(15,23,42,0.6); border:1.5px dashed rgba(56,189,248,0.4); border-radius:12px; padding:1.5rem; text-align:center; transition:all 0.2s ease;">
              <input type="file" id="wcc-signed-file-input" accept=".pdf,image/png,image/jpeg,image/jpg" style="display:none;">
              <div id="wcc-dropzone" style="cursor:pointer; padding:1.25rem 0;" onclick="document.getElementById('wcc-signed-file-input').click()">
                <div style="font-size:2.4rem; margin-bottom:0.5rem;">📄</div>
                <div style="font-size:1rem; font-weight:700; color:#f8fafc;">
                  Click to Browse or Drag &amp; Drop Client-Signed Certificate
                </div>
                <div style="font-size:0.78rem; color:#94a3b8; margin-top:0.35rem;">
                  Accepts PDF files, Scanned Documents, or Images (JPG, PNG) &bull; Up to 25 MB
                </div>
              </div>

              <!-- Selected File Status Badge -->
              <div id="wcc-selected-file-info" style="display:none; margin-top:1rem; background:rgba(56,189,248,0.12); border:1px solid rgba(56,189,248,0.35); border-radius:8px; padding:0.75rem 1rem; text-align:left;">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <div style="display:flex; align-items:center; gap:0.6rem;">
                    <span style="font-size:1.2rem;">📎</span>
                    <div>
                      <div id="wcc-selected-file-name" style="font-weight:700; color:#f8fafc; font-size:0.86rem;"></div>
                      <div id="wcc-selected-file-size" style="font-size:0.72rem; color:#94a3b8;"></div>
                    </div>
                  </div>
                  <button type="button" onclick="window.finApp.clearSelectedWccFile()" style="background:none; border:none; color:#ef4444; font-size:1.1rem; cursor:pointer;" title="Remove selection">&times;</button>
                </div>
              </div>

              <!-- Optional Notes -->
              <div style="margin-top:1rem; text-align:left;">
                <label style="font-size:0.75rem; font-weight:700; color:#cbd5e1; display:block; margin-bottom:4px;">
                  Signatory Remarks / Handover Notes (Optional)
                </label>
                <input type="text" id="wcc-signed-notes" class="fin-form-input" placeholder="e.g. Received signed &amp; stamped original by Mr. Kuberan on 19 Nov 2026" style="width:100%; box-sizing:border-box;">
              </div>
            </div>
          </div>

          <div class="fin-modal-footer" style="padding:1.15rem 1.75rem; display:flex; justify-content:space-between; align-items:center; border-top:1px solid rgba(255,255,255,0.1); background:rgba(15,23,42,0.9);">
            <div style="font-size:0.75rem; color:#94a3b8;">
              ${hasAttachment ? 'Signed copy is verified and linked to this certificate record.' : 'Attach the client-signed copy for compliance and audits.'}
            </div>
            <div style="display:flex; gap:0.75rem;">
              <button type="button" class="fin-btn-quick" onclick="window.finApp.closeModal('modal-wcc-signed-attachment')">Close</button>
              <button type="button" id="btn-save-wcc-signed" class="fin-btn-quick primary" style="background:#10b981; border-color:#10b981; color:#fff;" onclick="window.finApp.saveSignedWorkCompletion('${cert.id}')">
                💾 Save &amp; Attach Signed Document
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.showCustomModal(modalHtml);

    const fileInput = document.getElementById('wcc-signed-file-input');
    const dropzone = document.getElementById('wcc-dropzone');
    const infoBox = document.getElementById('wcc-selected-file-info');
    const nameEl = document.getElementById('wcc-selected-file-name');
    const sizeEl = document.getElementById('wcc-selected-file-size');

    this._pendingWccFile = null;

    if (fileInput) {
      fileInput.onchange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
          this._pendingWccFile = file;
          if (nameEl) nameEl.textContent = file.name;
          if (sizeEl) sizeEl.textContent = (file.size / 1024).toFixed(1) + ' KB';
          if (infoBox) infoBox.style.display = 'block';
        }
      };
    }

    if (dropzone) {
      dropzone.ondragover = (e) => {
        e.preventDefault();
        dropzone.style.background = 'rgba(56,189,248,0.1)';
      };
      dropzone.ondragleave = (e) => {
        e.preventDefault();
        dropzone.style.background = 'transparent';
      };
      dropzone.ondrop = (e) => {
        e.preventDefault();
        dropzone.style.background = 'transparent';
        const file = e.dataTransfer?.files?.[0];
        if (file) {
          this._pendingWccFile = file;
          if (nameEl) nameEl.textContent = file.name;
          if (sizeEl) sizeEl.textContent = (file.size / 1024).toFixed(1) + ' KB';
          if (infoBox) infoBox.style.display = 'block';
        }
      };
    }
  };

  proto.saveSignedWorkCompletion = async function (certId) {
    const cert = (this.db?.work_completion_certificates || []).find(c => c.id === certId || c.cert_no === certId);
    if (!cert) return;

    const file = this._pendingWccFile;
    const notesInput = document.getElementById('wcc-signed-notes');
    const notesVal = notesInput?.value?.trim() || cert.signed_document_notes || '';

    if (!file && !cert.signed_document_url && !cert.signed_document_base64) {
      this.showNotification('Please select or drop a signed PDF or image file first.', 'warning');
      return;
    }

    const btn = document.getElementById('btn-save-wcc-signed');
    if (btn) {
      btn.disabled = true;
      btn.textContent = '⏳ Uploading & Saving...';
    }

    if (file) {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = reader.result;
        const formattedSize = file.size > 1024 * 1024
          ? (file.size / (1024 * 1024)).toFixed(2) + ' MB'
          : (file.size / 1024).toFixed(1) + ' KB';

        const updated = {
          ...cert,
          signed_document_name: file.name,
          signed_document_size: formattedSize,
          signed_document_type: file.type || (file.name.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg'),
          signed_document_date: new Date().toISOString(),
          signed_document_notes: notesVal,
          signed_document_base64: base64Data,
          updated_at: new Date().toISOString()
        };

        const idx = (this.db.work_completion_certificates || []).findIndex(c => c.id === cert.id);
        if (idx >= 0) {
          this.db.work_completion_certificates[idx] = updated;
        }

        try {
          localStorage.setItem('rayan_fin_db_cache', JSON.stringify(this.db));
        } catch (e) { }

        this.closeModal('modal-wcc-signed-attachment');
        this.renderActiveTab();
        this.showNotification(`Client-signed certificate attached successfully to ${cert.cert_no || cert.id}!`, 'success');

        await this.syncApi('save_work_completion', { certificate: updated });
      };
      reader.readAsDataURL(file);
    } else {
      cert.signed_document_notes = notesVal;
      cert.updated_at = new Date().toISOString();
      try {
        localStorage.setItem('rayan_fin_db_cache', JSON.stringify(this.db));
      } catch (e) { }
      this.closeModal('modal-wcc-signed-attachment');
      this.renderActiveTab();
      this.showNotification(`Signed certificate notes updated for ${cert.cert_no || cert.id}.`, 'success');
      await this.syncApi('save_work_completion', { certificate: cert });
    }
  };

  proto.removeSignedWorkCompletion = async function (certId) {
    const cert = (this.db?.work_completion_certificates || []).find(c => c.id === certId || c.cert_no === certId);
    if (!cert) return;

    if (!confirm(`Are you sure you want to remove the signed certificate attachment from ${cert.cert_no || cert.id}?`)) {
      return;
    }

    const updated = {
      ...cert,
      signed_document_url: null,
      signed_document_name: null,
      signed_document_size: null,
      signed_document_date: null,
      signed_document_notes: null,
      signed_document_base64: null,
      remove_signed_document: true,
      updated_at: new Date().toISOString()
    };

    const idx = (this.db.work_completion_certificates || []).findIndex(c => c.id === cert.id);
    if (idx >= 0) {
      this.db.work_completion_certificates[idx] = updated;
    }

    try {
      localStorage.setItem('rayan_fin_db_cache', JSON.stringify(this.db));
    } catch (e) { }

    this.closeModal('modal-wcc-signed-attachment');
    this.renderActiveTab();
    this.showNotification(`Signed certificate attachment removed from ${cert.cert_no || cert.id}.`, 'info');

    await this.syncApi('save_work_completion', { certificate: updated });
  };

  proto.downloadSignedWorkCompletion = function (certId) {
    const cert = (this.db?.work_completion_certificates || []).find(c => c.id === certId || c.cert_no === certId);
    if (!cert) return;
    const fileSrc = cert.signed_document_url || cert.signed_document_base64;
    if (!fileSrc) return;
    const a = document.createElement('a');
    a.href = fileSrc;
    a.download = cert.signed_document_name || `Signed_${cert.cert_no || 'WCC'}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  proto.clearSelectedWccFile = function () {
    this._pendingWccFile = null;
    const infoBox = document.getElementById('wcc-selected-file-info');
    if (infoBox) infoBox.style.display = 'none';
    const fileInput = document.getElementById('wcc-signed-file-input');
    if (fileInput) fileInput.value = '';
  };

  // --- Subcontractor Undertaking Letter Print Modal (2-Page Layout) ---
  proto.openUndertakingLetterPrintModal = function (letterId, isVerifiedScan = false) {
    let ult = (this.db?.undertaking_letters || []).find(l => l.id === letterId || l.ref_no === letterId);
    if (!ult) {
      ult = (this.db?.undertaking_letters || [])[0] || {};
    }

    const employees = ult.employees && ult.employees.length ? ult.employees : [
      { srl: 1, name: 'BHAGWAN DEEN MOLEY', emirates_id: '784-1983-8618357-2', nationality: 'Indian', profession: 'RG/JUMA ALROKN' }
    ];

    const ultDocNo = ult.ref_no || 'REC-RG-ULT-11006';
    const modalHtml = `
      <div class="fin-doc-modal-backdrop" id="fin-doc-print-modal" data-doc-no="${escapeHtml(ultDocNo)}" data-doc-type="Undertaking Letter">
        <style>
          @media print {
            @page {
              size: A4 portrait;
              margin: 6mm 10mm 6mm 10mm;
            }
            #fin-doc-print-modal .fin-doc-viewport {
              display: block !important;
              padding: 0 !important;
              margin: 0 !important;
              width: 100% !important;
            }
            #fin-doc-print-modal .fin-document-paper.fin-doc-page-1 {
              display: flex !important;
              flex-direction: column !important;
              justify-content: space-between !important;
              page-break-before: avoid !important;
              break-before: avoid !important;
              page-break-after: always !important;
              break-after: page !important;
              page-break-inside: avoid !important;
              break-inside: avoid !important;
              margin: 0 auto !important;
              margin-bottom: 0 !important;
              padding: 10mm 14mm 8mm 14mm !important;
              min-height: 275mm !important;
              height: 275mm !important;
              box-sizing: border-box !important;
            }
            #fin-doc-print-modal .fin-document-paper.fin-doc-page-2 {
              display: flex !important;
              flex-direction: column !important;
              justify-content: space-between !important;
              page-break-before: always !important;
              break-before: page !important;
              page-break-after: auto !important;
              break-after: auto !important;
              page-break-inside: avoid !important;
              break-inside: avoid !important;
              margin: 0 auto !important;
              margin-top: 0 !important;
              padding: 10mm 14mm 8mm 14mm !important;
              min-height: 275mm !important;
              height: 275mm !important;
              box-sizing: border-box !important;
            }
            #fin-doc-print-modal .fin-doc-page-break {
              page-break-before: always !important;
              break-before: page !important;
              height: 0 !important;
              margin: 0 !important;
              padding: 0 !important;
              border: none !important;
              display: block !important;
            }
          }
        </style>
        <div class="fin-doc-toolbar">
          <div class="fin-doc-toolbar-left">
            <div class="fin-doc-title-badge">
              <span>🛡️</span>
              <span>Subcontractor Undertaking Letter (2 Pages) — ${ultDocNo}</span>
            </div>
            <div class="fin-doc-type-pills">
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openInvoicePrintModal()">Tax Invoice</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openReceiptPrintModal()">Receipt Voucher</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openPaymentPrintModal()">Payment Voucher</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openBillPrintModal()">Purchase Bill</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openPOPrintModal()">Purchase Order</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openCreditNotePrintModal()">Credit Note</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openDebitNotePrintModal()">Debit Note</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openWorkCompletionPrintModal()">Completion Cert</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openDeliveryNotePrintModal()">Delivery Note</button>
              <button type="button" class="fin-doc-pill-btn active" onclick="window.finApp.openUndertakingLetterPrintModal('${ult.id}')">Undertaking Letter</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openCustomLetterPrintModal()">Official Letter</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openPayslipPrintModal()">Employee Pay Slip</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openEmploymentCertificatePrintModal()">Emp Cert</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openLetterOfAssignmentPrintModal()">Assignment Letter</button>
            </div>
          </div>
          <div class="fin-doc-toolbar-right">
            <button type="button" class="fin-btn-print-action fin-btn-toggle-stamp" id="btn-toggle-stamp-sign" onclick="window.finApp.toggleDocStampSign()" title="Toggle Stamp & Signature On / Off">
              <span>🔲</span> Toggle Stamp &amp; Sign
            </button>
            <button type="button" class="fin-btn-print-action fin-btn-print-primary" onclick="window.finApp.printDocument()">
              🖨️ Print / Save as PDF
            </button>
            <button type="button" class="fin-btn-print-action fin-btn-print-ghost" onclick="window.finApp.downloadUndertakingLetterDocument('${ult.id}')">
              📥 Download Document
            </button>
            <button type="button" class="fin-btn-print-action fin-btn-print-ghost" onclick="window.finApp.closeDocPrintModal(); window.finApp.openUndertakingLetterModal('${ult.id}')" style="color:#f59e0b; border-color:rgba(245,158,11,0.4);">
              ✏️ Edit Letter
            </button>
            <button type="button" class="fin-btn-print-action fin-btn-print-ghost" onclick="window.finApp.closeDocPrintModal()">
              ✕ Close
            </button>
          </div>
        </div>

        <div class="fin-doc-viewport fin-doc-multipage">
          <!-- PAGE 1: Undertaking Statement -->
          <div class="fin-document-paper fin-doc-page-1" style="background:#ffffff; color:#111827; padding:12mm 16mm 10mm 16mm; font-family:'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; box-sizing:border-box; width:100%; max-width:820px; margin:0 auto 1.5rem auto; box-shadow:0 4px 20px rgba(0,0,0,0.08); border-radius:4px; position:relative; min-height:1020px; display:flex; flex-direction:column; justify-content:space-between; page-break-after:always !important; break-after:page !important; page-break-inside:avoid !important; break-inside:avoid !important;">
            ${this.getRayanWatermark ? this.getRayanWatermark() : ''}

            <div style="position:relative; z-index:1;">
              <!-- Header Logo -->
              <div style="text-align:center; margin-bottom:1.5rem;">
                <img src="/assets/docs/rayan-doc-logo.svg" alt="RAYAN ENGINEERING" style="height:56px; width:auto; display:inline-block;">
              </div>

              <!-- Date & Ref Row -->
              <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.88rem; font-weight:700; color:#111827; margin-bottom:1.8rem;">
                <div>Date: ${this.formatDate(ult.date)}.</div>
                <div>Ref.: ${ult.ref_no}</div>
              </div>

              <!-- Document Title -->
              <div style="text-align:center; margin-bottom:1.8rem;">
                <h1 style="font-size:1.15rem; font-weight:800; color:#111827; text-decoration:underline; letter-spacing:0.01em; margin:0;">
                  Subcontractor undertaking letter.
                </h1>
              </div>

              <!-- Attention & Project Details -->
              <div style="font-size:0.86rem; color:#111827; line-height:1.6; margin-bottom:1.2rem;">
                <div style="font-weight:700;">Attention: - ${ult.attention || 'Project Manager'},</div>
                <div style="font-weight:800; text-transform:uppercase; margin-bottom:0.6rem;">${ult.client_name || ult.attention_company || 'M/S TOP ROCK INTERIORS LLC'}</div>
                <div style="font-weight:800; margin-bottom:0.4rem;">Project: ${ult.project_name || 'The New Dubai Police Academy @ Alrowaiyah, Dubai Fit out Work'}</div>
                <div style="font-weight:800;">Subject: - ${ult.subject || 'Subcontractor Undertaking letter M/S RAYAN ENGINEERING AND CONTRACTING L.L.C – S.P.C,'}</div>
              </div>

              <!-- Body Paragraphs -->
              <div style="font-size:0.86rem; line-height:1.75; color:#111827; text-align:justify;">
                <div style="font-weight:700; margin-bottom:8px;">Dear Sir,</div>
                <div style="white-space:pre-line;">
                  ${ult.body_text}
                </div>
              </div>
            </div>

            <!-- Page 1 Bottom Footer Pushed to Bottom -->
            <div style="position:relative; z-index:1; margin-top:auto; padding-top:0.55rem; border-top:1px solid #e5e7eb; display:flex; justify-content:space-between; align-items:center; font-size:0.68rem; color:#64748b; font-family:'Plus Jakarta Sans', -apple-system, sans-serif;">
              <div style="min-width:60px; font-weight:600; color:#9ca3af;">${ult.ref_no || 'REC-ULT-11001'}</div>
              <div style="flex:1; text-align:center; letter-spacing:0.01em; font-weight:500;">
                This is an official Subcontractor Undertaking Letter.
              </div>
              <div style="min-width:60px; text-align:right; font-weight:700; color:#9ca3af;">Page 1 of 2</div>
            </div>
          </div>

          <div class="fin-doc-page-break" style="page-break-before:always !important; break-before:page !important; height:0; margin:0; padding:0; border:none; display:block;"></div>

          <!-- PAGE 2: Employee List Table & Dual Stamps -->
          <div class="fin-document-paper fin-doc-page-2" style="background:#ffffff; color:#111827; padding:12mm 16mm 10mm 16mm; font-family:'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; box-sizing:border-box; width:100%; max-width:820px; margin:0 auto 2rem auto; box-shadow:0 4px 20px rgba(0,0,0,0.08); border-radius:4px; position:relative; min-height:1020px; display:flex; flex-direction:column; justify-content:space-between; page-break-before:always !important; break-before:page !important; page-break-after:auto !important; break-after:auto !important; page-break-inside:avoid !important; break-inside:avoid !important;">
            ${this.getRayanWatermark ? this.getRayanWatermark() : ''}

            <div style="position:relative; z-index:1;">
              <!-- Header Logo -->
              <div style="text-align:center; margin-bottom:1.5rem;">
                <img src="/assets/docs/rayan-doc-logo.svg" alt="RAYAN ENGINEERING" style="height:56px; width:auto; display:inline-block;">
              </div>

              <!-- Title -->
              <div style="text-align:center; margin-bottom:1.5rem;">
                <h2 style="font-size:1.3rem; font-weight:800; color:#1e3a8a; letter-spacing:0.04em; text-transform:uppercase; margin:0;">
                  EMPLOYEE LIST
                </h2>
              </div>

              <!-- Employee Table -->
              <table style="width:100%; border-collapse:collapse; font-size:0.80rem; border:1px solid #1e3a8a; margin-bottom:2rem;">
                <thead>
                  <tr style="background:#bfdbfe; color:#1e3a8a; font-weight:800;">
                    <th style="border:1px solid #1e3a8a; padding:8px 6px; width:7%; text-align:center;">SRL.</th>
                    <th style="border:1px solid #1e3a8a; padding:8px 10px; width:38%; text-align:left;">NAME</th>
                    <th style="border:1px solid #1e3a8a; padding:8px 10px; width:25%; text-align:center;">EMIRATES ID</th>
                    <th style="border:1px solid #1e3a8a; padding:8px 8px; width:15%; text-align:center;">NATIONALITY</th>
                    <th style="border:1px solid #1e3a8a; padding:8px 8px; width:15%; text-align:center;">PROFESSION</th>
                  </tr>
                </thead>
                <tbody>
                  ${employees.map((emp, idx) => `
                    <tr style="border-bottom:1px solid #cbd5e1; background:${idx % 2 === 0 ? '#ffffff' : '#f8fafc'};">
                      <td style="border:1px solid #1e3a8a; padding:6px 6px; text-align:center; font-weight:700;">${idx + 1}</td>
                      <td style="border:1px solid #1e3a8a; padding:6px 10px; font-weight:700; color:#111827; text-transform:uppercase;">${emp.name}</td>
                      <td style="border:1px solid #1e3a8a; padding:6px 10px; text-align:center; font-family:monospace; font-weight:600; color:#1e293b;">${emp.emirates_id}</td>
                      <td style="border:1px solid #1e3a8a; padding:6px 8px; text-align:center; color:#334155;">${emp.nationality}</td>
                      <td style="border:1px solid #1e3a8a; padding:6px 8px; text-align:center; font-weight:600; color:#111827; font-size:0.75rem;">${emp.profession}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>

              <!-- Sign-off Block (Signature First + Official Round Stamp at Corner) -->
              <div style="font-size:0.86rem; color:#111827; line-height:1.5; margin-top:1.25rem;">
                <div style="font-weight:700; margin-bottom:6px;">Truly,</div>
                ${this.renderSignatureStampBlock ? this.renderSignatureStampBlock({
                  wrapId: 'ult-stamp-sign-wrap',
                  sigSrc: '/assets/docs/rayan-signature-construction.png',
                  sigAlt: 'Responsible Signatory Signature',
                  stampSrc: '/assets/docs/rayan-stamp-round.png',
                  stampAlt: 'Company Official Stamp',
                  title: escapeHtml(ult.responsible_person || 'Eng. Bakhteyar Alam'),
                  subtitle: escapeHtml(ult.designation || 'Construction Manager'),
                  showSig: ult.include_signature !== false,
                  showStamp: ult.include_stamp !== false,
                  center: false,
                  width: 260,
                  height: 64,
                  sigWidth: 122,
                  sigLeft: 12,
                  stampSize: 90,
                  stampRight: 2,
                  stampTop: -6,
                  editable: true
                }) : ''}
              </div>
            </div>

            <!-- Page 2 Bottom Footer Pushed to Bottom -->
            <div style="position:relative; z-index:1; margin-top:auto; padding-top:0.55rem; border-top:1px solid #e5e7eb; display:flex; justify-content:space-between; align-items:center; font-size:0.68rem; color:#64748b; font-family:'Plus Jakarta Sans', -apple-system, sans-serif;">
              <div style="min-width:60px; font-weight:600; color:#9ca3af;">${ult.ref_no || 'REC-ULT-11001'}</div>
              <div style="flex:1; text-align:center; letter-spacing:0.01em; font-weight:500;">
                This is an official Subcontractor Undertaking Letter.
              </div>
              <div style="min-width:60px; text-align:right; font-weight:700; color:#9ca3af;">Page 2 of 2</div>
            </div>
          </div>
        </div>
      </div>
    `;

    this.getModalContainer().innerHTML = modalHtml;
    document.body.classList.add('fin-doc-open');
    if (this.setActiveDocumentTitle) this.setActiveDocumentTitle(ultDocNo, 'Undertaking Letter', ult.contractor);
  };

  proto.downloadUndertakingLetterDocument = function (letterId) {
    let ult = (this.db?.undertaking_letters || []).find(l => l.id === letterId || l.ref_no === letterId);
    if (!ult) return;
    const pages = document.querySelectorAll('#fin-doc-print-modal .fin-document-paper');
    if (pages.length) {
      const fullDoc = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(this.sanitizeFilename ? this.sanitizeFilename(ult.ref_no) : ult.ref_no)} - Undertaking Letter</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    body { background: #f1f5f9; padding: 2rem; display: flex; flex-direction: column; align-items: center; gap: 2rem; margin: 0; font-family: 'Plus Jakarta Sans', sans-serif; }
    .fin-document-paper { max-width: 820px; width: 100%; box-shadow: 0 10px 30px rgba(0,0,0,0.1); border-radius: 8px; box-sizing: border-box; }
    @media print {
      @page { size: A4 portrait; margin: 8mm 10mm; }
      body { background: #fff; padding: 0; gap: 0; }
      .fin-document-paper { box-shadow: none; border-radius: 0; max-width: 100%; width: 100%; padding: 8mm 10mm !important; }
      .fin-doc-page-1 { page-break-before: avoid !important; break-before: avoid !important; page-break-after: always !important; break-after: page !important; }
      .fin-doc-page-2 { page-break-before: always !important; break-before: page !important; page-break-after: auto !important; break-after: auto !important; }
    }
  </style>
</head>
<body>
  ${Array.from(pages).map(p => p.outerHTML).join('\n')}
</body>
</html>`;
      const cleanDocNo = this.sanitizeFilename ? this.sanitizeFilename(ult.ref_no) : ult.ref_no.replace(/[/\\?%*:|"<>]/g, '-');
      this.downloadFile(`${cleanDocNo} - Undertaking Letter.html`, fullDoc, 'text/html');
      this.showNotification(`Downloaded ${ult.ref_no} Undertaking Letter.`, 'success');
    }
  };

  // --- Material Delivery Note Print Modal ---
  proto.openDeliveryNotePrintModal = function (dnId, isVerifiedScan = false) {
    let dn = (this.db?.delivery_notes || []).find(n => n.id === dnId || n.dn_no === dnId);
    if (!dn) {
      dn = (this.db?.delivery_notes || [])[0] || {};
    }

    const dnDocNo = dn.dn_no || 'DN-REC-1001';

    const items = dn.items && dn.items.length ? dn.items : [
      { srl: 1, description: 'Material Items as per approved delivery order', unit: 'LS', qty_ordered: 1, qty_delivered: 1, remarks: 'Verified Sound' }
    ];

    const modalHtml = `
      <div class="fin-doc-modal-backdrop" id="fin-doc-print-modal" data-doc-no="${escapeHtml(dnDocNo)}" data-doc-type="Delivery Note">
        <div class="fin-doc-toolbar">
          <div class="fin-doc-toolbar-left">
            <div class="fin-doc-title-badge">
              <span>🚚</span>
              <span>Delivery Note — ${dn.dn_no || 'DN-REC-1001'}</span>
            </div>
            <div class="fin-doc-type-pills">
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openInvoicePrintModal()">Tax Invoice</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openReceiptPrintModal()">Receipt Voucher</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openPaymentPrintModal()">Payment Voucher</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openBillPrintModal()">Purchase Bill</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openPOPrintModal()">Purchase Order</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openCreditNotePrintModal()">Credit Note</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openDebitNotePrintModal()">Debit Note</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openWorkCompletionPrintModal()">Completion Cert</button>
              <button type="button" class="fin-doc-pill-btn active" onclick="window.finApp.openDeliveryNotePrintModal('${dn.id}')">Delivery Note</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openUndertakingLetterPrintModal()">Undertaking Letter</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openCustomLetterPrintModal()">Official Letter</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openPayslipPrintModal()">Employee Pay Slip</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openEmploymentCertificatePrintModal()">Emp Cert</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openLetterOfAssignmentPrintModal()">Assignment Letter</button>
            </div>
          </div>
          <div class="fin-doc-toolbar-right">
            <button type="button" class="fin-btn-print-action fin-btn-toggle-stamp" id="btn-toggle-stamp-sign" onclick="window.finApp.toggleDocStampSign()" title="Toggle Stamp & Signature On / Off">
              <span>🔲</span> Toggle Stamp &amp; Sign
            </button>
            <button type="button" class="fin-btn-print-action fin-btn-print-primary" onclick="window.finApp.printDocument()">
              🖨️ Print / Save as PDF
            </button>
            <button type="button" class="fin-btn-print-action fin-btn-print-ghost" onclick="window.finApp.downloadDeliveryNoteDocument('${dn.id}')">
              📥 Download Document
            </button>
            <button type="button" class="fin-btn-print-action fin-btn-print-ghost" onclick="window.finApp.closeDocPrintModal(); window.finApp.openDeliveryNoteModal('${dn.id}')" style="color:#f59e0b; border-color:rgba(245,158,11,0.4);">
              ✏️ Edit Delivery Note
            </button>
            <button type="button" class="fin-btn-print-action fin-btn-print-ghost" onclick="window.finApp.closeDocPrintModal()">
              ✕ Close
            </button>
          </div>
        </div>

        <div class="fin-doc-viewport">
          <div class="fin-document-paper" style="background:#ffffff; color:#111827; padding:8mm 12mm 8mm 12mm; font-family:'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; box-sizing:border-box; width:100%; max-width:820px; margin:0 auto 2rem auto; box-shadow:0 4px 20px rgba(0,0,0,0.08); border-radius:4px; position:relative; overflow:hidden;">
            ${this.getRayanWatermark ? this.getRayanWatermark() : ''}

            <div style="position:relative; z-index:1;">
              <!-- Header -->
              <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:1rem; border-bottom:2px solid #111827; padding-bottom:0.75rem;">
                <div style="max-width:55%;">
                  <img src="/assets/docs/rayan-doc-logo.svg" alt="RAYAN ENGINEERING" style="height:44px; width:auto; display:block; margin-bottom:4px;">
                  <div style="font-size:0.80rem; font-weight:800; color:#111827; text-transform:uppercase;">RAYAN ENGINEERING AND CONTRACTING LLC SPC</div>
                  <div style="font-size:0.75rem; color:#475569;">TRN: 104937380400003 | Abu Dhabi, United Arab Emirates</div>
                  <div style="font-size:0.75rem; color:#475569;">Hotline: +971 2 565 4497 | info@rayan-group.com</div>
                </div>
                <div style="text-align:right;">
                  <div style="font-family:'Outfit', sans-serif; font-size:1.75rem; font-weight:800; color:#111827; line-height:1;">DELIVERY NOTE</div>
                  <div style="font-family:'Amiri', serif; font-size:1.1rem; font-weight:700; color:#374151; margin-top:2px;">إذن تسليم مواد</div>
                  <div style="font-size:0.92rem; font-weight:800; color:#0284c7; margin-top:4px;"># ${dn.dn_no}</div>
                  <div style="font-size:0.78rem; color:#475569; margin-top:2px;">Date: <strong>${this.formatDate(dn.date)} ${dn.time || ''}</strong></div>
                </div>
              </div>

              <!-- Details Grid (Consignee & Project Delivery Site) -->
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:1.2rem;">
                <div style="border:1px solid #cbd5e1; border-radius:6px; padding:10px; background:#f8fafc;">
                  <div style="font-size:0.70rem; font-weight:800; color:#0284c7; text-transform:uppercase; margin-bottom:4px;">DELIVERED TO (المستلم)</div>
                  <div style="font-size:0.88rem; font-weight:800; color:#111827;">${dn.client_name || 'Client Name'}</div>
                  <div style="font-size:0.78rem; color:#475569; margin-top:3px;">PO Ref: <strong>${dn.po_reference || 'Direct LPO'}</strong></div>
                  <div style="font-size:0.78rem; color:#475569;">Attn: <strong>${dn.receiver_name || 'Site Storekeeper'}</strong></div>
                </div>

                <div style="border:1px solid #cbd5e1; border-radius:6px; padding:10px; background:#f8fafc;">
                  <div style="font-size:0.70rem; font-weight:800; color:#0284c7; text-transform:uppercase; margin-bottom:4px;">PROJECT &amp; DISPATCH SITE (موقع المشروع)</div>
                  <div style="font-size:0.88rem; font-weight:800; color:#111827;">${dn.project_name || 'Project Site'}</div>
                  <div style="font-size:0.78rem; color:#475569; margin-top:3px;">Site Gate: <strong>${dn.site_location || 'Main Delivery Gate'}</strong></div>
                  <div style="font-size:0.78rem; color:#475569;">Dispatch Origin: <strong>${dn.dispatch_from || 'Central Yard Mussafah'}</strong></div>
                  <div style="font-size:0.78rem; color:#475569;">Vehicle: <strong>${dn.vehicle_no || 'AUH-49210'}</strong> • Driver: <strong>${dn.driver_name || 'Rashid'}</strong></div>
                </div>
              </div>

              <!-- Line Items Table -->
              <table style="width:100%; border-collapse:collapse; font-size:0.78rem; border:1px solid #111827; margin-bottom:1.2rem;">
                <thead>
                  <tr style="background:#111827; color:#ffffff;">
                    <th style="border:1px solid #111827; padding:6px 4px; width:5%; text-align:center;">#</th>
                    <th style="border:1px solid #111827; padding:6px 8px; width:48%; text-align:left;">Material Particulars / Specifications</th>
                    <th style="border:1px solid #111827; padding:6px 6px; width:10%; text-align:center;">Unit</th>
                    <th style="border:1px solid #111827; padding:6px 6px; width:12%; text-align:center;">Ordered Qty</th>
                    <th style="border:1px solid #111827; padding:6px 6px; width:12%; text-align:center;">Delivered Qty</th>
                    <th style="border:1px solid #111827; padding:6px 6px; width:13%; text-align:center;">Condition</th>
                  </tr>
                </thead>
                <tbody>
                  ${items.map((it, idx) => `
                    <tr style="border-bottom:1px solid #cbd5e1; background:#ffffff;">
                      <td style="border:1px solid #111827; padding:6px 4px; text-align:center; font-weight:700;">${idx + 1}</td>
                      <td style="border:1px solid #111827; padding:6px 8px; font-weight:700; color:#111827;">${it.description}</td>
                      <td style="border:1px solid #111827; padding:6px 6px; text-align:center; font-weight:600;">${it.unit || 'Nos'}</td>
                      <td style="border:1px solid #111827; padding:6px 6px; text-align:center; font-variant-numeric:tabular-nums; font-weight:600;">${it.qty_ordered || 1}</td>
                      <td style="border:1px solid #111827; padding:6px 6px; text-align:center; font-weight:800; color:#059669; font-variant-numeric:tabular-nums;">${it.qty_delivered || 1}</td>
                      <td style="border:1px solid #111827; padding:6px 6px; text-align:center; font-size:0.75rem; color:#475569;">${it.remarks || 'Sound Condition'}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>

              <!-- Notes & Inspection Statement -->
              <div style="font-size:0.76rem; color:#475569; line-height:1.45; border-left:3px solid #0284c7; padding-left:8px; margin-bottom:1.5rem;">
                <strong>Inspection &amp; Verification Note:</strong> All items listed above have been verified, counted, and inspected prior to dispatch. The receiver confirms that the goods were delivered in satisfactory and undamaged condition.
              </div>

              <!-- Dual Signature Section -->
              <div style="display:grid; grid-template-columns:1fr 1fr; border:1px solid #111827; min-height:120px; margin-bottom:1rem;">
                <!-- Dispatched By -->
                <div style="border-right:1px solid #111827; padding:8px 12px; display:flex; flex-direction:column; justify-content:space-between;">
                  <div>
                    <div style="font-size:0.76rem; font-weight:800; color:#111827;">DISPATCHED BY (مرسل من):</div>
                    <div style="font-size:0.78rem; color:#475569; margin-top:2px;">RAYAN ENGINEERING &amp; CONTRACTING</div>
                  </div>
                  ${this.renderSignatureStampBlock ? this.renderSignatureStampBlock({
                    wrapId: 'dn-stamp-sign-wrap',
                    sigSrc: '/assets/docs/rayan-signature-construction.png',
                    sigAlt: 'Dispatched By Signature',
                    stampSrc: '/assets/docs/rayan-stamp-round.png',
                    stampAlt: 'Company Stamp',
                    title: escapeHtml(dn.dispatched_by || 'Storekeeper / Logistics Officer'),
                    subtitle: 'Authorised Signatory',
                    showSig: dn.include_signature !== false,
                    showStamp: dn.include_stamp !== false,
                    center: false,
                    width: 230,
                    height: 52,
                    sigWidth: 110,
                    sigLeft: 10,
                    stampSize: 78,
                    stampRight: 2,
                    stampTop: -4,
                    editable: true
                  }) : ''}
                </div>

                <!-- Received By -->
                <div style="padding:8px 12px; display:flex; flex-direction:column; justify-content:space-between;">
                  <div>
                    <div style="font-size:0.76rem; font-weight:800; color:#111827;">RECEIVED BY (المستلم في الموقع):</div>
                    <div style="font-size:0.78rem; font-weight:700; color:#111827; margin-top:2px;">Name: ${dn.receiver_name || 'Site Supervisor'}</div>
                    <div style="font-size:0.75rem; color:#64748b;">Emirates ID: ${dn.receiver_eid || '784-XXXX-XXXXXXX-X'}</div>
                  </div>
                  <div style="border-top:1px dashed #cbd5e1; padding-top:4px; display:flex; justify-content:space-between; font-size:0.72rem; color:#64748b;">
                    <span>Receiver Signature</span>
                    <span>Date &amp; Site Stamp</span>
                  </div>
                </div>
              </div>

              <!-- Delivery Note Bottom Footer Pushed to Bottom -->
              <div style="margin-top:auto; padding-top:0.55rem; border-top:1px solid #e5e7eb; display:flex; justify-content:space-between; align-items:center; font-size:0.68rem; color:#64748b; font-family:'Plus Jakarta Sans', -apple-system, sans-serif;">
                <div style="min-width:60px; font-weight:600; color:#9ca3af;">${dn.dn_no || 'DN-REC-11001'}</div>
                <div style="flex:1; text-align:center; letter-spacing:0.01em; font-weight:500;">
                  This is a system-generated Material Delivery Note.
                </div>
                <div style="min-width:60px; text-align:right; font-weight:700; color:#9ca3af;">Page 1 of 1</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    this.getModalContainer().innerHTML = modalHtml;
    document.body.classList.add('fin-doc-open');
    if (this.setActiveDocumentTitle) this.setActiveDocumentTitle(dnDocNo, 'Delivery Note', dn.client_name);
  };

  proto.downloadDeliveryNoteDocument = function (dnId) {
    let dn = (this.db?.delivery_notes || []).find(n => n.id === dnId || n.dn_no === dnId);
    if (!dn) return;
    const paperHtml = document.querySelector('#fin-doc-print-modal .fin-document-paper')?.outerHTML;
    if (paperHtml) {
      const fullDoc = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(this.sanitizeFilename ? this.sanitizeFilename(dn.dn_no) : dn.dn_no)} - Delivery Note</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Amiri:wght@400;700&display=swap" rel="stylesheet">
  <style>
    body { background: #f1f5f9; padding: 2rem; display: flex; justify-content: center; margin: 0; font-family: 'Plus Jakarta Sans', sans-serif; }
    .fin-document-paper { max-width: 820px; width: 100%; box-shadow: 0 10px 30px rgba(0,0,0,0.1); border-radius: 8px; box-sizing: border-box; }
    @media print {
      @page { size: A4 portrait; margin: 6mm 8mm; }
      body { background: #fff; padding: 0; }
      .fin-document-paper { box-shadow: none; border-radius: 0; max-width: 100%; width: 100%; min-height: 0 !important; height: auto !important; padding: 6mm 8mm !important; }
    }
  </style>
</head>
<body>
  ${paperHtml}
</body>
</html>`;
      const cleanDocNo = this.sanitizeFilename ? this.sanitizeFilename(dn.dn_no) : dn.dn_no.replace(/[/\\?%*:|"<>]/g, '-');
      this.downloadFile(`${cleanDocNo} - Delivery Note.html`, fullDoc, 'text/html');
      this.showNotification(`Downloaded ${dn.dn_no} Delivery Note.`, 'success');
    }
  };

  // --- Corporate Official Letter Print Modal (Latter Editable) ---
  proto.openCustomLetterPrintModal = function (letterId, isVerifiedScan = false) {
    let ltr = (this.db?.custom_letters || []).find(l => l.id === letterId || l.ref_no === letterId);
    if (!ltr) {
      ltr = (this.db?.custom_letters || [])[0] || {};
    }

    const ltrDocNo = ltr.ref_no || 'REC-LTR-2026-101';
    const modalHtml = `
      <div class="fin-doc-modal-backdrop" id="fin-doc-print-modal" data-doc-no="${escapeHtml(ltrDocNo)}" data-doc-type="Official Letter">
        <div class="fin-doc-toolbar">
          <div class="fin-doc-toolbar-left">
            <div class="fin-doc-title-badge">
              <span>✉️</span>
              <span>Official Letter — ${ltrDocNo}</span>
            </div>
            <div class="fin-doc-type-pills">
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openInvoicePrintModal()">Tax Invoice</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openReceiptPrintModal()">Receipt Voucher</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openPaymentPrintModal()">Payment Voucher</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openBillPrintModal()">Purchase Bill</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openPOPrintModal()">Purchase Order</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openCreditNotePrintModal()">Credit Note</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openDebitNotePrintModal()">Debit Note</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openWorkCompletionPrintModal()">Completion Cert</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openDeliveryNotePrintModal()">Delivery Note</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openUndertakingLetterPrintModal()">Undertaking Letter</button>
              <button type="button" class="fin-doc-pill-btn active" onclick="window.finApp.openCustomLetterPrintModal('${ltr.id}')">Official Letter</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openPayslipPrintModal()">Employee Pay Slip</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openEmploymentCertificatePrintModal()">Emp Cert</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openLetterOfAssignmentPrintModal()">Assignment Letter</button>
            </div>
          </div>
          <div class="fin-doc-toolbar-right">
            <button type="button" class="fin-btn-print-action fin-btn-toggle-stamp" id="btn-toggle-stamp-sign" onclick="window.finApp.toggleDocStampSign()" title="Toggle Stamp & Signature On / Off">
              <span>🔲</span> Toggle Stamp &amp; Sign
            </button>
            <button type="button" class="fin-btn-print-action fin-btn-print-primary" onclick="window.finApp.printDocument()">
              🖨️ Print / Save as PDF
            </button>
            <button type="button" class="fin-btn-print-action fin-btn-print-ghost" onclick="window.finApp.downloadCustomLetterDocument('${ltr.id}')">
              📥 Download Document
            </button>
            <button type="button" class="fin-btn-print-action fin-btn-print-ghost" onclick="window.finApp.closeDocPrintModal(); window.finApp.openCustomLetterModal('${ltr.id}')" style="color:#f59e0b; border-color:rgba(245,158,11,0.4);">
              ✏️ Edit Letter
            </button>
            <button type="button" class="fin-btn-print-action fin-btn-print-ghost" onclick="window.finApp.closeDocPrintModal()">
              ✕ Close
            </button>
          </div>
        </div>

        <div class="fin-doc-viewport">
          <div class="fin-document-paper" style="background:#ffffff; color:#111827; padding:12mm 16mm 10mm 16mm; font-family:'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; box-sizing:border-box; width:100%; max-width:820px; margin:0 auto 2rem auto; box-shadow:0 4px 20px rgba(0,0,0,0.08); border-radius:4px; position:relative; min-height:1020px; display:flex; flex-direction:column; justify-content:space-between;">
            ${this.getRayanWatermark ? this.getRayanWatermark() : ''}

            <div style="position:relative; z-index:1;">
              <!-- Letterhead Header -->
              <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #111827; padding-bottom:1rem; margin-bottom:1.5rem;">
                <div>
                  <img src="/assets/docs/rayan-doc-logo.svg" alt="RAYAN ENGINEERING" style="height:50px; width:auto; display:block; margin-bottom:4px;">
                  <div style="font-size:0.80rem; font-weight:800; color:#111827; text-transform:uppercase;">RAYAN ENGINEERING AND CONTRACTING LLC SPC</div>
                  <div style="font-size:0.75rem; color:#475569;">TRN: 104937380400003 | Mussafah M-36, Abu Dhabi, UAE</div>
                </div>
                <div style="text-align:right; font-size:0.82rem; color:#374151;">
                  <div style="font-weight:700; color:#111827;">Ref: <span style="color:#0284c7;">${ltr.ref_no}</span></div>
                  <div>Date: <strong>${this.formatDate(ltr.date)}</strong></div>
                </div>
              </div>

              <!-- Recipient & Subject -->
              <div style="margin-bottom:1.5rem; font-size:0.88rem; line-height:1.5; color:#111827;">
                ${ltr.attention ? `<div style="font-weight:700;">To: ${ltr.attention}</div>` : ''}
                ${ltr.recipient_name ? `<div style="font-weight:700;">${ltr.recipient_name}</div>` : ''}
                <div style="font-weight:800; text-transform:uppercase; font-size:0.92rem;">${ltr.recipient_company}</div>
                ${ltr.address ? `<div style="color:#475569; font-size:0.82rem;">${ltr.address}</div>` : ''}
                ${ltr.project_name ? `<div style="margin-top:8px; font-weight:700; color:#0284c7;">Project: ${ltr.project_name}</div>` : ''}
                <div style="margin-top:12px; font-size:0.92rem; font-weight:800; color:#111827; text-decoration:underline;">
                  ${ltr.subject}
                </div>
              </div>

              <!-- Body Paragraphs -->
              <div style="font-size:0.88rem; line-height:1.8; color:#111827; white-space:pre-line; text-align:justify; margin-bottom:2rem;">
                ${ltr.body_text}
              </div>

              <!-- Sign-off Block with Signature First & Official Stamp at Corner -->
              <div style="font-size:0.88rem; color:#111827; line-height:1.5; margin-top:1.5rem;">
                <div>Sincerely / With best regards,</div>
                <div style="font-weight:800; margin-top:4px;">RAYAN ENGINEERING AND CONTRACTING LLC SPC</div>
                ${this.renderSignatureStampBlock ? this.renderSignatureStampBlock({
                  wrapId: 'ltr-stamp-sign-wrap',
                  sigSrc: '/assets/docs/rayan-signature-construction.png',
                  sigAlt: 'Authorised Signatory Signature',
                  stampSrc: '/assets/docs/rayan-stamp-round.png',
                  stampAlt: 'Company Official Stamp',
                  title: escapeHtml(ltr.signatory_name || 'Eng. Bakhteyar Alam'),
                  subtitle: escapeHtml(ltr.designation || 'Construction Manager'),
                  showSig: ltr.include_signature !== false,
                  showStamp: ltr.include_stamp !== false,
                  center: false,
                  width: 260,
                  height: 62,
                  sigWidth: 120,
                  sigLeft: 12,
                  stampSize: 88,
                  stampRight: 2,
                  stampTop: -6,
                  editable: true
                }) : ''}
              </div>
            </div>

            <!-- Bottom Letterhead Footer -->
            <div style="position:relative; z-index:1; border-top:1px solid #cbd5e1; padding-top:0.75rem; margin-top:2rem; font-size:0.75rem; color:#64748b; display:flex; justify-content:space-between; align-items:center;">
              <div>Hotline: +971 2 565 4497 | info@rayan-group.com</div>
              <div>www.rayan-group.com</div>
            </div>
          </div>
        </div>
      </div>
    `;

    this.getModalContainer().innerHTML = modalHtml;
    document.body.classList.add('fin-doc-open');
    if (this.setActiveDocumentTitle) this.setActiveDocumentTitle(ltrDocNo, 'Official Letter', ltr.recipient_name);
  };

  proto.downloadCustomLetterDocument = function (letterId) {
    let ltr = (this.db?.custom_letters || []).find(l => l.id === letterId || l.ref_no === letterId);
    if (!ltr) return;
    const paperHtml = document.querySelector('#fin-doc-print-modal .fin-document-paper')?.outerHTML;
    if (paperHtml) {
      const fullDoc = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(this.sanitizeFilename ? this.sanitizeFilename(ltr.ref_no) : ltr.ref_no)} - Official Letter</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    body { background: #f1f5f9; padding: 2rem; display: flex; justify-content: center; margin: 0; font-family: 'Plus Jakarta Sans', sans-serif; }
    .fin-document-paper { max-width: 820px; width: 100%; box-shadow: 0 10px 30px rgba(0,0,0,0.1); border-radius: 8px; box-sizing: border-box; }
    @media print {
      @page { size: A4 portrait; margin: 8mm 10mm; }
      body { background: #fff; padding: 0; }
      .fin-document-paper { box-shadow: none; border-radius: 0; max-width: 100%; width: 100%; padding: 8mm 10mm !important; }
    }
  </style>
</head>
<body>
  ${paperHtml}
</body>
</html>`;
      const cleanDocNo = this.sanitizeFilename ? this.sanitizeFilename(ltr.ref_no) : ltr.ref_no.replace(/[/\\?%*:|"<>]/g, '-');
      this.downloadFile(`${cleanDocNo} - Official Letter.html`, fullDoc, 'text/html');
      this.showNotification(`Downloaded ${ltr.ref_no} Letter.`, 'success');
    }
  };

  // ==========================================================================
  // 10. DELETION HANDLERS
  // ==========================================================================
  proto.deleteWorkCompletion = async function (certId) {
    const cert = (this.db?.work_completion_certificates || []).find(c => c.id === certId || c.cert_no === certId);
    const label = cert ? cert.cert_no : certId;
    if (!confirm(`Are you sure you want to delete Work Completion Certificate ${label}?`)) return;

    if (this.db.work_completion_certificates) {
      this.db.work_completion_certificates = this.db.work_completion_certificates.filter(c => c.id !== certId && c.cert_no !== certId);
    }
    try { localStorage.setItem('rayan_fin_db_cache', JSON.stringify(this.db)); } catch (e) { }

    this.renderActiveTab();
    this.showNotification(`Work Completion Certificate ${label} deleted.`, 'info');
    await this.syncApi('delete_work_completion', { id: certId, cert_id: certId });
  };

  proto.deleteDeliveryNote = async function (dnId) {
    const dn = (this.db?.delivery_notes || []).find(n => n.id === dnId || n.dn_no === dnId);
    const label = dn ? dn.dn_no : dnId;
    if (!confirm(`Are you sure you want to delete Delivery Note ${label}?`)) return;

    if (this.db.delivery_notes) {
      this.db.delivery_notes = this.db.delivery_notes.filter(n => n.id !== dnId && n.dn_no !== dnId);
    }
    try { localStorage.setItem('rayan_fin_db_cache', JSON.stringify(this.db)); } catch (e) { }

    this.renderActiveTab();
    this.showNotification(`Delivery Note ${label} deleted.`, 'info');
    await this.syncApi('delete_delivery_note', { id: dnId, dn_id: dnId });
  };

  proto.deleteUndertakingLetter = async function (letterId) {
    const ult = (this.db?.undertaking_letters || []).find(l => l.id === letterId || l.ref_no === letterId);
    const label = ult ? ult.ref_no : letterId;
    if (!confirm(`Are you sure you want to delete Undertaking Letter ${label}?`)) return;

    if (this.db.undertaking_letters) {
      this.db.undertaking_letters = this.db.undertaking_letters.filter(l => l.id !== letterId && l.ref_no !== letterId);
    }
    try { localStorage.setItem('rayan_fin_db_cache', JSON.stringify(this.db)); } catch (e) { }

    this.renderActiveTab();
    this.showNotification(`Undertaking Letter ${label} deleted.`, 'info');
    await this.syncApi('delete_undertaking_letter', { id: letterId, ref_no: label });
  };

  proto.deleteCustomLetter = async function (letterId) {
    const ltr = (this.db?.custom_letters || []).find(l => l.id === letterId || l.ref_no === letterId);
    const label = ltr ? ltr.ref_no : letterId;
    if (!confirm(`Are you sure you want to delete Official Letter ${label}?`)) return;

    if (this.db.custom_letters) {
      this.db.custom_letters = this.db.custom_letters.filter(l => l.id !== letterId && l.ref_no !== letterId);
    }
    try { localStorage.setItem('rayan_fin_db_cache', JSON.stringify(this.db)); } catch (e) { }

    this.renderActiveTab();
    this.showNotification(`Letter ${label} deleted.`, 'info');
    await this.syncApi('delete_custom_letter', { id: letterId, ref_no: label });
  };

  // ==========================================================================
  // 11. CSV EXPORT UTILITIES (WITH EXCEL TEXT QUOTING APOSTROPHE)
  // ==========================================================================
  const triggerCSVDownload = (finApp, filename, csvContent) => {
    const finalContent = csvContent.startsWith('\uFEFF') ? csvContent : ('\uFEFF' + csvContent);
    if (typeof finApp.downloadFile === 'function') {
      finApp.downloadFile(filename, finalContent, 'text/csv;charset=utf-8;');
    } else {
      const blob = new Blob([finalContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  proto.exportWorkCompletionCSV = function () {
    const certs = this.db?.work_completion_certificates || [];
    if (!certs.length) {
      this.showNotification('No completion certificates available to export.', 'warning');
      return;
    }
    const headers = ['Certificate Number', 'Reference Number', 'Date', 'Time', 'Client / Subcontractor', 'Contact Person', 'Main Contractor', 'Project', 'PO / Agreement Ref', 'Scope Description', 'Status'];
    const rows = certs.map(c => [
      `'${c.cert_no || ''}`,
      `'${c.reference_no || ''}`,
      `'${c.date || ''}`,
      `"${(c.time || '').replace(/"/g, '""')}"`,
      `"${(c.client_name || '').replace(/"/g, '""')}"`,
      `"${(c.contact_person || '').replace(/"/g, '""')}"`,
      `"${(c.main_client || '').replace(/"/g, '""')}"`,
      `"${(c.project_name || '').replace(/"/g, '""')}"`,
      `'${c.subcontract_agreement || c.po_no || ''}`,
      `"${(c.scope_description || '').replace(/"/g, '""')}"`,
      `"${c.status || 'Approved'}"`
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    triggerCSVDownload(this, `Work_Completion_Certificates_${new Date().toISOString().split('T')[0]}.csv`, csvContent);
    this.showNotification('Work Completion Certificates exported to CSV successfully.', 'success');
  };

  proto.exportDeliveryNotesCSV = function () {
    const notes = this.db?.delivery_notes || [];
    if (!notes.length) {
      this.showNotification('No delivery notes available to export.', 'warning');
      return;
    }
    const headers = ['DN Number', 'Reference Number', 'Date', 'Time', 'Consignee / Client', 'Project Name', 'Site Location', 'Vehicle Number', 'Driver Name', 'Driver Contact', 'Items Count', 'Receiver Name', 'Status'];
    const rows = notes.map(n => [
      `'${n.dn_no || ''}`,
      `'${n.reference_no || n.dn_no || ''}`,
      `'${n.date || ''}`,
      `"${(n.time || '').replace(/"/g, '""')}"`,
      `"${(n.client_name || '').replace(/"/g, '""')}"`,
      `"${(n.project_name || '').replace(/"/g, '""')}"`,
      `"${(n.site_location || '').replace(/"/g, '""')}"`,
      `'${n.vehicle_no || ''}`,
      `"${(n.driver_name || '').replace(/"/g, '""')}"`,
      `'${n.driver_contact || ''}`,
      `'${(n.items || []).length}`,
      `"${(n.receiver_name || '').replace(/"/g, '""')}"`,
      `"${n.status || 'Delivered'}"`
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    triggerCSVDownload(this, `Delivery_Notes_${new Date().toISOString().split('T')[0]}.csv`, csvContent);
    this.showNotification('Delivery Notes exported to CSV successfully.', 'success');
  };

  proto.exportUndertakingLettersCSV = function () {
    const letters = this.db?.undertaking_letters || [];
    if (!letters.length) {
      this.showNotification('No undertaking letters available to export.', 'warning');
      return;
    }
    const headers = ['Reference Number', 'Date', 'Attention', 'Client / Contractor', 'Project', 'Activity Type', 'Workers Count', 'Responsible Person', 'Designation', 'Status'];
    const rows = letters.map(l => [
      `'${l.ref_no || ''}`,
      `'${l.date || ''}`,
      `"${(l.attention || '').replace(/"/g, '""')}"`,
      `"${(l.client_name || l.attention_company || '').replace(/"/g, '""')}"`,
      `"${(l.project_name || '').replace(/"/g, '""')}"`,
      `"${(l.activity_type || '').replace(/"/g, '""')}"`,
      `'${(l.employees || []).length}`,
      `"${(l.responsible_person || '').replace(/"/g, '""')}"`,
      `"${(l.designation || '').replace(/"/g, '""')}"`,
      `"${l.status || 'Active'}"`
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    triggerCSVDownload(this, `Undertaking_Letters_${new Date().toISOString().split('T')[0]}.csv`, csvContent);
    this.showNotification('Undertaking Letters exported to CSV successfully.', 'success');
  };

  proto.exportLettersCSV = function () {
    const letters = this.db?.custom_letters || [];
    if (!letters.length) {
      this.showNotification('No corporate letters available to export.', 'warning');
      return;
    }
    const headers = ['Reference Number', 'Date', 'Attention', 'Recipient Company', 'Project Reference', 'Subject', 'Signatory Name', 'Designation', 'Status'];
    const rows = letters.map(l => [
      `'${l.ref_no || ''}`,
      `'${l.date || ''}`,
      `"${(l.attention || '').replace(/"/g, '""')}"`,
      `"${(l.recipient_company || '').replace(/"/g, '""')}"`,
      `"${(l.project_name || '').replace(/"/g, '""')}"`,
      `"${(l.subject || '').replace(/"/g, '""')}"`,
      `"${(l.signatory_name || '').replace(/"/g, '""')}"`,
      `"${(l.designation || '').replace(/"/g, '""')}"`,
      `"${l.status || 'Issued'}"`
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    triggerCSVDownload(this, `Corporate_Letters_${new Date().toISOString().split('T')[0]}.csv`, csvContent);
    this.showNotification('Corporate Letters exported to CSV successfully.', 'success');
  };

  // ==========================================================================
  // 5. COMMERCIAL PROPOSAL / QUOTATION — 4-PAGE EDITABLE FORMAT
  // ==========================================================================
  const quotationRound = (n) => Math.round((Number(n) || 0) * 100) / 100;
  const quotationFmt = (n) => new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(Number(n) || 0);
  const quotationAed = (n) => `AED ${quotationFmt(n)}`;
  const quotationDate = (value) => {
    if (!value) return '';
    const raw = String(value).slice(0, 10);
    const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return raw;
    return `${m[3]}-${m[2]}-${m[1]}`;
  };
  const quotationDateShort = (value) => {
    if (!value) return '';
    const d = new Date(`${String(value).slice(0, 10)}T00:00:00`);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-');
  };
  const quotationReference = (q) => q.quotation_no || q.ref_no || `${QUOTATION_PREFIX}${q.quote_no || ''}`;
  const quotationProjectLabel = (q) => {
    let label = String(q.project_short || q.project_name || '').trim();
    label = label.replace(/^PROJECT\s*[:\-]\s*/i, '').replace(/^PROJECT\s+/i, '');
    const location = String(q.location || '').trim();
    if (location) {
      const escapedLocation = location.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      label = label.replace(new RegExp(`,?\\s*${escapedLocation}\\.?$`, 'i'), '').trim();
    }
    label = label.replace(/[.,;]+$/, '').trim();
    const words = label.split(/\s+/).filter(Boolean);
    if (words.length >= 4 && words.length % 2 === 0) {
      const half = words.length / 2;
      const first = words.slice(0, half).join(' ').toLowerCase();
      const second = words.slice(half).join(' ').toLowerCase();
      if (first === second) label = words.slice(0, half).join(' ');
    }
    return label;
  };
  const quotationTotals = (q) => {
    const items = Array.isArray(q.items) ? q.items : [];
    const itemsTotal = quotationRound(items.reduce((sum, it) => {
      return sum + ((Number(it.qty) || 0) * (Number(it.rate) || 0));
    }, 0));
    const adjustment = quotationRound(q.adjustment || 0);
    const taxable = quotationRound(itemsTotal + adjustment);
    const vatRate = Number(q.vat_rate ?? 5) || 0;
    const vatAmount = quotationRound(taxable * vatRate / 100);
    const grandTotal = quotationRound(taxable + vatAmount);
    return { itemsTotal, adjustment, taxable, vatRate, vatAmount, grandTotal };
  };
  const quotationRowTotal = (it) => quotationRound((Number(it.qty) || 0) * (Number(it.rate) || 0));
  // Invoice / Receipt Voucher style footer — thin divider line, contact text + page number
  const quotationFooterHtml = (pageNo = '') => `
    <div class="quote-inv2-footer">
      <div class="quote-inv2-footer-text">Tel: +971-25654497 &nbsp;|&nbsp; Abu Dhabi, United Arab Emirates &nbsp;|&nbsp; info@rayan-group.com &nbsp;|&nbsp; www.rayan-group.com</div>
      <div class="quote-inv2-footer-page">${escapeHtml(String(pageNo))}</div>
    </div>`;
  // Header identical to Tax Invoice / Receipt Voucher — logo + company + TRN left,
  // big document title + reference + metadata table right
  const quotationTopbarHtml = (q, ctx = {}) => `
    <div class="quote-inv2-header">
      <div class="quote-inv2-hleft">
        <img src="/assets/docs/rayan-doc-logo.svg" alt="RAYAN ENGINEERING" class="quote-inv2-logo">
        <div class="quote-inv2-company">RAYAN ENGINEERING AND CONTRACTING LLC SPC</div>
        <div class="quote-inv2-trn">TRN: 104937380400003</div>
        ${ctx.verify || ''}
      </div>
      <div class="quote-inv2-hright">
        <div class="quote-inv2-title">QUOTATION</div>
        <div class="quote-inv2-ref"># ${escapeHtml(quotationReference(q))}</div>
        <table class="quote-inv2-meta">
          <tbody>
            <tr><td>Client :</td><td>${escapeHtml(q.client_name || '—')}</td></tr>
            <tr><td>Date :</td><td>${escapeHtml(quotationDate(q.date))}</td></tr>
            <tr><td>Rev. :</td><td>${escapeHtml(q.revision ?? 0)}</td></tr>
            <tr><td>Validity :</td><td>${escapeHtml(q.validity_period || '30 Days from the date of submission')}</td></tr>
          </tbody>
        </table>
      </div>
    </div>`;
  // Centered Rayan symbol watermark — same as Tax Invoice / Receipt Voucher
  const quotationWatermarkHtml = () => `
    <div class="quote-inv2-wm">
      <img src="/assets/rayan-symbol-engineering.svg" alt="">
    </div>`;
  // Shared page wrapper — one paper per page, invoice padding, watermark, header, footer
  const quotationPaper = (pageNo, q, ctx, contentHtml) => `
    <div class="fin-document-paper fin-quotation-paper fin-doc-page-${pageNo}">
      ${quotationWatermarkHtml()}
      <div class="quote-inv2-body">
        <div class="quote-inv2-fit">
          ${quotationTopbarHtml(q, ctx)}
          ${contentHtml}
        </div>
        ${quotationFooterHtml(pageNo)}
      </div>
    </div>`;

  const quotationQtyFmt = (n) => {
    const num = Number(n) || 0;
    return Number.isInteger(num) ? String(num) : String(Math.round(num * 1000) / 1000);
  };

  const QUOTATION_ITEM_CATALOG = [
    {
      category: 'Ceiling Works',
      name: '600 × 600 mm Aluminium Ceiling Tiles with GI T-Channel',
      description: 'Supply and installation of 600 × 600 mm aluminium ceiling tiles, including complete GI T-channel.',
      scope: 'Supply and installation, including necessary accessories.',
      location: 'BOH / Kitchen Area.',
      unit: 'Sqm',
      rate: 130
    },
    {
      category: 'Ceiling Works',
      name: '12.5 mm FR Gypsum Board Ceiling',
      description: 'Supply and installation of 12.5 mm FR Gypsum board ceiling, including complete GI suspended ceiling channel framework,',
      scope: 'Supply and installation, including necessary framework, jointing, finishing and accessories.',
      location: 'FOH Area.',
      unit: 'Sqm',
      rate: 120
    },
    {
      category: 'Ceiling Works',
      name: 'Gypsum Bulkhead / False Ceiling Feature',
      description: 'Supply and installation of gypsum bulkhead and false ceiling feature, including GI framing and finishing.',
      scope: 'Supply and installation, including framework, boards, jointing, finishing and accessories.',
      location: 'Feature Area.',
      unit: 'Sqm',
      rate: 165
    },
    {
      category: 'Ceiling Works',
      name: 'Ceiling Access Panel 600 × 600 mm',
      description: 'Supply and installation of 600 × 600 mm hinged ceiling access panel with frame.',
      scope: 'Supply and installation, including necessary supports and trims.',
      location: 'Service Areas.',
      unit: 'Nos',
      rate: 95
    },
    {
      category: 'Partition & Wall Works',
      name: '12.5 mm MR Cement Board Partition',
      description: 'Supply and installation of 12.5 mm MR Cement board partition, including complete GI track and channel framework and necessary supports,',
      scope: 'Supply and installation, including framework, boards, jointing and necessary accessories.',
      location: 'BOH Area.',
      unit: 'Sqm',
      rate: 210
    },
    {
      category: 'Partition & Wall Works',
      name: '12.5 mm FR Gypsum Board Partition',
      description: 'Supply and installation of 12.5 mm FR Gypsum board partition, including GI stud and track framework.',
      scope: 'Supply and installation, including framework, boards, jointing, finishing and accessories.',
      location: 'FOH Area.',
      unit: 'Sqm',
      rate: 165
    },
    {
      category: 'Partition & Wall Works',
      name: 'GI Metal Stud & Track Partition Framework',
      description: 'Supply and installation of GI metal stud and track partition framework only.',
      scope: 'Supply and installation of framework, including necessary fixings and supports.',
      location: 'As directed.',
      unit: 'Sqm',
      rate: 95
    },
    {
      category: 'Finishes & Flooring',
      name: '600 × 600 mm Porcelain Floor Tiles',
      description: 'Supply and installation of 600 × 600 mm porcelain floor tiles with adhesive and grouting.',
      scope: 'Supply and installation, including adhesive, grouting and necessary trims.',
      location: 'Floor Area.',
      unit: 'Sqm',
      rate: 75
    },
    {
      category: 'Finishes & Flooring',
      name: 'Wall Painting / Emulsion Finish',
      description: 'Supply and application of wall painting and emulsion finish, including surface preparation.',
      scope: 'Supply and application, including primer, putty and two finish coats.',
      location: 'As directed.',
      unit: 'Sqm',
      rate: 22
    },
    {
      category: 'Finishes & Flooring',
      name: 'Skirting / Edge Trim',
      description: 'Supply and installation of skirting and edge trim, including fixing and finishing.',
      scope: 'Supply and installation, including necessary adhesive and fixings.',
      location: 'Perimeter Areas.',
      unit: 'LM',
      rate: 28
    },
    {
      category: 'MEP & Fit-Out',
      name: 'Electrical Point / Wiring',
      description: 'Supply and installation of electrical point, including wiring, conduit and accessories.',
      scope: 'Supply and installation, including conduit, wiring and termination.',
      location: 'As directed.',
      unit: 'Nos',
      rate: 135
    },
    {
      category: 'MEP & Fit-Out',
      name: 'Plumbing Point',
      description: 'Supply and installation of plumbing point, including piping, fittings and accessories.',
      scope: 'Supply and installation, including piping, fittings and testing.',
      location: 'Wet Areas.',
      unit: 'Nos',
      rate: 185
    },
    {
      category: 'MEP & Fit-Out',
      name: 'HVAC Duct / Diffuser',
      description: 'Supply and installation of HVAC duct and diffuser, including connections and supports.',
      scope: 'Supply and installation, including duct, diffuser, supports and connections.',
      location: 'As directed.',
      unit: 'Nos',
      rate: 350
    }
  ];

  const quotationUomOptionsHtml = (selected = 'Sqm') => {
    const units = ['Sqm', 'Sqft', 'LM', 'Mtr', 'Rmt', 'Cum', 'Pcs', 'Nos', 'LS', '%', 'Job', 'Kg', 'Mt', 'Bag', 'Set', 'Day', 'Mth'];
    const sel = String(selected || 'Sqm').toLowerCase();
    return units.map(unit => `<option value="${unit}" ${unit.toLowerCase() === sel ? 'selected' : ''}>${unit}</option>`).join('');
  };

  const findQuotationCatalogItem = (name, dbItems = []) => {
    const key = String(name || '').trim().toLowerCase();
    if (!key) return null;
    const all = [
      ...QUOTATION_ITEM_CATALOG,
      ...(Array.isArray(dbItems) ? dbItems : []).map(item => ({
        name: item.name || item.description || '',
        description: item.description || item.name || '',
        scope: '',
        location: '',
        unit: item.uom || item.unit || 'Sqm',
        rate: Number(item.sales_price ?? item.rate ?? 0) || 0
      }))
    ];
    return all.find(item => String(item.name || '').trim().toLowerCase() === key) || null;
  };

  const quotationCatalogDatalistHtml = (dbItems = []) => {
    const catalog = [...QUOTATION_ITEM_CATALOG];
    const seen = new Set(catalog.map(item => String(item.name || '').toLowerCase()));
    (Array.isArray(dbItems) ? dbItems : []).forEach(item => {
      if (!item) return;
      const name = item.name || item.description || '';
      if (!name || seen.has(String(name).toLowerCase())) return;
      seen.add(String(name).toLowerCase());
      catalog.push({ name });
    });
    return catalog.map(item => `<option value="${escapeHtml(item.name)}"></option>`).join('');
  };

  const quotationItemRowHtml = (item, idx) => {
    const it = item || {};
    const unit = it.unit || 'Sqm';
    return `
      <tr class="quo-item-row">
        <td style="padding:0.45rem 0.5rem; text-align:center; color:#94a3b8; font-weight:700; font-size:0.78rem;">${idx + 1}</td>
        <td style="padding:0.45rem 0.5rem;">
          <input type="text" class="fin-form-input quo-item-catalog" list="quo-catalog-list" value="${escapeHtml(it.catalog_name || '')}" placeholder="Item name — type manually (catalog suggestions appear as you type)" autocomplete="off" style="width:100%; font-size:0.8rem; font-weight:600; margin-bottom:3px;">
          <input type="text" class="fin-form-input quo-item-desc" value="${escapeHtml(it.description || '')}" placeholder="Item description / custom scope" style="width:100%; font-size:0.8rem; margin-bottom:3px;">
          <input type="text" class="fin-form-input quo-item-scope" value="${escapeHtml(it.scope || '')}" placeholder="Scope of works" style="width:100%; font-size:0.76rem; margin-bottom:3px;">
          <input type="text" class="fin-form-input quo-item-location" value="${escapeHtml(it.location || '')}" placeholder="Location / area" style="width:100%; font-size:0.76rem;">
        </td>
        <td style="padding:0.45rem 0.5rem;">
          <select class="fin-form-input quo-item-unit" style="width:100%; text-align:center; font-size:0.72rem;">
            ${quotationUomOptionsHtml(unit)}
          </select>
        </td>
        <td style="padding:0.45rem 0.5rem;">
          <input type="number" step="any" min="0" class="fin-form-input quo-item-qty" value="${it.qty ?? 1}" style="width:100%; text-align:right; font-size:0.76rem;">
        </td>
        <td style="padding:0.45rem 0.5rem;">
          <input type="number" step="any" class="fin-form-input quo-item-rate" value="${it.rate ?? 0}" style="width:100%; text-align:right; font-size:0.76rem;">
        </td>
        <td style="padding:0.45rem 0.5rem; text-align:right; font-weight:800; color:#10b981; font-size:0.8rem; white-space:nowrap;">
          <span class="quo-item-total" style="font-size:0.74rem;">${quotationAed(quotationRowTotal(it))}</span>
        </td>
        <td style="padding:0.45rem 0.35rem; text-align:center;">
          <button type="button" class="fin-row-del-btn" onclick="window.finApp.removeQuotationItemRow(this)" title="Remove Item">&times;</button>
        </td>
      </tr>`;
  };

  const quotationClauseRowHtml = (clause, idx) => {
    const c = clause || {};
    return `
      <tr class="quo-clause-row">
        <td style="padding:0.55rem 0.5rem; text-align:center; color:#38bdf8; font-weight:800; font-size:0.8rem; white-space:nowrap;">
          <span class="quo-clause-no">${idx + 1}</span>
        </td>
        <td style="padding:0.55rem 0.5rem; width:27%;">
          <input type="text" class="fin-form-input quo-clause-title" value="${escapeHtml(c.title || '')}" placeholder="Clause title" style="width:100%; font-size:0.8rem; font-weight:700;">
        </td>
        <td style="padding:0.55rem 0.5rem;">
          <textarea class="fin-form-input quo-clause-body" rows="3" placeholder="Clause wording" style="width:100%; font-size:0.78rem; resize:vertical;">${escapeHtml(c.body || '')}</textarea>
        </td>
        <td style="padding:0.55rem 0.35rem; text-align:center;">
          <button type="button" class="fin-row-del-btn" onclick="window.finApp.removeQuotationClauseRow(this)" title="Remove Clause">&times;</button>
        </td>
      </tr>`;
  };

  proto.renderQuotationRows = function (quotations, query = '') {
    if (!quotations || !quotations.length) {
      return `
        <tr>
          <td colspan="8" style="text-align:center; padding:2.5rem 1rem; color:#94a3b8;">
            <div style="font-size:1.8rem; margin-bottom:0.5rem;">🧾</div>
            <div style="font-weight:700; font-size:1rem; color:#f8fafc;">No Commercial Proposals found ${query ? `matching "${query.replace(/</g, '&lt;').replace(/>/g, '&gt;')}"` : ''}</div>
            <div style="font-size:0.8rem; margin-top:0.25rem;">Click "+ Create Quotation" to issue a new commercial proposal starting from RFQ-REC-RG-45038.</div>
          </td>
        </tr>`;
    }

    return quotations.map((q, idx) => {
      const totals = quotationTotals(q);
      const status = (q.status || 'Issued').toLowerCase();
      const badgeColor = status === 'approved' ? '#10b981' : status === 'draft' ? '#f59e0b' : status === 'rejected' ? '#ef4444' : '#38bdf8';
      return `
        <tr style="border-bottom:1px solid rgba(255,255,255,0.06);">
          <td style="text-align:center; font-weight:700; color:#64748b; width:45px;">${idx + 1}</td>
          <td style="white-space:nowrap; min-width:180px;" class="fin-inv-number-cell">
            <div style="cursor:pointer; font-weight:800; color:#38bdf8; font-size:0.86rem;" onclick="window.finApp.openQuotationPrintModal('${q.id}')" title="View / Print Commercial Proposal">
              ${escapeHtml(quotationReference(q))}
            </div>
            <div style="font-size:0.7rem; color:#94a3b8; font-weight:500;">Rev. ${escapeHtml(q.revision ?? 0)}</div>
          </td>
          <td style="white-space:nowrap; color:#cbd5e1; font-size:0.82rem; min-width:110px;">${escapeHtml(quotationDate(q.date))}</td>
          <td style="white-space:nowrap; min-width:210px;">
            <div style="font-weight:700; color:#f8fafc; font-size:0.84rem;">${escapeHtml(q.client_name || 'Client')}</div>
            <div style="font-size:0.72rem; color:#94a3b8;">${escapeHtml(q.location || '')}</div>
          </td>
          <td style="min-width:240px; font-weight:600; color:#cbd5e1; font-size:0.82rem;">
            <div style="max-width:330px; white-space:normal;">${escapeHtml(q.project_name || q.project_short || 'Project')}</div>
          </td>
          <td style="text-align:right; white-space:nowrap; font-weight:800; color:#f8fafc; font-variant-numeric:tabular-nums; min-width:135px;">${quotationAed(totals.grandTotal)}</td>
          <td style="text-align:center; white-space:nowrap; min-width:100px;">
            <span class="fin-badge" style="font-size:0.72rem; color:${badgeColor}; border-color:${badgeColor}66; background:${badgeColor}15;">${escapeHtml(q.status || 'Issued')}</span>
          </td>
          <td style="text-align:right; white-space:nowrap; min-width:245px;">
            <button type="button" class="fin-btn-row-action" style="color:#00e5d2; font-weight:700;" onclick="window.finApp.openQuotationPrintModal('${q.id}')" title="Print / View">Print / View</button>
            <button type="button" class="fin-btn-row-action" style="color:#f59e0b; font-weight:700;" onclick="window.finApp.openQuotationModal('${q.id}')" title="Edit Quotation">Edit</button>
            <button type="button" class="fin-btn-row-action" style="color:#38bdf8; font-weight:700;" onclick="window.finApp.duplicateQuotation('${q.id}')" title="Duplicate Quotation">Copy</button>
            <button type="button" class="fin-btn-row-action" style="color:#ef4444;" onclick="window.finApp.deleteQuotation('${q.id}')" title="Delete Quotation">Delete</button>
          </td>
        </tr>`;
    }).join('');
  };

  proto.renderQuotationsTab = function (root) {
    if (!Array.isArray(this.db.quotations)) this.db.quotations = [];
    const quotations = this.db.quotations;
    this.quoSearchQuery = this.quoSearchQuery || '';
    this.quoFilterStatus = this.quoFilterStatus || 'all';
    this.quoSort = this.quoSort || 'serial-desc';

    const issuedCount = quotations.filter(q => (q.status || '').toLowerCase() === 'issued').length;
    const totalValue = quotations.reduce((sum, q) => sum + quotationTotals(q).grandTotal, 0);

    const html = `
      <div class="fin-tab-pane active" id="pane-quotations">
        <div class="fin-panel-card" style="margin-bottom:1.5rem;">
          <div class="fin-panel-header" style="flex-wrap:wrap; gap:1rem; align-items:flex-start;">
            <div>
              <h2 class="fin-panel-title" style="font-size:1.35rem; display:flex; align-items:center; gap:0.6rem;">
                <span>🧾</span>
                <span>Commercial Proposals &amp; Quotations</span>
                <span class="fin-badge fin-badge-issued" style="font-size:0.75rem;">${quotations.length} Total</span>
              </h2>
              <p style="color:#94a3b8; font-size:0.82rem; margin-top:0.25rem;">
                Editable 4-page commercial proposals — cover letter, tender summary, schedule of prices, and contract clauses. Numbering begins at RFQ-REC-RG-45038.
              </p>
            </div>
            <div class="fin-panel-actions" style="display:flex; gap:0.6rem; align-items:center; flex-wrap:wrap;">
              <button type="button" class="fin-btn-quick" style="border-color:rgba(255,255,255,0.2); color:#cbd5e1;" onclick="window.finApp.refreshDatabaseAndRender()">
                🔄 Sync &amp; Refresh
              </button>
              <button type="button" class="fin-btn-quick primary" onclick="window.finApp.openQuotationModal()">
                + Create Quotation
              </button>
              <button type="button" class="fin-btn-quick" style="border-color:#38bdf8; color:#38bdf8;" onclick="window.finApp.exportQuotationsCSV()">
                📥 Export CSV
              </button>
            </div>
          </div>

          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:1rem; margin-top:1.25rem; margin-bottom:1.25rem;">
            <div style="background:rgba(15,23,42,0.6); border:1px solid rgba(255,255,255,0.08); border-radius:8px; padding:1rem;">
              <div style="font-size:0.75rem; color:#94a3b8; text-transform:uppercase; font-weight:700;">Total Quotations</div>
              <div style="font-size:1.6rem; font-weight:800; color:#f8fafc; margin-top:0.25rem;">${quotations.length}</div>
            </div>
            <div style="background:rgba(16,185,129,0.08); border:1px solid rgba(16,185,129,0.3); border-radius:8px; padding:1rem;">
              <div style="font-size:0.75rem; color:#34d399; text-transform:uppercase; font-weight:700;">Issued Proposals</div>
              <div style="font-size:1.6rem; font-weight:800; color:#10b981; margin-top:0.25rem;">${issuedCount}</div>
            </div>
            <div style="background:rgba(56,189,248,0.08); border:1px solid rgba(56,189,248,0.3); border-radius:8px; padding:1rem;">
              <div style="font-size:0.75rem; color:#38bdf8; text-transform:uppercase; font-weight:700;">Total Quoted Value</div>
              <div style="font-size:1.35rem; font-weight:800; color:#38bdf8; margin-top:0.35rem;">${quotationAed(totalValue)}</div>
            </div>
          </div>

          <div class="fin-table-filter-bar" style="display:flex; flex-wrap:wrap; gap:0.6rem; align-items:center; margin-bottom:1.15rem;">
            <div style="position:relative; flex:1; min-width:280px; max-width:480px;">
              <input type="text" id="quo-filter-search" class="fin-filter-input" placeholder="🔍 Search quotation #, client, project, contact..." value="${escapeHtml(this.quoSearchQuery)}" style="width:100%; padding-left:2.2rem; padding-right:2rem; box-sizing:border-box;">
              <span style="position:absolute; left:0.75rem; top:50%; transform:translateY(-50%); color:#64748b; font-size:0.9rem; pointer-events:none;">🔍</span>
              <button type="button" id="quo-search-clear" style="display:${this.quoSearchQuery ? 'block' : 'none'}; position:absolute; right:0.6rem; top:50%; transform:translateY(-50%); background:none; border:none; color:#94a3b8; cursor:pointer; font-size:0.9rem; padding:0;" title="Clear search">✕</button>
            </div>
            <select id="quo-filter-status" class="fin-select-pill">
              <option value="all" ${this.quoFilterStatus === 'all' ? 'selected' : ''}>All Statuses (${quotations.length})</option>
              <option value="issued" ${this.quoFilterStatus === 'issued' ? 'selected' : ''}>Issued (${quotations.filter(q => (q.status || '').toLowerCase() === 'issued').length})</option>
              <option value="draft" ${this.quoFilterStatus === 'draft' ? 'selected' : ''}>Draft (${quotations.filter(q => (q.status || '').toLowerCase() === 'draft').length})</option>
              <option value="approved" ${this.quoFilterStatus === 'approved' ? 'selected' : ''}>Approved (${quotations.filter(q => (q.status || '').toLowerCase() === 'approved').length})</option>
            </select>
            <select id="quo-filter-sort" class="fin-select-pill" title="Order Quotations">
              <option value="serial-desc" ${this.quoSort === 'serial-desc' ? 'selected' : ''}>🔢 Quotation # (High to Low)</option>
              <option value="serial-asc" ${this.quoSort === 'serial-asc' ? 'selected' : ''}>🔢 Quotation # (Low to High)</option>
              <option value="date-desc" ${this.quoSort === 'date-desc' ? 'selected' : ''}>📅 Date (Newest First)</option>
              <option value="date-asc" ${this.quoSort === 'date-asc' ? 'selected' : ''}>📅 Date (Oldest First)</option>
              <option value="client-asc" ${this.quoSort === 'client-asc' ? 'selected' : ''}>🔤 Client (A to Z)</option>
              <option value="client-desc" ${this.quoSort === 'client-desc' ? 'selected' : ''}>🔤 Client (Z to A)</option>
            </select>
            <div id="quo-count-badge" style="font-size:0.75rem; color:#94a3b8; font-weight:600; margin-left:auto;">
              Showing <span id="quo-showing-count">${quotations.length}</span> of ${quotations.length} quotations
            </div>
          </div>

          <div class="fin-table-responsive">
            <table class="fin-data-table" id="quo-data-table">
              <thead>
                <tr>
                  <th style="width:45px; text-align:center; white-space:nowrap;">#</th>
                  <th style="white-space:nowrap; min-width:180px;">QUOTATION REF</th>
                  <th style="white-space:nowrap; min-width:110px;">DATE</th>
                  <th style="white-space:nowrap; min-width:210px;">CLIENT</th>
                  <th style="white-space:nowrap; min-width:240px;">PROJECT</th>
                  <th style="text-align:right; white-space:nowrap; min-width:135px;">GRAND TOTAL</th>
                  <th style="text-align:center; white-space:nowrap; min-width:100px;">STATUS</th>
                  <th style="text-align:right; white-space:nowrap; min-width:245px;">ACTIONS</th>
                </tr>
              </thead>
              <tbody id="quo-table-tbody"></tbody>
            </table>
          </div>
        </div>
      </div>`;

    root.innerHTML = html;

    const tbody = document.getElementById('quo-table-tbody');
    const sInput = document.getElementById('quo-filter-search');
    const sClear = document.getElementById('quo-search-clear');
    const fStatus = document.getElementById('quo-filter-status');
    const fSort = document.getElementById('quo-filter-sort');
    const countBadge = document.getElementById('quo-showing-count');

    const updateFilter = () => {
      const q = (sInput?.value || '').toLowerCase().trim();
      const status = fStatus?.value || 'all';
      const sort = fSort?.value || 'serial-desc';
      this.quoSearchQuery = q;
      this.quoFilterStatus = status;
      this.quoSort = sort;
      if (sClear) sClear.style.display = q ? 'block' : 'none';

      let list = quotations.filter(item => {
        const matchQuery = !q ||
          (item.quotation_no || '').toLowerCase().includes(q) ||
          (item.ref_no || '').toLowerCase().includes(q) ||
          (item.client_name || '').toLowerCase().includes(q) ||
          (item.project_name || '').toLowerCase().includes(q) ||
          (item.project_short || '').toLowerCase().includes(q) ||
          (item.contact_person || '').toLowerCase().includes(q) ||
          (item.contact_email || '').toLowerCase().includes(q) ||
          (item.tender_reference_number || '').toLowerCase().includes(q);
        const matchStatus = status === 'all' || (item.status || 'issued').toLowerCase() === status;
        return matchQuery && matchStatus;
      });

      list.sort((a, b) => {
        if (sort === 'serial-desc' || sort === 'serial-asc') {
          const av = String(quotationReference(a));
          const bv = String(quotationReference(b));
          return sort === 'serial-desc' ? bv.localeCompare(av, undefined, { numeric: true }) : av.localeCompare(bv, undefined, { numeric: true });
        }
        if (sort === 'date-desc') return new Date(b.date || 0) - new Date(a.date || 0);
        if (sort === 'date-asc') return new Date(a.date || 0) - new Date(b.date || 0);
        if (sort === 'client-asc') return (a.client_name || '').localeCompare(b.client_name || '');
        if (sort === 'client-desc') return (b.client_name || '').localeCompare(a.client_name || '');
        return 0;
      });

      if (tbody) tbody.innerHTML = this.renderQuotationRows(list, q);
      if (countBadge) countBadge.textContent = list.length;
    };

    if (sInput) sInput.oninput = () => updateFilter();
    if (sClear) sClear.onclick = () => {
      if (sInput) { sInput.value = ''; updateFilter(); sInput.focus(); }
    };
    if (fStatus) fStatus.onchange = () => updateFilter();
    if (fSort) fSort.onchange = () => updateFilter();
    updateFilter();
  };

  proto.openQuotationModal = function (quotationId = null) {
    if (!Array.isArray(this.db.quotations)) this.db.quotations = [];
    const isEdit = Boolean(quotationId);
    let q = null;
    if (isEdit) {
      q = this.db.quotations.find(item => item.id === quotationId || quotationReference(item) === quotationId);
    }

    if (!q) {
      const nextNo = getNextQuotationNumber(this.db.quotations);
      const today = new Date().toISOString().slice(0, 10);
      q = {
        ...buildQuotationSeed(),
        id: `quo-${Date.now()}`,
        quotation_no: `${QUOTATION_PREFIX}${nextNo}`,
        quote_no: String(nextNo),
        ref_no: `${QUOTATION_PREFIX}${nextNo}`,
        revision: 0,
        date: today,
        status: 'Draft',
        client_name: '',
        location: 'Abu Dhabi',
        project_name: '',
        project_short: '',
        contact_person: '',
        contact_mobile: '',
        contact_email: '',
        tender_client_name: '',
        tender_project_name: '',
        tender_location: 'Abu Dhabi',
        tender_submission_date: today,
        items: [{ srl: '1', catalog_name: '', description: '', scope: '', location: '', unit: 'Sqm', qty: 1, rate: 0 }],
        adjustment: 0,
        vat_rate: 5,
        signatory_date: today,
        contract_clauses: JSON.parse(JSON.stringify(DEFAULT_CONTRACT_CLAUSES)),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
    }

    const items = Array.isArray(q.items) && q.items.length ? q.items : [{ srl: '1', catalog_name: '', description: '', scope: '', location: '', unit: 'Sqm', qty: 1, rate: 0 }];
    const clauses = Array.isArray(q.contract_clauses) && q.contract_clauses.length ? q.contract_clauses : DEFAULT_CONTRACT_CLAUSES;
    const totals = quotationTotals(q);

    const modalHtml = `
      <div class="fin-modal-backdrop open" id="modal-quotation-edit">
        <div class="fin-modal-dialog" style="max-width:1180px; max-height:94vh; background:#0d1527; border:1px solid rgba(56,189,248,0.25); box-shadow:0 25px 70px rgba(0,0,0,0.85); display:flex; flex-direction:column; border-radius:16px; overflow:hidden;">
          <div class="fin-modal-header" style="background:linear-gradient(180deg, rgba(30,41,59,0.7) 0%, rgba(15,23,42,0.85) 100%); padding:1.15rem 1.6rem; border-bottom:1px solid rgba(255,255,255,0.1); display:flex; justify-content:space-between; align-items:center;">
            <div style="display:flex; align-items:center; gap:0.75rem;">
              <div style="width:40px; height:40px; border-radius:10px; background:linear-gradient(135deg, rgba(56,189,248,0.2) 0%, rgba(0,153,230,0.3) 100%); border:1px solid rgba(56,189,248,0.35); display:flex; align-items:center; justify-content:center; font-size:1.35rem;">🧾</div>
              <div>
                <h3 class="fin-modal-title" style="margin:0; font-size:1.25rem; font-weight:800; color:#f8fafc;">
                  ${isEdit ? 'Edit Commercial Proposal' : 'Create Commercial Proposal'}
                </h3>
                <p style="margin:2px 0 0; font-size:0.78rem; color:#94a3b8;">4-page editable quotation — cover letter, tender summary, schedule of prices &amp; contract clauses</p>
              </div>
            </div>
            <button type="button" class="fin-modal-close" onclick="window.finApp.closeModal('modal-quotation-edit')" style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1); width:32px; height:32px; border-radius:8px; color:#cbd5e1; font-size:1.1rem;">&times;</button>
          </div>

          <form id="form-quotation-edit" class="fin-modal-body" style="padding:1.35rem 1.6rem; overflow-y:auto; flex:1; display:flex; flex-direction:column; gap:1.15rem;">
            <input type="hidden" id="q-id" value="${escapeHtml(q.id)}">

            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title"><span>📋</span><span>Quotation Reference &amp; Client Details</span></div>
              </div>
              <div class="fin-form-grid-3" style="margin-bottom:1.1rem;">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Quotation Ref # <span style="color:#ef4444;">*</span></label>
                  <input type="text" id="q-number" class="fin-form-input" value="${escapeHtml(quotationReference(q))}" required style="font-weight:700; color:#38bdf8;">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Date <span style="color:#ef4444;">*</span></label>
                  <input type="date" id="q-date" class="fin-form-input" value="${escapeHtml(q.date || '')}" required>
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Revision</label>
                  <input type="number" step="1" id="q-revision" class="fin-form-input" value="${escapeHtml(q.revision ?? 0)}">
                </div>
              </div>
              <div class="fin-form-grid-2" style="margin-bottom:1.1rem;">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Client / Employer <span style="color:#ef4444;">*</span></label>
                  <input type="text" id="q-client" class="fin-form-input" value="${escapeHtml(q.client_name || '')}" required placeholder="M/S A&M ADS LLC">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Location</label>
                  <input type="text" id="q-location" class="fin-form-input" value="${escapeHtml(q.location || '')}" placeholder="Abu Dhabi">
                </div>
              </div>
              <div class="fin-form-grid-2" style="margin-bottom:1.1rem;">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Project Name (as printed in header table)</label>
                  <input type="text" id="q-project" class="fin-form-input" value="${escapeHtml(q.project_name || '')}" placeholder="PROJECT: PARKER'S @ LULU, ABU DHABI.">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Short Project Name (used in cover letter)</label>
                  <input type="text" id="q-project-short" class="fin-form-input" value="${escapeHtml(q.project_short || '')}" placeholder="Parker's @ Lulu">
                </div>
              </div>
              <div class="fin-form-grid-3">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Contact Person</label>
                  <input type="text" id="q-contact" class="fin-form-input" value="${escapeHtml(q.contact_person || '')}" placeholder="Mr. Ess kay">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Mobile No.</label>
                  <input type="text" id="q-mobile" class="fin-form-input" value="${escapeHtml(q.contact_mobile || '')}" placeholder="0509767537">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Email Address</label>
                  <input type="email" id="q-email" class="fin-form-input" value="${escapeHtml(q.contact_email || '')}" placeholder="client@example.com">
                </div>
              </div>
            </div>

            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title"><span>✉️</span><span>Page 1 — Cover Letter Text</span></div>
              </div>
              <div class="fin-form-grid-2" style="margin-bottom:1rem;">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Opening Paragraph</label>
                  <textarea id="q-letter-intro" class="fin-form-input" rows="4" style="width:100%; resize:vertical;">${escapeHtml(q.letter_intro || '')}</textarea>
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Offer Sentence</label>
                  <textarea id="q-letter-offer" class="fin-form-input" rows="4" style="width:100%; resize:vertical;">${escapeHtml(q.letter_offer_line || '')}</textarea>
                </div>
              </div>
              <div class="fin-form-grid-2">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Closing Paragraph</label>
                  <textarea id="q-letter-closing" class="fin-form-input" rows="4" style="width:100%; resize:vertical;">${escapeHtml(q.letter_closing || '')}</textarea>
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Sign-off</label>
                  <input type="text" id="q-letter-signoff" class="fin-form-input" value="${escapeHtml(q.letter_signoff || 'Sincerely,')}">
                </div>
              </div>
            </div>

            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title"><span>📑</span><span>Page 2 — Tender Details</span></div>
              </div>
              <div class="fin-form-grid-2" style="margin-bottom:1rem;">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Tender Title</label>
                  <input type="text" id="q-tender-title" class="fin-form-input" value="${escapeHtml(q.tender_title || '')}" placeholder="-">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Tender Reference Number</label>
                  <input type="text" id="q-tender-ref" class="fin-form-input" value="${escapeHtml(q.tender_reference_number || '')}" placeholder="-">
                </div>
              </div>
              <div class="fin-form-grid-2" style="margin-bottom:1rem;">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Client / Employer Name</label>
                  <input type="text" id="q-tender-client" class="fin-form-input" value="${escapeHtml(q.tender_client_name || '')}">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Project Name</label>
                  <input type="text" id="q-tender-project" class="fin-form-input" value="${escapeHtml(q.tender_project_name || '')}">
                </div>
              </div>
              <div class="fin-form-grid-2">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Location</label>
                  <input type="text" id="q-tender-location" class="fin-form-input" value="${escapeHtml(q.tender_location || '')}">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Tender Submission Date</label>
                  <input type="date" id="q-tender-date" class="fin-form-input" value="${escapeHtml(q.tender_submission_date || '')}">
                </div>
              </div>
            </div>

            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title"><span>🏢</span><span>Page 2 — Bidder Details</span></div>
              </div>
              <div class="fin-form-grid-2" style="margin-bottom:1rem;">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Company Name</label>
                  <input type="text" id="q-bidder-company" class="fin-form-input" value="${escapeHtml(q.bidder_company_name || '')}">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Trade License No.</label>
                  <input type="text" id="q-bidder-license" class="fin-form-input" value="${escapeHtml(q.bidder_trade_license || '')}">
                </div>
              </div>
              <div class="fin-form-grid-2" style="margin-bottom:1rem;">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">VAT Registration No.</label>
                  <input type="text" id="q-bidder-vat" class="fin-form-input" value="${escapeHtml(q.bidder_vat_number || '')}">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Contact Person</label>
                  <input type="text" id="q-bidder-contact" class="fin-form-input" value="${escapeHtml(q.bidder_contact_person || '')}">
                </div>
              </div>
              <div class="fin-form-grid-2" style="margin-bottom:1rem;">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Designation</label>
                  <input type="text" id="q-bidder-designation" class="fin-form-input" value="${escapeHtml(q.bidder_designation || '')}">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Contact Number</label>
                  <input type="text" id="q-bidder-number" class="fin-form-input" value="${escapeHtml(q.bidder_contact_number || '')}">
                </div>
              </div>
              <div class="fin-form-group" style="margin-bottom:0;">
                <label class="fin-form-label">Email Address</label>
                <input type="email" id="q-bidder-email" class="fin-form-input" value="${escapeHtml(q.bidder_email || '')}">
              </div>
            </div>

            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title"><span>💰</span><span>Page 2 — Submission Summary, Declaration &amp; Signature</span></div>
              </div>
              <div class="fin-form-grid-2" style="margin-bottom:1rem;">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Tender Validity Period</label>
                  <input type="text" id="q-validity" class="fin-form-input" value="${escapeHtml(q.validity_period || '')}">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Signatory Date</label>
                  <input type="date" id="q-signatory-date" class="fin-form-input" value="${escapeHtml(q.signatory_date || '')}">
                </div>
              </div>
              <div class="fin-form-grid-2" style="margin-bottom:1rem;">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Payment Terms Proposed</label>
                  <textarea id="q-payment-terms" class="fin-form-input" rows="5" style="width:100%; resize:vertical;">${escapeHtml(q.payment_terms || '')}</textarea>
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Declaration</label>
                  <textarea id="q-declaration" class="fin-form-input" rows="5" style="width:100%; resize:vertical;">${escapeHtml(q.declaration || '')}</textarea>
                </div>
              </div>
              <div class="fin-form-grid-2">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Authorized Signatory</label>
                  <input type="text" id="q-signatory-name" class="fin-form-input" value="${escapeHtml(q.signatory_name || '')}">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Designation</label>
                  <input type="text" id="q-signatory-designation" class="fin-form-input" value="${escapeHtml(q.signatory_designation || '')}">
                </div>
              </div>
            </div>

            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div>
                  <div class="fin-form-section-title"><span>📐</span><span>Page 3 — Schedule of Prices</span></div>
                  <div class="fin-form-section-desc">Quantities and rates calculate the line totals, sub total, VAT and grand total automatically.</div>
                </div>
                <button type="button" class="fin-btn-quick" style="padding:6px 14px; font-size:0.78rem; border-color:#38bdf8; color:#38bdf8; font-weight:700;" onclick="window.finApp.addQuotationItemRow()">+ Add Line Item</button>
              </div>
              <div style="overflow-x:auto; border:1px solid rgba(255,255,255,0.08); border-radius:10px; background:rgba(11,17,30,0.65);">
                <table class="fin-line-item-table" style="width:100%; min-width:650px; table-layout:fixed; border-collapse:collapse; margin:0;" id="table-quotation-items">
                  <thead>
                    <tr>
                      <th style="padding:0.7rem 0.5rem; width:4%; text-align:center;">#</th>
                      <th style="padding:0.7rem 0.5rem; width:44%;">Item Name / Description / Scope / Location</th>
                      <th style="padding:0.7rem 0.5rem; width:10%; text-align:center;">Uom</th>
                      <th style="padding:0.7rem 0.5rem; width:12%; text-align:right;">Qty</th>
                      <th style="padding:0.7rem 0.5rem; width:12%; text-align:right;">Rate</th>
                      <th style="padding:0.7rem 0.5rem; width:14%; text-align:right;">Total</th>
                      <th style="padding:0.7rem 0.5rem; width:4%;"></th>
                    </tr>
                  </thead>
                  <tbody id="quo-items-body">
                    ${items.map((it, idx) => quotationItemRowHtml(it, idx)).join('')}
                  </tbody>
                </table>
                <datalist id="quo-catalog-list">${quotationCatalogDatalistHtml(this.db?.items || [])}</datalist>
              </div>
              <div style="display:flex; flex-wrap:wrap; gap:0.5rem 1.2rem; margin-top:0.55rem; font-size:0.72rem; color:#94a3b8;">
                <span>✏️ Type item names manually — matching catalog suggestions appear as you type.</span>
                <span>💡 If a typed name matches a catalog item, description, unit and rate auto-fill (only empty fields).</span>
              </div>
              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:0.85rem; margin-top:1rem;">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Adjustment (AED)</label>
                  <input type="number" step="any" id="q-adjustment" class="fin-form-input" value="${escapeHtml(q.adjustment ?? 0)}">
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">VAT Rate (%)</label>
                  <input type="number" step="any" id="q-vat-rate" class="fin-form-input" value="${escapeHtml(q.vat_rate ?? 5)}">
                </div>
                <div style="background:rgba(16,185,129,0.08); border:1px solid rgba(16,185,129,0.3); border-radius:8px; padding:0.7rem 0.9rem;">
                  <div style="font-size:0.7rem; color:#34d399; text-transform:uppercase; font-weight:700;">Line Items</div>
                  <div style="font-size:1.05rem; font-weight:800; color:#f8fafc;" id="q-items-total">${quotationAed(totals.itemsTotal)}</div>
                </div>
                <div style="background:rgba(56,189,248,0.08); border:1px solid rgba(56,189,248,0.3); border-radius:8px; padding:0.7rem 0.9rem;">
                  <div style="font-size:0.7rem; color:#38bdf8; text-transform:uppercase; font-weight:700;">Sub Total (Taxable)</div>
                  <div style="font-size:1.05rem; font-weight:800; color:#f8fafc;" id="q-subtotal">${quotationAed(totals.taxable)}</div>
                </div>
                <div style="background:rgba(245,158,11,0.08); border:1px solid rgba(245,158,11,0.3); border-radius:8px; padding:0.7rem 0.9rem;">
                  <div style="font-size:0.7rem; color:#f59e0b; text-transform:uppercase; font-weight:700;">VAT <span id="q-vat-label">${escapeHtml(totals.vatRate)}</span>%</div>
                  <div style="font-size:1.05rem; font-weight:800; color:#f8fafc;" id="q-vat-amount">${quotationAed(totals.vatAmount)}</div>
                </div>
                <div style="background:rgba(16,185,129,0.16); border:1px solid rgba(16,185,129,0.5); border-radius:8px; padding:0.7rem 0.9rem;">
                  <div style="font-size:0.7rem; color:#34d399; text-transform:uppercase; font-weight:700;">Grand Total</div>
                  <div style="font-size:1.15rem; font-weight:800; color:#10b981;" id="q-grand-total">${quotationAed(totals.grandTotal)}</div>
                </div>
              </div>
            </div>

            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div>
                  <div class="fin-form-section-title"><span>📜</span><span>Page 4 — Contract Clauses</span></div>
                  <div class="fin-form-section-desc">Edit the wording of any clause, add new clauses, or remove clauses that do not apply.</div>
                </div>
                <button type="button" class="fin-btn-quick" style="padding:6px 14px; font-size:0.78rem; border-color:#38bdf8; color:#38bdf8; font-weight:700;" onclick="window.finApp.addQuotationClauseRow()">+ Add Clause</button>
              </div>
              <div style="overflow-x:auto; border:1px solid rgba(255,255,255,0.08); border-radius:10px; background:rgba(11,17,30,0.65);">
                <table class="fin-line-item-table" style="width:100%; min-width:860px; border-collapse:collapse; margin:0;" id="table-quotation-clauses">
                  <thead>
                    <tr>
                      <th style="padding:0.7rem 0.5rem; width:6%; text-align:center;">No.</th>
                      <th style="padding:0.7rem 0.5rem; width:27%;">Clause Title</th>
                      <th style="padding:0.7rem 0.5rem;">Clause Wording</th>
                      <th style="padding:0.7rem 0.5rem; width:3%;"></th>
                    </tr>
                  </thead>
                  <tbody id="quo-clauses-body">
                    ${clauses.map((c, idx) => quotationClauseRowHtml(c, idx)).join('')}
                  </tbody>
                </table>
              </div>
            </div>

            <div class="fin-form-section-card">
              <div class="fin-form-section-header">
                <div class="fin-form-section-title"><span>⚙️</span><span>Status &amp; Output Options</span></div>
              </div>
              <div class="fin-form-grid-2" style="margin-bottom:1rem;">
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Quotation Status</label>
                  <select id="q-status" class="fin-form-input">
                    <option value="Draft" ${q.status === 'Draft' ? 'selected' : ''}>Draft</option>
                    <option value="Issued" ${q.status === 'Issued' || !q.status ? 'selected' : ''}>Issued</option>
                    <option value="Approved" ${q.status === 'Approved' ? 'selected' : ''}>Approved</option>
                    <option value="Rejected" ${q.status === 'Rejected' ? 'selected' : ''}>Rejected</option>
                  </select>
                </div>
                <div class="fin-form-group" style="margin-bottom:0;">
                  <label class="fin-form-label">Page 3 — Contact Note</label>
                  <textarea id="q-contact-note" class="fin-form-input" rows="3" style="width:100%; resize:vertical;">${escapeHtml(q.contact_note || '')}</textarea>
                </div>
              </div>
              <div class="fin-auth-badge-card">
                <label class="fin-auth-checkbox-label">
                  <input type="checkbox" id="q-inc-stamp" ${q.include_stamp !== false ? 'checked' : ''}>
                  <span>Include Official Company Stamp</span>
                </label>
                <label class="fin-auth-checkbox-label">
                  <input type="checkbox" id="q-inc-sig" ${q.include_signature !== false ? 'checked' : ''}>
                  <span>Include Authorized Signature</span>
                </label>
              </div>
            </div>

            <div class="fin-modal-footer" style="padding:1.25rem 0 0 0; display:flex; justify-content:space-between; gap:0.85rem; border-top:1px solid rgba(255,255,255,0.1); background:transparent;">
              <div style="font-size:0.8rem; color:#94a3b8; align-self:center;">Grand Total: <strong style="color:#10b981; font-size:1rem;" id="q-footer-grand-total">${quotationAed(totals.grandTotal)}</strong></div>
              <div style="display:flex; gap:0.85rem;">
                <button type="button" class="fin-btn-quick" onclick="window.finApp.closeModal('modal-quotation-edit')">Cancel</button>
                <button type="submit" class="fin-btn-quick primary">💾 ${isEdit ? 'Save & Update Quotation' : 'Save & Issue Quotation'}</button>
              </div>
            </div>
          </form>
        </div>
      </div>`;

    this.showCustomModal(modalHtml);

    const preview = () => this.updateQuotationTotalsPreview();
    ['q-adjustment', 'q-vat-rate'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.oninput = preview;
    });
    document.querySelectorAll('#quo-items-body .quo-item-row').forEach(row => this.bindQuotationItemRow(row));

    const form = document.getElementById('form-quotation-edit');
    if (form) {
      form.onsubmit = async (e) => {
        e.preventDefault();
        const getVal = (id) => (document.getElementById(id)?.value || '').trim();
        const getNum = (id, fallback = 0) => {
          const n = parseFloat(document.getElementById(id)?.value);
          return Number.isFinite(n) ? n : fallback;
        };

        const itemRows = Array.from(document.querySelectorAll('#quo-items-body .quo-item-row'));
        const items = itemRows.map((row, idx) => ({
          srl: String(idx + 1),
          catalog_name: row.querySelector('.quo-item-catalog')?.value.trim() || '',
          description: row.querySelector('.quo-item-desc')?.value.trim() || '',
          scope: row.querySelector('.quo-item-scope')?.value.trim() || '',
          location: row.querySelector('.quo-item-location')?.value.trim() || '',
          unit: row.querySelector('.quo-item-unit')?.value.trim() || 'Sqm',
          qty: parseFloat(row.querySelector('.quo-item-qty')?.value) || 0,
          rate: parseFloat(row.querySelector('.quo-item-rate')?.value) || 0
        })).filter(it => it.description || it.scope || it.location || it.catalog_name || Number(it.rate) > 0);

        const clauseRows = Array.from(document.querySelectorAll('#quo-clauses-body .quo-clause-row'));
        const clauses = clauseRows.map((row, idx) => ({
          no: idx + 1,
          title: row.querySelector('.quo-clause-title')?.value.trim() || '',
          body: row.querySelector('.quo-clause-body')?.value.trim() || ''
        })).filter(c => c.title || c.body);

        const updated = {
          ...q,
          id: document.getElementById('q-id')?.value || q.id,
          quotation_no: getVal('q-number'),
          ref_no: getVal('q-number'),
          quote_no: (getVal('q-number').match(/(\d+)\s*$/) || [])[1] || q.quote_no,
          revision: getNum('q-revision', 0),
          date: getVal('q-date'),
          status: getVal('q-status') || 'Issued',
          client_name: getVal('q-client'),
          location: getVal('q-location'),
          project_name: getVal('q-project'),
          project_short: getVal('q-project-short'),
          contact_person: getVal('q-contact'),
          contact_mobile: getVal('q-mobile'),
          contact_email: getVal('q-email'),
          letter_intro: getVal('q-letter-intro'),
          letter_offer_line: getVal('q-letter-offer'),
          letter_closing: getVal('q-letter-closing'),
          letter_signoff: getVal('q-letter-signoff'),
          tender_title: getVal('q-tender-title'),
          tender_reference_number: getVal('q-tender-ref'),
          tender_client_name: getVal('q-tender-client'),
          tender_project_name: getVal('q-tender-project'),
          tender_location: getVal('q-tender-location'),
          tender_submission_date: getVal('q-tender-date'),
          bidder_company_name: getVal('q-bidder-company'),
          bidder_trade_license: getVal('q-bidder-license'),
          bidder_vat_number: getVal('q-bidder-vat'),
          bidder_contact_person: getVal('q-bidder-contact'),
          bidder_designation: getVal('q-bidder-designation'),
          bidder_contact_number: getVal('q-bidder-number'),
          bidder_email: getVal('q-bidder-email'),
          validity_period: getVal('q-validity'),
          payment_terms: getVal('q-payment-terms'),
          declaration: getVal('q-declaration'),
          signatory_name: getVal('q-signatory-name'),
          signatory_designation: getVal('q-signatory-designation'),
          signatory_date: getVal('q-signatory-date'),
          items,
          adjustment: getNum('q-adjustment', 0),
          vat_rate: getNum('q-vat-rate', 5),
          contact_note: getVal('q-contact-note'),
          contract_clauses: clauses,
          include_stamp: Boolean(document.getElementById('q-inc-stamp')?.checked),
          include_signature: Boolean(document.getElementById('q-inc-sig')?.checked),
          updated_at: new Date().toISOString()
        };

        const computed = quotationTotals(updated);
        updated.items_total = computed.itemsTotal;
        updated.taxable_subtotal = computed.taxable;
        updated.vat_amount = computed.vatAmount;
        updated.grand_total = computed.grandTotal;
        updated.total_bid_price = computed.grandTotal;

        if (!Array.isArray(this.db.quotations)) this.db.quotations = [];
        const idx = this.db.quotations.findIndex(item => item.id === updated.id);
        if (idx >= 0) this.db.quotations[idx] = { ...this.db.quotations[idx], ...updated };
        else this.db.quotations.unshift(updated);

        try { localStorage.setItem('rayan_fin_db_cache', JSON.stringify(this.db)); } catch (err) { }

        this.closeModal('modal-quotation-edit');
        this.renderActiveTab();
        this.showNotification(`Quotation ${updated.quotation_no} saved with ${items.length} line item(s).`, 'success');
        await this.syncApi('save_quotation', { quotation: updated });
      };
    }
  };

  proto.addQuotationItemRow = function () {
    const tbody = document.getElementById('quo-items-body');
    if (!tbody) return;
    const count = tbody.querySelectorAll('.quo-item-row').length;
    const wrapper = document.createElement('tbody');
    wrapper.innerHTML = quotationItemRowHtml({ catalog_name: '', unit: 'Sqm', qty: 1, rate: 0 }, count).trim();
    const row = wrapper.firstElementChild;
    if (row) {
      tbody.appendChild(row);
      this.bindQuotationItemRow(row);
    }
    this.updateQuotationTotalsPreview();
  };

  proto.bindQuotationItemRow = function (row) {
    if (!row) return;
    const catalog = row.querySelector('.quo-item-catalog');
    if (catalog) {
      // Fires when the user finishes typing / picks a suggestion: if the typed
      // name matches a catalog entry, prefill only the still-empty fields.
      catalog.onchange = () => this.applyQuotationCatalogSelection(row);
    }
    row.querySelectorAll('.quo-item-unit').forEach(el => {
      el.onchange = () => this.updateQuotationTotalsPreview();
    });
    row.querySelectorAll('.quo-item-qty, .quo-item-rate').forEach(el => {
      el.oninput = () => this.updateQuotationTotalsPreview();
      el.onchange = () => this.updateQuotationTotalsPreview();
    });
  };

  proto.applyQuotationCatalogSelection = function (row) {
    const input = row?.querySelector('.quo-item-catalog');
    const name = (input?.value || '').trim();
    if (!name) return;
    const match = findQuotationCatalogItem(name, this.db?.items || []);
    if (!match) return; // Pure manual entry — keep exactly what the user typed
    const desc = row.querySelector('.quo-item-desc');
    if (desc && !desc.value.trim()) desc.value = match.description || name;
    const scope = row.querySelector('.quo-item-scope');
    if (scope && !scope.value.trim()) scope.value = match.scope || '';
    const location = row.querySelector('.quo-item-location');
    if (location && !location.value.trim()) location.value = match.location || '';
    const rate = row.querySelector('.quo-item-rate');
    if (rate && !(parseFloat(rate.value) > 0)) rate.value = match.rate || '0';
    const qty = row.querySelector('.quo-item-qty');
    if (qty && !(parseFloat(qty.value) > 0)) qty.value = '1';
    const unitSelect = row.querySelector('.quo-item-unit');
    if (unitSelect) {
      const targetUnit = match.unit || 'Sqm';
      const match2 = Array.from(unitSelect.options).find(o => o.value.toLowerCase() === targetUnit.toLowerCase());
      if (match2) unitSelect.value = match2.value;
    }
    this.updateQuotationTotalsPreview();
  };

  proto.removeQuotationItemRow = function (btn) {
    const row = btn?.closest?.('.quo-item-row');
    if (row) row.remove();
    this.updateQuotationTotalsPreview();
  };

  proto.addQuotationClauseRow = function () {
    const tbody = document.getElementById('quo-clauses-body');
    if (!tbody) return;
    const count = tbody.querySelectorAll('.quo-clause-row').length;
    const wrapper = document.createElement('tbody');
    wrapper.innerHTML = quotationClauseRowHtml({ title: '', body: '' }, count).trim();
    const row = wrapper.firstElementChild;
    if (row) tbody.appendChild(row);
  };

  proto.removeQuotationClauseRow = function (btn) {
    const row = btn?.closest?.('.quo-clause-row');
    if (row) row.remove();
    const tbody = document.getElementById('quo-clauses-body');
    if (tbody) {
      tbody.querySelectorAll('.quo-clause-row').forEach((r, idx) => {
        const no = r.querySelector('.quo-clause-no');
        if (no) no.textContent = idx + 1;
      });
    }
  };

  proto.updateQuotationTotalsPreview = function () {
    const rows = Array.from(document.querySelectorAll('#quo-items-body .quo-item-row'));
    let itemsTotal = 0;
    rows.forEach(row => {
      const qty = parseFloat(row.querySelector('.quo-item-qty')?.value) || 0;
      const rate = parseFloat(row.querySelector('.quo-item-rate')?.value) || 0;
      const lineTotal = quotationRound(qty * rate);
      itemsTotal += lineTotal;
      const span = row.querySelector('.quo-item-total');
      if (span) span.textContent = quotationAed(lineTotal);
    });
    itemsTotal = quotationRound(itemsTotal);
    const adjustment = quotationRound(parseFloat(document.getElementById('q-adjustment')?.value) || 0);
    const vatRate = parseFloat(document.getElementById('q-vat-rate')?.value) || 0;
    const taxable = quotationRound(itemsTotal + adjustment);
    const vatAmount = quotationRound(taxable * vatRate / 100);
    const grandTotal = quotationRound(taxable + vatAmount);

    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    setText('q-items-total', quotationAed(itemsTotal));
    setText('q-subtotal', quotationAed(taxable));
    setText('q-vat-amount', quotationAed(vatAmount));
    setText('q-vat-label', String(vatRate));
    setText('q-grand-total', quotationAed(grandTotal));
    setText('q-footer-grand-total', quotationAed(grandTotal));
  };

  proto.deleteQuotation = async function (quotationId) {
    const q = (this.db?.quotations || []).find(item => item.id === quotationId || quotationReference(item) === quotationId);
    if (!q) return;
    if (!confirm(`Delete quotation ${quotationReference(q)} for ${q.client_name || 'this client'}?\n\nThis action cannot be undone.`)) return;
    this.db.quotations = (this.db.quotations || []).filter(item => item.id !== q.id);
    try { localStorage.setItem('rayan_fin_db_cache', JSON.stringify(this.db)); } catch (err) { }
    this.renderActiveTab();
    this.showNotification(`Quotation ${quotationReference(q)} deleted.`, 'success');
    await this.syncApi('delete_quotation', { id: q.id, quotation_no: quotationReference(q) });
  };

  proto.duplicateQuotation = async function (quotationId) {
    const source = (this.db?.quotations || []).find(item => item.id === quotationId || quotationReference(item) === quotationId);
    if (!source) return;
    const nextNo = getNextQuotationNumber(this.db.quotations);
    const today = new Date().toISOString().slice(0, 10);
    const copy = JSON.parse(JSON.stringify(source));
    copy.id = `quo-${Date.now()}`;
    copy.quotation_no = `${QUOTATION_PREFIX}${nextNo}`;
    copy.quote_no = String(nextNo);
    copy.ref_no = copy.quotation_no;
    copy.date = today;
    copy.signatory_date = today;
    copy.tender_submission_date = today;
    copy.status = 'Draft';
    copy.revision = 0;
    copy.created_at = new Date().toISOString();
    copy.updated_at = new Date().toISOString();
    this.db.quotations.unshift(copy);
    try { localStorage.setItem('rayan_fin_db_cache', JSON.stringify(this.db)); } catch (err) { }
    this.renderActiveTab();
    this.showNotification(`Quotation copied as ${copy.quotation_no}.`, 'success');
    await this.syncApi('save_quotation', { quotation: copy });
  };

  proto.exportQuotationsCSV = function () {
    const quotations = this.db?.quotations || [];
    if (!quotations.length) {
      this.showNotification('No quotations available to export.', 'warning');
      return;
    }
    const headers = ['Quotation Ref', 'Revision', 'Date', 'Client', 'Location', 'Project', 'Contact', 'Mobile', 'Email', 'Sub Total', 'VAT', 'Grand Total', 'Status', 'Schedule of Prices'];
    const rows = quotations.map(q => {
      const t = quotationTotals(q);
      const schedule = (q.items || []).map(it => {
        return `${it.description || ''} @ ${it.rate || 0}`;
      }).join(' | ');
      return [
        `'${quotationReference(q)}`,
        `${q.revision ?? 0}`,
        `'${q.date || ''}`,
        `"${(q.client_name || '').replace(/"/g, '""')}"`,
        `"${(q.location || '').replace(/"/g, '""')}"`,
        `"${(q.project_name || '').replace(/"/g, '""')}"`,
        `"${(q.contact_person || '').replace(/"/g, '""')}"`,
        `'${q.contact_mobile || ''}`,
        `"${(q.contact_email || '').replace(/"/g, '""')}"`,
        `${t.taxable.toFixed(2)}`,
        `${t.vatAmount.toFixed(2)}`,
        `${t.grandTotal.toFixed(2)}`,
        `"${q.status || 'Issued'}"`,
        `"${schedule.replace(/"/g, '""')}"`
      ];
    });
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    triggerCSVDownload(this, `Commercial_Proposals_${new Date().toISOString().split('T')[0]}.csv`, csvContent);
    this.showNotification('Commercial Proposals exported to CSV successfully.', 'success');
  };

  // --------------------------------------------------------------------------
  // 5A. PRINT / PDF — FULL TAX INVOICE / RECEIPT VOUCHER STYLE QUOTATION FORMAT
  // --------------------------------------------------------------------------
  const buildQuotationPage1 = (q, ctx = {}) => {
    const totals = quotationTotals(q);
    const contactBits = [
      q.contact_person ? `Contact : ${escapeHtml(q.contact_person)}` : '',
      q.contact_mobile ? `Mobile No. ${escapeHtml(q.contact_mobile)}` : '',
      q.contact_email ? escapeHtml(q.contact_email) : ''
    ].filter(Boolean).join(' &nbsp;|&nbsp; ');
    const content = `
      <div class="quote-inv2-billto">
        <div class="quote-inv2-label">BILL TO</div>
        <div class="quote-inv2-client">${escapeHtml(q.client_name || '')}</div>
        <div class="quote-inv2-sub">${escapeHtml(q.location || '')}</div>
        ${contactBits ? `<div class="quote-inv2-sub">${contactBits}</div>` : ''}
        <div class="quote-inv2-project-label">Project :</div>
        <div class="quote-inv2-project">${escapeHtml(q.project_name || '')}</div>
      </div>

      <div class="quote-inv2-letter">
        <p>Dear Valued Client,</p>
        <p>${escapeHtml(q.letter_intro || '')} <strong>${escapeHtml(quotationProjectLabel(q))}.</strong><br>${escapeHtml(q.letter_offer_line || '')}</p>
        <p class="quote-inv2-offer">Commercial proposal for ${quotationAed(totals.grandTotal)}${ctx.words ? `<span class="quote-inv2-offer-words">(${escapeHtml(ctx.words)})</span>` : ''}</p>
        <p>${escapeHtml(q.letter_closing || '')}</p>
        <p class="quote-inv2-signoff">${escapeHtml(q.letter_signoff || 'Sincerely,')}</p>
        <div class="quote-inv2-sign-name">${escapeHtml(q.signatory_name || 'Arshad Alam Shaikh')}</div>
        <div class="quote-inv2-sign-title">${escapeHtml(q.signatory_designation || 'Chief Executive Officer')}</div>
      </div>`;
    return quotationPaper(1, q, ctx, content);
  };

  // Page 2 — Tender Details / Bidder Details / Submission Summary / Declaration / Authorized Signature
  const buildQuotationTenderPage = (q, ctx = {}) => {
    const totals = quotationTotals(q);
    const row = (label, value) => `
      <tr>
        <td class="l b" style="width:34%; background:#f8fafc; padding:4px 8px; font-size:0.76rem; color:#334155; border-bottom:1px solid #e2e8f0; line-height:1.22;">${escapeHtml(label)}</td>
        <td class="l" style="padding:4px 8px; font-size:0.78rem; color:#111827; border-bottom:1px solid #e2e8f0; white-space:pre-wrap; line-height:1.25;">${escapeHtml(value || '—')}</td>
      </tr>`;
    const banner = (text) => `
      <tr class="quote-inv2-banner">
        <td colspan="2" style="text-align:left;">${escapeHtml(text)}</td>
      </tr>`;
    const content = `
      <div class="quote-inv2-section-title">Tender Details &amp; Bidder Information</div>
      <div class="quote-inv2-table-wrap">
        <table class="quote-inv2-table">
          <colgroup>
            <col style="width:34%;"><col style="width:66%;">
          </colgroup>
          <tbody>
            ${banner('1. Tender Details')}
            ${row('Tender Title', q.tender_title)}
            ${row('Tender Reference Number', q.tender_reference_number)}
            ${row('Client/Employer Name', q.tender_client_name || q.client_name)}
            ${row('Project Name', q.tender_project_name || q.project_name)}
            ${row('Location', q.tender_location || q.location)}
            ${row('Tender Submission Date', quotationDate(q.tender_submission_date || q.date))}
            ${banner('2. Bidder Details')}
            ${row('Company Name', q.bidder_company_name || 'RAYAN ENGINEERING AND CONTRACTING LLC SPC')}
            ${row('Trade License No.', q.bidder_trade_license || 'CN-4623520')}
            ${row('VAT Registration No.', q.bidder_vat_number || '104937380400003')}
            ${row('Contact Person', q.bidder_contact_person || 'Eng Bakhteyar Alam')}
            ${row('Designation', q.bidder_designation || 'Project Manager')}
            ${row('Contact Number', q.bidder_contact_number || '+971-25654497')}
            ${row('Email Address', q.bidder_email || 'info@rayan-group.com')}
            ${banner('3. Tender Submission Summary')}
            ${row('Total Bid Price (AED)', quotationAed(totals.grandTotal))}
            ${row('Tender Validity Period', q.validity_period || '15 Days from the date of submission')}
            ${row('Payment Terms Proposed', q.payment_terms || '50% Advance Payment upon receipt of the confirmed LPO, prior to commencement of work. 40% Progressive Payment upon completion of the next 40% of the work. 10% Final Payment upon 100% completion of the work within 15 Days from the date of completion.')}
          </tbody>
        </table>
      </div>

      <div class="quote-inv2-section-title">4. Declaration</div>
      <div style="border:1px solid #e2e8f0; border-radius:6px; padding:6px 10px; font-size:0.76rem; color:#334155; line-height:1.4; background:#f8fafc;">
        ${escapeHtml(q.declaration || 'We hereby submit our offer in response to the above-mentioned tender and confirm our compliance with all technical and commercial terms and conditions stated in the Tender Documents.')}
      </div>

      <div class="quote-inv2-section-title">5. Authorized Signature</div>
      <div class="quote-inv2-tender-signflex">
        <div class="quote-inv2-table-wrap" style="flex:1 1 auto; margin:0;">
          <table class="quote-inv2-table">
            <colgroup>
              <col style="width:36%;"><col style="width:64%;">
            </colgroup>
            <tbody>
              ${row('Authorized Signatory', q.signatory_name || 'Arshad Alam Shaikh')}
              ${row('Designation', q.signatory_designation || 'Chief Executive Officer')}
              ${row('Date', quotationDate(q.signatory_date || q.date))}
            </tbody>
          </table>
        </div>
        <div class="quote-inv2-signcell">
          ${ctx.signBlock || ''}
        </div>
      </div>`;
    return quotationPaper(2, q, ctx, content);
  };

  const buildQuotationPage2 = (q, ctx = {}) => {
    const totals = quotationTotals(q);
    const items = Array.isArray(q.items) && q.items.length ? q.items : [{ description: 'As per approved scope of works', unit: 'LS', qty: 1, rate: totals.itemsTotal }];
    const content = `
      <div class="quote-inv2-section-title">Schedule of Prices</div>
      <div class="quote-inv2-table-wrap">
        <table class="quote-inv2-table">
          <colgroup>
            <col style="width:6%;"><col style="width:46%;"><col style="width:9%;"><col style="width:10%;"><col style="width:13.5%;"><col style="width:15.5%;">
          </colgroup>
          <thead>
            <tr>
              <th><div>Sr. No.</div><div class="quote-inv2-ar">رقم</div></th>
              <th style="text-align:left;"><div>Description</div><div class="quote-inv2-ar">وصف</div></th>
              <th><div>Unit</div><div class="quote-inv2-ar">وحدة</div></th>
              <th><div>Qty</div><div class="quote-inv2-ar">الكمية</div></th>
              <th style="text-align:right;"><div>Unit Price</div><div class="quote-inv2-ar">سعر الوحدة</div></th>
              <th style="text-align:right;"><div>Total Amount</div><div class="quote-inv2-ar">المبلغ الإجمالي</div></th>
            </tr>
            <tr class="quote-inv2-banner">
              <td colspan="6">Quotation For ${escapeHtml(q.project_name || quotationProjectLabel(q))}</td>
            </tr>
          </thead>
          <tbody>
            ${items.map((it, idx) => `
              <tr>
                <td class="c">${escapeHtml(it.srl || idx + 1)}</td>
                <td class="l">
                  <div class="quote-inv2-item">${escapeHtml(it.description || '')}</div>
                  ${it.scope ? `<div class="quote-inv2-item-sub">Scope: ${escapeHtml(it.scope)}</div>` : ''}
                  ${it.location ? `<div class="quote-inv2-item-sub">Location: ${escapeHtml(it.location)}</div>` : ''}
                </td>
                <td class="c">${escapeHtml(it.unit || '')}</td>
                <td class="c">${escapeHtml(quotationQtyFmt(it.qty ?? ''))}</td>
                <td class="r">${quotationFmt(Number(it.rate) || 0)}</td>
                <td class="r b">AED ${quotationFmt(quotationRowTotal(it))}</td>
              </tr>`).join('')}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="3" rowspan="4" class="quote-inv2-words">
                <div>Payable Amount :</div>
                <div class="quote-inv2-words-text">${escapeHtml(ctx.words || '')}</div>
              </td>
              <td colspan="2" class="r b">Adjustment</td>
              <td class="r b">${quotationFmt(totals.adjustment)}</td>
            </tr>
            <tr>
              <td colspan="2" class="r b">Sub-Total</td>
              <td class="r b">${quotationFmt(totals.taxable)}</td>
            </tr>
            <tr>
              <td colspan="2" class="r b">VAT ${escapeHtml(String(totals.vatRate))}%</td>
              <td class="r b">${quotationFmt(totals.vatAmount)}</td>
            </tr>
            <tr>
              <td colspan="2" class="r b grand">Grand Total</td>
              <td class="r b grand">${quotationFmt(totals.grandTotal)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div class="quote-inv2-schedule-footer">
        <div class="quote-inv2-notes">
          <div class="quote-inv2-notes-title">Notes</div>
          <div>${escapeHtml(q.payment_terms || 'This quotation is valid for 30 days, unit rates firm for 60 days from Project award.')}</div>
        </div>

        <div class="quote-inv2-contact">
          <div>Best wishes</div>
          <div class="b">RAYAN Group Team</div>
          <div>Abu Dhabi, U.A.E</div>
          <div>Hotline : +971-25654497</div>
          <div><a href="mailto:info@rayan-group.com">info@rayan-group.com</a></div>
          <div><a href="http://rayan-group.com">http://rayan-group.com</a></div>
        </div>
      </div>`;
    return quotationPaper(3, q, ctx, content);
  };

  const buildQuotationPage3 = (q, ctx = {}) => {
    const clauses = Array.isArray(q.contract_clauses) && q.contract_clauses.length ? q.contract_clauses : DEFAULT_CONTRACT_CLAUSES;
    const content = `
      <div class="quote-inv2-section-title">Terms &amp; Conditions</div>
      <div class="quote-inv2-clauses">
        ${clauses.map((clause, idx) => `
          <div class="quote-inv2-clause">
            <div class="quote-inv2-clause-title">${escapeHtml(clause.no || idx + 1)}. ${escapeHtml(clause.title || '')}</div>
            <div class="quote-inv2-clause-text">${escapeHtml(clause.body || '').replace(/\n/g, '<br>')}</div>
          </div>`).join('')}
      </div>`;
    return quotationPaper(4, q, ctx, content);
  };

  // Auto-fit each quotation page so its content always stays inside the single
  // Letter sheet (prevents content spilling onto / overlapping the next page
  // when printed, e.g. long tender details or schedule of prices).
  proto.fitQuotationPages = function () {
    const modal = document.getElementById('fin-doc-print-modal');
    if (!modal) return;
    if (typeof CSS === 'undefined' || !CSS.supports || !CSS.supports('zoom', '0.8')) return;
    const papers = Array.from(modal.querySelectorAll('.fin-quotation-paper'));
    if (!papers.length) return;
    const PAGE_H = 11 * 96; // 11in at 96 CSS px/in = 1056px
    papers.forEach(paper => {
      const body = paper.querySelector('.quote-inv2-body');
      const fit = paper.querySelector('.quote-inv2-fit');
      const footer = paper.querySelector('.quote-inv2-footer');
      if (!body || !fit) return;
      fit.style.zoom = '';
      fit.style.width = '';
      paper.classList.add('quote-fit-measuring');
      try {
        const bodyStyle = getComputedStyle(body);
        const padTop = parseFloat(bodyStyle.paddingTop) || 0;
        const padBottom = parseFloat(bodyStyle.paddingBottom) || 0;
        const footerH = footer ? footer.getBoundingClientRect().height : 0;
        const avail = PAGE_H - padTop - padBottom - footerH - 2;
        const natural = fit.getBoundingClientRect().height;
        if (natural > avail && natural > 0) {
          let scale = Math.max(0.55, (avail / natural) * 0.995);
          for (let i = 0; i < 3; i++) {
            fit.style.zoom = scale.toFixed(4);
            fit.style.width = (100 / scale).toFixed(4) + '%';
            const rendered = fit.getBoundingClientRect().height;
            if (rendered <= avail || scale <= 0.55) break;
            scale = Math.max(0.55, scale * (avail / rendered) * 0.995);
          }
        }
      } finally {
        paper.classList.remove('quote-fit-measuring');
      }
    });
  };

  proto.openQuotationPrintModal = function (quotationId) {
    let q = (this.db?.quotations || []).find(item => item.id === quotationId || quotationReference(item) === quotationId);
    if (!q) q = (this.db?.quotations || [])[0];
    if (!q) {
      this.showNotification('No quotation available to print. Create a quotation first.', 'warning');
      return;
    }
    const docNo = quotationReference(q);
    const totals = quotationTotals(q);
    const ctx = {
      words: this.formatAmountInWords ? this.formatAmountInWords(totals.grandTotal, 'AED') : '',
      verify: this.getRayanDynamicVerificationCode ? this.getRayanDynamicVerificationCode({ reference_no: docNo }, 'quotation') : '',
      signBlock: this.renderSignatureStampBlock ? this.renderSignatureStampBlock({
        title: 'Authorised Signatory',
        subtitle: q.signatory_name || 'Arshad Alam Shaikh',
        sigSrc: '/assets/docs/rayan-signature-official.png',
        stampSrc: '/assets/docs/rayan-stamp-round.png',
        showSig: q.include_signature !== false,
        showStamp: q.include_stamp !== false
      }) : ''
    };
    const page1Html = buildQuotationPage1(q, ctx);
    ctx.verify = ''; // QR verification block only on the first page (matching invoice behaviour)
    const modalHtml = `
      <div class="fin-doc-modal-backdrop" id="fin-doc-print-modal" data-doc-no="${escapeHtml(docNo)}" data-doc-type="Commercial Proposal">
        <div class="fin-doc-toolbar" style="height:auto; min-height:56px; flex-wrap:wrap; padding:0.6rem 1rem; gap:0.65rem;">
          <div class="fin-doc-toolbar-left" style="flex-wrap:wrap; gap:0.55rem;">
            <div class="fin-doc-title-badge" style="white-space:nowrap;">
              <span>🧾</span>
              <span>Quotation — ${escapeHtml(docNo)}</span>
            </div>
            <div class="fin-doc-type-pills">
              <button type="button" class="fin-doc-pill-btn active" onclick="window.finApp.openQuotationPrintModal('${escapeHtml(q.id)}')">Quotation</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openInvoicePrintModal()">Tax Invoice</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openPOPrintModal()">Purchase Order</button>
              <button type="button" class="fin-doc-pill-btn" onclick="window.finApp.openCustomLetterPrintModal()">Official Letter</button>
            </div>
          </div>
          <div class="fin-doc-toolbar-right" style="flex-wrap:wrap; gap:0.5rem;">
            <button type="button" class="fin-btn-print-action fin-btn-toggle-stamp" id="btn-toggle-stamp-sign" onclick="window.finApp.toggleDocStampSign()" title="Toggle Stamp &amp; Signature On / Off">
              <span>🔲</span> Stamp &amp; Sign
            </button>
            <button type="button" class="fin-btn-print-action fin-btn-print-primary" onclick="window.finApp.printDocument()">🖨️ Print / PDF</button>
            <button type="button" class="fin-btn-print-action fin-btn-print-ghost" onclick="window.finApp.downloadQuotationDocument('${escapeHtml(q.id)}')">📥 Download</button>
            <button type="button" class="fin-btn-print-action fin-btn-print-ghost" onclick="window.finApp.closeDocPrintModal(); window.finApp.openQuotationModal('${escapeHtml(q.id)}')" style="color:#f59e0b; border-color:rgba(245,158,11,0.4);">✏️ Edit</button>
            <button type="button" class="fin-btn-print-action fin-btn-print-ghost" onclick="window.finApp.closeDocPrintModal()">✕ Close</button>
          </div>
        </div>
        <div class="fin-doc-viewport">
          ${page1Html}
          ${buildQuotationTenderPage(q, ctx)}
          ${buildQuotationPage2(q, ctx)}
          ${buildQuotationPage3(q, ctx)}
        </div>
      </div>`;

    this.getModalContainer().innerHTML = modalHtml;
    document.body.classList.add('fin-doc-open');
    if (this.setActiveDocumentTitle) this.setActiveDocumentTitle(docNo, 'Commercial Proposal', q.client_name);
    const fitPages = () => this.fitQuotationPages();
    requestAnimationFrame(fitPages);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fitPages).catch(() => { });
    }
  };

  proto.downloadQuotationDocument = function (quotationId) {
    const q = (this.db?.quotations || []).find(item => item.id === quotationId || quotationReference(item) === quotationId);
    if (!q) return;
    const pages = Array.from(document.querySelectorAll('#fin-doc-print-modal .fin-quotation-paper'));
    if (!pages.length) return;

    // Capture only the quotation-specific stylesheet rules so the downloaded HTML
    // is fully self-contained without inheriting unrelated portal/print overrides.
    let collectedCss = '';
    const collectRule = (rule) => {
      try {
        if (rule.cssRules && rule.media) {
          const inner = Array.from(rule.cssRules).map(collectRule).filter(Boolean).join('\n');
          return inner ? `@media ${rule.media.mediaText} {\n${inner}\n}` : '';
        }
        if (rule.cssRules && rule.conditionText) {
          const inner = Array.from(rule.cssRules).map(collectRule).filter(Boolean).join('\n');
          return inner ? `@supports ${rule.conditionText} {\n${inner}\n}` : '';
        }
        const selector = rule.selectorText || '';
        if (selector.includes('.fin-quotation-paper') || selector.includes('.quote-')) {
          return rule.cssText;
        }
      } catch (err) { }
      return '';
    };
    try {
      Array.from(document.styleSheets || []).forEach(sheet => {
        try {
          const rules = sheet.cssRules;
          if (rules && rules.length) {
            collectedCss += Array.from(rules).map(collectRule).filter(Boolean).join('\n') + '\n';
          }
        } catch (err) { /* cross-origin stylesheet (e.g. Google Fonts) — skip */ }
      });
    } catch (err) { }

    const origin = (typeof window !== 'undefined' && window.location && window.location.origin) ? window.location.origin : '';
    const paperHtml = pages.map(p => p.outerHTML.replace(/src="\/assets\//g, `src="${origin}/assets/`)).join('\n');
    const fullDoc = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(this.sanitizeFilename ? this.sanitizeFilename(quotationReference(q)) : quotationReference(q))} - Commercial Proposal</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800&family=Poppins:wght@300;400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Amiri:wght@400;700&display=swap" rel="stylesheet">
  <style>
${collectedCss}
    * { box-sizing: border-box; }
    body { background: #e2e8f0; padding: 1.5rem; display: flex; flex-direction: column; align-items: center; gap: 1.5rem; margin: 0; font-family: Arial, Helvetica, sans-serif; }
    .fin-quotation-paper { position: relative; display: flex; flex-direction: column; width: 210mm; min-height: 285mm; background: #fff; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.12); }
    @media print {
      @page { size: 8.5in 11in; margin: 0; }
      body { background: #fff; padding: 0; gap: 0; display: block; }
      .fin-quotation-paper { box-shadow: none; width: 100%; max-width: 100%; min-width: 0; height: auto; min-height: 278mm; overflow: visible; page-break-after: always; break-after: page; border-radius: 0; }
      .fin-quotation-paper:last-child { page-break-after: auto; break-after: auto; }
    }
  </style>
</head>
<body>
  ${paperHtml}
</body>
</html>`;
    const cleanDocNo = this.sanitizeFilename ? this.sanitizeFilename(quotationReference(q)) : quotationReference(q).replace(/[/\\?%*:|"<>]/g, '-');
    this.downloadFile(`${cleanDocNo} - Commercial Proposal.html`, fullDoc, 'text/html');
    this.showNotification(`Downloaded ${quotationReference(q)} Commercial Proposal.`, 'success');
  };

}
