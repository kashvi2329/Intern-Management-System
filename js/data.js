/* ============================================================
   IMS Data Store — Mock Database + State Management
   ============================================================ */
const IMS = (() => {
  // ── Users ──
  const users = [
    { id: 'u1', email: 'hr@company.com', password: 'admin123', role: 'HR_ADMIN', name: 'Priya Sharma' },
    { id: 'u2', email: 'mentor1@company.com', password: 'mentor123', role: 'MENTOR', name: 'Arjun Mehta', department: 'Engineering', maxLoad: 5 },
    { id: 'u3', email: 'mentor2@company.com', password: 'mentor123', role: 'MENTOR', name: 'Kavitha Rao', department: 'Data Science', maxLoad: 4 },
    { id: 'u4', email: 'mentor3@company.com', password: 'mentor123', role: 'MENTOR', name: 'Rajesh Kumar', department: 'Design', maxLoad: 3 },
  ];

  // ── Mentor Profiles ──
  const mentors = [
    { id: 'm1', userId: 'u2', name: 'Arjun Mehta', department: 'Engineering', maxLoad: 5 },
    { id: 'm2', userId: 'u3', name: 'Kavitha Rao', department: 'Data Science', maxLoad: 4 },
    { id: 'm3', userId: 'u4', name: 'Rajesh Kumar', department: 'Design', maxLoad: 3 },
  ];

  // ── Custom Domains Registry ──
  const customDomains = [
    'Frontend Development', 'Backend Development', 'Machine Learning',
    'Data Analytics', 'UI/UX Design', 'Cloud Computing', 'DevOps',
    'Mobile Development', 'Cybersecurity', 'Web Development',
    'Cyber Security', 'Data Science', 'AI/ML'
  ];

  function addCustomDomain(domain) {
    const trimmed = domain.trim();
    if (trimmed && !customDomains.find(d => d.toLowerCase() === trimmed.toLowerCase())) {
      customDomains.push(trimmed);
    }
  }

  // ── Interns ──
  let nextInternNum = 9;
  const interns = [
    {
      id: 'INT-2026-0001', name: 'Aisha Patel', dob: '2003-05-12', gender: 'Female',
      phone: '+91 98765 43210', email: 'aisha.p@gmail.com', address: '42 MG Road, Bangalore',
      college: 'RVCE Bangalore', university: 'VTU', degree: 'B.Tech', branch: 'Computer Science', gradYear: 2026,
      domain: 'Frontend Development', durationWeeks: 12, startDate: '2026-06-01', endDate: '2026-08-31',
      mode: 'HYBRID', stipend: 15000, remarks: 'Strong React portfolio',
      status: 'ONGOING', mentorId: 'm1', photoUrl: ''
    },
    {
      id: 'INT-2026-0002', name: 'Rohan Gupta', dob: '2002-11-30', gender: 'Male',
      phone: '+91 87654 32109', email: 'rohan.g@gmail.com', address: '15 Park Street, Kolkata',
      college: 'Jadavpur University', university: 'JU', degree: 'B.Tech', branch: 'IT', gradYear: 2025,
      domain: 'Backend Development', durationWeeks: 24, startDate: '2026-04-01', endDate: '2026-09-30',
      mode: 'REMOTE', stipend: 20000, remarks: '',
      status: 'ONGOING', mentorId: 'm1', photoUrl: ''
    },
    {
      id: 'INT-2026-0003', name: 'Sneha Reddy', dob: '2003-08-22', gender: 'Female',
      phone: '+91 76543 21098', email: 'sneha.r@gmail.com', address: '88 Hitech City, Hyderabad',
      college: 'CBIT Hyderabad', university: 'OU', degree: 'B.Tech', branch: 'ECE', gradYear: 2026,
      domain: 'Machine Learning', durationWeeks: 12, startDate: '2026-06-15', endDate: '2026-09-15',
      mode: 'ON_SITE', stipend: 18000, remarks: 'Published ML paper',
      status: 'ASSIGNED', mentorId: 'm2', photoUrl: ''
    },
    {
      id: 'INT-2026-0004', name: 'Vikram Singh', dob: '2002-03-18', gender: 'Male',
      phone: '+91 65432 10987', email: 'vikram.s@gmail.com', address: '7 Civil Lines, Delhi',
      college: 'DTU Delhi', university: 'DTU', degree: 'B.Tech', branch: 'Computer Science', gradYear: 2025,
      domain: 'UI/UX Design', durationWeeks: 8, startDate: '2026-07-01', endDate: '2026-08-31',
      mode: 'HYBRID', stipend: 12000, remarks: '',
      status: 'PENDING_ASSIGNMENT', mentorId: null, photoUrl: ''
    },
    {
      id: 'INT-2026-0005', name: 'Meera Nair', dob: '2003-01-05', gender: 'Female',
      phone: '+91 54321 09876', email: 'meera.n@gmail.com', address: '23 Marine Drive, Kochi',
      college: 'NIT Calicut', university: 'NIT', degree: 'B.Tech', branch: 'CSE', gradYear: 2026,
      domain: 'Cloud Computing', durationWeeks: 16, startDate: '2026-05-01', endDate: '2026-08-31',
      mode: 'REMOTE', stipend: 22000, remarks: 'AWS certified',
      status: 'COMPLETED', mentorId: 'm1', photoUrl: ''
    },
    {
      id: 'INT-2026-0006', name: 'Aryan Joshi', dob: '2002-09-10', gender: 'Male',
      phone: '+91 43210 98765', email: 'aryan.j@gmail.com', address: '56 FC Road, Pune',
      college: 'COEP Pune', university: 'SPPU', degree: 'B.Tech', branch: 'IT', gradYear: 2025,
      domain: 'DevOps', durationWeeks: 12, startDate: '2026-03-01', endDate: '2026-05-31',
      mode: 'ON_SITE', stipend: 25000, remarks: 'Docker & Kubernetes experience',
      status: 'COMPLETED', mentorId: 'm2', photoUrl: ''
    },
    {
      id: 'INT-2026-0007', name: 'Divya Kapoor', dob: '2003-07-28', gender: 'Female',
      phone: '+91 32109 87654', email: 'divya.k@gmail.com', address: '12 Sector 17, Chandigarh',
      college: 'PEC Chandigarh', university: 'PU', degree: 'B.Tech', branch: 'CSE', gradYear: 2026,
      domain: 'Data Analytics', durationWeeks: 12, startDate: '2026-06-01', endDate: '2026-08-31',
      mode: 'HYBRID', stipend: 16000, remarks: '',
      status: 'PENDING_ASSIGNMENT', mentorId: null, photoUrl: ''
    },
    {
      id: 'INT-2026-0008', name: 'Karthik Iyer', dob: '2002-12-15', gender: 'Male',
      phone: '+91 21098 76543', email: 'karthik.i@gmail.com', address: '34 Anna Nagar, Chennai',
      college: 'SSN College', university: 'Anna University', degree: 'B.Tech', branch: 'CSE', gradYear: 2025,
      domain: 'Mobile Development', durationWeeks: 24, startDate: '2026-04-15', endDate: '2026-10-15',
      mode: 'REMOTE', stipend: 20000, remarks: 'Flutter experience',
      status: 'ONGOING', mentorId: 'm3', photoUrl: ''
    }
  ];

  // ── Assignment History ──
  const assignmentHistory = [
    { id: 'ah1', internId: 'INT-2026-0001', mentorId: 'm1', assignedDate: '2026-05-25', status: 'ACCEPTED', remarks: '' },
    { id: 'ah2', internId: 'INT-2026-0002', mentorId: 'm1', assignedDate: '2026-03-28', status: 'ACCEPTED', remarks: '' },
    { id: 'ah3', internId: 'INT-2026-0003', mentorId: 'm2', assignedDate: '2026-06-10', status: 'PENDING', remarks: '' },
    { id: 'ah4', internId: 'INT-2026-0005', mentorId: 'm1', assignedDate: '2026-04-28', status: 'ACCEPTED', remarks: '' },
    { id: 'ah5', internId: 'INT-2026-0006', mentorId: 'm2', assignedDate: '2026-02-25', status: 'ACCEPTED', remarks: '' },
    { id: 'ah6', internId: 'INT-2026-0008', mentorId: 'm3', assignedDate: '2026-04-10', status: 'ACCEPTED', remarks: '' },
    // Rejections
    { id: 'ah7', internId: 'INT-2026-0004', mentorId: 'm3', assignedDate: '2026-06-20', status: 'REJECTED',
      remarks: 'Currently at full capacity with ongoing projects', suggestedMentorId: 'm1' },
  ];

  // ── Projects ──
  const projects = [
    {
      id: 'p1', internId: 'INT-2026-0001', mentorId: 'm1',
      title: 'E-commerce Dashboard Redesign', description: 'Redesign the admin dashboard with modern UI patterns and responsive layouts',
      technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Chart.js'],
      deliverables: 'Fully functional dashboard with analytics charts, order management, and user profiles',
      deadline: '2026-08-25', notes: 'Follow the company design system'
    },
    {
      id: 'p2', internId: 'INT-2026-0002', mentorId: 'm1',
      title: 'REST API Microservices', description: 'Build scalable microservices for the inventory management module',
      technologies: ['Node.js', 'Express', 'PostgreSQL', 'Docker'],
      deliverables: 'Documented API endpoints, unit tests, Docker containers',
      deadline: '2026-09-15', notes: 'Follow REST conventions strictly'
    },
    {
      id: 'p5', internId: 'INT-2026-0005', mentorId: 'm1',
      title: 'Cloud Infrastructure Automation', description: 'Automate deployment pipelines using AWS services',
      technologies: ['AWS', 'Terraform', 'Python', 'GitHub Actions'],
      deliverables: 'IaC templates, CI/CD pipeline, monitoring dashboards',
      deadline: '2026-08-20', notes: 'Use company AWS sandbox account', completionDate: '2026-08-28',
      mentorRemarks: 'Excellent work on infrastructure automation. Demonstrated strong understanding of IaC principles.',
      projectSubmitted: true, attendancePercentage: 92
    },
    {
      id: 'p6', internId: 'INT-2026-0006', mentorId: 'm2',
      title: 'ML Pipeline Orchestration', description: 'Design and implement ML training pipeline orchestration',
      technologies: ['Python', 'Airflow', 'MLflow', 'Docker'],
      deliverables: 'Automated training pipeline, model registry integration',
      deadline: '2026-05-25', notes: '', completionDate: '2026-05-30',
      mentorRemarks: 'Good technical skills. Successfully delivered the ML pipeline with quality documentation.',
      projectSubmitted: true, attendancePercentage: 88
    },
    {
      id: 'p8', internId: 'INT-2026-0008', mentorId: 'm3',
      title: 'Cross-Platform Mobile App', description: 'Develop a cross-platform mobile application for event management',
      technologies: ['Flutter', 'Dart', 'Firebase', 'Figma'],
      deliverables: 'Working mobile app with event CRUD, notifications, and user auth',
      deadline: '2026-10-01', notes: 'Target both iOS and Android'
    },
  ];

  // ── Certificates ──
  const certificates = [
    { id: 'c1', internId: 'INT-2026-0005', issuedAt: '2026-09-01', secureHash: 'a3f8c2e1d4b5', status: 'ISSUED', hrRemarks: 'Outstanding contribution to cloud infrastructure. Highly recommended for future opportunities.' },
    { id: 'c2', internId: 'INT-2026-0006', issuedAt: '2026-06-05', secureHash: 'b7d9e3f2a6c4', status: 'ISSUED', hrRemarks: 'Solid performance in ML engineering. Demonstrated good teamwork and technical depth.' },
  ];

  // ── Session State ──
  let currentUser = null;

  // ── Helpers ──
  function genId() { return 'id_' + Math.random().toString(36).substr(2, 9); }

  function getMentorById(id) { return mentors.find(m => m.id === id); }
  function getMentorByUserId(uid) { return mentors.find(m => m.userId === uid); }
  function getInternById(id) { return interns.find(i => i.id === id); }
  function getProjectByInternId(iid) { return projects.find(p => p.internId === iid); }
  function getCertificateByInternId(iid) { return certificates.find(c => c.internId === iid); }

  function getInitials(name) {
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  }

  function formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function statusLabel(s) {
    const map = { PENDING_ASSIGNMENT: 'Pending', ASSIGNED: 'Assigned', ONGOING: 'Ongoing', COMPLETED: 'Completed', REJECTED: 'Rejected' };
    return map[s] || s;
  }

  function statusBadgeClass(s) {
    const map = { PENDING_ASSIGNMENT: 'badge-pending', ASSIGNED: 'badge-assigned', ONGOING: 'badge-ongoing', COMPLETED: 'badge-completed', REJECTED: 'badge-rejected' };
    return map[s] || '';
  }

  // ── Analytics ──
  function getHRAnalytics() {
    return {
      total: interns.length,
      pending: interns.filter(i => i.status === 'PENDING_ASSIGNMENT').length,
      assigned: interns.filter(i => i.status === 'ASSIGNED').length,
      ongoing: interns.filter(i => i.status === 'ONGOING').length,
      completed: interns.filter(i => i.status === 'COMPLETED').length,
      rejected: assignmentHistory.filter(h => h.status === 'REJECTED').length,
      certsIssued: certificates.length,
      pendingCerts: interns.filter(i => i.status === 'COMPLETED' && !certificates.find(c => c.internId === i.id)).length,
    };
  }

  function getMentorAnalytics(mentorId) {
    return {
      newRequests: interns.filter(i => i.mentorId === mentorId && i.status === 'ASSIGNED').length,
      ongoing: interns.filter(i => i.mentorId === mentorId && i.status === 'ONGOING').length,
      completed: interns.filter(i => i.mentorId === mentorId && i.status === 'COMPLETED').length,
    };
  }

  // ── Actions ──
  function login(email, password, role) {
    const u = users.find(u => u.email === email && u.password === password && u.role === role);
    if (u) { currentUser = u; return { success: true, user: u }; }
    return { success: false, message: 'Invalid credentials or role mismatch' };
  }

  function logout() { currentUser = null; }

  function addIntern(data) {
    nextInternNum++;
    const id = `INT-2026-${String(nextInternNum).padStart(4, '0')}`;
    const intern = { id, ...data, status: 'PENDING_ASSIGNMENT', mentorId: null, photoUrl: '' };
    interns.push(intern);
    return intern;
  }

  function assignMentor(internId, mentorId) {
    const intern = getInternById(internId);
    if (!intern) return false;
    intern.mentorId = mentorId;
    intern.status = 'ASSIGNED';
    assignmentHistory.push({
      id: genId(), internId, mentorId, assignedDate: new Date().toISOString().split('T')[0],
      status: 'PENDING', remarks: ''
    });
    return true;
  }

  function reassignMentor(internId, newMentorId) {
    const intern = getInternById(internId);
    if (!intern) return false;
    // Update existing rejected history entry
    const oldEntry = assignmentHistory.find(h => h.internId === internId && h.status === 'REJECTED');
    if (oldEntry) oldEntry.status = 'REASSIGNED';
    intern.mentorId = newMentorId;
    intern.status = 'ASSIGNED';
    assignmentHistory.push({
      id: genId(), internId, mentorId: newMentorId, assignedDate: new Date().toISOString().split('T')[0],
      status: 'PENDING', remarks: ''
    });
    return true;
  }

  function acceptIntern(internId, projectData) {
    const intern = getInternById(internId);
    if (!intern) return false;
    intern.status = 'ONGOING';
    const ah = assignmentHistory.find(h => h.internId === internId && h.status === 'PENDING');
    if (ah) ah.status = 'ACCEPTED';
    projects.push({
      id: genId(), internId, mentorId: intern.mentorId, ...projectData
    });
    return true;
  }

  function rejectIntern(internId, remarks, suggestedMentorId) {
    const intern = getInternById(internId);
    if (!intern) return false;
    intern.status = 'REJECTED';
    const ah = assignmentHistory.find(h => h.internId === internId && h.status === 'PENDING');
    if (ah) {
      ah.status = 'REJECTED';
      ah.remarks = remarks;
      ah.suggestedMentorId = suggestedMentorId || null;
    } else {
      assignmentHistory.push({
        id: genId(), internId, mentorId: intern.mentorId, assignedDate: new Date().toISOString().split('T')[0],
        status: 'REJECTED', remarks, suggestedMentorId: suggestedMentorId || null
      });
    }
    return true;
  }

  function completeInternship(internId, completionData) {
    const intern = getInternById(internId);
    if (!intern) return false;
    intern.status = 'COMPLETED';
    const proj = getProjectByInternId(internId);
    if (proj) {
      proj.completionDate = new Date().toISOString().split('T')[0];
      if (completionData) {
        proj.mentorRemarks = completionData.mentorRemarks || '';
        proj.projectSubmitted = completionData.projectSubmitted;
        proj.attendancePercentage = completionData.attendancePercentage;
      }
    }
    return true;
  }

  function generateCertificate(internId, hrRemarks) {
    if (getCertificateByInternId(internId)) return false;
    const cert = {
      id: genId(), internId,
      issuedAt: new Date().toISOString().split('T')[0],
      secureHash: Math.random().toString(36).substr(2, 12),
      status: 'ISSUED',
      hrRemarks: hrRemarks || ''
    };
    certificates.push(cert);
    return cert;
  }

  // ── Public API ──
  return {
    users, mentors, interns, assignmentHistory, projects, certificates, customDomains,
    get currentUser() { return currentUser; },
    login, logout,
    addIntern, assignMentor, reassignMentor, acceptIntern, rejectIntern, completeInternship, generateCertificate,
    addCustomDomain,
    getMentorById, getMentorByUserId, getInternById, getProjectByInternId, getCertificateByInternId,
    getHRAnalytics, getMentorAnalytics,
    getInitials, formatDate, statusLabel, statusBadgeClass, genId
  };
})();
