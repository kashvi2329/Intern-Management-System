/* ============================================================
   IMS Application Router & Page Renderers
   ============================================================ */
const App = (() => {
  let currentPage = 'login';

  // ── Router ──
  function navigate(page) {
    currentPage = page;
    render();
  }

  function render() {
    const root = document.getElementById('app-root');
    if (!root) return;

    if (!IMS.currentUser || currentPage === 'login') {
      root.innerHTML = renderLoginPage();
      return;
    }

    const role = IMS.currentUser.role;
    if (role === 'HR_ADMIN') {
      root.innerHTML = renderAppShell('hr', renderHRPage());
    } else if (role === 'MENTOR') {
      root.innerHTML = renderAppShell('mentor', renderMentorPage());
    }
  }

  // ────────────────────────────────────────────────────────
  // LOGIN PAGE
  // ────────────────────────────────────────────────────────
  function renderLoginPage() {
    return `
    <div id="login-page">
      <div class="login-left">
        <div class="brand-logo">🎓</div>
        <h1>IMS</h1>
        <p>Streamline your internship lifecycle — from onboarding to certification, all in one place.</p>
        <div class="login-features">
          <div class="login-feature-item"><div class="feat-icon">📋</div><span>End-to-end intern tracking</span></div>
          <div class="login-feature-item"><div class="feat-icon">🤝</div><span>Seamless mentor assignment</span></div>
          <div class="login-feature-item"><div class="feat-icon">📊</div><span>Real-time analytics dashboard</span></div>
          <div class="login-feature-item"><div class="feat-icon">📜</div><span>Automated certificate generation</span></div>
        </div>
      </div>
      <div class="login-right">
        <div class="login-card">
          <h2>Welcome back</h2>
          <p class="subtitle">Sign in to your account to continue</p>

          <div class="role-toggle" id="role-toggle">
            <button class="role-toggle-btn active" onclick="App.setLoginRole('HR_ADMIN')" id="role-hr">🛡️ HR Admin</button>
            <button class="role-toggle-btn" onclick="App.setLoginRole('MENTOR')" id="role-mentor">👨‍🏫 Mentor</button>
          </div>

          <form onsubmit="App.handleLogin(event)">
            <div class="form-group">
              <label>Email Address</label>
              <div class="input-icon-wrapper">
                <span class="input-icon">✉</span>
                <input type="email" class="form-control" id="login-email" placeholder="Enter your email" required>
              </div>
            </div>
            <div class="form-group">
              <label>Password</label>
              <div class="input-icon-wrapper">
                <span class="input-icon">🔒</span>
                <input type="password" class="form-control" id="login-password" placeholder="Enter your password" required>
                <button type="button" class="toggle-password" onclick="App.togglePassword()">👁</button>
              </div>
            </div>
            <div id="login-error" class="form-error" style="margin-bottom:var(--space-4);display:none;"></div>
            <button type="submit" class="btn btn-primary btn-block btn-lg">Sign In</button>
          </form>

          <div style="margin-top:var(--space-6); padding-top:var(--space-4); border-top:1px solid var(--neutral-100);">
            <p style="font-size:var(--text-xs); color:var(--neutral-400); text-align:center;">Demo Credentials</p>
            <div style="display:flex; gap:var(--space-3); margin-top:var(--space-2); flex-wrap:wrap; justify-content:center;">
              <button class="btn btn-ghost btn-sm" style="font-size:var(--text-xs);" onclick="App.fillDemo('hr@company.com','admin123','HR_ADMIN')">HR Admin</button>
              <button class="btn btn-ghost btn-sm" style="font-size:var(--text-xs);" onclick="App.fillDemo('mentor1@company.com','mentor123','MENTOR')">Mentor 1</button>
              <button class="btn btn-ghost btn-sm" style="font-size:var(--text-xs);" onclick="App.fillDemo('mentor2@company.com','mentor123','MENTOR')">Mentor 2</button>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  }

  let loginRole = 'HR_ADMIN';

  function setLoginRole(role) {
    loginRole = role;
    document.getElementById('role-hr').classList.toggle('active', role === 'HR_ADMIN');
    document.getElementById('role-mentor').classList.toggle('active', role === 'MENTOR');
  }

  function fillDemo(email, pass, role) {
    document.getElementById('login-email').value = email;
    document.getElementById('login-password').value = pass;
    setLoginRole(role);
  }

  function togglePassword() {
    const inp = document.getElementById('login-password');
    inp.type = inp.type === 'password' ? 'text' : 'password';
  }

  function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const pass = document.getElementById('login-password').value;
    const result = IMS.login(email, pass, loginRole);
    if (result.success) {
      currentPage = result.user.role === 'HR_ADMIN' ? 'hr-dashboard' : 'mentor-dashboard';
      render();
      UI.showToast('success', 'Welcome!', `Signed in as ${result.user.name}`);
    } else {
      const errEl = document.getElementById('login-error');
      errEl.textContent = result.message;
      errEl.style.display = 'block';
    }
  }

  // ────────────────────────────────────────────────────────
  // APP SHELL
  // ────────────────────────────────────────────────────────
  function renderAppShell(role, content) {
    const user = IMS.currentUser;
    const breadcrumbParts = currentPage.split('-').map(p => p.charAt(0).toUpperCase() + p.slice(1));

    return `
    <div id="app-shell">
      ${renderSidebar(role)}
      <div class="main-content">
        <header class="top-header">
          <div class="header-left">
            <div class="breadcrumb">
              <span onclick="App.navigate('${role}-dashboard')">🏠 Home</span>
              <span class="sep">/</span>
              <span class="current">${breadcrumbParts.slice(1).join(' ') || 'Dashboard'}</span>
            </div>
          </div>
          <div class="header-right">
            <div class="header-search">
              <span class="search-icon">🔍</span>
              <input type="text" placeholder="Search anything..." id="global-search">
            </div>
            <button class="header-icon-btn" title="Notifications">
              🔔
              <span class="notif-dot"></span>
            </button>
            <button class="header-icon-btn" onclick="App.handleLogout()" title="Sign Out">🚪</button>
          </div>
        </header>
        <main class="page-content">
          ${content}
        </main>
      </div>
    </div>`;
  }

  function renderSidebar(role) {
    const user = IMS.currentUser;

    if (role === 'hr') {
      const a = IMS.getHRAnalytics();
      return `
      <aside class="sidebar">
        <div class="sidebar-header">
          <div class="sidebar-logo">🎓</div>
          <div class="sidebar-brand">
            <span class="sidebar-brand-name">IMS</span>
            <span class="sidebar-brand-sub">HR Administration</span>
          </div>
        </div>
        <nav class="sidebar-nav">
          <div class="sidebar-section-label">Main</div>
          <button class="sidebar-link ${currentPage === 'hr-dashboard' ? 'active' : ''}" onclick="App.navigate('hr-dashboard')">
            <span class="link-icon">📊</span> Dashboard
          </button>
          <div class="sidebar-section-label">Management</div>
          <button class="sidebar-link ${currentPage === 'hr-add-intern' ? 'active' : ''}" onclick="App.navigate('hr-add-intern')">
            <span class="link-icon">➕</span> Add New Intern
          </button>
          <button class="sidebar-link ${currentPage === 'hr-assign-mentor' ? 'active' : ''}" onclick="App.navigate('hr-assign-mentor')">
            <span class="link-icon">🤝</span> Assign Mentor
            ${a.pending + a.assigned > 0 ? `<span class="link-badge">${a.pending}</span>` : ''}
          </button>
          <button class="sidebar-link ${currentPage === 'hr-rejections' ? 'active' : ''}" onclick="App.navigate('hr-rejections')">
            <span class="link-icon">❌</span> Rejected by Mentor
            ${a.rejected > 0 ? `<span class="link-badge">${a.rejected}</span>` : ''}
          </button>
          <div class="sidebar-section-label">Internships</div>
          <button class="sidebar-link ${currentPage === 'hr-ongoing' ? 'active' : ''}" onclick="App.navigate('hr-ongoing')">
            <span class="link-icon">⏳</span> Ongoing
          </button>
          <button class="sidebar-link ${currentPage === 'hr-completed' ? 'active' : ''}" onclick="App.navigate('hr-completed')">
            <span class="link-icon">✅</span> Completed
            ${a.pendingCerts > 0 ? `<span class="link-badge">${a.pendingCerts}</span>` : ''}
          </button>
          <button class="sidebar-link ${currentPage === 'hr-certificates' ? 'active' : ''}" onclick="App.navigate('hr-certificates')">
            <span class="link-icon">📜</span> Issued Certificates
          </button>
        </nav>
        <div class="sidebar-footer">
          <div class="sidebar-user">
            <div class="sidebar-user-avatar">${IMS.getInitials(user.name)}</div>
            <div class="sidebar-user-info">
              <div class="sidebar-user-name">${user.name}</div>
              <div class="sidebar-user-role">HR Admin</div>
            </div>
          </div>
        </div>
      </aside>`;
    }

    // Mentor sidebar
    const mentor = IMS.getMentorByUserId(user.id);
    const ma = mentor ? IMS.getMentorAnalytics(mentor.id) : { newRequests: 0, ongoing: 0, completed: 0 };

    return `
    <aside class="sidebar">
      <div class="sidebar-header">
        <div class="sidebar-logo">🎓</div>
        <div class="sidebar-brand">
          <span class="sidebar-brand-name">IMS</span>
          <span class="sidebar-brand-sub">Mentor Portal</span>
        </div>
      </div>
      <nav class="sidebar-nav">
        <div class="sidebar-section-label">Main</div>
        <button class="sidebar-link ${currentPage === 'mentor-dashboard' ? 'active' : ''}" onclick="App.navigate('mentor-dashboard')">
          <span class="link-icon">📊</span> Dashboard
        </button>
        <div class="sidebar-section-label">Interns</div>
        <button class="sidebar-link ${currentPage === 'mentor-new-requests' ? 'active' : ''}" onclick="App.navigate('mentor-new-requests')">
          <span class="link-icon">📩</span> New Intern(s)
          ${ma.newRequests > 0 ? `<span class="link-badge">${ma.newRequests}</span>` : ''}
        </button>
        <button class="sidebar-link ${currentPage === 'mentor-ongoing' ? 'active' : ''}" onclick="App.navigate('mentor-ongoing')">
          <span class="link-icon">⏳</span> Ongoing
        </button>
        <button class="sidebar-link ${currentPage === 'mentor-completed' ? 'active' : ''}" onclick="App.navigate('mentor-completed')">
          <span class="link-icon">✅</span> Completed
        </button>
      </nav>
      <div class="sidebar-footer">
        <div class="sidebar-user">
          <div class="sidebar-user-avatar">${IMS.getInitials(user.name)}</div>
          <div class="sidebar-user-info">
            <div class="sidebar-user-name">${user.name}</div>
            <div class="sidebar-user-role">Mentor — ${mentor ? mentor.department : ''}</div>
          </div>
        </div>
      </div>
    </aside>`;
  }

  function handleLogout() {
    IMS.logout();
    currentPage = 'login';
    loginRole = 'HR_ADMIN';
    render();
    UI.showToast('info', 'Signed out', 'You have been logged out successfully.');
  }

  // ────────────────────────────────────────────────────────
  // HR PAGES
  // ────────────────────────────────────────────────────────
  function renderHRPage() {
    switch (currentPage) {
      case 'hr-dashboard': return renderHRDashboard();
      case 'hr-add-intern': return renderAddIntern();
      case 'hr-assign-mentor': return renderAssignMentor();
      case 'hr-rejections': return renderRejections();
      case 'hr-ongoing': return renderHROngoing();
      case 'hr-completed': return renderHRCompleted();
      case 'hr-certificates': return renderCertificates();
      default: return renderHRDashboard();
    }
  }

  // ── HR Dashboard ──
  function renderHRDashboard() {
    const a = IMS.getHRAnalytics();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const monthData = [3, 5, 4, 8, 6, a.total];

    // Domain distribution
    const domains = {};
    IMS.interns.forEach(i => { domains[i.domain] = (domains[i.domain] || 0) + 1; });
    const domainEntries = Object.entries(domains);
    const donutColors = ['berry', 'blue', 'green', 'gold', 'danger'];

    // Compute donut segments
    const total = IMS.interns.length || 1;
    let cumPercent = 0;
    const segments = domainEntries.map(([d, c], idx) => {
      const pct = (c / total) * 100;
      const start = cumPercent;
      cumPercent += pct;
      return { domain: d, count: c, pct, start, color: donutColors[idx % donutColors.length] };
    });

    // Build conic gradient
    const conicStops = segments.map(s => {
      const colorMap = { berry: '#e63956', blue: '#3b82f6', green: '#10b981', gold: '#f59e0b', danger: '#ef4444' };
      return `${colorMap[s.color]} ${s.start}% ${s.start + s.pct}%`;
    }).join(', ');

    // Recent interns
    const recent = [...IMS.interns].reverse().slice(0, 5);

    return `
      <div class="page-title-bar">
        <div>
          <h1>HR Dashboard</h1>
          <p class="subtitle">Overview of your intern management pipeline</p>
        </div>
        <button class="btn btn-primary" onclick="App.navigate('hr-add-intern')">➕ Add New Intern</button>
      </div>

      <div class="stats-grid">
        ${UI.statCard({ icon: '👥', value: a.total, label: 'Total Interns', color: 'berry', trend: '+12%', trendDir: 'up', delay: 1 })}
        ${UI.statCard({ icon: '⏳', value: a.pending, label: 'Pending Assignment', color: 'gold', delay: 2 })}
        ${UI.statCard({ icon: '🔄', value: a.ongoing, label: 'Ongoing', color: 'blue', trend: '+3', trendDir: 'up', delay: 3 })}
        ${UI.statCard({ icon: '✅', value: a.completed, label: 'Completed', color: 'green', delay: 4 })}
        ${UI.statCard({ icon: '❌', value: a.rejected, label: 'Rejected', color: 'danger', delay: 5 })}
        ${UI.statCard({ icon: '📜', value: a.certsIssued, label: 'Certificates Issued', color: 'green', delay: 6 })}
      </div>

      <div class="charts-grid">
        <div class="chart-card animate-slide-up" style="animation-delay:0.2s">
          <div class="chart-card-header">
            <h3>Monthly Onboarding Trend</h3>
          </div>
          <div class="chart-area">
            <div class="bar-chart" id="bar-chart">
              ${months.map((m, i) => `
                <div class="bar-col">
                  <div class="bar-value">${monthData[i]}</div>
                  <div class="bar berry" style="height:${(monthData[i] / Math.max(...monthData)) * 160}px"></div>
                  <div class="bar-label">${m}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="chart-card animate-slide-up" style="animation-delay:0.3s">
          <div class="chart-card-header">
            <h3>Domain Distribution</h3>
          </div>
          <div class="donut-chart-wrapper">
            <div class="donut-chart" style="background: conic-gradient(${conicStops});">
              <div class="donut-center">
                <span class="donut-total">${total}</span>
                <span class="donut-label">Total</span>
              </div>
            </div>
            <div class="donut-legend">
              ${segments.map(s => `
                <div class="legend-item">
                  <div class="legend-dot ${s.color}"></div>
                  <span>${s.domain} (${s.count})</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>

      <div class="animate-slide-up" style="animation-delay:0.35s">
      ${UI.dataTable({
        id: 'recent-interns',
        title: 'Recent Interns',
        columns: [
          { key: 'id', label: 'Intern ID' },
          { key: 'name', label: 'Name', render: r => `<div class="table-name"><div class="table-avatar">${IMS.getInitials(r.name)}</div><div class="table-name-text"><span class="name">${r.name}</span><span class="email">${r.email}</span></div></div>` },
          { key: 'college', label: 'College' },
          { key: 'domain', label: 'Domain' },
          { key: 'status', label: 'Status', render: r => `<span class="badge ${IMS.statusBadgeClass(r.status)}">${IMS.statusLabel(r.status)}</span>` },
        ],
        rows: recent,
        searchable: false,
        actions: r => `<button class="btn btn-ghost btn-sm" onclick="App.viewProfile('${r.id}')">👁 View</button>`
      })}
      </div>
    `;
  }

  // ── Add Intern ──
  let wizardStep = 1;

  function renderAddIntern() {
    return `
      <div class="page-title-bar">
        <div>
          <h1>Add New Intern</h1>
          <p class="subtitle">Register a new intern to the system</p>
        </div>
      </div>

      <div class="wizard-container animate-slide-up">
        <div class="wizard-steps">
          <div class="wizard-step ${wizardStep >= 1 ? 'active' : ''} ${wizardStep > 1 ? 'completed' : ''}">
            <span class="step-num">${wizardStep > 1 ? '✓' : '1'}</span>
            <span>Personal Details</span>
          </div>
          <div class="wizard-step ${wizardStep >= 2 ? 'active' : ''} ${wizardStep > 2 ? 'completed' : ''}">
            <span class="step-num">${wizardStep > 2 ? '✓' : '2'}</span>
            <span>Academic Details</span>
          </div>
          <div class="wizard-step ${wizardStep >= 3 ? 'active' : ''}">
            <span class="step-num">3</span>
            <span>Internship Details</span>
          </div>
        </div>

        <div class="wizard-body">
          ${wizardStep === 1 ? renderWizardStep1() : ''}
          ${wizardStep === 2 ? renderWizardStep2() : ''}
          ${wizardStep === 3 ? renderWizardStep3() : ''}
        </div>

        <div class="wizard-footer">
          ${wizardStep > 1 ? `<button class="btn btn-secondary" onclick="App.wizardPrev()">← Previous</button>` : '<div></div>'}
          ${wizardStep < 3
            ? `<button class="btn btn-primary" onclick="App.wizardNext()">Next →</button>`
            : `<button class="btn btn-success" onclick="App.submitIntern()">✓ Save Intern</button>`
          }
        </div>
      </div>
    `;
  }

  function renderWizardStep1() {
    return `
      <div class="form-group">
        <label>Profile Photo</label>
        <div class="photo-upload">
          <div class="photo-upload-preview" id="photo-preview">📷</div>
          <div class="photo-upload-actions">
            <button class="btn btn-secondary btn-sm" onclick="document.getElementById('photo-input').click()">Upload Photo</button>
            <input type="file" id="photo-input" accept="image/*" class="hidden" onchange="App.handlePhotoUpload(event)">
            <span class="hint">JPG, PNG. Max 2MB</span>
          </div>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Full Name *</label>
          <input type="text" class="form-control" id="intern-name" placeholder="Enter full name" required>
        </div>
        <div class="form-group">
          <label>Date of Birth *</label>
          <input type="date" class="form-control" id="intern-dob" required>
        </div>
        <div class="form-group">
          <label>Gender *</label>
          <select class="form-control" id="intern-gender">
            <option value="">Select gender</option>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Phone Number *</label>
          <input type="tel" class="form-control" id="intern-phone" placeholder="Enter 10-digit number" maxlength="10" oninput="this.value=this.value.replace(/[^0-9]/g,'')" onblur="App.validatePhone()">
          <div class="form-hint" id="phone-hint" style="display:none;color:var(--danger);font-size:var(--text-xs);margin-top:4px;">Phone number must be exactly 10 digits</div>
        </div>
        <div class="form-group">
          <label>Email Address *</label>
          <input type="email" class="form-control" id="intern-email" placeholder="name@example.com">
        </div>
      </div>
      <div class="form-group">
        <label>Address *</label>
        <textarea class="form-control" id="intern-address" placeholder="Full address" rows="2"></textarea>
      </div>
    `;
  }

  function renderWizardStep2() {
    return `
      <div class="form-row">
        <div class="form-group">
          <label>College / Institution *</label>
          <input type="text" class="form-control" id="intern-college" placeholder="e.g. RVCE Bangalore">
        </div>
        <div class="form-group">
          <label>University / Board *</label>
          <input type="text" class="form-control" id="intern-university" placeholder="e.g. VTU">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Degree *</label>
          <input type="text" class="form-control" id="intern-degree" placeholder="e.g. B.Tech">
        </div>
        <div class="form-group">
          <label>Branch / Specialization *</label>
          <input type="text" class="form-control" id="intern-branch" placeholder="e.g. Computer Science">
        </div>
        <div class="form-group">
          <label>Graduation Year *</label>
          <input type="number" class="form-control" id="intern-gradyear" min="2020" max="2030" placeholder="2026">
        </div>
      </div>
    `;
  }

  function renderWizardStep3() {
    const domainOptions = IMS.customDomains.map(d => `<option value="${d}">${d}</option>`).join('');
    return `
      <div class="form-row">
        <div class="form-group">
          <label>Domain *</label>
          <select class="form-control" id="intern-domain" onchange="App.handleDomainChange()">
            <option value="">Select domain</option>
            ${domainOptions}
            <option value="__ADD_NEW__">➕ Add New...</option>
          </select>
          <div id="custom-domain-wrapper" style="display:none;margin-top:var(--space-3);">
            <label style="font-size:var(--text-sm);color:var(--berry-600);font-weight:var(--font-semibold);">New Domain:</label>
            <input type="text" class="form-control" id="intern-custom-domain" placeholder="Enter custom domain name" style="margin-top:var(--space-1);">
          </div>
        </div>
        <div class="form-group">
          <label>Duration (Weeks) *</label>
          <div class="input-icon-wrapper">
            <input type="number" class="form-control" id="intern-duration" placeholder="e.g. 8" min="1" max="52" oninput="App.autoEndDate(); App.showDurationLabel()" onkeydown="return event.key!=='e' && event.key!=='.' && event.key!=='-'">
            <span class="duration-unit" id="duration-unit" style="position:absolute;right:12px;top:50%;transform:translateY(-50%);font-size:var(--text-sm);color:var(--neutral-400);pointer-events:none;"></span>
          </div>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Start Date *</label>
          <input type="date" class="form-control" id="intern-start" onchange="App.autoEndDate()">
        </div>
        <div class="form-group">
          <label>End Date *</label>
          <input type="date" class="form-control" id="intern-end" readonly>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Mode *</label>
          <select class="form-control" id="intern-mode">
            <option value="">Select mode</option>
            <option value="REMOTE">Remote</option>
            <option value="HYBRID">Hybrid</option>
            <option value="ON_SITE">On-Site</option>
          </select>
        </div>
        <div class="form-group">
          <label>Stipend (₹/month)</label>
          <input type="number" class="form-control" id="intern-stipend" placeholder="0" min="0">
        </div>
      </div>
      <div class="form-group">
        <label>HR Remarks</label>
        <textarea class="form-control" id="intern-remarks" placeholder="Any notes about the intern" rows="2"></textarea>
      </div>
    `;
  }

  // Wizard state cache
  let wizardData = {};

  function wizardNext() {
    saveWizardState();
    if (wizardStep < 3) {
      wizardStep++;
      render();
      restoreWizardState();
    }
  }

  function wizardPrev() {
    saveWizardState();
    if (wizardStep > 1) {
      wizardStep--;
      render();
      restoreWizardState();
    }
  }

  function saveWizardState() {
    document.querySelectorAll('.wizard-body input, .wizard-body select, .wizard-body textarea').forEach(el => {
      if (el.id) wizardData[el.id] = el.value;
    });
  }

  function restoreWizardState() {
    setTimeout(() => {
      Object.entries(wizardData).forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (el) el.value = val;
      });
    }, 20);
  }

  function autoEndDate() {
    const start = document.getElementById('intern-start');
    const dur = document.getElementById('intern-duration');
    const end = document.getElementById('intern-end');
    if (start && dur && end && start.value && dur.value) {
      const d = new Date(start.value);
      d.setDate(d.getDate() + parseInt(dur.value) * 7);
      end.value = d.toISOString().split('T')[0];
    }
  }

  function validatePhone() {
    const phone = document.getElementById('intern-phone');
    const hint = document.getElementById('phone-hint');
    if (phone && hint) {
      if (phone.value.length > 0 && phone.value.length !== 10) {
        hint.style.display = 'block';
      } else {
        hint.style.display = 'none';
      }
    }
  }

  function handleDomainChange() {
    const sel = document.getElementById('intern-domain');
    const wrapper = document.getElementById('custom-domain-wrapper');
    if (sel && wrapper) {
      if (sel.value === '__ADD_NEW__') {
        wrapper.style.display = 'block';
        const inp = document.getElementById('intern-custom-domain');
        if (inp) inp.focus();
      } else {
        wrapper.style.display = 'none';
      }
    }
  }

  function showDurationLabel() {
    const dur = document.getElementById('intern-duration');
    const unit = document.getElementById('duration-unit');
    if (dur && unit) {
      const v = parseInt(dur.value);
      unit.textContent = v > 0 ? (v === 1 ? 'Week' : 'Weeks') : '';
    }
  }

  function handlePhotoUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      UI.showToast('error', 'File too large', 'Photo must be under 2MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const preview = document.getElementById('photo-preview');
      preview.innerHTML = `<img src="${ev.target.result}" alt="Photo">`;
    };
    reader.readAsDataURL(file);
  }

  function submitIntern() {
    saveWizardState();
    const d = wizardData;

    // Handle custom domain
    let domain = d['intern-domain'];
    if (domain === '__ADD_NEW__') {
      domain = (d['intern-custom-domain'] || '').trim();
      if (!domain) {
        UI.showToast('error', 'Missing Domain', 'Please enter a custom domain name.');
        return;
      }
      IMS.addCustomDomain(domain);
    }

    // Validation
    const required = ['intern-name', 'intern-dob', 'intern-gender', 'intern-phone', 'intern-email',
                       'intern-address', 'intern-college', 'intern-university', 'intern-degree',
                       'intern-branch', 'intern-gradyear', 'intern-duration',
                       'intern-start', 'intern-mode'];
    const missing = required.filter(k => !d[k]);
    if (missing.length > 0 || !domain) {
      UI.showToast('error', 'Missing Fields', 'Please fill all required fields before saving.');
      return;
    }

    // Phone validation
    const phone = d['intern-phone'];
    if (phone.length !== 10 || !/^\d{10}$/.test(phone)) {
      UI.showToast('error', 'Invalid Phone', 'Phone number must be exactly 10 digits.');
      return;
    }

    // Duration validation
    const weeks = parseInt(d['intern-duration']);
    if (!weeks || weeks < 1 || weeks > 52 || !Number.isInteger(weeks)) {
      UI.showToast('error', 'Invalid Duration', 'Duration must be a positive whole number of weeks (1–52).');
      return;
    }

    // Age check
    const dob = new Date(d['intern-dob']);
    const age = (new Date() - dob) / (365.25 * 24 * 60 * 60 * 1000);
    if (age < 18) {
      UI.showToast('error', 'Age Restriction', 'Intern must be at least 18 years old.');
      return;
    }

    const intern = IMS.addIntern({
      name: d['intern-name'], dob: d['intern-dob'], gender: d['intern-gender'],
      phone: d['intern-phone'], email: d['intern-email'], address: d['intern-address'],
      college: d['intern-college'], university: d['intern-university'], degree: d['intern-degree'],
      branch: d['intern-branch'], gradYear: parseInt(d['intern-gradyear']),
      domain: domain, durationWeeks: weeks,
      startDate: d['intern-start'], endDate: d['intern-end'] || '',
      mode: d['intern-mode'], stipend: parseFloat(d['intern-stipend'] || 0),
      remarks: d['intern-remarks'] || ''
    });

    wizardStep = 1;
    wizardData = {};
    UI.showToast('success', 'Intern Added!', `${intern.name} (${intern.id}) has been registered.`);
    navigate('hr-assign-mentor');
  }

  // ── Assign Mentor ──
  function renderAssignMentor() {
    const pending = IMS.interns.filter(i => i.status === 'PENDING_ASSIGNMENT');
    return `
      <div class="page-title-bar">
        <div>
          <h1>Assign Mentor</h1>
          <p class="subtitle">Assign mentors to newly registered interns</p>
        </div>
      </div>
      ${pending.length === 0
        ? UI.emptyState('🎉', 'All caught up!', 'No interns are currently waiting for mentor assignment.')
        : UI.dataTable({
            id: 'assign-table',
            title: 'Awaiting Assignment',
            columns: [
              { key: 'id', label: 'Intern ID' },
              { key: 'name', label: 'Name', render: r => `<div class="table-name"><div class="table-avatar">${IMS.getInitials(r.name)}</div><div class="table-name-text"><span class="name">${r.name}</span><span class="email">${r.email}</span></div></div>` },
              { key: 'college', label: 'College' },
              { key: 'branch', label: 'Branch' },
              { key: 'domain', label: 'Domain' },
              { key: 'duration', label: 'Duration', render: r => r.durationWeeks ? `${r.durationWeeks} Weeks` : (r.durationMonths ? `${r.durationMonths} mo` : '—') },
              { key: 'status', label: 'Status', render: r => `<span class="badge ${IMS.statusBadgeClass(r.status)}">${IMS.statusLabel(r.status)}</span>` },
            ],
            rows: pending,
            searchable: true,
            actions: r => `
              <button class="btn btn-ghost btn-sm" onclick="App.viewProfile('${r.id}')">👁 View</button>
              <button class="btn btn-primary btn-sm" onclick="App.openAssignModal('${r.id}')">🤝 Assign</button>
            `
          })
      }

      <!-- Assign Modal -->
      <div class="modal-overlay" id="assign-modal">
        <div class="modal modal-lg">
          <div class="modal-header">
            <h3>Assign Mentor</h3>
            <button class="modal-close" onclick="UI.closeModal('assign-modal')">✕</button>
          </div>
          <div class="modal-body" id="assign-modal-body"></div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="UI.closeModal('assign-modal')">Cancel</button>
            <button class="btn btn-primary" onclick="App.confirmAssign()">Assign Mentor</button>
          </div>
        </div>
      </div>

      <!-- Profile Modal -->
      <div class="modal-overlay" id="profile-modal">
        <div class="modal modal-lg">
          <div class="modal-header">
            <h3>Intern Profile</h3>
            <button class="modal-close" onclick="UI.closeModal('profile-modal')">✕</button>
          </div>
          <div class="modal-body" id="profile-modal-body" style="padding:0;"></div>
        </div>
      </div>
    `;
  }

  let selectedAssignIntern = null;

  function openAssignModal(internId) {
    selectedAssignIntern = internId;
    const intern = IMS.getInternById(internId);
    if (!intern) return;
    document.getElementById('assign-modal-body').innerHTML = `
      <div style="margin-bottom:var(--space-6);">
        <div class="flex items-center gap-4" style="margin-bottom:var(--space-4);">
          <div class="table-avatar" style="width:48px;height:48px;font-size:var(--text-base);">${IMS.getInitials(intern.name)}</div>
          <div>
            <div style="font-weight:var(--font-semibold);color:var(--neutral-800);">${intern.name}</div>
            <div style="font-size:var(--text-sm);color:var(--neutral-500);">${intern.id} • ${intern.domain}</div>
          </div>
        </div>
        <div class="form-row">
          <div class="profile-field"><span class="field-label">College</span><span class="field-value">${intern.college}</span></div>
          <div class="profile-field"><span class="field-label">Branch</span><span class="field-value">${intern.branch}</span></div>
          <div class="profile-field"><span class="field-label">Duration</span><span class="field-value">${intern.durationWeeks ? intern.durationWeeks + ' Weeks' : intern.durationMonths + ' months'}</span></div>
        </div>
      </div>
      <div class="form-group">
        <label>Select Mentor *</label>
        <select class="form-control" id="assign-mentor-select">
          <option value="">Choose a mentor...</option>
          ${UI.mentorOptions()}
        </select>
      </div>
    `;
    UI.openModal('assign-modal');
  }

  function confirmAssign() {
    const mentorId = document.getElementById('assign-mentor-select').value;
    if (!mentorId) {
      UI.showToast('error', 'Select Mentor', 'Please choose a mentor before assigning.');
      return;
    }
    IMS.assignMentor(selectedAssignIntern, mentorId);
    const intern = IMS.getInternById(selectedAssignIntern);
    const mentor = IMS.getMentorById(mentorId);
    UI.closeModal('assign-modal');
    UI.showToast('success', 'Mentor Assigned', `${mentor.name} assigned to ${intern.name}`);
    render();
  }

  function viewProfile(internId) {
    const intern = IMS.getInternById(internId);
    if (!intern) return;
    // Check if modal exists in current page
    let modal = document.getElementById('profile-modal');
    if (!modal) {
      // Create one
      const overlay = document.createElement('div');
      overlay.className = 'modal-overlay';
      overlay.id = 'profile-modal';
      overlay.innerHTML = `<div class="modal modal-lg">
        <div class="modal-header">
          <h3>Intern Profile</h3>
          <button class="modal-close" onclick="UI.closeModal('profile-modal')">✕</button>
        </div>
        <div class="modal-body" id="profile-modal-body" style="padding:0;"></div>
      </div>`;
      document.body.appendChild(overlay);
    }
    document.getElementById('profile-modal-body').innerHTML = UI.profileView(intern);
    UI.openModal('profile-modal');
  }

  // ── Rejections ──
  function renderRejections() {
    const rejections = IMS.assignmentHistory.filter(h => h.status === 'REJECTED');
    const rows = rejections.map(h => {
      const intern = IMS.getInternById(h.internId);
      const mentor = IMS.getMentorById(h.mentorId);
      const sugMentor = h.suggestedMentorId ? IMS.getMentorById(h.suggestedMentorId) : null;
      return {
        ...h,
        internName: intern ? intern.name : 'Unknown',
        mentorName: mentor ? mentor.name : 'Unknown',
        suggestedMentorName: sugMentor ? sugMentor.name : '—',
        internObj: intern
      };
    });

    return `
      <div class="page-title-bar">
        <div>
          <h1>Rejected by Mentor</h1>
          <p class="subtitle">Interns that were rejected and need reassignment</p>
        </div>
      </div>
      ${rows.length === 0
        ? UI.emptyState('✅', 'No rejections', 'All mentor assignments have been accepted so far.')
        : UI.dataTable({
            id: 'rejections-table',
            title: 'Rejected Assignments',
            columns: [
              { key: 'internId', label: 'Intern ID' },
              { key: 'internName', label: 'Intern Name', render: r => `<div class="table-name"><div class="table-avatar">${IMS.getInitials(r.internName)}</div><span class="name">${r.internName}</span></div>` },
              { key: 'mentorName', label: 'Rejected By' },
              { key: 'remarks', label: 'Remarks', render: r => `<span style="max-width:200px;display:inline-block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${r.remarks || '—'}</span>` },
              { key: 'suggestedMentorName', label: 'Suggested Mentor' },
              { key: 'assignedDate', label: 'Date', render: r => IMS.formatDate(r.assignedDate) },
            ],
            rows,
            searchable: true,
            actions: r => r.internObj && r.internObj.status === 'REJECTED' ? `
              <button class="btn btn-primary btn-sm" onclick="App.openReassignModal('${r.internId}', '${r.suggestedMentorId || ''}')">🔄 Reassign</button>
            ` : `<span class="badge badge-assigned">Reassigned</span>`
          })
      }

      <!-- Reassign Modal -->
      <div class="modal-overlay" id="reassign-modal">
        <div class="modal">
          <div class="modal-header">
            <h3>Reassign Mentor</h3>
            <button class="modal-close" onclick="UI.closeModal('reassign-modal')">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label>Select New Mentor *</label>
              <select class="form-control" id="reassign-mentor-select">
                <option value="">Choose a mentor...</option>
                ${UI.mentorOptions()}
              </select>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="UI.closeModal('reassign-modal')">Cancel</button>
            <button class="btn btn-primary" onclick="App.confirmReassign()">Reassign</button>
          </div>
        </div>
      </div>
    `;
  }

  let selectedReassignIntern = null;

  function openReassignModal(internId, suggestedId) {
    selectedReassignIntern = internId;
    UI.openModal('reassign-modal');
    setTimeout(() => {
      const sel = document.getElementById('reassign-mentor-select');
      if (sel && suggestedId) sel.value = suggestedId;
    }, 50);
  }

  function confirmReassign() {
    const mentorId = document.getElementById('reassign-mentor-select').value;
    if (!mentorId) { UI.showToast('error', 'Select Mentor', 'Please choose a mentor.'); return; }
    IMS.reassignMentor(selectedReassignIntern, mentorId);
    UI.closeModal('reassign-modal');
    UI.showToast('success', 'Reassigned', 'Intern has been reassigned to a new mentor.');
    render();
  }

  // ── HR Ongoing ──
  function renderHROngoing() {
    const ongoing = IMS.interns.filter(i => i.status === 'ONGOING');
    return `
      <div class="page-title-bar">
        <div><h1>Ongoing Internships</h1><p class="subtitle">Currently active internships</p></div>
      </div>
      ${ongoing.length === 0
        ? UI.emptyState('⏳', 'No ongoing internships', 'There are no active internships at the moment.')
        : UI.dataTable({
            id: 'ongoing-table',
            title: 'Active Interns',
            columns: [
              { key: 'id', label: 'Intern ID' },
              { key: 'name', label: 'Name', render: r => `<div class="table-name"><div class="table-avatar">${IMS.getInitials(r.name)}</div><div class="table-name-text"><span class="name">${r.name}</span><span class="email">${r.email}</span></div></div>` },
              { key: 'domain', label: 'Domain' },
              { key: 'project', label: 'Project', render: r => { const p = IMS.getProjectByInternId(r.id); return p ? p.title : '—'; } },
              { key: 'mentor', label: 'Mentor', render: r => { const m = IMS.getMentorById(r.mentorId); return m ? m.name : '—'; } },
              { key: 'endDate', label: 'End Date', render: r => IMS.formatDate(r.endDate) },
              { key: 'status', label: 'Status', render: r => `<span class="badge badge-ongoing">Ongoing</span>` },
            ],
            rows: ongoing,
            searchable: true,
            actions: r => `<button class="btn btn-ghost btn-sm" onclick="App.viewProfile('${r.id}')">👁 View</button>`
          })
      }
    `;
  }

  // ── HR Completed ──
  function renderHRCompleted() {
    const completed = IMS.interns.filter(i => i.status === 'COMPLETED');
    return `
      <div class="page-title-bar">
        <div><h1>Completed Internships</h1><p class="subtitle">Successfully completed internship records</p></div>
      </div>
      ${completed.length === 0
        ? UI.emptyState('📋', 'No completed internships yet', 'Completed internships will appear here.')
        : UI.dataTable({
            id: 'completed-table',
            title: 'Completed Interns',
            columns: [
              { key: 'id', label: 'Intern ID' },
              { key: 'name', label: 'Name', render: r => `<div class="table-name"><div class="table-avatar">${IMS.getInitials(r.name)}</div><div class="table-name-text"><span class="name">${r.name}</span><span class="email">${r.email}</span></div></div>` },
              { key: 'domain', label: 'Domain' },
              { key: 'project', label: 'Project', render: r => { const p = IMS.getProjectByInternId(r.id); return p ? p.title : '—'; } },
              { key: 'completion', label: 'Completed On', render: r => { const p = IMS.getProjectByInternId(r.id); return p && p.completionDate ? IMS.formatDate(p.completionDate) : IMS.formatDate(r.endDate); } },
              { key: 'cert', label: 'Certificate', render: r => {
                const c = IMS.getCertificateByInternId(r.id);
                return c ? `<span class="badge badge-issued">✅ Issued</span>` : `<span class="badge badge-pending">⏳ Pending</span>`;
              }},
            ],
            rows: completed,
            searchable: true,
            actions: r => {
              const c = IMS.getCertificateByInternId(r.id);
              return `
                <button class="btn btn-ghost btn-sm" onclick="App.viewProfile('${r.id}')">👁 View</button>
                ${!c ? `<button class="btn btn-success btn-sm" onclick="App.openIssueCertModal('${r.id}')">📜 Issue Certificate</button>` : ''}
              `;
            }
          })
      }

      <!-- Issue Certificate Modal -->
      <div class="modal-overlay" id="issue-cert-modal">
        <div class="modal modal-lg">
          <div class="modal-header">
            <h3>Issue Certificate</h3>
            <button class="modal-close" onclick="UI.closeModal('issue-cert-modal')">✕</button>
          </div>
          <div class="modal-body" id="issue-cert-modal-body"></div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="UI.closeModal('issue-cert-modal')">Cancel</button>
            <button class="btn btn-success" onclick="App.confirmIssueCert()">📜 Issue Certificate</button>
          </div>
        </div>
      </div>
    `;
  }

  let selectedCertIntern = null;

  function openIssueCertModal(internId) {
    selectedCertIntern = internId;
    const intern = IMS.getInternById(internId);
    const project = IMS.getProjectByInternId(internId);
    if (!intern) return;

    const body = document.getElementById('issue-cert-modal-body');
    if (!body) return;

    body.innerHTML = `
      <div style="margin-bottom:var(--space-6);">
        <div style="display:flex;align-items:center;gap:var(--space-4);margin-bottom:var(--space-5);">
          <div class="table-avatar" style="width:48px;height:48px;font-size:var(--text-base);">${IMS.getInitials(intern.name)}</div>
          <div>
            <div style="font-weight:var(--font-semibold);color:var(--neutral-800);">${intern.name}</div>
            <div style="font-size:var(--text-sm);color:var(--neutral-500);">${intern.id} • ${intern.domain}</div>
          </div>
        </div>

        <div style="background:var(--neutral-50);border-radius:var(--radius-lg);padding:var(--space-5);margin-bottom:var(--space-5);">
          <h4 style="font-size:var(--text-sm);color:var(--neutral-600);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:var(--space-3);">Mentor Completion Details</h4>
          <div class="profile-field"><span class="field-label">Mentor Remarks</span><span class="field-value">${project && project.mentorRemarks ? project.mentorRemarks : '<em style="color:var(--neutral-400);">No remarks provided</em>'}</span></div>
          <div class="profile-field"><span class="field-label">Project Submitted</span><span class="field-value">${project && project.projectSubmitted !== undefined ? (project.projectSubmitted ? '<span class="badge badge-completed">Yes</span>' : '<span class="badge badge-rejected">No</span>') : '<em style="color:var(--neutral-400);">Not specified</em>'}</span></div>
          <div class="profile-field"><span class="field-label">Attendance</span><span class="field-value">${project && project.attendancePercentage !== undefined ? project.attendancePercentage + '%' : '<em style="color:var(--neutral-400);">Not recorded</em>'}</span></div>
        </div>
      </div>

      <div class="form-group">
        <label>HR Final Remarks *</label>
        <textarea class="form-control" id="cert-hr-remarks" placeholder="Add your evaluation and final remarks before issuing the certificate" rows="4"></textarea>
      </div>
    `;
    UI.openModal('issue-cert-modal');
  }

  function confirmIssueCert() {
    const remarks = document.getElementById('cert-hr-remarks');
    const hrRemarks = remarks ? remarks.value.trim() : '';

    const cert = IMS.generateCertificate(selectedCertIntern, hrRemarks);
    if (cert) {
      UI.closeModal('issue-cert-modal');
      UI.showToast('success', 'Certificate Issued!', `Certificate ID: ${cert.secureHash}`);
      render();
    } else {
      UI.showToast('warning', 'Already Issued', 'A certificate has already been generated for this intern.');
    }
  }

  function generateCert(internId) {
    // Legacy fallback — redirects to the new modal
    openIssueCertModal(internId);
  }

  // ── Certificates ──
  function renderCertificates() {
    const certs = IMS.certificates.map(c => {
      const intern = IMS.getInternById(c.internId);
      const project = IMS.getProjectByInternId(c.internId);
      return { ...c, intern, project };
    });

    return `
      <div class="page-title-bar">
        <div><h1>Issued Certificates</h1><p class="subtitle">All generated internship certificates</p></div>
      </div>
      ${certs.length === 0
        ? UI.emptyState('📜', 'No certificates yet', 'Certificates will appear here once generated for completed interns.')
        : `<div class="cert-grid">
            ${certs.map(c => `
              <div class="cert-card animate-slide-up">
                <div class="cert-preview">
                  <div class="cert-preview-inner">
                    <div class="cert-title">Certificate of Completion</div>
                    <div class="cert-name">${c.intern ? c.intern.name : 'Unknown'}</div>
                    <div class="cert-domain">${c.intern ? c.intern.domain : ''}</div>
                  </div>
                </div>
                <div class="cert-card-body">
                  <h4>${c.intern ? c.intern.name : 'Unknown Intern'}</h4>
                  <div class="cert-info">${c.intern ? c.intern.id : ''} • Issued: ${IMS.formatDate(c.issuedAt)}</div>
                  <div class="cert-info" style="margin-top:4px;">Hash: <code style="font-size:0.7rem;background:var(--neutral-100);padding:2px 6px;border-radius:4px;">${c.secureHash}</code></div>
                </div>
                <div class="cert-card-actions">
                  <button class="btn btn-ghost btn-sm" onclick="App.previewCert('${c.internId}')">👁 Preview</button>
                  <button class="btn btn-ghost btn-sm" onclick="App.downloadCert('${c.internId}')">⬇ Download</button>
                  <button class="btn btn-ghost btn-sm" onclick="App.emailCert('${c.internId}')">✉ Email</button>
                </div>
              </div>
            `).join('')}
          </div>`
      }

      <!-- Cert Preview Modal -->
      <div class="modal-overlay" id="cert-preview-modal">
        <div class="modal modal-lg">
          <div class="modal-header">
            <h3>Certificate Preview</h3>
            <button class="modal-close" onclick="UI.closeModal('cert-preview-modal')">✕</button>
          </div>
          <div class="modal-body" id="cert-preview-body" style="text-align:center;"></div>
        </div>
      </div>
    `;
  }

  function previewCert(internId) {
    const intern = IMS.getInternById(internId);
    const cert = IMS.getCertificateByInternId(internId);
    const project = IMS.getProjectByInternId(internId);
    const mentor = intern ? IMS.getMentorById(intern.mentorId) : null;

    if (!intern || !cert) return;

    document.getElementById('cert-preview-body').innerHTML = `
      <div style="border:3px solid var(--berry-600);border-radius:var(--radius-xl);padding:var(--space-10);background:linear-gradient(135deg,var(--off-white),var(--cream));max-width:600px;margin:0 auto;">
        <div style="font-size:var(--text-xs);text-transform:uppercase;letter-spacing:0.15em;color:var(--berry-600);margin-bottom:var(--space-2);">Intern Management System</div>
        <h2 style="font-size:var(--text-2xl);color:var(--berry-800);margin-bottom:var(--space-2);">Certificate of Completion</h2>
        <div style="width:60px;height:3px;background:var(--berry-500);margin:0 auto var(--space-6);border-radius:2px;"></div>
        <p style="color:var(--neutral-600);font-size:var(--text-sm);margin-bottom:var(--space-2);">This certifies that</p>
        <h3 style="font-size:var(--text-xl);color:var(--neutral-900);margin-bottom:var(--space-2);">${intern.name}</h3>
        <p style="color:var(--neutral-600);font-size:var(--text-sm);margin-bottom:var(--space-6);">
          has successfully completed the internship in <strong>${intern.domain}</strong>
          ${project ? `<br>working on <strong>"${project.title}"</strong>` : ''}
          ${mentor ? `<br>under the guidance of <strong>${mentor.name}</strong>` : ''}
        </p>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:var(--space-8);padding-top:var(--space-4);border-top:1px solid var(--neutral-300);">
          <div style="text-align:left;">
            <div style="font-size:var(--text-xs);color:var(--neutral-500);">Date of Issue</div>
            <div style="font-size:var(--text-sm);font-weight:var(--font-semibold);">${IMS.formatDate(cert.issuedAt)}</div>
          </div>
          <div style="text-align:center;">
            <div style="font-size:0.6rem;color:var(--neutral-400);">Verification Code</div>
            <code style="font-size:0.7rem;background:var(--neutral-100);padding:2px 8px;border-radius:4px;">${cert.secureHash}</code>
          </div>
          <div style="text-align:right;">
            <div style="font-size:var(--text-xs);color:var(--neutral-500);">HR Admin</div>
            <div style="font-size:var(--text-sm);font-weight:var(--font-semibold);">${IMS.currentUser.name}</div>
          </div>
        </div>
      </div>
    `;
    UI.openModal('cert-preview-modal');
  }

  function downloadCert(internId) {
    UI.showToast('info', 'Download Started', 'Certificate PDF is being prepared for download.');
  }

  function emailCert(internId) {
    const intern = IMS.getInternById(internId);
    if (intern) {
      UI.showToast('success', 'Email Sent!', `Certificate has been emailed to ${intern.email}`);
    }
  }

  // ────────────────────────────────────────────────────────
  // MENTOR PAGES
  // ────────────────────────────────────────────────────────
  function renderMentorPage() {
    switch (currentPage) {
      case 'mentor-dashboard': return renderMentorDashboard();
      case 'mentor-new-requests': return renderMentorRequests();
      case 'mentor-ongoing': return renderMentorOngoing();
      case 'mentor-completed': return renderMentorCompleted();
      default: return renderMentorDashboard();
    }
  }

  function getCurrentMentor() {
    return IMS.getMentorByUserId(IMS.currentUser.id);
  }

  // ── Mentor Dashboard ──
  function renderMentorDashboard() {
    const mentor = getCurrentMentor();
    if (!mentor) return UI.emptyState('❌', 'Error', 'Mentor profile not found.');
    const a = IMS.getMentorAnalytics(mentor.id);
    const ongoing = IMS.interns.filter(i => i.mentorId === mentor.id && i.status === 'ONGOING');

    return `
      <div class="page-title-bar">
        <div>
          <h1>Mentor Dashboard</h1>
          <p class="subtitle">Welcome back, ${mentor.name}</p>
        </div>
      </div>

      <div class="stats-grid">
        ${UI.statCard({ icon: '📩', value: a.newRequests, label: 'New Requests', color: 'gold', delay: 1 })}
        ${UI.statCard({ icon: '⏳', value: a.ongoing, label: 'Ongoing Interns', color: 'berry', delay: 2 })}
        ${UI.statCard({ icon: '✅', value: a.completed, label: 'Completed', color: 'green', delay: 3 })}
      </div>

      ${ongoing.length > 0 ? `
        <div class="animate-slide-up" style="animation-delay:0.2s">
          ${UI.dataTable({
            id: 'mentor-ongoing-dash',
            title: 'Currently Mentoring',
            columns: [
              { key: 'name', label: 'Intern', render: r => `<div class="table-name"><div class="table-avatar">${IMS.getInitials(r.name)}</div><div class="table-name-text"><span class="name">${r.name}</span><span class="email">${r.domain}</span></div></div>` },
              { key: 'project', label: 'Project', render: r => { const p = IMS.getProjectByInternId(r.id); return p ? p.title : '—'; } },
              { key: 'endDate', label: 'Deadline', render: r => { const p = IMS.getProjectByInternId(r.id); return p ? IMS.formatDate(p.deadline) : IMS.formatDate(r.endDate); } },
            ],
            rows: ongoing,
            actions: r => `<button class="btn btn-ghost btn-sm" onclick="App.viewProfile('${r.id}')">👁 View</button>`
          })}
        </div>
      ` : ''}
    `;
  }

  // ── Mentor New Requests ──
  function renderMentorRequests() {
    const mentor = getCurrentMentor();
    if (!mentor) return UI.emptyState('❌', 'Error', 'Mentor profile not found.');
    const assigned = IMS.interns.filter(i => i.mentorId === mentor.id && i.status === 'ASSIGNED');

    return `
      <div class="page-title-bar">
        <div>
          <h1>New Intern Requests</h1>
          <p class="subtitle">Review and respond to intern assignments</p>
        </div>
      </div>
      ${assigned.length === 0
        ? UI.emptyState('📬', 'No new requests', 'You have no pending intern assignments at the moment.')
        : `<div class="cert-grid">
            ${assigned.map(intern => `
              <div class="cert-card animate-slide-up" style="cursor:default;">
                <div class="cert-preview" style="height:100px; background:linear-gradient(135deg, var(--berry-50), var(--info-50));">
                  <div style="display:flex;align-items:center;gap:var(--space-4);">
                    <div class="table-avatar" style="width:56px;height:56px;font-size:var(--text-lg);">${IMS.getInitials(intern.name)}</div>
                    <div>
                      <div style="font-weight:var(--font-semibold);font-size:var(--text-base);color:var(--neutral-800);">${intern.name}</div>
                      <div style="font-size:var(--text-sm);color:var(--neutral-500);">${intern.id}</div>
                    </div>
                  </div>
                </div>
                <div class="cert-card-body">
                  <div class="profile-field"><span class="field-label">Domain</span><span class="field-value">${intern.domain}</span></div>
                  <div class="profile-field"><span class="field-label">College</span><span class="field-value">${intern.college}</span></div>
                  <div class="profile-field"><span class="field-label">Duration</span><span class="field-value">${intern.durationWeeks ? intern.durationWeeks + ' Weeks' : intern.durationMonths + ' months'} (${IMS.formatDate(intern.startDate)} — ${IMS.formatDate(intern.endDate)})</span></div>
                  <div class="profile-field"><span class="field-label">Mode</span><span class="field-value">${intern.mode.replace('_', ' ')}</span></div>
                </div>
                <div class="cert-card-actions">
                  <button class="btn btn-ghost btn-sm" onclick="App.viewProfile('${intern.id}')">👁 Details</button>
                  <button class="btn btn-success btn-sm" onclick="App.openAcceptModal('${intern.id}')">✓ Accept</button>
                  <button class="btn btn-danger btn-sm" onclick="App.openRejectModal('${intern.id}')">✕ Reject</button>
                </div>
              </div>
            `).join('')}
          </div>`
      }

      <!-- Accept Modal -->
      <div class="modal-overlay" id="accept-modal">
        <div class="modal modal-lg">
          <div class="modal-header">
            <h3>Accept & Assign Project</h3>
            <button class="modal-close" onclick="UI.closeModal('accept-modal')">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label>Project Title *</label>
              <input type="text" class="form-control" id="project-title" placeholder="e.g. E-commerce Dashboard">
            </div>
            <div class="form-group">
              <label>Description *</label>
              <textarea class="form-control" id="project-desc" placeholder="Describe the project scope and objectives" rows="3"></textarea>
            </div>
            <div class="form-group">
              <label>Technologies *</label>
              <input type="text" class="form-control" id="project-tech" placeholder="e.g. React, Node.js, PostgreSQL (comma-separated)">
            </div>
            <div class="form-group">
              <label>Deliverables *</label>
              <textarea class="form-control" id="project-deliverables" placeholder="Key outputs expected from the intern" rows="2"></textarea>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Deadline *</label>
                <input type="date" class="form-control" id="project-deadline">
              </div>
            </div>
            <div class="form-group">
              <label>Additional Notes</label>
              <textarea class="form-control" id="project-notes" placeholder="Optional notes for the intern" rows="2"></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="UI.closeModal('accept-modal')">Cancel</button>
            <button class="btn btn-success" onclick="App.confirmAccept()">✓ Accept Intern</button>
          </div>
        </div>
      </div>

      <!-- Reject Modal -->
      <div class="modal-overlay" id="reject-modal">
        <div class="modal">
          <div class="modal-header">
            <h3>Reject Intern</h3>
            <button class="modal-close" onclick="UI.closeModal('reject-modal')">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label>Reason for Rejection *</label>
              <textarea class="form-control" id="reject-remarks" placeholder="Please explain your reason for rejecting this assignment" rows="3" maxlength="500"></textarea>
              <div style="font-size:var(--text-xs);color:var(--neutral-400);margin-top:4px;">Max 500 characters</div>
            </div>
            <div class="form-group">
              <label>Suggest Another Mentor (Optional)</label>
              <select class="form-control" id="reject-suggest-mentor">
                <option value="">No suggestion</option>
                ${UI.mentorOptions(getCurrentMentor()?.id)}
              </select>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="UI.closeModal('reject-modal')">Cancel</button>
            <button class="btn btn-danger" onclick="App.confirmReject()">✕ Reject</button>
          </div>
        </div>
      </div>
    `;
  }

  let selectedMentorIntern = null;

  function openAcceptModal(internId) {
    selectedMentorIntern = internId;
    UI.openModal('accept-modal');
  }

  function openRejectModal(internId) {
    selectedMentorIntern = internId;
    UI.openModal('reject-modal');
  }

  function confirmAccept() {
    const title = document.getElementById('project-title').value;
    const desc = document.getElementById('project-desc').value;
    const tech = document.getElementById('project-tech').value;
    const deliverables = document.getElementById('project-deliverables').value;
    const deadline = document.getElementById('project-deadline').value;
    const notes = document.getElementById('project-notes').value;

    if (!title || !desc || !tech || !deliverables || !deadline) {
      UI.showToast('error', 'Missing Fields', 'Please fill all required project fields.');
      return;
    }

    IMS.acceptIntern(selectedMentorIntern, {
      title, description: desc,
      technologies: tech.split(',').map(s => s.trim()),
      deliverables, deadline, notes
    });

    UI.closeModal('accept-modal');
    UI.showToast('success', 'Intern Accepted!', 'Project has been assigned and internship is now active.');
    render();
  }

  function confirmReject() {
    const remarks = document.getElementById('reject-remarks').value;
    const sugId = document.getElementById('reject-suggest-mentor').value;

    if (!remarks) {
      UI.showToast('error', 'Remarks Required', 'Please provide a reason for rejection.');
      return;
    }

    IMS.rejectIntern(selectedMentorIntern, remarks, sugId);
    UI.closeModal('reject-modal');
    UI.showToast('info', 'Intern Rejected', 'The rejection has been sent back to HR for reassignment.');
    render();
  }

  // ── Mentor Ongoing ──
  function renderMentorOngoing() {
    const mentor = getCurrentMentor();
    if (!mentor) return '';
    const ongoing = IMS.interns.filter(i => i.mentorId === mentor.id && i.status === 'ONGOING');

    return `
      <div class="page-title-bar">
        <div><h1>Ongoing Internships</h1><p class="subtitle">Interns currently under your mentorship</p></div>
      </div>
      ${ongoing.length === 0
        ? UI.emptyState('⏳', 'No ongoing internships', 'You have no active interns at the moment.')
        : UI.dataTable({
            id: 'mentor-ongoing-table',
            title: 'Active Interns',
            columns: [
              { key: 'id', label: 'Intern ID' },
              { key: 'name', label: 'Name', render: r => `<div class="table-name"><div class="table-avatar">${IMS.getInitials(r.name)}</div><div class="table-name-text"><span class="name">${r.name}</span><span class="email">${r.email}</span></div></div>` },
              { key: 'domain', label: 'Domain' },
              { key: 'project', label: 'Project', render: r => { const p = IMS.getProjectByInternId(r.id); return p ? p.title : '—'; } },
              { key: 'deadline', label: 'Deadline', render: r => { const p = IMS.getProjectByInternId(r.id); return p ? IMS.formatDate(p.deadline) : '—'; } },
            ],
            rows: ongoing,
            searchable: true,
            actions: r => `
              <button class="btn btn-ghost btn-sm" onclick="App.viewProfile('${r.id}')">👁 View</button>
              <button class="btn btn-success btn-sm" onclick="App.openCompleteModal('${r.id}')">✓ Complete</button>
            `
          })
      }

      <!-- Complete Internship Modal -->
      <div class="modal-overlay" id="complete-modal">
        <div class="modal modal-lg">
          <div class="modal-header">
            <h3>Complete Internship</h3>
            <button class="modal-close" onclick="UI.closeModal('complete-modal')">✕</button>
          </div>
          <div class="modal-body">
            <div id="complete-modal-intern-info"></div>
            <div class="form-group">
              <label>Mentor Remarks *</label>
              <textarea class="form-control" id="complete-remarks" placeholder="Provide final performance feedback for this intern" rows="4" required></textarea>
            </div>
            <div class="form-group">
              <label>Project Submitted *</label>
              <div style="display:flex;gap:var(--space-4);margin-top:var(--space-2);">
                <label class="radio-label" style="display:flex;align-items:center;gap:var(--space-2);cursor:pointer;padding:var(--space-2) var(--space-4);border-radius:var(--radius-md);border:1px solid var(--neutral-200);transition:all 0.2s;">
                  <input type="radio" name="project-submitted" value="yes" required style="accent-color:var(--berry-600);">
                  <span>✅ Yes</span>
                </label>
                <label class="radio-label" style="display:flex;align-items:center;gap:var(--space-2);cursor:pointer;padding:var(--space-2) var(--space-4);border-radius:var(--radius-md);border:1px solid var(--neutral-200);transition:all 0.2s;">
                  <input type="radio" name="project-submitted" value="no" style="accent-color:var(--berry-600);">
                  <span>❌ No</span>
                </label>
              </div>
            </div>
            <div class="form-group">
              <label>Attendance Percentage *</label>
              <div class="input-icon-wrapper">
                <input type="number" class="form-control" id="complete-attendance" placeholder="e.g. 85" min="0" max="100" oninput="if(this.value>100)this.value=100;if(this.value<0)this.value=0;">
                <span style="position:absolute;right:12px;top:50%;transform:translateY(-50%);font-size:var(--text-sm);color:var(--neutral-400);pointer-events:none;">%</span>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="UI.closeModal('complete-modal')">Cancel</button>
            <button class="btn btn-success" onclick="App.confirmComplete()">✓ Complete Internship</button>
          </div>
        </div>
      </div>
    `;
  }

  let selectedCompleteIntern = null;

  function openCompleteModal(internId) {
    selectedCompleteIntern = internId;
    const intern = IMS.getInternById(internId);
    if (!intern) return;

    // Ensure the modal exists first by rendering
    const infoEl = document.getElementById('complete-modal-intern-info');
    if (infoEl) {
      infoEl.innerHTML = `
        <div style="display:flex;align-items:center;gap:var(--space-4);margin-bottom:var(--space-5);padding:var(--space-4);background:var(--neutral-50);border-radius:var(--radius-lg);">
          <div class="table-avatar" style="width:48px;height:48px;font-size:var(--text-base);">${IMS.getInitials(intern.name)}</div>
          <div>
            <div style="font-weight:var(--font-semibold);color:var(--neutral-800);">${intern.name}</div>
            <div style="font-size:var(--text-sm);color:var(--neutral-500);">${intern.id} • ${intern.domain}</div>
          </div>
        </div>
      `;
    }
    UI.openModal('complete-modal');
  }

  function confirmComplete() {
    const remarks = document.getElementById('complete-remarks');
    const attendance = document.getElementById('complete-attendance');
    const projectRadio = document.querySelector('input[name="project-submitted"]:checked');

    if (!remarks || !remarks.value.trim()) {
      UI.showToast('error', 'Remarks Required', 'Please provide mentor remarks.');
      return;
    }
    if (!projectRadio) {
      UI.showToast('error', 'Project Status Required', 'Please select whether the project was submitted.');
      return;
    }
    if (!attendance || attendance.value === '' || isNaN(attendance.value)) {
      UI.showToast('error', 'Attendance Required', 'Please enter the attendance percentage.');
      return;
    }
    const attVal = parseFloat(attendance.value);
    if (attVal < 0 || attVal > 100) {
      UI.showToast('error', 'Invalid Attendance', 'Attendance must be between 0 and 100.');
      return;
    }

    IMS.completeInternship(selectedCompleteIntern, {
      mentorRemarks: remarks.value.trim(),
      projectSubmitted: projectRadio.value === 'yes',
      attendancePercentage: attVal
    });

    UI.closeModal('complete-modal');
    const intern = IMS.getInternById(selectedCompleteIntern);
    UI.showToast('success', 'Internship Completed!', `${intern ? intern.name + "'s" : 'The'} internship has been marked as complete.`);
    render();
  }

  // Legacy completeInternship redirects to modal
  function completeInternship(internId) {
    openCompleteModal(internId);
  }

  // ── Mentor Completed ──
  function renderMentorCompleted() {
    const mentor = getCurrentMentor();
    if (!mentor) return '';
    const completed = IMS.interns.filter(i => i.mentorId === mentor.id && i.status === 'COMPLETED');

    return `
      <div class="page-title-bar">
        <div><h1>Completed Internships</h1><p class="subtitle">Past interns who finished under your guidance</p></div>
      </div>
      ${completed.length === 0
        ? UI.emptyState('📋', 'No completions yet', 'Completed internships will appear here.')
        : UI.dataTable({
            id: 'mentor-completed-table',
            title: 'Completed Interns',
            columns: [
              { key: 'id', label: 'Intern ID' },
              { key: 'name', label: 'Name', render: r => `<div class="table-name"><div class="table-avatar">${IMS.getInitials(r.name)}</div><div class="table-name-text"><span class="name">${r.name}</span><span class="email">${r.email}</span></div></div>` },
              { key: 'project', label: 'Project', render: r => { const p = IMS.getProjectByInternId(r.id); return p ? p.title : '—'; } },
              { key: 'completion', label: 'Completed On', render: r => { const p = IMS.getProjectByInternId(r.id); return p && p.completionDate ? IMS.formatDate(p.completionDate) : IMS.formatDate(r.endDate); } },
              { key: 'cert', label: 'Certificate', render: r => {
                const c = IMS.getCertificateByInternId(r.id);
                return c ? `<span class="badge badge-issued">Issued</span>` : `<span class="badge badge-pending">Pending</span>`;
              }},
            ],
            rows: completed,
            searchable: true,
            actions: r => `<button class="btn btn-ghost btn-sm" onclick="App.viewProfile('${r.id}')">👁 View</button>`
          })
      }
    `;
  }

  // ── Public API ──
  return {
    navigate, render,
    setLoginRole, fillDemo, togglePassword, handleLogin, handleLogout,
    wizardNext, wizardPrev, autoEndDate, handlePhotoUpload, submitIntern,
    validatePhone, handleDomainChange, showDurationLabel,
    openAssignModal, confirmAssign, viewProfile,
    openReassignModal, confirmReassign,
    generateCert, previewCert, downloadCert, emailCert,
    openIssueCertModal, confirmIssueCert,
    openAcceptModal, openRejectModal, confirmAccept, confirmReject,
    completeInternship, openCompleteModal, confirmComplete,
  };
})();

// ── Initialize ──
document.addEventListener('DOMContentLoaded', () => App.render());
