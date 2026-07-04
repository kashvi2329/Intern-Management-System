/* ============================================================
   IMS UI Components — Reusable Renderers
   ============================================================ */
const UI = (() => {

  // ── Toast System ──
  function showToast(type, title, msg) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const icons = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <div class="toast-icon">${icons[type] || 'ℹ'}</div>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        ${msg ? `<div class="toast-msg">${msg}</div>` : ''}
      </div>
      <button class="toast-dismiss" onclick="this.closest('.toast').classList.add('removing'); setTimeout(() => this.closest('.toast').remove(), 300)">✕</button>
    `;
    container.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
      }
    }, 4000);
  }

  // ── Modal ──
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('active');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('active');
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
  }

  // ── Stat Card ──
  function statCard({ icon, value, label, color, trend, trendDir, delay }) {
    return `
      <div class="stat-card ${color} animate-slide-up stagger-${delay || 1}">
        <div class="stat-card-header">
          <div class="stat-card-icon">${icon}</div>
          ${trend ? `<span class="stat-card-trend ${trendDir}">${trendDir === 'up' ? '↑' : '↓'} ${trend}</span>` : ''}
        </div>
        <div class="stat-card-value">${value}</div>
        <div class="stat-card-label">${label}</div>
      </div>
    `;
  }

  // ── Table with search, filter, pagination ──
  function dataTable({ id, title, columns, rows, searchable, filterField, filterOptions, actions, emptyMsg, pageSize }) {
    const ps = pageSize || 8;
    const tableId = id || 'dt_' + Math.random().toString(36).substr(2, 6);

    let html = `<div class="table-container" id="${tableId}-wrapper">`;
    html += `<div class="table-toolbar">
      <div class="table-toolbar-left">
        <h3>${title}</h3>
        <span class="result-count" id="${tableId}-count">${rows.length} results</span>
      </div>
      <div class="table-toolbar-right">`;

    if (searchable) {
      html += `<input type="text" class="table-search" placeholder="Search..." id="${tableId}-search" oninput="UI.filterTable('${tableId}')">`;
    }
    if (filterField && filterOptions) {
      html += `<select class="filter-select" id="${tableId}-filter" onchange="UI.filterTable('${tableId}')">
        <option value="">All</option>
        ${filterOptions.map(o => `<option value="${o.value}">${o.label}</option>`).join('')}
      </select>`;
    }
    html += `</div></div>`;

    html += `<div style="overflow-x:auto;"><table id="${tableId}">`;
    html += `<thead><tr>`;
    columns.forEach(col => {
      html += `<th>${col.label}</th>`;
    });
    if (actions) html += `<th>Actions</th>`;
    html += `</tr></thead>`;

    html += `<tbody id="${tableId}-body">`;
    rows.forEach((row, idx) => {
      html += `<tr data-idx="${idx}" data-search="${columns.map(c => row[c.key] || '').join(' ').toLowerCase()}" data-filter="${filterField ? (row[filterField] || '') : ''}" class="animate-fade-in" style="animation-delay:${idx * 30}ms">`;
      columns.forEach(col => {
        if (col.render) {
          html += `<td>${col.render(row)}</td>`;
        } else {
          html += `<td>${row[col.key] ?? '—'}</td>`;
        }
      });
      if (actions) {
        html += `<td><div class="flex gap-2">${actions(row)}</div></td>`;
      }
      html += `</tr>`;
    });
    html += `</tbody></table></div>`;

    // Pagination
    const totalPages = Math.ceil(rows.length / ps);
    if (totalPages > 1) {
      html += `<div class="table-pagination" id="${tableId}-pagination">
        <div class="pagination-info" id="${tableId}-page-info">Showing 1-${Math.min(ps, rows.length)} of ${rows.length}</div>
        <div class="pagination-controls" id="${tableId}-page-controls">`;
      html += `<button class="pagination-btn" onclick="UI.paginate('${tableId}', -1, ${ps})" id="${tableId}-prev" disabled>‹</button>`;
      for (let p = 1; p <= totalPages; p++) {
        html += `<button class="pagination-btn ${p === 1 ? 'active' : ''}" onclick="UI.paginate('${tableId}', ${p}, ${ps})">${p}</button>`;
      }
      html += `<button class="pagination-btn" onclick="UI.paginate('${tableId}', 0, ${ps})" id="${tableId}-next">›</button>`;
      html += `</div></div>`;
    }
    html += `</div>`;

    // Store page state
    setTimeout(() => {
      if (totalPages > 1) UI.paginate(tableId, 1, ps);
    }, 50);

    return html;
  }

  // Table pagination engine
  const tablePages = {};
  function paginate(tableId, page, ps) {
    const tbody = document.getElementById(tableId + '-body');
    if (!tbody) return;
    const allRows = Array.from(tbody.querySelectorAll('tr'));
    const visibleRows = allRows.filter(r => r.style.display !== 'none' || !r.dataset.filtered);
    const total = visibleRows.length;
    const totalPages = Math.ceil(total / ps);

    if (!tablePages[tableId]) tablePages[tableId] = 1;

    if (page === -1) page = Math.max(1, tablePages[tableId] - 1);
    else if (page === 0) page = Math.min(totalPages, tablePages[tableId] + 1);
    tablePages[tableId] = page;

    allRows.forEach((r, i) => {
      const pageMatch = i >= (page - 1) * ps && i < page * ps;
      r.style.display = pageMatch ? '' : 'none';
    });

    // Update controls
    const controls = document.getElementById(tableId + '-page-controls');
    if (controls) {
      controls.querySelectorAll('.pagination-btn').forEach(btn => {
        const num = parseInt(btn.textContent);
        btn.classList.toggle('active', num === page);
      });
      const prev = document.getElementById(tableId + '-prev');
      const next = document.getElementById(tableId + '-next');
      if (prev) prev.disabled = page <= 1;
      if (next) next.disabled = page >= totalPages;
    }

    const info = document.getElementById(tableId + '-page-info');
    if (info) info.textContent = `Showing ${(page-1)*ps+1}-${Math.min(page*ps, total)} of ${total}`;
  }

  // Table search+filter engine
  function filterTable(tableId) {
    const searchEl = document.getElementById(tableId + '-search');
    const filterEl = document.getElementById(tableId + '-filter');
    const tbody = document.getElementById(tableId + '-body');
    const countEl = document.getElementById(tableId + '-count');
    if (!tbody) return;

    const query = searchEl ? searchEl.value.toLowerCase() : '';
    const filterVal = filterEl ? filterEl.value : '';
    let visible = 0;

    tbody.querySelectorAll('tr').forEach(row => {
      const searchMatch = !query || (row.dataset.search && row.dataset.search.includes(query));
      const filterMatch = !filterVal || row.dataset.filter === filterVal;
      const show = searchMatch && filterMatch;
      row.style.display = show ? '' : 'none';
      if (show) visible++;
    });

    if (countEl) countEl.textContent = `${visible} results`;
  }

  // ── Profile Viewer ──
  function profileView(intern) {
    const mentor = intern.mentorId ? IMS.getMentorById(intern.mentorId) : null;
    const project = IMS.getProjectByInternId(intern.id);
    const cert = IMS.getCertificateByInternId(intern.id);

    let html = `
    <div class="profile-card">
      <div class="profile-header-banner"></div>
      <div class="profile-header-content">
        <div class="profile-avatar-lg">${IMS.getInitials(intern.name)}</div>
        <div class="profile-meta">
          <h2>${intern.name}</h2>
          <p>${intern.domain} • ${intern.college}</p>
          <div style="margin-top:var(--space-3)">
            <span class="badge ${IMS.statusBadgeClass(intern.status)}">${IMS.statusLabel(intern.status)}</span>
          </div>
        </div>
      </div>
      <div class="profile-details-grid">
        <div class="profile-section">
          <h4>Personal Info</h4>
          <div class="profile-field"><span class="field-label">Intern ID</span><span class="field-value">${intern.id}</span></div>
          <div class="profile-field"><span class="field-label">Date of Birth</span><span class="field-value">${IMS.formatDate(intern.dob)}</span></div>
          <div class="profile-field"><span class="field-label">Gender</span><span class="field-value">${intern.gender}</span></div>
          <div class="profile-field"><span class="field-label">Phone</span><span class="field-value">${intern.phone}</span></div>
          <div class="profile-field"><span class="field-label">Email</span><span class="field-value">${intern.email}</span></div>
          <div class="profile-field"><span class="field-label">Address</span><span class="field-value">${intern.address}</span></div>
        </div>
        <div class="profile-section">
          <h4>Academic Info</h4>
          <div class="profile-field"><span class="field-label">College</span><span class="field-value">${intern.college}</span></div>
          <div class="profile-field"><span class="field-label">University</span><span class="field-value">${intern.university}</span></div>
          <div class="profile-field"><span class="field-label">Degree</span><span class="field-value">${intern.degree}</span></div>
          <div class="profile-field"><span class="field-label">Branch</span><span class="field-value">${intern.branch}</span></div>
          <div class="profile-field"><span class="field-label">Year</span><span class="field-value">${intern.gradYear}</span></div>
        </div>
        <div class="profile-section">
          <h4>Internship Details</h4>
          <div class="profile-field"><span class="field-label">Domain</span><span class="field-value">${intern.domain}</span></div>
          <div class="profile-field"><span class="field-label">Duration</span><span class="field-value">${intern.durationWeeks ? intern.durationWeeks + ' Weeks' : (intern.durationMonths ? intern.durationMonths + ' months' : '—')}</span></div>
          <div class="profile-field"><span class="field-label">Start Date</span><span class="field-value">${IMS.formatDate(intern.startDate)}</span></div>
          <div class="profile-field"><span class="field-label">End Date</span><span class="field-value">${IMS.formatDate(intern.endDate)}</span></div>
          <div class="profile-field"><span class="field-label">Mode</span><span class="field-value">${intern.mode.replace('_', ' ')}</span></div>
          <div class="profile-field"><span class="field-label">Stipend</span><span class="field-value">₹${(intern.stipend || 0).toLocaleString()}/mo</span></div>
          ${mentor ? `<div class="profile-field"><span class="field-label">Mentor</span><span class="field-value">${mentor.name}</span></div>` : ''}
          ${intern.remarks ? `<div class="profile-field"><span class="field-label">Remarks</span><span class="field-value">${intern.remarks}</span></div>` : ''}
        </div>`;

    if (project) {
      html += `
        <div class="profile-section">
          <h4>Project Details</h4>
          <div class="profile-field"><span class="field-label">Title</span><span class="field-value">${project.title}</span></div>
          <div class="profile-field"><span class="field-label">Description</span><span class="field-value">${project.description}</span></div>
          <div class="profile-field"><span class="field-label">Technologies</span><span class="field-value">${Array.isArray(project.technologies) ? project.technologies.join(', ') : project.technologies}</span></div>
          <div class="profile-field"><span class="field-label">Deliverables</span><span class="field-value">${project.deliverables}</span></div>
          <div class="profile-field"><span class="field-label">Deadline</span><span class="field-value">${IMS.formatDate(project.deadline)}</span></div>
          ${project.completionDate ? `<div class="profile-field"><span class="field-label">Completed On</span><span class="field-value">${IMS.formatDate(project.completionDate)}</span></div>` : ''}
          ${project.mentorRemarks ? `<div class="profile-field"><span class="field-label">Mentor Remarks</span><span class="field-value">${project.mentorRemarks}</span></div>` : ''}
          ${project.projectSubmitted !== undefined ? `<div class="profile-field"><span class="field-label">Project Submitted</span><span class="field-value">${project.projectSubmitted ? '<span class="badge badge-completed">Yes</span>' : '<span class="badge badge-rejected">No</span>'}</span></div>` : ''}
          ${project.attendancePercentage !== undefined ? `<div class="profile-field"><span class="field-label">Attendance</span><span class="field-value">${project.attendancePercentage}%</span></div>` : ''}
        </div>`;
    }

    if (cert) {
      html += `
        <div class="profile-section">
          <h4>Certificate</h4>
          <div class="profile-field"><span class="field-label">Certificate ID</span><span class="field-value">${cert.secureHash}</span></div>
          <div class="profile-field"><span class="field-label">Issued On</span><span class="field-value">${IMS.formatDate(cert.issuedAt)}</span></div>
          <div class="profile-field"><span class="field-label">Status</span><span class="field-value"><span class="badge badge-issued">Issued</span></span></div>
          ${cert.hrRemarks ? `<div class="profile-field"><span class="field-label">HR Remarks</span><span class="field-value">${cert.hrRemarks}</span></div>` : ''}
        </div>`;
    }

    html += `</div></div>`;
    return html;
  }

  // ── Empty State ──
  function emptyState(icon, title, desc) {
    return `<div class="empty-state">
      <div class="empty-state-icon">${icon}</div>
      <h3>${title}</h3>
      <p>${desc}</p>
    </div>`;
  }

  // ── Mentor Dropdown Options ──
  function mentorOptions(excludeId) {
    return IMS.mentors
      .filter(m => m.id !== excludeId)
      .map(m => {
        const load = IMS.interns.filter(i => i.mentorId === m.id && i.status === 'ONGOING').length;
        return `<option value="${m.id}" ${load >= m.maxLoad ? 'disabled' : ''}>${m.name} — ${m.department} (${load}/${m.maxLoad} interns)</option>`;
      }).join('');
  }

  return {
    showToast, openModal, closeModal, closeAllModals,
    statCard, dataTable, paginate, filterTable,
    profileView, emptyState, mentorOptions
  };
})();
