(function () {
  const api = window.EduAPI;
  const appEl = document.getElementById('app');
  let modalInstance = null;
  let activeCharts = [];

  const state = {
    user: api.getUser(),
    selectedChildId: null,
  };

  const NAV_BY_ROLE = {
    admin: [
      { label: 'Dashboard', route: '/admin/dashboard', icon: 'bi-speedometer2' },
      { label: 'Students', route: '/admin/students', icon: 'bi-mortarboard' },
      { label: 'Teachers', route: '/admin/teachers', icon: 'bi-people' },
      { label: 'Parents', route: '/admin/parents', icon: 'bi-person-hearts' },
      { label: 'Academics', route: '/admin/academics', icon: 'bi-book' },
      { label: 'Teacher Assignments', route: '/admin/teacher-assignments', icon: 'bi-person-check' },
      { label: 'Timetable', route: '/admin/timetable', icon: 'bi-calendar3' },
      { label: 'Exams', route: '/admin/exams', icon: 'bi-award' },
      { label: 'Marks Overview', route: '/admin/marks', icon: 'bi-file-earmark-spreadsheet' },
      { label: 'Announcements', route: '/admin/announcements', icon: 'bi-megaphone' },
      { label: 'Reports', route: '/admin/reports', icon: 'bi-bar-chart-line' },
      { label: 'Users', route: '/admin/users', icon: 'bi-person-gear' },
      { label: 'Audit Logs', route: '/admin/audit-logs', icon: 'bi-clock-history' },
    ],
    teacher: [
      { label: 'Dashboard', route: '/teacher/dashboard', icon: 'bi-speedometer2' },
      { label: 'My Classes', route: '/teacher/classes', icon: 'bi-book' },
      { label: 'Attendance Grid', route: '/teacher/attendance', icon: 'bi-clipboard-check' },
      { label: 'Assignments', route: '/teacher/assignments', icon: 'bi-file-earmark-text' },
      { label: 'Marks Entry', route: '/teacher/marks', icon: 'bi-award' },
      { label: 'Timetable', route: '/teacher/timetable', icon: 'bi-calendar3' },
    ],
    student: [
      { label: 'Dashboard', route: '/student/dashboard', icon: 'bi-speedometer2' },
      { label: 'Attendance', route: '/student/attendance', icon: 'bi-clipboard-check' },
      { label: 'Timetable', route: '/student/timetable', icon: 'bi-calendar3' },
      { label: 'Assignments', route: '/student/assignments', icon: 'bi-file-earmark-text' },
      { label: 'Results & Report Card', route: '/student/results', icon: 'bi-award' },
      { label: 'Announcements', route: '/student/announcements', icon: 'bi-megaphone' },
    ],
    parent: [
      { label: 'Dashboard', route: '/parent/dashboard', icon: 'bi-speedometer2' },
      { label: 'Attendance', route: '/parent/attendance', icon: 'bi-clipboard-check' },
      { label: 'Timetable', route: '/parent/timetable', icon: 'bi-calendar3' },
      { label: 'Assignments', route: '/parent/assignments', icon: 'bi-file-earmark-text' },
      { label: 'Results & Report Card', route: '/parent/results', icon: 'bi-award' },
      { label: 'Announcements', route: '/parent/announcements', icon: 'bi-megaphone' },
    ],
  };

  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const bg = type === 'error' ? 'text-bg-danger' : 'text-bg-success';
    const el = document.createElement('div');
    el.className = `toast align-items-center ${bg} border-0 show`;
    el.setAttribute('role', 'alert');
    el.innerHTML = `
      <div class="d-flex">
        <div class="toast-body small fw-semibold">${esc(message)}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
      </div>`;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  function openModal(title, html) {
    document.getElementById('appModalTitle').textContent = title;
    document.getElementById('appModalBody').innerHTML = html;
    if (!modalInstance) {
      modalInstance = new bootstrap.Modal(document.getElementById('appModal'));
    }
    modalInstance.show();
  }

  function closeModal() {
    if (modalInstance) modalInstance.hide();
  }

  function roleHome(role) {
    if (role === 'admin') return '/admin/dashboard';
    if (role === 'teacher') return '/teacher/dashboard';
    if (role === 'student') return '/student/dashboard';
    if (role === 'parent') return '/parent/dashboard';
    return '/login';
  }

  function getInitials(name = '') {
    return (
      name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0].toUpperCase())
        .join('') || 'ET'
    );
  }

  function destroyCharts() {
    activeCharts.forEach((c) => c.destroy());
    activeCharts = [];
  }

  function currentRoute() {
    const hash = window.location.hash.replace(/^#/, '');
    return hash || (state.user ? roleHome(state.user.role) : '/login');
  }

  function navigate(route) {
    window.location.hash = `#${route}`;
  }

  async function refreshMe() {
    if (!api.getToken()) {
      state.user = null;
      return null;
    }
    try {
      const me = await api.get('/auth/me');
      state.user = me;
      api.setUser(me);
      if (me.role === 'parent' && me.children?.length) {
        if (!state.selectedChildId || !me.children.some((c) => c.student_id === state.selectedChildId)) {
          state.selectedChildId = me.children[0].student_id;
        }
      }
      return me;
    } catch {
      api.clearSession();
      state.user = null;
      return null;
    }
  }

  // --- Layout Shell ---
  function renderLayout(route, contentHtml) {
    const u = state.user;
    const navItems = NAV_BY_ROLE[u.role] || [];
    const activeItem = navItems.find((n) => n.route === route);

    const navLinksHtml = navItems
      .map(
        (n) => `
      <a href="#${n.route}" class="et-nav-link ${route === n.route ? 'active' : ''}">
        <i class="bi ${n.icon}"></i>
        <span>${esc(n.label)}</span>
      </a>`
      )
      .join('');

    const childSwitcherHtml =
      u.role === 'parent' && u.children?.length
        ? `<div class="d-flex align-items-center gap-2">
             <span class="d-none d-sm-inline small fw-semibold text-secondary">Child:</span>
             <select id="globalChildSwitcher" class="form-select form-select-sm border-primary-subtle bg-primary-subtle text-primary-emphasis fw-semibold" style="max-width: 190px;">
               ${u.children
          .map(
            (ch) =>
              `<option value="${ch.student_id}" ${Number(state.selectedChildId) === Number(ch.student_id) ? 'selected' : ''
              }>${esc(ch.full_name)} (${esc(ch.class_name)}-${esc(ch.section_name)})</option>`
          )
          .join('')}
             </select>
           </div>`
        : '';

    appEl.innerHTML = `
      <div class="d-flex min-vh-100">
        <!-- Desktop Sidebar -->
        <aside class="et-sidebar d-none d-lg-flex flex-column">
          <div class="d-flex align-items-center gap-2 px-3 py-3 border-bottom border-white border-opacity-10" style="height:64px">
            <div class="rounded-3 bg-primary d-flex align-items-center justify-content-center text-white" style="width:36px;height:36px">
              <i class="bi bi-mortarboard-fill"></i>
            </div>
            <div>
              <div class="fw-bold text-white lh-1">EduTrack</div>
              <small class="text-info text-uppercase" style="font-size:10px;letter-spacing:1px">${esc(u.role)} Portal</small>
            </div>
          </div>
          <nav class="flex-grow-1 p-3 d-flex flex-column gap-1 overflow-auto">
            ${navLinksHtml}
          </nav>
          <div class="p-3 border-top border-white border-opacity-10 d-flex flex-column gap-1">
            <a href="#/profile" class="et-nav-link ${route === '/profile' ? 'active' : ''}">
              <i class="bi bi-shield-lock"></i><span>Profile &amp; Password</span>
            </a>
            <button id="btnLogoutDesktop" class="et-logout-btn mt-1">
              <i class="bi bi-box-arrow-right"></i><span>Sign Out</span>
            </button>
          </div>
        </aside>

        <!-- Mobile Offcanvas Sidebar -->
        <div class="offcanvas offcanvas-start et-sidebar text-white" tabindex="-1" id="mobileSidebar">
          <div class="offcanvas-header border-bottom border-white border-opacity-10">
            <h5 class="offcanvas-title fw-bold">EduTrack (${esc(u.role.toUpperCase())})</h5>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="offcanvas"></button>
          </div>
          <div class="offcanvas-body d-flex flex-column gap-1">
            ${navLinksHtml}
            <hr class="border-white border-opacity-10" />
            <a href="#/profile" class="et-nav-link"><i class="bi bi-shield-lock"></i><span>Profile &amp; Password</span></a>
            <button id="btnLogoutMobile" class="et-logout-btn mt-1">
              <i class="bi bi-box-arrow-right"></i><span>Sign Out</span>
            </button>
          </div>
        </div>

        <!-- Main Area -->
        <div class="flex-grow-1 d-flex flex-column min-w-0">
          <header class="et-topbar sticky-top d-flex align-items-center justify-content-between px-3 px-lg-4">
            <div class="d-flex align-items-center gap-2">
              <button class="btn btn-light btn-sm d-lg-none" data-bs-toggle="offcanvas" data-bs-target="#mobileSidebar">
                <i class="bi bi-list fs-5"></i>
              </button>
              <div class="small">
                <span class="text-primary fw-semibold text-capitalize">${esc(u.role)}</span>
                <span class="text-muted mx-1">/</span>
                <span class="fw-semibold text-dark">${esc(activeItem?.label || (route === '/profile' ? 'Profile' : 'Overview'))}</span>
              </div>
            </div>
            <div class="d-flex align-items-center gap-3">
              ${childSwitcherHtml}
              <a href="#/profile" class="d-flex align-items-center gap-2 text-decoration-none text-dark">
                <span class="et-avatar">${esc(getInitials(u.full_name))}</span>
                <div class="d-none d-sm-block lh-sm">
                  <div class="small fw-semibold">${esc(u.full_name)}</div>
                  <div class="text-muted" style="font-size:11px">${esc(u.email)}</div>
                </div>
              </a>
            </div>
          </header>
          <main class="container-fluid py-4 px-3 px-lg-4 flex-grow-1" id="pageContent">
            ${contentHtml}
          </main>
        </div>
      </div>
    `;

    document.getElementById('btnLogoutDesktop')?.addEventListener('click', logout);
    document.getElementById('btnLogoutMobile')?.addEventListener('click', logout);
    document.getElementById('globalChildSwitcher')?.addEventListener('change', (e) => {
      state.selectedChildId = Number(e.target.value);
      renderRoute();
    });
  }

  function logout() {
    api.clearSession();
    state.user = null;
    state.selectedChildId = null;
    navigate('/login');
  }

  // --- Login View ---
  function renderLogin() {
    appEl.innerHTML = `
      <div class="min-vh-100 d-flex flex-column align-items-center justify-content-center px-3 py-5" style="background: linear-gradient(180deg, #f8fafc 0%, #eff6ff 55%, #f1f5f9 100%);">
        <div class="w-100" style="max-width: 420px;">
          <div class="text-center mb-4">
            <div class="mx-auto mb-2 rounded-4 bg-primary text-white d-flex align-items-center justify-content-center shadow" style="width:48px;height:48px">
              <i class="bi bi-mortarboard-fill fs-4"></i>
            </div>
            <h1 class="h3 fw-bold mb-1">EduTrack</h1>
            <p class="small text-secondary mb-0">Academic Management Portal</p>
          </div>

          <div class="card et-card p-4 bg-white">
            <h2 class="h5 fw-bold mb-1">Sign in to your account</h2>
            <p class="small text-secondary mb-3">Enter your institutional email and password</p>
            <div id="loginError" class="alert alert-danger py-2 small d-none"></div>

            <form id="loginForm" class="vstack gap-3">
              <div>
                <label class="form-label small fw-semibold">Email Address</label>
                <input type="email" id="loginEmail" class="form-control" placeholder="name@edutrack.edu" required />
              </div>
              <div>
                <label class="form-label small fw-semibold">Password</label>
                <div class="input-group">
                  <input type="password" id="loginPassword" class="form-control" placeholder="Enter password" required />
                  <button class="btn btn-outline-secondary" type="button" id="togglePw"><i class="bi bi-eye"></i></button>
                </div>
              </div>
              <button type="submit" id="loginBtn" class="btn btn-primary fw-semibold py-2">Sign In</button>
            </form>

            <div class="border-top mt-4 pt-3">
              <div class="d-flex justify-content-between text-muted mb-2" style="font-size:11px">
                <span class="fw-semibold text-uppercase">Demo Accounts</span>
                <span>Pass: Demo@123</span>
              </div>
              <div class="row g-2">
                <div class="col-4"><button type="button" class="btn btn-outline-secondary btn-sm w-100 demo-fill" data-email="teacher1@edutrack.edu">Teacher</button></div>
                <div class="col-4"><button type="button" class="btn btn-outline-secondary btn-sm w-100 demo-fill" data-email="student1@edutrack.edu">Student</button></div>
                <div class="col-4"><button type="button" class="btn btn-outline-secondary btn-sm w-100 demo-fill" data-email="parent1@edutrack.edu">Parent</button></div>
              </div>
            </div>
          </div>
          <p class="text-center text-muted mt-4" style="font-size:12px">EduTrack • Student, Faculty &amp; Academic Management System</p>
        </div>
      </div>
    `;

    document.getElementById('togglePw').addEventListener('click', () => {
      const inp = document.getElementById('loginPassword');
      inp.type = inp.type === 'password' ? 'text' : 'password';
    });

    document.querySelectorAll('.demo-fill').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('loginEmail').value = btn.dataset.email;
        document.getElementById('loginPassword').value = 'Demo@123';
      });
    });

    document.getElementById('loginForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('loginError');
      const btn = document.getElementById('loginBtn');
      errBox.classList.add('d-none');
      btn.disabled = true;
      btn.textContent = 'Signing in...';
      try {
        const res = await api.post('/auth/login', {
          email: document.getElementById('loginEmail').value.trim(),
          password: document.getElementById('loginPassword').value,
        });
        api.setToken(res.token);
        const me = await refreshMe();
        showToast(`Welcome back, ${me.full_name}`);
        navigate(roleHome(me.role));
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove('d-none');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Sign In';
      }
    });
  }

  // --- Timetable Helper (Weekly Grid + Mobile Cards + List) ---
  function renderTimetableMatrix(slots, role, allowDelete = false) {
    if (!slots || !slots.length) {
      return '<div class="alert alert-light border text-center text-secondary py-4">No timetable slots scheduled.</div>';
    }
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    if (slots.some((s) => s.day_of_week === 'Saturday')) days.push('Saturday');

    const periodMap = new Map();
    const cellMap = new Map();
    slots.forEach((s) => {
      const p = Number(s.period_number);
      if (!periodMap.has(p)) {
        periodMap.set(p, { period: p, start: String(s.start_time).slice(0, 5), end: String(s.end_time).slice(0, 5) });
      }
      const key = `${s.day_of_week}::${p}`;
      if (!cellMap.has(key)) cellMap.set(key, []);
      cellMap.get(key).push(s);
    });
    const periods = Array.from(periodMap.values()).sort((a, b) => a.period - b.period);

    const desktopRows = periods
      .map(
        (p) => `
      <tr>
        <td class="bg-light fw-semibold p-3" style="width:130px">
          <span class="badge text-bg-primary mb-1">Period ${p.period}</span>
          <div class="small text-secondary">${p.start} – ${p.end}</div>
        </td>
        ${days
            .map((d) => {
              const list = cellMap.get(`${d}::${p.period}`) || [];
              if (!list.length) return `<td class="p-2"><div class="et-tt-free">Free</div></td>`;
              return `<td class="p-2">${list
                .map(
                  (s) => `
              <div class="et-tt-slot mb-1">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <span class="badge text-bg-primary" style="font-size:10px">${esc(s.subject_code)}</span>
                  ${allowDelete
                      ? `<button class="btn btn-sm p-0 text-danger del-slot" data-id="${s.id}" title="Delete"><i class="bi bi-trash"></i></button>`
                      : ''
                    }
                </div>
                <div class="fw-bold small text-dark">${esc(s.subject_name)}</div>
                <div class="text-secondary" style="font-size:11px">${role === 'teacher' || role === 'admin' ? `${esc(s.class_name)}-${esc(s.section_name)}` : esc(s.teacher_name)
                    }</div>
                ${s.room_no ? `<div class="text-muted" style="font-size:10px"><i class="bi bi-geo-alt"></i> ${esc(s.room_no)}</div>` : ''}
              </div>`
                )
                .join('')}</td>`;
            })
            .join('')}
      </tr>`
      )
      .join('');

    const mobileCards = days
      .map((d) => {
        const daySlots = periods
          .flatMap((p) => (cellMap.get(`${d}::${p.period}`) || []).map((s) => ({ ...s, _p: p })))
          .sort((a, b) => a._p.period - b._p.period);
        return `
        <div class="card et-card mb-3 overflow-hidden">
          <div class="card-header bg-dark text-white fw-bold small text-uppercase">${d}</div>
          <div class="card-body p-2">
            ${daySlots.length
            ? daySlots
              .map(
                (s) => `
                  <div class="et-tt-slot mb-2">
                    <div class="d-flex justify-content-between small">
                      <span class="badge text-bg-primary">${esc(s.subject_code)}</span>
                      <span class="fw-semibold text-secondary">P${s._p.period} (${s._p.start}–${s._p.end})</span>
                    </div>
                    <div class="fw-bold small mt-1">${esc(s.subject_name)}</div>
                    <div class="d-flex justify-content-between text-secondary" style="font-size:11px">
                      <span>${role === 'teacher' ? `${esc(s.class_name)}-${esc(s.section_name)}` : esc(s.teacher_name)}</span>
                      <span>${esc(s.room_no || '')}</span>
                    </div>
                  </div>`
              )
              .join('')
            : '<p class="text-muted small p-2 mb-0">No lectures scheduled</p>'
          }
          </div>
        </div>`;
      })
      .join('');

    return `
      <div class="d-md-none">${mobileCards}</div>
      <div class="d-none d-md-block table-responsive rounded-4 border bg-white">
        <table class="table table-bordered mb-0 align-middle">
          <thead class="et-tt-header">
            <tr>
              <th class="p-3">Period / Time</th>
              ${days.map((d) => `<th class="p-3 text-center">${d}</th>`).join('')}
            </tr>
          </thead>
          <tbody>${desktopRows}</tbody>
        </table>
      </div>`;
  }

  // --- Profile View ---
  async function renderProfile(route) {
    const u = state.user;
    renderLayout(
      route,
      `
      <div class="row g-4">
        <div class="col-lg-6">
          <div class="card et-card p-4 bg-white">
            <h4 class="fw-bold mb-3">My Profile</h4>
            <dl class="row mb-0 small">
              <dt class="col-4 text-secondary">Full Name</dt><dd class="col-8 fw-semibold">${esc(u.full_name)}</dd>
              <dt class="col-4 text-secondary">Email</dt><dd class="col-8 fw-semibold">${esc(u.email)}</dd>
              <dt class="col-4 text-secondary">Role</dt><dd class="col-8"><span class="badge text-bg-primary text-uppercase">${esc(u.role)}</span></dd>
              <dt class="col-4 text-secondary">Phone</dt><dd class="col-8">${esc(u.phone || '-')}</dd>
            </dl>
          </div>
        </div>
        <div class="col-lg-6">
          <div class="card et-card p-4 bg-white">
            <h4 class="fw-bold mb-3">Change Password</h4>
            <form id="pwForm" class="vstack gap-3">
              <div><label class="form-label small fw-semibold">Current Password</label><input type="password" id="curPw" class="form-control" required /></div>
              <div><label class="form-label small fw-semibold">New Password (min 6 chars)</label><input type="password" id="newPw" class="form-control" required /></div>
              <button type="submit" class="btn btn-primary fw-semibold">Update Password</button>
            </form>
          </div>
        </div>
      </div>`
    );

    document.getElementById('pwForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await api.put('/auth/change-password', {
          currentPassword: document.getElementById('curPw').value,
          newPassword: document.getElementById('newPw').value,
        });
        showToast('Password updated successfully');
        e.target.reset();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  // --- Admin Views ---
  async function renderAdminDashboard(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    const data = await api.get('/dashboard/admin');
    const k = data.kpis;
    document.getElementById('pageContent').innerHTML = `
      <div class="mb-4"><h3 class="fw-bold mb-1">Admin Dashboard</h3><p class="small text-secondary mb-0">Institution-wide academic overview</p></div>
      <div class="row g-3 mb-4">
        <div class="col-6 col-lg-3"><div class="card et-stat-card et-stat-blue p-3 bg-white"><div class="text-muted small fw-semibold">ACTIVE STUDENTS</div><div class="h2 fw-bold mt-1 mb-0">${k.totalStudents}</div></div></div>
        <div class="col-6 col-lg-3"><div class="card et-stat-card et-stat-emerald p-3 bg-white"><div class="text-muted small fw-semibold">FACULTY</div><div class="h2 fw-bold mt-1 mb-0">${k.totalTeachers}</div></div></div>
        <div class="col-6 col-lg-3"><div class="card et-stat-card et-stat-amber p-3 bg-white"><div class="text-muted small fw-semibold">CLASSES</div><div class="h2 fw-bold mt-1 mb-0">${k.totalClasses}</div><small class="text-muted">${k.totalSubjects} subjects</small></div></div>
        <div class="col-6 col-lg-3"><div class="card et-stat-card et-stat-red p-3 bg-white"><div class="text-muted small fw-semibold">DEFAULTERS (&lt;75%)</div><div class="h2 fw-bold mt-1 mb-0 text-danger">${k.defaultersCount}</div></div></div>
      </div>
      <div class="row g-4 mb-4">
        <div class="col-lg-6"><div class="card et-card p-3 bg-white"><h6 class="fw-bold mb-3">Attendance Trend (Last 10 Days)</h6><canvas id="attChart" height="170"></canvas></div></div>
        <div class="col-lg-6"><div class="card et-card p-3 bg-white"><h6 class="fw-bold mb-3">Students per Class</h6><canvas id="clsChart" height="170"></canvas></div></div>
      </div>
      <div class="card et-card p-3 bg-white">
        <h6 class="fw-bold mb-3">Recent Announcements</h6>
        ${(data.announcements || []).map((a) => `<div class="border-bottom py-2"><div class="fw-semibold small">${esc(a.title)} <span class="badge text-bg-primary ms-1">${esc(a.target_type)}</span></div><div class="small text-secondary">${esc(a.content)}</div></div>`).join('') || '<p class="small text-muted mb-0">No announcements.</p>'}
      </div>`;

    activeCharts.push(
      new Chart(document.getElementById('attChart'), {
        type: 'bar',
        data: {
          labels: data.attendanceTrend.map((x) => x.date),
          datasets: [
            { label: 'Present', data: data.attendanceTrend.map((x) => x.present), backgroundColor: '#2563eb' },
            { label: 'Absent', data: data.attendanceTrend.map((x) => x.absent), backgroundColor: '#dc2626' },
          ],
        },
      }),
      new Chart(document.getElementById('clsChart'), {
        type: 'bar',
        data: {
          labels: data.classDistribution.map((x) => x.className),
          datasets: [{ label: 'Students', data: data.classDistribution.map((x) => x.students), backgroundColor: '#1d4ed8' }],
        },
      })
    );
  }

  async function renderAdminStudents(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    const [classes, sections] = await Promise.all([api.get('/academics/classes'), api.get('/academics/sections')]);
    let page = 1;
    let search = '';
    let classId = '';

    async function load() {
      const q = new URLSearchParams({ page, limit: 10, search, classId });
      const res = await api.get(`/students?${q.toString()}`);
      const rows = res.items || [];
      const pag = res.pagination || {};
      document.getElementById('studentsBody').innerHTML = rows
        .map(
          (r) => `
        <tr>
          <td>${esc(r.admission_no)}</td>
          <td class="fw-semibold">${esc(r.full_name)}</td>
          <td>${esc(r.email)}</td>
          <td><span class="badge text-bg-primary">${esc(r.class_name)} - ${esc(r.section_name)}</span></td>
          <td>${esc(r.roll_no)}</td>
          <td>
            <button class="btn btn-sm btn-outline-primary view-st" data-id="${r.id}" title="Profile &amp; Guardians"><i class="bi bi-eye"></i></button>
            <button class="btn btn-sm btn-outline-secondary edit-st" data-id="${r.id}" title="Edit Student"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-sm btn-outline-success add-parent-st" data-id="${r.id}" title="Add / Link Parent"><i class="bi bi-person-plus"></i></button>
            <button class="btn btn-sm btn-outline-danger del-st" data-id="${r.id}" data-name="${esc(r.full_name)}" title="Remove Student"><i class="bi bi-trash"></i></button>
          </td>
        </tr>`
        )
        .join('') || '<tr><td colspan="6" class="text-center text-muted py-4">No students found</td></tr>';

      document.getElementById('stPagInfo').textContent = `Page ${pag.page || 1} of ${pag.totalPages || 1} (${pag.total || 0} students)`;
      document.getElementById('prevSt').disabled = (pag.page || 1) <= 1;
      document.getElementById('nextSt').disabled = (pag.page || 1) >= (pag.totalPages || 1);

      async function showStudentProfile(studentId) {
        const st = await api.get(`/students/${studentId}`);
        openModal(
          `Student Profile — ${esc(st.full_name)}`,
          `<div class="row g-2 small mb-2">
             <div class="col-sm-6"><strong>Name:</strong> ${esc(st.full_name)}</div>
             <div class="col-sm-6"><strong>Adm No:</strong> ${esc(st.admission_no)}</div>
             <div class="col-sm-6"><strong>Class:</strong> ${esc(st.class_name)} - ${esc(st.section_name)}</div>
             <div class="col-sm-6"><strong>Email:</strong> ${esc(st.email)}</div>
           </div>
           <hr/>
           <h6 class="fw-bold">Parents / Guardians</h6>
           <div class="mb-3">
             ${(st.guardians || [])
               .map((g) => `<div class="small border rounded p-2 mb-1 bg-light-subtle d-flex justify-content-between align-items-center"><span><strong>${esc(g.full_name)}</strong> (${esc(g.relationship)}) — ${esc(g.email)}${g.phone ? ` · ${esc(g.phone)}` : ''}</span><button type="button" class="btn btn-sm btn-outline-danger py-0 px-1 unlink-st-g" data-gid="${g.id}" title="Unlink Parent"><i class="bi bi-x-lg"></i></button></div>`)
               .join('') || '<p class="small text-muted mb-0">No parent/guardian linked yet.</p>'}
           </div>
           <div class="border rounded-3 p-3 bg-light">
             <h6 class="fw-semibold small text-primary mb-2"><i class="bi bi-person-plus me-1"></i>Add / Link Parent (Guardian)</h6>
             <form id="linkGuardianForm" class="row g-2" autocomplete="off">
               <div class="col-sm-6"><input id="lgName" class="form-control form-control-sm" placeholder="Parent Full Name" required /></div>
               <div class="col-sm-6"><input id="lgEmail" type="email" class="form-control form-control-sm" placeholder="Parent Email" autocomplete="off" required /></div>
               <div class="col-sm-4"><input id="lgPhone" class="form-control form-control-sm" placeholder="Phone (optional)" /></div>
               <div class="col-sm-4">
                 <select id="lgRel" class="form-select form-select-sm">
                   <option value="Father">Father</option>
                   <option value="Mother">Mother</option>
                   <option value="Guardian" selected>Guardian</option>
                 </select>
               </div>
               <div class="col-sm-4"><input id="lgOcc" class="form-control form-control-sm" placeholder="Occupation (optional)" /></div>
               <div class="col-sm-6"><input id="lgPass" type="password" class="form-control form-control-sm" placeholder="Password (min 6 chars, for new parent)" autocomplete="new-password" minlength="6" /></div>
               <div class="col-sm-6 text-end"><button type="submit" class="btn btn-primary btn-sm w-100">Add / Link Parent</button></div>
             </form>
           </div>`
        );
        document.querySelectorAll('.unlink-st-g').forEach((ub) =>
          ub.addEventListener('click', async () => {
            try {
              await api.del(`/students/${st.id}/guardians/${ub.dataset.gid}`);
              showToast('Parent unlinked');
              await showStudentProfile(st.id);
            } catch (err) {
              showToast(err.message, 'error');
            }
          })
        );
        document.getElementById('linkGuardianForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          try {
            const pw = document.getElementById('lgPass').value.trim();
            await api.post(`/students/${st.id}/guardians`, {
              fullName: document.getElementById('lgName').value.trim(),
              email: document.getElementById('lgEmail').value.trim(),
              phone: document.getElementById('lgPhone').value.trim() || null,
              relationship: document.getElementById('lgRel').value,
              occupation: document.getElementById('lgOcc').value.trim() || null,
              ...(pw ? { password: pw } : {}),
            });
            showToast('Parent/guardian linked successfully');
            await showStudentProfile(st.id);
          } catch (err) {
            showToast(err.message, 'error');
          }
        });
      }

      document.querySelectorAll('.view-st, .add-parent-st').forEach((b) =>
        b.addEventListener('click', () => showStudentProfile(b.dataset.id))
      );

      document.querySelectorAll('.edit-st').forEach((b) =>
        b.addEventListener('click', async () => {
          const st = await api.get(`/students/${b.dataset.id}`);
          openModal(
            `Edit Student — ${esc(st.full_name)}`,
            `<form id="editStForm" class="row g-2" autocomplete="off">
              <div class="col-sm-6"><label class="form-label small">Full Name</label><input id="esName" class="form-control form-control-sm" value="${esc(st.full_name)}" required /></div>
              <div class="col-sm-6"><label class="form-label small">Email</label><input id="esEmail" type="email" class="form-control form-control-sm" value="${esc(st.email)}" required /></div>
              <div class="col-sm-4"><label class="form-label small">Admission No</label><input id="esAdm" class="form-control form-control-sm" value="${esc(st.admission_no)}" required /></div>
              <div class="col-sm-4"><label class="form-label small">Roll No</label><input id="esRoll" class="form-control form-control-sm" value="${esc(st.roll_no)}" required /></div>
              <div class="col-sm-4"><label class="form-label small">Phone</label><input id="esPhone" class="form-control form-control-sm" value="${esc(st.phone || '')}" /></div>
              <div class="col-sm-6"><label class="form-label small">Class</label><select id="esCls" class="form-select form-select-sm" required>${classes.map((c) => `<option value="${c.id}" ${Number(c.id) === Number(st.class_id) ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
              <div class="col-sm-6"><label class="form-label small">Section</label><select id="esSec" class="form-select form-select-sm" required>${sections.map((s) => `<option value="${s.id}" ${Number(s.id) === Number(st.section_id) ? 'selected' : ''}>${esc(s.class_name)} - ${esc(s.name)}</option>`).join('')}</select></div>
              <div class="col-sm-4"><label class="form-label small">Gender</label><select id="esGen" class="form-select form-select-sm">${['Male', 'Female', 'Other'].map((g) => `<option ${st.gender === g ? 'selected' : ''}>${g}</option>`).join('')}</select></div>
              <div class="col-sm-4"><label class="form-label small">Date of Birth</label><input id="esDob" type="date" class="form-control form-control-sm" value="${esc(st.date_of_birth || '')}" /></div>
              <div class="col-sm-4"><label class="form-label small">New Password (Optional)</label><input id="esPass" type="password" class="form-control form-control-sm" placeholder="Leave blank to keep" autocomplete="new-password" minlength="6" /></div>
              <div class="col-12"><label class="form-label small">Address</label><input id="esAddr" class="form-control form-control-sm" value="${esc(st.address || '')}" /></div>
              <div class="col-12 text-end mt-3"><button type="submit" class="btn btn-primary btn-sm">Save Changes</button></div>
            </form>`
          );
          document.getElementById('editStForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
              const pw = document.getElementById('esPass').value;
              await api.put(`/students/${st.id}`, {
                fullName: document.getElementById('esName').value.trim(),
                email: document.getElementById('esEmail').value.trim(),
                admissionNo: document.getElementById('esAdm').value.trim(),
                rollNo: document.getElementById('esRoll').value.trim(),
                phone: document.getElementById('esPhone').value.trim() || null,
                classId: Number(document.getElementById('esCls').value),
                sectionId: Number(document.getElementById('esSec').value),
                gender: document.getElementById('esGen').value,
                dateOfBirth: document.getElementById('esDob').value || null,
                address: document.getElementById('esAddr').value.trim() || null,
                ...(pw ? { password: pw } : {}),
              });
              closeModal();
              showToast('Student updated');
              load();
            } catch (err) {
              showToast(err.message, 'error');
            }
          });
        })
      );

      document.querySelectorAll('.del-st').forEach((b) =>
        b.addEventListener('click', () => {
          openModal(
            'Remove Student',
            `<p>Are you sure you want to permanently remove <strong>${esc(b.dataset.name)}</strong>?</p>
             <div class="text-end"><button class="btn btn-danger" id="confirmDelSt">Remove</button></div>`
          );
          document.getElementById('confirmDelSt').addEventListener('click', async () => {
            try {
              await api.del(`/students/${b.dataset.id}`);
              closeModal();
              showToast('Student removed permanently');
              load();
            } catch (err) {
              showToast(err.message, 'error');
            }
          });
        })
      );
    }

    document.getElementById('pageContent').innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div><h3 class="fw-bold mb-0">Students Management</h3><p class="small text-secondary mb-0">Admit students, view guardians, or bulk import CSV</p></div>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary btn-sm" id="btnCsv"><i class="bi bi-upload"></i> Bulk CSV</button>
          <button class="btn btn-primary btn-sm" id="btnAdmit"><i class="bi bi-plus-lg"></i> Admit Student</button>
        </div>
      </div>
      <div class="card et-card p-3 bg-white">
        <div class="row g-2 mb-3">
          <div class="col-sm-6"><input id="stSearch" class="form-control form-control-sm" placeholder="Search name, email, admission no..." /></div>
          <div class="col-sm-4"><select id="stClass" class="form-select form-select-sm"><option value="">All Classes</option>${classes.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div>
        </div>
        <div class="table-responsive">
          <table class="table table-hover align-middle small">
            <thead class="table-light"><tr><th>Adm No</th><th>Name</th><th>Email</th><th>Class</th><th>Roll</th><th>Actions</th></tr></thead>
            <tbody id="studentsBody"></tbody>
          </table>
        </div>
        <div class="d-flex justify-content-between align-items-center small text-secondary mt-2">
          <span id="stPagInfo"></span>
          <div class="btn-group btn-group-sm"><button class="btn btn-outline-secondary" id="prevSt">Prev</button><button class="btn btn-outline-secondary" id="nextSt">Next</button></div>
        </div>
      </div>`;

    document.getElementById('stSearch').addEventListener('input', (e) => { search = e.target.value; page = 1; load(); });
    document.getElementById('stClass').addEventListener('change', (e) => { classId = e.target.value; page = 1; load(); });
    document.getElementById('prevSt').addEventListener('click', () => { page--; load(); });
    document.getElementById('nextSt').addEventListener('click', () => { page++; load(); });

    document.getElementById('btnAdmit').addEventListener('click', () => {
      const rand = Math.floor(100 + Math.random() * 900);
      openModal(
        'Admit New Student',
        `<form id="admitForm" class="row g-2" autocomplete="off">
          <div class="col-sm-6"><label class="form-label small">Full Name</label><input id="aName" class="form-control form-control-sm" required /></div>
          <div class="col-sm-6"><label class="form-label small">Email</label><input id="aEmail" type="email" class="form-control form-control-sm" autocomplete="off" required /></div>
          <div class="col-sm-6"><label class="form-label small">Admission No</label><input id="aAdm" class="form-control form-control-sm" value="ADM2026${rand}" required /></div>
          <div class="col-sm-6"><label class="form-label small">Roll No</label><input id="aRoll" class="form-control form-control-sm" required /></div>
          <div class="col-sm-6"><label class="form-label small">Class</label><select id="aCls" class="form-select form-select-sm" required>${classes.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div>
          <div class="col-sm-6"><label class="form-label small">Section</label><select id="aSec" class="form-select form-select-sm" required>${sections.map((s) => `<option value="${s.id}">${esc(s.class_name)} - ${esc(s.name)}</option>`).join('')}</select></div>
          <div class="col-12"><hr class="my-1"/><div class="small fw-semibold text-secondary">Parent / Guardian (Optional)</div></div>
          <div class="col-sm-6"><label class="form-label small">Parent Name</label><input id="aGName" class="form-control form-control-sm" placeholder="Enter parent name" /></div>
          <div class="col-sm-6"><label class="form-label small">Parent Email</label><input id="aGEmail" type="email" class="form-control form-control-sm" placeholder="Enter parent email" autocomplete="off" /></div>
          <div class="col-sm-6"><label class="form-label small">Parent Phone</label><input id="aGPhone" class="form-control form-control-sm" placeholder="9800000000" /></div>
          <div class="col-sm-6"><label class="form-label small">Relationship</label><select id="aGRel" class="form-select form-select-sm"><option value="Father">Father</option><option value="Mother">Mother</option><option value="Guardian" selected>Guardian</option></select></div>
          <div class="col-12 text-end mt-3"><button type="submit" class="btn btn-primary btn-sm">Admit Student</button></div>
        </form>`
      );
      document.getElementById('admitForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const gEmail = document.getElementById('aGEmail').value.trim();
          const payload = {
            fullName: document.getElementById('aName').value,
            email: document.getElementById('aEmail').value,
            admissionNo: document.getElementById('aAdm').value,
            rollNo: document.getElementById('aRoll').value,
            classId: Number(document.getElementById('aCls').value),
            sectionId: Number(document.getElementById('aSec').value),
            admissionDate: new Date().toISOString().slice(0, 10),
          };
          if (gEmail) {
            payload.guardian = {
              fullName: document.getElementById('aGName').value.trim() || 'Parent/Guardian',
              email: gEmail,
              phone: document.getElementById('aGPhone').value.trim() || null,
              relationship: document.getElementById('aGRel').value,
            };
          }
          await api.post('/students', payload);
          closeModal();
          showToast('Student admitted');
          load();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    document.getElementById('btnCsv').addEventListener('click', () => {
      openModal(
        'Bulk CSV Student Import',
        `<form id="csvForm" class="vstack gap-2">
          <small class="text-secondary">Columns: full_name,email,admission_no,roll_no,class_code,section_name</small>
          <textarea id="csvInput" rows="5" class="form-control font-monospace small" placeholder="full_name,email,admission_no,roll_no,class_code,section_name&#10;Riya,riya.csv@edutrack.edu,ADM991,21,MCA-S1,A" required></textarea>
          <div id="csvOut" class="small"></div>
          <button type="submit" class="btn btn-primary btn-sm">Import CSV</button>
        </form>`
      );
      document.getElementById('csvForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const r = await api.post('/students/bulk-import', { csvText: document.getElementById('csvInput').value });
          document.getElementById('csvOut').innerHTML = `<div class="alert alert-info py-2">Created: ${r.createdCount}, Failed: ${r.failedCount}</div>`;
          load();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    load();
  }

  async function renderAdminTeachers(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    const [sections, subjects] = await Promise.all([
      api.get('/academics/sections'),
      api.get('/academics/subjects'),
    ]);

    async function load() {
      const res = await api.get('/teachers?limit=100');
      const rows = res.items || [];
      document.getElementById('pageContent').innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3">
          <div><h3 class="fw-bold mb-0">Faculty Management</h3><p class="small text-secondary mb-0">Add, edit, remove teachers and assign classes &amp; subjects</p></div>
          <button class="btn btn-primary btn-sm" id="btnAddTeacher"><i class="bi bi-plus-lg"></i> Add Teacher</button>
        </div>
        <div class="card et-card p-3 bg-white">
          <div class="table-responsive">
            <table class="table table-hover align-middle small">
              <thead class="table-light"><tr><th>Code</th><th>Name</th><th>Email</th><th>Department</th><th>Workload</th><th>Actions</th></tr></thead>
              <tbody>
                ${rows
          .map(
            (t) => `
                  <tr>
                    <td>${esc(t.employee_code)}</td>
                    <td class="fw-semibold">${esc(t.full_name)}</td>
                    <td>${esc(t.email)}</td>
                    <td>${esc(t.department)}</td>
                    <td><span class="badge text-bg-primary">${t.assignment_count} subj / ${t.weekly_periods} hrs</span></td>
                    <td>
                      <button class="btn btn-sm btn-outline-primary wl-btn" data-id="${t.id}" title="Workload"><i class="bi bi-briefcase"></i></button>
                      <button class="btn btn-sm btn-outline-secondary edit-t" data-id="${t.id}" title="Edit Teacher, Classes &amp; Subjects"><i class="bi bi-pencil"></i></button>
                      <button class="btn btn-sm btn-outline-danger del-t" data-id="${t.id}" data-name="${esc(t.full_name)}" title="Remove Teacher"><i class="bi bi-trash"></i></button>
                    </td>
                  </tr>`
          )
          .join('') || '<tr><td colspan="6" class="text-center text-muted py-4">No teachers found</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>`;

      document.querySelectorAll('.wl-btn').forEach((b) =>
        b.addEventListener('click', async () => {
          const w = await api.get(`/teachers/${b.dataset.id}/workload`);
          openModal(
            'Faculty Workload',
            `<p><strong>${esc(w.teacher.full_name)}</strong> (${esc(w.teacher.department)}) — ${w.weeklyPeriods} hrs/week</p>
             ${(w.assignments || []).map((a) => `<div class="border rounded p-2 mb-1 small">${esc(a.subject_code)} ${esc(a.subject_name)} — ${esc(a.class_name)}-${esc(a.section_name)}</div>`).join('') || '<p class="small text-muted">No assignments yet.</p>'}`
          );
        })
      );

      async function openEditTeacherModal(teacherId) {
        const t = rows.find((x) => String(x.id) === String(teacherId));
        if (!t) return;
        const w = await api.get(`/teachers/${t.id}/workload`);
        const assigns = w.assignments || [];
        openModal(
          `Edit Teacher — ${esc(t.full_name)}`,
          `<form id="editTForm" class="row g-2" autocomplete="off">
            <div class="col-sm-6"><label class="form-label small">Full Name</label><input id="etName" class="form-control form-control-sm" value="${esc(t.full_name)}" required /></div>
            <div class="col-sm-6"><label class="form-label small">Email</label><input id="etEmail" type="email" class="form-control form-control-sm" value="${esc(t.email)}" required /></div>
            <div class="col-sm-4"><label class="form-label small">Employee Code</label><input id="etCode" class="form-control form-control-sm" value="${esc(t.employee_code)}" required /></div>
            <div class="col-sm-4"><label class="form-label small">Phone</label><input id="etPhone" class="form-control form-control-sm" value="${esc(t.phone || '')}" /></div>
            <div class="col-sm-4"><label class="form-label small">Joining Date</label><input id="etJoin" type="date" class="form-control form-control-sm" value="${esc(t.joining_date || '')}" /></div>
            <div class="col-sm-6"><label class="form-label small">Department</label><input id="etDept" class="form-control form-control-sm" value="${esc(t.department)}" required /></div>
            <div class="col-sm-6"><label class="form-label small">Qualification</label><input id="etQual" class="form-control form-control-sm" value="${esc(t.qualification)}" required /></div>
            <div class="col-12"><label class="form-label small">New Password (Optional)</label><input id="etPass" type="password" class="form-control form-control-sm" placeholder="Leave blank to keep current password" autocomplete="new-password" minlength="6" /></div>
            <div class="col-12 text-end mt-2"><button type="submit" class="btn btn-primary btn-sm">Save Teacher Profile</button></div>
          </form>
          <hr class="my-3" />
          <h6 class="fw-bold mb-2">Assigned Classes &amp; Subjects (${assigns.length})</h6>
          <div class="vstack gap-2 mb-3">
            ${assigns.map((a) => `
              <div class="row g-2 align-items-center border rounded p-2 bg-light-subtle">
                <div class="col-sm-5">
                  <select class="form-select form-select-sm et-asg-sec" data-id="${a.id}">
                    ${sections.map((s) => `<option value="${s.id}" data-cls="${s.class_id}" ${Number(s.id) === Number(a.section_id) ? 'selected' : ''}>${esc(s.class_name)} - Sec ${esc(s.name)}</option>`).join('')}
                  </select>
                </div>
                <div class="col-sm-5">
                  <select class="form-select form-select-sm et-asg-sub" data-id="${a.id}">
                    ${subjects.map((sb) => `<option value="${sb.id}" ${Number(sb.id) === Number(a.subject_id) ? 'selected' : ''}>${esc(sb.code)} - ${esc(sb.name)}</option>`).join('')}
                  </select>
                </div>
                <div class="col-sm-2 d-flex gap-1 justify-content-end">
                  <button type="button" class="btn btn-sm btn-outline-primary py-0 px-1 et-asg-save" data-id="${a.id}" title="Save Subject / Class"><i class="bi bi-check-lg"></i></button>
                  <button type="button" class="btn btn-sm btn-outline-danger py-0 px-1 et-asg-del" data-id="${a.id}" title="Remove Assignment"><i class="bi bi-trash"></i></button>
                </div>
              </div>`).join('') || '<p class="small text-muted mb-0">No classes or subjects assigned yet.</p>'}
          </div>
          <div class="border rounded-3 p-3 bg-light">
            <h6 class="fw-semibold small text-primary mb-2"><i class="bi bi-plus-circle me-1"></i>Add Class &amp; Subject to ${esc(t.full_name)}</h6>
            <form id="etAddClassForm" class="row g-2 align-items-end">
              <div class="col-sm-5">
                <label class="form-label small">Class &amp; Section</label>
                <select id="etAddSec" class="form-select form-select-sm">
                  ${sections.map((s) => `<option value="${s.id}" data-cls="${s.class_id}">${esc(s.class_name)} - Sec ${esc(s.name)}</option>`).join('')}
                </select>
              </div>
              <div class="col-sm-5">
                <label class="form-label small">Subject</label>
                <select id="etAddSub" class="form-select form-select-sm">
                  ${subjects.map((sb) => `<option value="${sb.id}">${esc(sb.code)} - ${esc(sb.name)}</option>`).join('')}
                </select>
              </div>
              <div class="col-sm-2"><button type="submit" class="btn btn-primary btn-sm w-100">Add</button></div>
            </form>
          </div>`
        );

        document.getElementById('editTForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          try {
            const pw = document.getElementById('etPass').value;
            await api.put(`/teachers/${t.id}`, {
              fullName: document.getElementById('etName').value.trim(),
              email: document.getElementById('etEmail').value.trim(),
              employeeCode: document.getElementById('etCode').value.trim(),
              phone: document.getElementById('etPhone').value.trim() || null,
              joiningDate: document.getElementById('etJoin').value || null,
              department: document.getElementById('etDept').value.trim(),
              qualification: document.getElementById('etQual').value.trim(),
              ...(pw ? { password: pw } : {}),
            });
            closeModal();
            showToast('Teacher updated');
            load();
          } catch (err) {
            showToast(err.message, 'error');
          }
        });

        document.querySelectorAll('.et-asg-save').forEach((sb) =>
          sb.addEventListener('click', async () => {
            try {
              const aid = sb.dataset.id;
              const secEl = document.querySelector(`.et-asg-sec[data-id="${aid}"]`);
              const subEl = document.querySelector(`.et-asg-sub[data-id="${aid}"]`);
              await api.put(`/teachers/assignments/${aid}`, {
                teacherId: t.id,
                classId: Number(secEl.options[secEl.selectedIndex].dataset.cls),
                sectionId: Number(secEl.value),
                subjectId: Number(subEl.value),
              });
              showToast('Class/subject updated');
              await load();
              await openEditTeacherModal(t.id);
            } catch (err) {
              showToast(err.message, 'error');
            }
          })
        );

        document.querySelectorAll('.et-asg-del').forEach((db) =>
          db.addEventListener('click', async () => {
            try {
              await api.del(`/teachers/assignments/${db.dataset.id}`);
              showToast('Assignment removed');
              await load();
              await openEditTeacherModal(t.id);
            } catch (err) {
              showToast(err.message, 'error');
            }
          })
        );

        document.getElementById('etAddClassForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          try {
            const secEl = document.getElementById('etAddSec');
            await api.post('/teachers/assignments', {
              teacherId: t.id,
              classId: Number(secEl.options[secEl.selectedIndex].dataset.cls),
              sectionId: Number(secEl.value),
              subjectId: Number(document.getElementById('etAddSub').value),
            });
            showToast('Class & subject added to teacher');
            await load();
            await openEditTeacherModal(t.id);
          } catch (err) {
            showToast(err.message, 'error');
          }
        });
      }

      document.querySelectorAll('.edit-t').forEach((b) =>
        b.addEventListener('click', () => openEditTeacherModal(b.dataset.id))
      );

      document.querySelectorAll('.del-t').forEach((b) =>
        b.addEventListener('click', () => {
          openModal(
            'Remove Teacher',
            `<p>Permanently remove <strong>${esc(b.dataset.name)}</strong>?</p><div class="text-end"><button class="btn btn-danger" id="confirmDelT">Remove</button></div>`
          );
          document.getElementById('confirmDelT').addEventListener('click', async () => {
            try {
              await api.del(`/teachers/${b.dataset.id}`);
              closeModal();
              showToast('Teacher removed permanently');
              load();
            } catch (err) {
              showToast(err.message, 'error');
            }
          });
        })
      );

      document.getElementById('btnAddTeacher').addEventListener('click', () => {
        openModal(
          'Add Teacher',
          `<form id="tForm" class="row g-2" autocomplete="off">
            <div class="col-sm-6"><label class="form-label small">Full Name</label><input id="tName" class="form-control form-control-sm" required /></div>
            <div class="col-sm-6"><label class="form-label small">Email</label><input id="tEmail" type="email" class="form-control form-control-sm" autocomplete="off" required /></div>
            <div class="col-sm-4"><label class="form-label small">Employee Code</label><input id="tCode" class="form-control form-control-sm" placeholder="e.g. EMP202699" required /></div>
            <div class="col-sm-4"><label class="form-label small">Phone</label><input id="tPhone" class="form-control form-control-sm" placeholder="Optional" /></div>
            <div class="col-sm-4"><label class="form-label small">Password</label><input id="tPass" type="password" class="form-control form-control-sm" placeholder="Min 6 chars" autocomplete="new-password" minlength="6" /></div>
            <div class="col-sm-6"><label class="form-label small">Department</label><input id="tDept" class="form-control form-control-sm" value="Computer Applications" required /></div>
            <div class="col-sm-6"><label class="form-label small">Qualification</label><input id="tQual" class="form-control form-control-sm" value="M.Tech CSE" required /></div>
            <div class="col-12 text-end mt-2"><button type="submit" class="btn btn-primary btn-sm">Save Teacher</button></div>
          </form>`
        );
        document.getElementById('tForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          try {
            const pw = document.getElementById('tPass').value;
            await api.post('/teachers', {
              fullName: document.getElementById('tName').value.trim(),
              email: document.getElementById('tEmail').value.trim(),
              employeeCode: document.getElementById('tCode').value.trim(),
              phone: document.getElementById('tPhone').value.trim() || null,
              department: document.getElementById('tDept').value.trim(),
              qualification: document.getElementById('tQual').value.trim(),
              joiningDate: new Date().toISOString().slice(0, 10),
              ...(pw ? { password: pw } : {}),
            });
            closeModal();
            showToast('Teacher added');
            load();
          } catch (err) {
            showToast(err.message, 'error');
          }
        });
      });
    }
    load();
  }

  async function renderAdminParents(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    const studentsRes = await api.get('/students?limit=200').catch(() => ({ items: [] }));
    const studentList = studentsRes.items || [];
    let page = 1;
    let search = '';

    async function load() {
      const q = new URLSearchParams({ page, limit: 15, ...(search ? { search } : {}) });
      const res = await api.get(`/parents?${q.toString()}`);
      const rows = res.items || [];
      const pag = res.pagination || {};

      document.getElementById('parentsBody').innerHTML = rows
        .map(
          (p) => `
          <tr>
            <td class="fw-semibold">${esc(p.full_name)}</td>
            <td>${esc(p.email)}</td>
            <td>${esc(p.phone || '-')}</td>
            <td>${esc(p.occupation || '-')}</td>
            <td>${(p.children || []).map((c) => `<span class="badge text-bg-primary me-1 mb-1">${esc(c.full_name)} (${esc(c.relationship)})</span>`).join('') || '<span class="text-muted">None</span>'}</td>
            <td>
              <button class="btn btn-sm btn-outline-primary view-p" data-id="${p.id}" title="View &amp; Link Students"><i class="bi bi-eye"></i></button>
              <button class="btn btn-sm btn-outline-secondary edit-p" data-id="${p.id}" title="Edit Parent"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-sm btn-outline-danger del-p" data-id="${p.id}" data-name="${esc(p.full_name)}" title="Remove Parent"><i class="bi bi-trash"></i></button>
            </td>
          </tr>`
        )
        .join('') || '<tr><td colspan="6" class="text-center text-muted py-4">No parents found</td></tr>';

      document.getElementById('pPagInfo').textContent = `Page ${pag.page || 1} of ${pag.totalPages || 1} (${pag.total || 0} parents)`;
      document.getElementById('prevP').disabled = (pag.page || 1) <= 1;
      document.getElementById('nextP').disabled = (pag.page || 1) >= (pag.totalPages || 1);

      async function showParentProfile(parentId) {
        const p = await api.get(`/parents/${parentId}`);
        openModal(
          `Parent Profile — ${esc(p.full_name)}`,
          `<div class="row g-2 small mb-2">
             <div class="col-sm-6"><strong>Name:</strong> ${esc(p.full_name)}</div>
             <div class="col-sm-6"><strong>Email:</strong> ${esc(p.email)}</div>
             <div class="col-sm-6"><strong>Phone:</strong> ${esc(p.phone || '-')}</div>
             <div class="col-sm-6"><strong>Occupation:</strong> ${esc(p.occupation || '-')}</div>
             ${p.address ? `<div class="col-12"><strong>Address:</strong> ${esc(p.address)}</div>` : ''}
           </div>
           <hr/>
           <h6 class="fw-bold">Linked Students</h6>
           <div class="mb-3">
             ${(p.children || [])
               .map((c) => `<div class="small border rounded p-2 mb-1 bg-light-subtle d-flex justify-content-between align-items-center"><span><strong>${esc(c.full_name)}</strong> (${esc(c.class_name)}-${esc(c.section_name)}, ${esc(c.admission_no)}) — ${esc(c.relationship)}</span><button type="button" class="btn btn-sm btn-outline-danger py-0 px-1 unlink-p-st" data-sid="${c.student_id}" title="Unlink Student"><i class="bi bi-x-lg"></i></button></div>`)
               .join('') || '<p class="small text-muted mb-0">No students linked yet.</p>'}
           </div>
           <div class="border rounded-3 p-3 bg-light">
             <h6 class="fw-semibold small text-primary mb-2"><i class="bi bi-link-45deg me-1"></i>Link Another Student</h6>
             <form id="linkChildForm" class="row g-2">
               <div class="col-sm-6">
                 <select id="lcStudent" class="form-select form-select-sm" required>
                   <option value="">Select Student...</option>
                   ${studentList.map((s) => `<option value="${s.id}">${esc(s.full_name)} (${esc(s.class_name)}-${esc(s.section_name)})</option>`).join('')}
                 </select>
               </div>
               <div class="col-sm-3">
                 <select id="lcRel" class="form-select form-select-sm">
                   <option value="Father">Father</option>
                   <option value="Mother">Mother</option>
                   <option value="Guardian" selected>Guardian</option>
                 </select>
               </div>
               <div class="col-sm-3"><button type="submit" class="btn btn-primary btn-sm w-100">Link</button></div>
             </form>
           </div>`
        );
        document.querySelectorAll('.unlink-p-st').forEach((ub) =>
          ub.addEventListener('click', async () => {
            try {
              await api.del(`/students/${ub.dataset.sid}/guardians/${p.id}`);
              showToast('Student unlinked');
              await showParentProfile(p.id);
              load();
            } catch (err) {
              showToast(err.message, 'error');
            }
          })
        );
        document.getElementById('linkChildForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          try {
            const sid = document.getElementById('lcStudent').value;
            await api.post(`/students/${sid}/guardians`, {
              email: p.email,
              fullName: p.full_name,
              relationship: document.getElementById('lcRel').value,
            });
            showToast('Student linked');
            await showParentProfile(p.id);
            load();
          } catch (err) {
            showToast(err.message, 'error');
          }
        });
      }

      document.querySelectorAll('.view-p').forEach((b) =>
        b.addEventListener('click', () => showParentProfile(b.dataset.id))
      );

      document.querySelectorAll('.edit-p').forEach((b) =>
        b.addEventListener('click', async () => {
          const p = await api.get(`/parents/${b.dataset.id}`);
          openModal(
            `Edit Parent — ${esc(p.full_name)}`,
            `<form id="editPForm" class="row g-2" autocomplete="off">
              <div class="col-sm-6"><label class="form-label small">Full Name</label><input id="epName" class="form-control form-control-sm" value="${esc(p.full_name)}" required /></div>
              <div class="col-sm-6"><label class="form-label small">Email</label><input id="epEmail" type="email" class="form-control form-control-sm" value="${esc(p.email)}" required /></div>
              <div class="col-sm-6"><label class="form-label small">Phone</label><input id="epPhone" class="form-control form-control-sm" value="${esc(p.phone || '')}" /></div>
              <div class="col-sm-6"><label class="form-label small">Occupation</label><input id="epOcc" class="form-control form-control-sm" value="${esc(p.occupation || '')}" /></div>
              <div class="col-12"><label class="form-label small">Address</label><input id="epAddr" class="form-control form-control-sm" value="${esc(p.address || '')}" /></div>
              <div class="col-12"><label class="form-label small">New Password (Optional)</label><input id="epPass" type="password" class="form-control form-control-sm" placeholder="Leave blank to keep current password" autocomplete="new-password" minlength="6" /></div>
              <div class="col-12 text-end mt-3"><button type="submit" class="btn btn-primary btn-sm">Save Changes</button></div>
            </form>`
          );
          document.getElementById('editPForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
              const pw = document.getElementById('epPass').value;
              await api.put(`/parents/${p.id}`, {
                fullName: document.getElementById('epName').value.trim(),
                email: document.getElementById('epEmail').value.trim(),
                phone: document.getElementById('epPhone').value.trim() || null,
                occupation: document.getElementById('epOcc').value.trim() || null,
                address: document.getElementById('epAddr').value.trim() || null,
                ...(pw ? { password: pw } : {}),
              });
              closeModal();
              showToast('Parent updated');
              load();
            } catch (err) {
              showToast(err.message, 'error');
            }
          });
        })
      );

      document.querySelectorAll('.del-p').forEach((b) =>
        b.addEventListener('click', () => {
          openModal(
            'Remove Parent',
            `<p>Permanently remove parent <strong>${esc(b.dataset.name)}</strong>?</p><div class="text-end"><button class="btn btn-danger" id="cfDelP">Remove</button></div>`
          );
          document.getElementById('cfDelP').addEventListener('click', async () => {
            try {
              await api.del(`/parents/${b.dataset.id}`);
              closeModal();
              showToast('Parent removed permanently');
              load();
            } catch (err) {
              showToast(err.message, 'error');
            }
          });
        })
      );
    }

    document.getElementById('pageContent').innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div><h3 class="fw-bold mb-0">Parents &amp; Guardians</h3><p class="small text-secondary mb-0">Add, edit, remove parents and link them to students</p></div>
        <button class="btn btn-primary btn-sm" id="btnNewParent"><i class="bi bi-plus-lg"></i> Add New Parent</button>
      </div>
      <div class="card et-card p-3 bg-white">
        <div class="row g-2 mb-3">
          <div class="col-sm-6"><input id="pSearch" class="form-control form-control-sm" placeholder="Search parent name, email, phone..." /></div>
        </div>
        <div class="table-responsive">
          <table class="table table-hover align-middle small">
            <thead class="table-light"><tr><th>Name</th><th>Email</th><th>Phone</th><th>Occupation</th><th>Linked Children</th><th>Actions</th></tr></thead>
            <tbody id="parentsBody"></tbody>
          </table>
        </div>
        <div class="d-flex justify-content-between align-items-center small text-secondary mt-2">
          <span id="pPagInfo"></span>
          <div class="btn-group btn-group-sm"><button class="btn btn-outline-secondary" id="prevP">Prev</button><button class="btn btn-outline-secondary" id="nextP">Next</button></div>
        </div>
      </div>`;

    document.getElementById('pSearch').addEventListener('input', (e) => { search = e.target.value; page = 1; load(); });
    document.getElementById('prevP').addEventListener('click', () => { page--; load(); });
    document.getElementById('nextP').addEventListener('click', () => { page++; load(); });

    document.getElementById('btnNewParent').addEventListener('click', () => {
      openModal(
        'Add New Parent',
        `<form id="newParentForm" class="row g-2" autocomplete="off">
          <div class="col-sm-6"><label class="form-label small">Full Name</label><input id="npName" class="form-control form-control-sm" required /></div>
          <div class="col-sm-6"><label class="form-label small">Email</label><input id="npEmail" type="email" class="form-control form-control-sm" placeholder="Enter email" autocomplete="off" required /></div>
          <div class="col-sm-6"><label class="form-label small">Password</label><input id="npPass" type="password" class="form-control form-control-sm" placeholder="Min 6 characters" autocomplete="new-password" minlength="6" required /></div>
          <div class="col-sm-6"><label class="form-label small">Phone</label><input id="npPhone" class="form-control form-control-sm" placeholder="Optional" /></div>
          <div class="col-sm-6"><label class="form-label small">Occupation</label><input id="npOcc" class="form-control form-control-sm" placeholder="Optional" /></div>
          <div class="col-sm-6"><label class="form-label small">Address</label><input id="npAddr" class="form-control form-control-sm" placeholder="Optional" /></div>
          <div class="col-sm-8"><label class="form-label small">Link Student (Optional)</label>
            <select id="npStudent" class="form-select form-select-sm">
              <option value="">-- None --</option>
              ${studentList.map((s) => `<option value="${s.id}">${esc(s.full_name)} (${esc(s.class_name)}-${esc(s.section_name)})</option>`).join('')}
            </select>
          </div>
          <div class="col-sm-4"><label class="form-label small">Relationship</label>
            <select id="npRel" class="form-select form-select-sm">
              <option value="Father">Father</option>
              <option value="Mother">Mother</option>
              <option value="Guardian" selected>Guardian</option>
            </select>
          </div>
          <div class="col-12 text-end mt-3"><button type="submit" class="btn btn-primary btn-sm">Add Parent</button></div>
        </form>`
      );
      document.getElementById('newParentForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const sid = document.getElementById('npStudent').value;
          await api.post('/parents', {
            fullName: document.getElementById('npName').value.trim(),
            email: document.getElementById('npEmail').value.trim(),
            password: document.getElementById('npPass').value,
            phone: document.getElementById('npPhone').value.trim() || null,
            occupation: document.getElementById('npOcc').value.trim() || null,
            address: document.getElementById('npAddr').value.trim() || null,
            ...(sid ? { studentId: Number(sid), relationship: document.getElementById('npRel').value } : {}),
          });
          closeModal();
          showToast('Parent added');
          load();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    load();
  }

  async function renderAdminAcademics(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    async function load() {
      const [sessions, classes, sections, subjects] = await Promise.all([
        api.get('/academics/sessions'),
        api.get('/academics/classes'),
        api.get('/academics/sections'),
        api.get('/academics/subjects'),
      ]);
      document.getElementById('pageContent').innerHTML = `
        <h3 class="fw-bold mb-3">Academic Structure</h3>
        <div class="row g-3">
          <div class="col-md-6">
            <div class="card et-card p-3 bg-white">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <h6 class="fw-bold mb-0">Sessions</h6>
                <button class="btn btn-outline-primary btn-sm py-0" id="addSessBtn"><i class="bi bi-plus"></i> Add</button>
              </div>
              ${sessions.map((s) => `<div class="small py-1 border-bottom d-flex justify-content-between align-items-center"><span>${esc(s.name)} (${s.start_date} to ${s.end_date}) ${s.is_current ? '<span class="badge text-bg-success">Current</span>' : ''}</span>${!s.is_current ? `<button class="btn btn-sm btn-outline-success py-0 set-cur-sess" data-id="${s.id}">Set Current</button>` : ''}</div>`).join('')}
            </div>
          </div>
          <div class="col-md-6">
            <div class="card et-card p-3 bg-white">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <h6 class="fw-bold mb-0">Classes</h6>
                <button class="btn btn-outline-primary btn-sm py-0" id="addClsBtn"><i class="bi bi-plus"></i> Add</button>
              </div>
              ${classes.map((c) => `<div class="small py-1 border-bottom d-flex justify-content-between align-items-center"><span>${esc(c.code)} — ${esc(c.name)} (${c.student_count} students)</span><span class="d-flex gap-1"><button class="btn btn-sm btn-outline-secondary py-0 px-1 edit-cls" data-id="${c.id}"><i class="bi bi-pencil"></i></button><button class="btn btn-sm btn-outline-danger py-0 px-1 del-cls" data-id="${c.id}"><i class="bi bi-trash"></i></button></span></div>`).join('')}
            </div>
          </div>
          <div class="col-md-6">
            <div class="card et-card p-3 bg-white">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <h6 class="fw-bold mb-0">Sections</h6>
                <button class="btn btn-outline-primary btn-sm py-0" id="addSecBtn"><i class="bi bi-plus"></i> Add</button>
              </div>
              ${sections.map((s) => `<div class="small py-1 border-bottom d-flex justify-content-between align-items-center"><span>${esc(s.class_name)} — Sec ${esc(s.name)} (Cap: ${s.capacity})</span><button class="btn btn-sm btn-outline-danger py-0 px-1 del-sec" data-id="${s.id}"><i class="bi bi-trash"></i></button></div>`).join('')}
            </div>
          </div>
          <div class="col-md-6">
            <div class="card et-card p-3 bg-white">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <h6 class="fw-bold mb-0">Subjects</h6>
                <button class="btn btn-outline-primary btn-sm py-0" id="addSubBtn"><i class="bi bi-plus"></i> Add</button>
              </div>
              ${subjects.map((s) => `<div class="small py-1 border-bottom d-flex justify-content-between align-items-center"><span>${esc(s.code)} — ${esc(s.name)} (${s.credits} cr)</span><span class="d-flex gap-1"><button class="btn btn-sm btn-outline-secondary py-0 px-1 edit-sub" data-id="${s.id}"><i class="bi bi-pencil"></i></button><button class="btn btn-sm btn-outline-danger py-0 px-1 del-sub" data-id="${s.id}"><i class="bi bi-trash"></i></button></span></div>`).join('')}
            </div>
          </div>
        </div>`;

      document.querySelectorAll('.set-cur-sess').forEach((b) =>
        b.addEventListener('click', async () => {
          await api.patch(`/academics/sessions/${b.dataset.id}/current`, {});
          showToast('Current session updated');
          load();
        })
      );
      document.getElementById('addSessBtn').addEventListener('click', () => {
        openModal('Add Academic Session', `<form id="sessForm" class="row g-2"><div class="col-12"><input id="snName" class="form-control form-control-sm" placeholder="e.g. 2026-2027" required /></div><div class="col-6"><label class="small">Start</label><input id="snSt" type="date" class="form-control form-control-sm" required /></div><div class="col-6"><label class="small">End</label><input id="snEn" type="date" class="form-control form-control-sm" required /></div><div class="col-12 text-end"><button class="btn btn-primary btn-sm">Save</button></div></form>`);
        document.getElementById('sessForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          try {
            await api.post('/academics/sessions', { name: document.getElementById('snName').value, startDate: document.getElementById('snSt').value, endDate: document.getElementById('snEn').value });
            closeModal(); showToast('Session added'); load();
          } catch (err) { showToast(err.message, 'error'); }
        });
      });

      document.getElementById('addClsBtn').addEventListener('click', () => {
        openModal('Add Class', `<form id="clsForm" class="vstack gap-2"><select id="clSess" class="form-select form-select-sm">${sessions.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select><input id="clName" class="form-control form-control-sm" placeholder="Class Name" required /><input id="clCode" class="form-control form-control-sm" placeholder="Code (e.g. MCA-S5)" required /><button class="btn btn-primary btn-sm">Save</button></form>`);
        document.getElementById('clsForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          try {
            await api.post('/academics/classes', { sessionId: Number(document.getElementById('clSess').value), name: document.getElementById('clName').value, code: document.getElementById('clCode').value });
            closeModal(); showToast('Class added'); load();
          } catch (err) { showToast(err.message, 'error'); }
        });
      });
      document.querySelectorAll('.edit-cls').forEach((b) =>
        b.addEventListener('click', () => {
          const c = classes.find((x) => String(x.id) === String(b.dataset.id));
          openModal('Edit Class', `<form id="eClsForm" class="vstack gap-2"><input id="eclName" class="form-control form-control-sm" value="${esc(c.name)}" required /><input id="eclCode" class="form-control form-control-sm" value="${esc(c.code)}" required /><button class="btn btn-primary btn-sm">Save</button></form>`);
          document.getElementById('eClsForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
              await api.put(`/academics/classes/${c.id}`, { name: document.getElementById('eclName').value, code: document.getElementById('eclCode').value });
              closeModal(); showToast('Class updated'); load();
            } catch (err) { showToast(err.message, 'error'); }
          });
        })
      );
      document.querySelectorAll('.del-cls').forEach((b) => b.addEventListener('click', async () => { await api.del(`/academics/classes/${b.dataset.id}`); showToast('Class removed'); load(); }));

      document.getElementById('addSecBtn').addEventListener('click', () => {
        openModal('Add Section', `<form id="secForm" class="vstack gap-2"><select id="scCls" class="form-select form-select-sm">${classes.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select><input id="scName" class="form-control form-control-sm" placeholder="Section Name (e.g. C)" required /><input id="scCap" type="number" class="form-control form-control-sm" value="40" min="1" required /><button class="btn btn-primary btn-sm">Save</button></form>`);
        document.getElementById('secForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          try {
            await api.post('/academics/sections', { classId: Number(document.getElementById('scCls').value), name: document.getElementById('scName').value, capacity: Number(document.getElementById('scCap').value) });
            closeModal(); showToast('Section added'); load();
          } catch (err) { showToast(err.message, 'error'); }
        });
      });
      document.querySelectorAll('.del-sec').forEach((b) => b.addEventListener('click', async () => { await api.del(`/academics/sections/${b.dataset.id}`); showToast('Section removed'); load(); }));

      document.getElementById('addSubBtn').addEventListener('click', () => {
        openModal('Add Subject', `<form id="subForm" class="vstack gap-2"><input id="sbCode" class="form-control form-control-sm" placeholder="Code (e.g. MCA401)" required /><input id="sbName" class="form-control form-control-sm" placeholder="Subject Name" required /><input id="sbCr" type="number" class="form-control form-control-sm" value="4" min="1" required /><button class="btn btn-primary btn-sm">Save</button></form>`);
        document.getElementById('subForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          try {
            await api.post('/academics/subjects', { code: document.getElementById('sbCode').value, name: document.getElementById('sbName').value, credits: Number(document.getElementById('sbCr').value) });
            closeModal(); showToast('Subject added'); load();
          } catch (err) { showToast(err.message, 'error'); }
        });
      });
      document.querySelectorAll('.edit-sub').forEach((b) =>
        b.addEventListener('click', () => {
          const s = subjects.find((x) => String(x.id) === String(b.dataset.id));
          openModal('Edit Subject', `<form id="eSubForm" class="vstack gap-2"><input id="esbCode" class="form-control form-control-sm" value="${esc(s.code)}" required /><input id="esbName" class="form-control form-control-sm" value="${esc(s.name)}" required /><input id="esbCr" type="number" class="form-control form-control-sm" value="${s.credits}" min="1" required /><button class="btn btn-primary btn-sm">Save</button></form>`);
          document.getElementById('eSubForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
              await api.put(`/academics/subjects/${s.id}`, { code: document.getElementById('esbCode').value, name: document.getElementById('esbName').value, credits: Number(document.getElementById('esbCr').value) });
              closeModal(); showToast('Subject updated'); load();
            } catch (err) { showToast(err.message, 'error'); }
          });
        })
      );
      document.querySelectorAll('.del-sub').forEach((b) => b.addEventListener('click', async () => { await api.del(`/academics/subjects/${b.dataset.id}`); showToast('Subject removed'); load(); }));
    }
    load();
  }

  async function renderAdminTeacherAssignments(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    const [sections, subjects, teachersRes] = await Promise.all([
      api.get('/academics/sections'),
      api.get('/academics/subjects'),
      api.get('/teachers?limit=100'),
    ]);
    const teachers = teachersRes.items || [];

    async function load() {
      const list = await api.get('/teachers/assignments');
      document.getElementById('pageContent').innerHTML = `
        <h3 class="fw-bold mb-3">Teacher Assignments</h3>
        <div class="card et-card p-3 bg-white mb-3">
          <form id="taForm" class="row g-2 align-items-end">
            <div class="col-md-4"><label class="form-label small">Teacher</label><select id="taTea" class="form-select form-select-sm">${teachers.map((t) => `<option value="${t.id}">${esc(t.full_name)}</option>`).join('')}</select></div>
            <div class="col-md-3"><label class="form-label small">Class &amp; Section</label><select id="taSec" class="form-select form-select-sm">${sections.map((s) => `<option value="${s.id}" data-cls="${s.class_id}">${esc(s.class_name)} - ${esc(s.name)}</option>`).join('')}</select></div>
            <div class="col-md-3"><label class="form-label small">Subject</label><select id="taSub" class="form-select form-select-sm">${subjects.map((s) => `<option value="${s.id}">${esc(s.code)} - ${esc(s.name)}</option>`).join('')}</select></div>
            <div class="col-md-2"><button type="submit" class="btn btn-primary btn-sm w-100">Assign</button></div>
          </form>
        </div>
        <div class="card et-card p-3 bg-white">
          <div class="table-responsive">
            <table class="table table-hover small align-middle">
              <thead class="table-light"><tr><th>Teacher</th><th>Class</th><th>Section</th><th>Subject</th><th>Students</th><th>Action</th></tr></thead>
              <tbody>${list.map((a) => `<tr><td class="fw-semibold">${esc(a.teacher_name)}</td><td>${esc(a.class_name)}</td><td>${esc(a.section_name)}</td><td>${esc(a.subject_code)} - ${esc(a.subject_name)}</td><td>${a.student_count}</td><td class="text-nowrap"><button class="btn btn-sm btn-outline-secondary edit-ta me-1" data-id="${a.id}" title="Edit Assignment"><i class="bi bi-pencil"></i></button><button class="btn btn-sm btn-outline-danger del-ta" data-id="${a.id}" title="Remove"><i class="bi bi-trash"></i></button></td></tr>`).join('')}</tbody>
            </table>
          </div>
        </div>`;

      document.querySelectorAll('.edit-ta').forEach((b) =>
        b.addEventListener('click', () => {
          const a = list.find((x) => String(x.id) === String(b.dataset.id));
          if (!a) return;
          openModal(
            'Edit Teacher Assignment',
            `<form id="editTaForm" class="vstack gap-2">
              <div><label class="form-label small">Teacher</label><select id="etaTea" class="form-select form-select-sm">${teachers.map((t) => `<option value="${t.id}" ${Number(t.id) === Number(a.teacher_id) ? 'selected' : ''}>${esc(t.full_name)}</option>`).join('')}</select></div>
              <div><label class="form-label small">Class &amp; Section</label><select id="etaSec" class="form-select form-select-sm">${sections.map((s) => `<option value="${s.id}" data-cls="${s.class_id}" ${Number(s.id) === Number(a.section_id) ? 'selected' : ''}>${esc(s.class_name)} - ${esc(s.name)}</option>`).join('')}</select></div>
              <div><label class="form-label small">Subject</label><select id="etaSub" class="form-select form-select-sm">${subjects.map((s) => `<option value="${s.id}" ${Number(s.id) === Number(a.subject_id) ? 'selected' : ''}>${esc(s.code)} - ${esc(s.name)}</option>`).join('')}</select></div>
              <div class="text-end mt-2"><button type="submit" class="btn btn-primary btn-sm">Save Changes</button></div>
            </form>`
          );
          document.getElementById('editTaForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
              const secEl = document.getElementById('etaSec');
              await api.put(`/teachers/assignments/${a.id}`, {
                teacherId: Number(document.getElementById('etaTea').value),
                classId: Number(secEl.options[secEl.selectedIndex].dataset.cls),
                sectionId: Number(secEl.value),
                subjectId: Number(document.getElementById('etaSub').value),
              });
              closeModal(); showToast('Assignment updated'); load();
            } catch (err) { showToast(err.message, 'error'); }
          });
        })
      );

      document.getElementById('taForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const secEl = document.getElementById('taSec');
          await api.post('/teachers/assignments', {
            teacherId: Number(document.getElementById('taTea').value),
            classId: Number(secEl.options[secEl.selectedIndex].dataset.cls),
            sectionId: Number(secEl.value),
            subjectId: Number(document.getElementById('taSub').value),
          });
          showToast('Teacher assigned');
          load();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
      document.querySelectorAll('.del-ta').forEach((b) =>
        b.addEventListener('click', async () => {
          await api.del(`/teachers/assignments/${b.dataset.id}`);
          showToast('Assignment removed');
          load();
        })
      );
    }
    load();
  }

  async function renderAdminTimetable(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    const [sections, subjects, teachersRes] = await Promise.all([
      api.get('/academics/sections'),
      api.get('/academics/subjects'),
      api.get('/teachers?limit=100'),
    ]);
    const teachers = teachersRes.items || [];
    let secId = sections[0] ? String(sections[0].id) : '';

    async function loadSlots() {
      const slots = await api.get(`/timetable${secId ? `?sectionId=${secId}` : ''}`);
      document.getElementById('ttWrap').innerHTML = renderTimetableMatrix(slots, 'admin', true);
      document.querySelectorAll('.del-slot').forEach((b) =>
        b.addEventListener('click', async () => {
          await api.del(`/timetable/${b.dataset.id}`);
          showToast('Slot removed');
          loadSlots();
        })
      );
    }

    document.getElementById('pageContent').innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div><h3 class="fw-bold mb-0">Timetable Builder</h3><p class="small text-secondary mb-0">Clash-free weekly schedule</p></div>
        <select id="ttSecFilter" class="form-select form-select-sm" style="max-width:240px">${sections.map((s) => `<option value="${s.id}">${esc(s.class_name)} - Sec ${esc(s.name)}</option>`).join('')}</select>
      </div>
      <div class="card et-card p-3 bg-white mb-3">
        <form id="ttForm" class="row g-2 align-items-end">
          <div class="col-6 col-md-2"><label class="form-label small">Section</label><select id="ttSec" class="form-select form-select-sm">${sections.map((s) => `<option value="${s.id}" data-cls="${s.class_id}">${esc(s.class_name)}-${esc(s.name)}</option>`).join('')}</select></div>
          <div class="col-6 col-md-2"><label class="form-label small">Subject</label><select id="ttSub" class="form-select form-select-sm">${subjects.map((s) => `<option value="${s.id}">${esc(s.code)}</option>`).join('')}</select></div>
          <div class="col-6 col-md-2"><label class="form-label small">Teacher</label><select id="ttTea" class="form-select form-select-sm">${teachers.map((t) => `<option value="${t.id}">${esc(t.full_name)}</option>`).join('')}</select></div>
          <div class="col-6 col-md-2"><label class="form-label small">Day</label><select id="ttDay" class="form-select form-select-sm">${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((d) => `<option>${d}</option>`).join('')}</select></div>
          <div class="col-4 col-md-1"><label class="form-label small">Period</label><input id="ttPer" type="number" min="1" max="10" value="1" class="form-control form-control-sm" /></div>
          <div class="col-4 col-md-1"><label class="form-label small">Start</label><input id="ttSt" type="time" value="09:00" class="form-control form-control-sm" /></div>
          <div class="col-4 col-md-1"><label class="form-label small">End</label><input id="ttEn" type="time" value="09:55" class="form-control form-control-sm" /></div>
          <div class="col-12 col-md-1"><button type="submit" class="btn btn-primary btn-sm w-100">Add</button></div>
        </form>
      </div>
      <div id="ttWrap"></div>`;

    document.getElementById('ttSecFilter').addEventListener('change', (e) => { secId = e.target.value; loadSlots(); });
    document.getElementById('ttForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const sel = document.getElementById('ttSec');
      const clsId = sel.options[sel.selectedIndex].dataset.cls;
      try {
        await api.post('/timetable', {
          classId: Number(clsId),
          sectionId: Number(sel.value),
          subjectId: Number(document.getElementById('ttSub').value),
          teacherId: Number(document.getElementById('ttTea').value),
          dayOfWeek: document.getElementById('ttDay').value,
          periodNumber: Number(document.getElementById('ttPer').value),
          startTime: document.getElementById('ttSt').value,
          endTime: document.getElementById('ttEn').value,
        });
        showToast('Slot added');
        loadSlots();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
    loadSlots();
  }

  async function renderAdminExams(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    const [sessions, classes, subjects] = await Promise.all([
      api.get('/academics/sessions'),
      api.get('/academics/classes'),
      api.get('/academics/subjects'),
    ]);

    async function load() {
      const exams = await api.get('/exams');
      document.getElementById('pageContent').innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3">
          <div><h3 class="fw-bold mb-0">Examinations</h3><p class="small text-secondary mb-0">Add, edit, or remove exams and subject schedules</p></div>
          <button class="btn btn-primary btn-sm" id="btnAddExam"><i class="bi bi-plus-lg"></i> Add Exam</button>
        </div>
        ${exams.map((ex) => `
          <div class="card et-card p-3 bg-white mb-3">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
              <div>
                <h5 class="fw-bold mb-0">${esc(ex.name)} <span class="badge text-bg-primary ms-1">${esc(ex.exam_type)}</span></h5>
                <small class="text-secondary">${esc(ex.session_name)} | ${ex.start_date} to ${ex.end_date}</small>
              </div>
              <div class="d-flex gap-1">
                <button class="btn btn-sm btn-outline-primary add-ex-sub" data-id="${ex.id}"><i class="bi bi-plus-lg"></i> Add Subject</button>
                <button class="btn btn-sm btn-outline-secondary edit-ex" data-id="${ex.id}" title="Edit Exam"><i class="bi bi-pencil"></i></button>
                <button class="btn btn-sm btn-outline-danger del-ex" data-id="${ex.id}" data-name="${esc(ex.name)}" title="Remove Exam"><i class="bi bi-trash"></i></button>
              </div>
            </div>
            <div class="row g-2">
              ${(ex.subjects || []).map((s) => `
                <div class="col-md-4">
                  <div class="border rounded p-2 small d-flex justify-content-between align-items-start gap-2">
                    <div>
                      <strong>${esc(s.class_name)} — ${esc(s.subject_code)}</strong>
                      <div class="text-secondary">${esc(s.subject_name)}</div>
                      <div class="text-muted">Date: ${esc(s.exam_date)} | Max: ${s.max_marks} | Pass: ${s.pass_marks}</div>
                    </div>
                    <div class="d-flex flex-column gap-1">
                      <button class="btn btn-sm btn-outline-secondary py-0 px-1 edit-es" data-exam="${ex.id}" data-id="${s.id}" title="Edit"><i class="bi bi-pencil"></i></button>
                      <button class="btn btn-sm btn-outline-danger py-0 px-1 del-es" data-exam="${ex.id}" data-id="${s.id}" title="Remove"><i class="bi bi-trash"></i></button>
                    </div>
                  </div>
                </div>`).join('') || '<div class="col-12 small text-muted">No subjects scheduled yet.</div>'}
            </div>
          </div>`).join('') || '<div class="card et-card p-4 bg-white text-center text-muted">No exams found.</div>'}`;

      document.getElementById('btnAddExam').addEventListener('click', () => {
        openModal(
          'Create Examination',
          `<form id="exForm" class="row g-2">
            <div class="col-12"><label class="form-label small">Exam Name</label><input id="exName" class="form-control form-control-sm" placeholder="e.g. End Semester Exam" required /></div>
            <div class="col-sm-6"><label class="form-label small">Session</label><select id="exSess" class="form-select form-select-sm">${sessions.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></div>
            <div class="col-sm-6"><label class="form-label small">Type</label><select id="exType" class="form-select form-select-sm"><option value="unit_test">unit_test</option><option value="mid_term">mid_term</option><option value="final">final</option><option value="practical">practical</option></select></div>
            <div class="col-sm-6"><label class="form-label small">Start Date</label><input id="exStart" type="date" class="form-control form-control-sm" required /></div>
            <div class="col-sm-6"><label class="form-label small">End Date</label><input id="exEnd" type="date" class="form-control form-control-sm" required /></div>
            <div class="col-12 text-end mt-2"><button type="submit" class="btn btn-primary btn-sm">Create Exam</button></div>
          </form>`
        );
        document.getElementById('exForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          try {
            await api.post('/exams', {
              sessionId: Number(document.getElementById('exSess').value),
              name: document.getElementById('exName').value.trim(),
              examType: document.getElementById('exType').value,
              startDate: document.getElementById('exStart').value,
              endDate: document.getElementById('exEnd').value,
            });
            closeModal(); showToast('Exam created'); load();
          } catch (err) { showToast(err.message, 'error'); }
        });
      });

      document.querySelectorAll('.edit-ex').forEach((b) =>
        b.addEventListener('click', () => {
          const ex = exams.find((x) => String(x.id) === String(b.dataset.id));
          openModal(
            `Edit Exam — ${esc(ex.name)}`,
            `<form id="editExForm" class="row g-2">
              <div class="col-12"><label class="form-label small">Exam Name</label><input id="eexName" class="form-control form-control-sm" value="${esc(ex.name)}" required /></div>
              <div class="col-sm-6"><label class="form-label small">Session</label><select id="eexSess" class="form-select form-select-sm">${sessions.map((s) => `<option value="${s.id}" ${Number(s.id) === Number(ex.session_id) ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></div>
              <div class="col-sm-6"><label class="form-label small">Type</label><select id="eexType" class="form-select form-select-sm">${['unit_test', 'mid_term', 'final', 'practical'].map((t) => `<option ${ex.exam_type === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
              <div class="col-sm-6"><label class="form-label small">Start Date</label><input id="eexStart" type="date" class="form-control form-control-sm" value="${esc(ex.start_date)}" required /></div>
              <div class="col-sm-6"><label class="form-label small">End Date</label><input id="eexEnd" type="date" class="form-control form-control-sm" value="${esc(ex.end_date)}" required /></div>
              <div class="col-12 text-end mt-2"><button type="submit" class="btn btn-primary btn-sm">Save Changes</button></div>
            </form>`
          );
          document.getElementById('editExForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
              await api.put(`/exams/${ex.id}`, {
                sessionId: Number(document.getElementById('eexSess').value),
                name: document.getElementById('eexName').value.trim(),
                examType: document.getElementById('eexType').value,
                startDate: document.getElementById('eexStart').value,
                endDate: document.getElementById('eexEnd').value,
              });
              closeModal(); showToast('Exam updated'); load();
            } catch (err) { showToast(err.message, 'error'); }
          });
        })
      );

      document.querySelectorAll('.del-ex').forEach((b) =>
        b.addEventListener('click', () => {
          openModal('Remove Exam', `<p>Permanently remove <strong>${esc(b.dataset.name)}</strong> and its marks?</p><div class="text-end"><button class="btn btn-danger" id="cfDelEx">Remove</button></div>`);
          document.getElementById('cfDelEx').addEventListener('click', async () => {
            await api.del(`/exams/${b.dataset.id}`);
            closeModal(); showToast('Exam removed'); load();
          });
        })
      );

      document.querySelectorAll('.add-ex-sub').forEach((b) =>
        b.addEventListener('click', () => {
          openModal(
            'Schedule Subject in Exam',
            `<form id="esForm" class="row g-2">
              <div class="col-sm-6"><label class="form-label small">Class</label><select id="esCls" class="form-select form-select-sm">${classes.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div>
              <div class="col-sm-6"><label class="form-label small">Subject</label><select id="esSub" class="form-select form-select-sm">${subjects.map((s) => `<option value="${s.id}">${esc(s.code)} - ${esc(s.name)}</option>`).join('')}</select></div>
              <div class="col-sm-4"><label class="form-label small">Exam Date</label><input id="esDate" type="date" class="form-control form-control-sm" value="${new Date().toISOString().slice(0, 10)}" required /></div>
              <div class="col-sm-4"><label class="form-label small">Max Marks</label><input id="esMax" type="number" class="form-control form-control-sm" value="100" min="1" required /></div>
              <div class="col-sm-4"><label class="form-label small">Pass Marks</label><input id="esPass" type="number" class="form-control form-control-sm" value="40" min="0" required /></div>
              <div class="col-12 text-end mt-2"><button type="submit" class="btn btn-primary btn-sm">Add Subject</button></div>
            </form>`
          );
          document.getElementById('esForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
              await api.post(`/exams/${b.dataset.id}/subjects`, {
                classId: Number(document.getElementById('esCls').value),
                subjectId: Number(document.getElementById('esSub').value),
                examDate: document.getElementById('esDate').value,
                maxMarks: Number(document.getElementById('esMax').value),
                passMarks: Number(document.getElementById('esPass').value),
              });
              closeModal(); showToast('Exam subject scheduled'); load();
            } catch (err) { showToast(err.message, 'error'); }
          });
        })
      );

      document.querySelectorAll('.edit-es').forEach((b) =>
        b.addEventListener('click', () => {
          const ex = exams.find((x) => String(x.id) === String(b.dataset.exam));
          const es = (ex?.subjects || []).find((s) => String(s.id) === String(b.dataset.id));
          if (!es) return;
          openModal(
            `Edit ${esc(es.class_name)} — ${esc(es.subject_code)}`,
            `<form id="editEsForm" class="row g-2">
              <div class="col-sm-4"><label class="form-label small">Exam Date</label><input id="eesDate" type="date" class="form-control form-control-sm" value="${esc(es.exam_date)}" required /></div>
              <div class="col-sm-4"><label class="form-label small">Max Marks</label><input id="eesMax" type="number" class="form-control form-control-sm" value="${es.max_marks}" min="1" required /></div>
              <div class="col-sm-4"><label class="form-label small">Pass Marks</label><input id="eesPass" type="number" class="form-control form-control-sm" value="${es.pass_marks}" min="0" required /></div>
              <div class="col-12 text-end mt-2"><button type="submit" class="btn btn-primary btn-sm">Save</button></div>
            </form>`
          );
          document.getElementById('editEsForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
              await api.put(`/exams/${b.dataset.exam}/subjects/${b.dataset.id}`, {
                examDate: document.getElementById('eesDate').value,
                maxMarks: Number(document.getElementById('eesMax').value),
                passMarks: Number(document.getElementById('eesPass').value),
              });
              closeModal(); showToast('Exam subject updated'); load();
            } catch (err) { showToast(err.message, 'error'); }
          });
        })
      );

      document.querySelectorAll('.del-es').forEach((b) =>
        b.addEventListener('click', async () => {
          await api.del(`/exams/${b.dataset.exam}/subjects/${b.dataset.id}`);
          showToast('Exam subject removed');
          load();
        })
      );
    }
    load();
  }

  async function renderAdminMarks(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    const [exams, classes, sections, subjects] = await Promise.all([
      api.get('/exams'),
      api.get('/academics/classes'),
      api.get('/academics/sections'),
      api.get('/academics/subjects'),
    ]);
    let examId = exams[0] ? String(exams[0].id) : '1';
    let classId = '';
    let tab = 'summary';

    async function loadTab() {
      const wrap = document.getElementById('marksBodyWrap');
      if (!exams.length) {
        wrap.innerHTML = '<div class="card et-card p-4 bg-white text-muted">No exams available.</div>';
        return;
      }
      if (tab === 'summary') {
        const q = classId ? `?classId=${classId}` : '';
        const res = await api.get(`/exams/${examId}/results${q}`);
        const rows = res.results || [];
        wrap.innerHTML = `
          <div class="card et-card p-3 bg-white">
            <div class="table-responsive">
              <table class="table table-hover small align-middle">
                <thead class="table-light"><tr><th>Rank</th><th>Adm No</th><th>Student</th><th>Class</th><th>Marks</th><th>%</th><th>Grade</th><th>Status</th><th>Report Card</th></tr></thead>
                <tbody>${rows.map((r) => `<tr><td>${r.rank ? `#${r.rank}` : '-'}</td><td>${esc(r.admission_no)}</td><td class="fw-semibold">${esc(r.full_name)}</td><td>${esc(r.class_name)}-${esc(r.section_name)}</td><td>${r.totalObtained}/${r.totalMax}</td><td>${r.percentage}%</td><td><span class="badge text-bg-primary">${esc(r.grade)}</span></td><td><span class="badge ${r.result === 'PASS' ? 'text-bg-success' : 'text-bg-danger'}">${esc(r.result)}</span></td><td><button class="btn btn-sm btn-outline-primary dl-rc" data-sid="${r.student_id}"><i class="bi bi-file-earmark-pdf"></i> PDF</button></td></tr>`).join('') || '<tr><td colspan="9" class="text-center text-muted py-4">No results yet</td></tr>'}</tbody>
              </table>
            </div>
          </div>`;
        document.querySelectorAll('.dl-rc').forEach((b) =>
          b.addEventListener('click', () => api.download(`/exams/${examId}/student/${b.dataset.sid}/report-card.pdf`, `report-card-exam-${examId}-student-${b.dataset.sid}.pdf`))
        );
      } else {
        const q = new URLSearchParams({ ...(classId ? { classId } : {}) });
        const entries = await api.get(`/exams/${examId}/marks?${q.toString()}`);
        wrap.innerHTML = `
          <div class="card et-card p-3 bg-white mb-3">
            <h6 class="fw-bold mb-2">Add / Bulk Edit Marks by Section &amp; Subject</h6>
            <div class="row g-2 align-items-end mb-3">
              <div class="col-md-4"><label class="form-label small">Section</label><select id="amSec" class="form-select form-select-sm">${sections.map((s) => `<option value="${s.id}">${esc(s.class_name)} - ${esc(s.name)}</option>`).join('')}</select></div>
              <div class="col-md-4"><label class="form-label small">Subject</label><select id="amSub" class="form-select form-select-sm">${subjects.map((s) => `<option value="${s.id}">${esc(s.code)} - ${esc(s.name)}</option>`).join('')}</select></div>
              <div class="col-md-4"><button id="amLoadSheet" class="btn btn-primary btn-sm">Load Marks Sheet</button></div>
            </div>
            <div id="amSheetArea"></div>
          </div>
          <div class="card et-card p-3 bg-white">
            <h6 class="fw-bold mb-2">Individual Mark Entries (${entries.length})</h6>
            <div class="table-responsive">
              <table class="table table-hover small align-middle">
                <thead class="table-light"><tr><th>Adm No</th><th>Student</th><th>Class</th><th>Subject</th><th>Marks</th><th>Remarks</th><th>Actions</th></tr></thead>
                <tbody>
                  ${entries.map((m) => `
                    <tr>
                      <td>${esc(m.admission_no)}</td>
                      <td class="fw-semibold">${esc(m.student_name)}</td>
                      <td>${esc(m.class_name)}-${esc(m.section_name)}</td>
                      <td>${esc(m.subject_code)}</td>
                      <td><span class="fw-semibold">${m.marks_obtained}</span> / ${m.max_marks}</td>
                      <td>${esc(m.remarks || '-')}</td>
                      <td>
                        <button class="btn btn-sm btn-outline-secondary edit-mk" data-id="${m.id}" title="Edit Mark"><i class="bi bi-pencil"></i></button>
                        <button class="btn btn-sm btn-outline-danger del-mk" data-id="${m.id}" title="Remove Mark"><i class="bi bi-trash"></i></button>
                      </td>
                    </tr>`).join('') || '<tr><td colspan="7" class="text-center text-muted py-4">No mark entries found</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>`;

        document.getElementById('amLoadSheet').addEventListener('click', async () => {
          const secId = document.getElementById('amSec').value;
          const subId = document.getElementById('amSub').value;
          try {
            const sheet = await api.get(`/exams/${examId}/marks-sheet?sectionId=${secId}&subjectId=${subId}`);
            const maxM = sheet.examSubject?.max_marks || 100;
            document.getElementById('amSheetArea').innerHTML = `
              <div class="table-responsive">
                <table class="table table-sm align-middle small">
                  <thead class="table-light"><tr><th>Roll</th><th>Student</th><th>Marks (Max ${maxM})</th><th>Remarks</th></tr></thead>
                  <tbody>${sheet.students.map((st) => `<tr><td>${esc(st.roll_no)}</td><td>${esc(st.full_name)}</td><td><input type="number" min="0" max="${maxM}" step="0.5" class="form-control form-control-sm am-val" data-sid="${st.student_id}" value="${st.marks_obtained ?? ''}" style="max-width:110px" /></td><td><input class="form-control form-control-sm am-rem" data-sid="${st.student_id}" value="${esc(st.remarks || '')}" /></td></tr>`).join('')}</tbody>
                </table>
              </div>
              <button class="btn btn-primary btn-sm" id="amSaveSheet">Save All Marks</button>`;
            document.getElementById('amSaveSheet').addEventListener('click', async () => {
              const marks = [];
              document.querySelectorAll('.am-val').forEach((inp) => {
                if (inp.value !== '') {
                  const rem = document.querySelector(`.am-rem[data-sid="${inp.dataset.sid}"]`)?.value || '';
                  marks.push({ studentId: Number(inp.dataset.sid), marksObtained: Number(inp.value), remarks: rem });
                }
              });
              await api.post(`/exams/${examId}/marks`, { sectionId: Number(secId), subjectId: Number(subId), marks });
              showToast('Marks saved');
              loadTab();
            });
          } catch (err) {
            showToast(err.message, 'error');
          }
        });

        document.querySelectorAll('.edit-mk').forEach((b) =>
          b.addEventListener('click', () => {
            const m = entries.find((x) => String(x.id) === String(b.dataset.id));
            if (!m) return;
            openModal(
              `Edit Mark — ${esc(m.student_name)} (${esc(m.subject_code)})`,
              `<form id="editMkForm" class="vstack gap-2">
                <div><label class="form-label small">Marks Obtained (Max ${m.max_marks})</label><input id="emVal" type="number" min="0" max="${m.max_marks}" step="0.5" class="form-control form-control-sm" value="${m.marks_obtained}" required /></div>
                <div><label class="form-label small">Remarks</label><input id="emRem" class="form-control form-control-sm" value="${esc(m.remarks || '')}" /></div>
                <div class="text-end"><button type="submit" class="btn btn-primary btn-sm">Update Mark</button></div>
              </form>`
            );
            document.getElementById('editMkForm').addEventListener('submit', async (e) => {
              e.preventDefault();
              try {
                await api.put(`/exams/${examId}/marks/${m.id}`, {
                  marksObtained: Number(document.getElementById('emVal').value),
                  remarks: document.getElementById('emRem').value.trim() || null,
                });
                closeModal(); showToast('Mark updated'); loadTab();
              } catch (err) { showToast(err.message, 'error'); }
            });
          })
        );

        document.querySelectorAll('.del-mk').forEach((b) =>
          b.addEventListener('click', async () => {
            await api.del(`/exams/${examId}/marks/${b.dataset.id}`);
            showToast('Mark entry removed');
            loadTab();
          })
        );
      }
    }

    document.getElementById('pageContent').innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div><h3 class="fw-bold mb-0">Marks &amp; Results Overview</h3><p class="small text-secondary mb-0">View rankings or add, edit, and remove student marks</p></div>
        <div class="d-flex flex-wrap gap-2">
          <select id="mkExam" class="form-select form-select-sm" style="max-width:210px">${exams.map((e) => `<option value="${e.id}">${esc(e.name)}</option>`).join('')}</select>
          <select id="mkClass" class="form-select form-select-sm" style="max-width:170px"><option value="">All Classes</option>${classes.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select>
          <button class="btn btn-outline-primary btn-sm" id="btnExpCsv"><i class="bi bi-download"></i> Export CSV</button>
        </div>
      </div>
      <ul class="nav nav-tabs mb-3">
        <li class="nav-item"><button class="nav-link active mk-tab" data-tab="summary">Results Summary</button></li>
        <li class="nav-item"><button class="nav-link mk-tab" data-tab="manage">Add / Edit / Remove Marks</button></li>
      </ul>
      <div id="marksBodyWrap"></div>`;

    document.getElementById('mkExam').addEventListener('change', (e) => { examId = e.target.value; loadTab(); });
    document.getElementById('mkClass').addEventListener('change', (e) => { classId = e.target.value; loadTab(); });
    document.querySelectorAll('.mk-tab').forEach((b) =>
      b.addEventListener('click', () => {
        document.querySelectorAll('.mk-tab').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        tab = b.dataset.tab;
        loadTab();
      })
    );
    document.getElementById('btnExpCsv').addEventListener('click', () => api.download(`/exams/${examId}/results.csv${classId ? `?classId=${classId}` : ''}`, `exam-${examId}-results.csv`));
    loadTab();
  }

  async function renderAdminAnnouncements(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    const classes = await api.get('/academics/classes');
    async function load() {
      const items = await api.get('/announcements?includeExpired=true');
      document.getElementById('pageContent').innerHTML = `
        <h3 class="fw-bold mb-3">Announcements</h3>
        <div class="card et-card p-3 bg-white mb-3">
          <form id="annForm" class="vstack gap-2">
            <div class="row g-2">
              <div class="col-md-5"><input id="annTitle" class="form-control form-control-sm" placeholder="Title" required /></div>
              <div class="col-md-3"><select id="annTarget" class="form-select form-select-sm"><option value="all">All Users</option><option value="role">Specific Role</option><option value="class">Specific Class</option></select></div>
              <div class="col-md-4">
                <select id="annRole" class="form-select form-select-sm d-none"><option value="student">Students</option><option value="teacher">Teachers</option><option value="parent">Parents</option></select>
                <select id="annClass" class="form-select form-select-sm d-none">${classes.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select>
              </div>
            </div>
            <textarea id="annBody" rows="2" class="form-control form-control-sm" placeholder="Announcement message..." required></textarea>
            <div><button type="submit" class="btn btn-primary btn-sm">Publish Notice</button></div>
          </form>
        </div>
        <div class="card et-card p-3 bg-white">
          ${items.map((a) => `
            <div class="border-bottom py-2 d-flex justify-content-between align-items-start gap-2">
              <div>
                <strong>${esc(a.title)}</strong> <span class="badge text-bg-primary">${esc(a.target_type)}${a.target_role ? `: ${esc(a.target_role)}` : ''}${a.target_class_name ? `: ${esc(a.target_class_name)}` : ''}</span>
                <div class="small text-secondary">${esc(a.content)}</div>
              </div>
              <div class="d-flex gap-1">
                <button class="btn btn-sm btn-outline-secondary edit-ann" data-id="${a.id}"><i class="bi bi-pencil"></i></button>
                <button class="btn btn-sm btn-outline-danger del-ann" data-id="${a.id}"><i class="bi bi-trash"></i></button>
              </div>
            </div>`).join('') || '<p class="small text-muted mb-0">No announcements.</p>'}
        </div>`;

      document.getElementById('annTarget').addEventListener('change', (e) => {
        document.getElementById('annRole').classList.toggle('d-none', e.target.value !== 'role');
        document.getElementById('annClass').classList.toggle('d-none', e.target.value !== 'class');
      });

      document.getElementById('annForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const t = document.getElementById('annTarget').value;
        await api.post('/announcements', {
          title: document.getElementById('annTitle').value,
          content: document.getElementById('annBody').value,
          targetType: t,
          targetRole: t === 'role' ? document.getElementById('annRole').value : null,
          targetClassId: t === 'class' ? Number(document.getElementById('annClass').value) : null,
        });
        showToast('Published');
        load();
      });

      document.querySelectorAll('.edit-ann').forEach((b) =>
        b.addEventListener('click', () => {
          const a = items.find((x) => String(x.id) === String(b.dataset.id));
          openModal('Edit Announcement', `<form id="eAnnForm" class="vstack gap-2"><input id="eaTitle" class="form-control form-control-sm" value="${esc(a.title)}" required /><textarea id="eaBody" rows="3" class="form-control form-control-sm" required>${esc(a.content)}</textarea><div class="text-end"><button class="btn btn-primary btn-sm">Save</button></div></form>`);
          document.getElementById('eAnnForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await api.put(`/announcements/${a.id}`, { title: document.getElementById('eaTitle').value, content: document.getElementById('eaBody').value, targetType: a.target_type, targetRole: a.target_role, targetClassId: a.target_class_id });
            closeModal(); showToast('Announcement updated'); load();
          });
        })
      );
      document.querySelectorAll('.del-ann').forEach((b) => b.addEventListener('click', async () => { await api.del(`/announcements/${b.dataset.id}`); showToast('Announcement deleted'); load(); }));
    }
    load();
  }

  async function renderAdminReports(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    const [classes, sections, exams] = await Promise.all([
      api.get('/academics/classes'),
      api.get('/academics/sections'),
      api.get('/exams'),
    ]);
    let tab = 'attendance';

    function buildQuery(extra = {}) {
      const p = new URLSearchParams();
      const cls = document.getElementById('repClass')?.value || '';
      const ex = document.getElementById('repExam')?.value || '';
      const thr = document.getElementById('repThreshold')?.value || '';
      if (cls) p.set('classId', cls);
      if (tab === 'results' && ex) p.set('examId', ex);
      if (tab === 'defaulters' && thr) p.set('threshold', thr);
      Object.entries(extra).forEach(([k, v]) => p.set(k, v));
      const qs = p.toString();
      return qs ? `?${qs}` : '';
    }

    async function openEditAttendanceModal(studentId, studentName) {
      const data = await api.get(`/attendance/student/${studentId}`);
      const recs = data.records || [];
      const sum = data.summary || {};
      openModal(
        `Edit Attendance — ${esc(studentName)}`,
        `<div class="small mb-3 p-2 rounded bg-light border d-flex flex-wrap gap-3">
           <span><strong>Total:</strong> ${sum.totalDays || 0}</span>
           <span><strong>Attended:</strong> ${sum.attendedDays || 0}</span>
           <span><strong>Absent:</strong> ${sum.absentDays || 0}</span>
           <span><strong>%:</strong> <span class="badge ${(sum.percentage || 0) < 75 ? 'text-bg-danger' : 'text-bg-success'}">${sum.percentage || 0}%</span></span>
         </div>
         <form id="repAddAttForm" class="row g-2 align-items-end mb-3 pb-3 border-bottom">
           <div class="col-sm-4"><label class="form-label small">Date</label><input id="raDate" type="date" class="form-control form-control-sm" value="${new Date().toISOString().slice(0, 10)}" required /></div>
           <div class="col-sm-3"><label class="form-label small">Status</label><select id="raStatus" class="form-select form-select-sm"><option value="present">present</option><option value="absent">absent</option><option value="late">late</option><option value="excused">excused</option></select></div>
           <div class="col-sm-3"><label class="form-label small">Remarks</label><input id="raRem" class="form-control form-control-sm" placeholder="Optional" /></div>
           <div class="col-sm-2"><button type="submit" class="btn btn-primary btn-sm w-100">Save</button></div>
         </form>
         <div class="table-responsive" style="max-height:280px">
           <table class="table table-sm align-middle small">
             <thead class="table-light"><tr><th>Date</th><th>Status</th><th>Remarks</th><th>Actions</th></tr></thead>
             <tbody>
               ${recs.map((r) => `
                 <tr>
                   <td>${esc(r.attendance_date)}</td>
                   <td>
                     <select class="form-select form-select-sm ra-row-st" data-id="${r.id}">
                       ${['present', 'absent', 'late', 'excused'].map((s) => `<option value="${s}" ${r.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                     </select>
                   </td>
                   <td><input class="form-control form-control-sm ra-row-rem" data-id="${r.id}" value="${esc(r.remarks || '')}" /></td>
                   <td class="text-nowrap">
                     <button type="button" class="btn btn-sm btn-outline-primary py-0 px-1 ra-upd" data-id="${r.id}" title="Save"><i class="bi bi-check-lg"></i></button>
                     <button type="button" class="btn btn-sm btn-outline-danger py-0 px-1 ra-del" data-id="${r.id}" title="Remove"><i class="bi bi-trash"></i></button>
                   </td>
                 </tr>`).join('') || '<tr><td colspan="4" class="text-center text-muted py-3">No attendance records</td></tr>'}
             </tbody>
           </table>
         </div>`
      );
      document.getElementById('repAddAttForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await api.post(`/attendance/student/${studentId}`, {
            attendanceDate: document.getElementById('raDate').value,
            status: document.getElementById('raStatus').value,
            remarks: document.getElementById('raRem').value.trim() || null,
          });
          showToast('Attendance saved');
          await openEditAttendanceModal(studentId, studentName);
          load();
        } catch (err) { showToast(err.message, 'error'); }
      });
      document.querySelectorAll('.ra-upd').forEach((b) =>
        b.addEventListener('click', async () => {
          try {
            const stVal = document.querySelector(`.ra-row-st[data-id="${b.dataset.id}"]`).value;
            const remVal = document.querySelector(`.ra-row-rem[data-id="${b.dataset.id}"]`).value.trim();
            await api.put(`/attendance/records/${b.dataset.id}`, { status: stVal, remarks: remVal || null });
            showToast('Attendance updated');
            await openEditAttendanceModal(studentId, studentName);
            load();
          } catch (err) { showToast(err.message, 'error'); }
        })
      );
      document.querySelectorAll('.ra-del').forEach((b) =>
        b.addEventListener('click', async () => {
          try {
            await api.del(`/attendance/records/${b.dataset.id}`);
            showToast('Attendance record removed');
            await openEditAttendanceModal(studentId, studentName);
            load();
          } catch (err) { showToast(err.message, 'error'); }
        })
      );
    }

    async function openEditResultMarksModal(examId, studentId, studentName) {
      const allMarks = await api.get(`/exams/${examId}/marks`);
      const stMarks = (allMarks || []).filter((m) => Number(m.student_id) === Number(studentId));
      openModal(
        `Edit Exam Marks — ${esc(studentName)}`,
        `<div class="table-responsive">
           <table class="table table-sm align-middle small">
             <thead class="table-light"><tr><th>Subject</th><th>Marks</th><th>Max</th><th>Remarks</th><th>Actions</th></tr></thead>
             <tbody>
               ${stMarks.map((m) => `
                 <tr>
                   <td class="fw-semibold">${esc(m.subject_code)} - ${esc(m.subject_name)}</td>
                   <td><input type="number" min="0" max="${m.max_marks}" step="0.5" class="form-control form-control-sm rm-val" data-id="${m.id}" value="${m.marks_obtained}" style="max-width:95px" /></td>
                   <td>${m.max_marks}</td>
                   <td><input class="form-control form-control-sm rm-rem" data-id="${m.id}" value="${esc(m.remarks || '')}" /></td>
                   <td class="text-nowrap">
                     <button type="button" class="btn btn-sm btn-outline-primary py-0 px-1 rm-save" data-id="${m.id}" title="Save"><i class="bi bi-check-lg"></i></button>
                     <button type="button" class="btn btn-sm btn-outline-danger py-0 px-1 rm-del" data-id="${m.id}" title="Remove"><i class="bi bi-trash"></i></button>
                   </td>
                 </tr>`).join('') || '<tr><td colspan="5" class="text-center text-muted py-3">No mark entries found</td></tr>'}
             </tbody>
           </table>
         </div>`
      );
      document.querySelectorAll('.rm-save').forEach((b) =>
        b.addEventListener('click', async () => {
          try {
            const val = Number(document.querySelector(`.rm-val[data-id="${b.dataset.id}"]`).value);
            const rem = document.querySelector(`.rm-rem[data-id="${b.dataset.id}"]`).value.trim();
            await api.put(`/exams/${examId}/marks/${b.dataset.id}`, { marksObtained: val, remarks: rem || null });
            showToast('Mark updated');
            await openEditResultMarksModal(examId, studentId, studentName);
            load();
          } catch (err) { showToast(err.message, 'error'); }
        })
      );
      document.querySelectorAll('.rm-del').forEach((b) =>
        b.addEventListener('click', async () => {
          try {
            await api.del(`/exams/${examId}/marks/${b.dataset.id}`);
            showToast('Mark removed');
            await openEditResultMarksModal(examId, studentId, studentName);
            load();
          } catch (err) { showToast(err.message, 'error'); }
        })
      );
    }

    async function load() {
      document.getElementById('repExamWrap').classList.toggle('d-none', tab !== 'results');
      document.getElementById('repThrWrap').classList.toggle('d-none', tab !== 'defaulters');
      document.getElementById('repClassWrap').classList.toggle('d-none', tab === 'teachers');
      const rows = await api.get(`/reports/${tab}${buildQuery()}`);
      if (!rows.length) {
        document.getElementById('repTable').innerHTML = '<p class="text-muted small mb-0">No data</p>';
        return;
      }
      const hiddenCols = new Set(['student_id', 'guardian_id', 'teacher_id']);
      const keys = Object.keys(rows[0]).filter((k) => !hiddenCols.has(k));
      document.getElementById('repTable').innerHTML = `
        <table class="table table-hover small align-middle">
          <thead class="table-light"><tr>${keys.map((k) => `<th>${esc(k)}</th>`).join('')}<th>Edit</th></tr></thead>
          <tbody>
            ${rows.map((r) => `
              <tr>
                ${keys.map((k) => `<td>${esc(r[k] ?? '-')}</td>`).join('')}
                <td class="text-nowrap">
                  <button class="btn btn-sm btn-outline-secondary rep-edit-btn"
                    data-sid="${r.student_id || ''}"
                    data-gid="${r.guardian_id || ''}"
                    data-tid="${r.teacher_id || ''}"
                    data-name="${esc(r.full_name || '')}"
                    title="Edit Record"><i class="bi bi-pencil"></i> Edit</button>
                  ${tab === 'results' && r.student_id ? `<button class="btn btn-sm btn-outline-primary rep-rc-btn ms-1" data-sid="${r.student_id}" title="Report Card PDF"><i class="bi bi-file-earmark-pdf"></i></button>` : ''}
                </td>
              </tr>`).join('')}
          </tbody>
        </table>`;

      document.querySelectorAll('.rep-rc-btn').forEach((b) =>
        b.addEventListener('click', () => {
          const exId = document.getElementById('repExam')?.value || (exams[0]?.id || 1);
          api.download(`/exams/${exId}/student/${b.dataset.sid}/report-card.pdf`, `report-card-exam-${exId}-student-${b.dataset.sid}.pdf`);
        })
      );

      document.querySelectorAll('.rep-edit-btn').forEach((b) =>
        b.addEventListener('click', async () => {
          try {
            if (tab === 'attendance' || tab === 'defaulters') {
              await openEditAttendanceModal(b.dataset.sid, b.dataset.name);
            } else if (tab === 'results') {
              const exId = document.getElementById('repExam')?.value || (exams[0]?.id || 1);
              await openEditResultMarksModal(exId, b.dataset.sid, b.dataset.name);
            } else if (tab === 'students') {
              const st = await api.get(`/students/${b.dataset.sid}`);
              openModal(
                `Edit Student — ${esc(st.full_name)}`,
                `<form id="repEditStForm" class="row g-2" autocomplete="off">
                  <div class="col-sm-6"><label class="form-label small">Full Name</label><input id="resName" class="form-control form-control-sm" value="${esc(st.full_name)}" required /></div>
                  <div class="col-sm-6"><label class="form-label small">Email</label><input id="resEmail" type="email" class="form-control form-control-sm" value="${esc(st.email)}" required /></div>
                  <div class="col-sm-4"><label class="form-label small">Admission No</label><input id="resAdm" class="form-control form-control-sm" value="${esc(st.admission_no)}" required /></div>
                  <div class="col-sm-4"><label class="form-label small">Roll No</label><input id="resRoll" class="form-control form-control-sm" value="${esc(st.roll_no)}" required /></div>
                  <div class="col-sm-4"><label class="form-label small">Phone</label><input id="resPhone" class="form-control form-control-sm" value="${esc(st.phone || '')}" /></div>
                  <div class="col-sm-6"><label class="form-label small">Class</label><select id="resCls" class="form-select form-select-sm">${classes.map((c) => `<option value="${c.id}" ${Number(c.id) === Number(st.class_id) ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
                  <div class="col-sm-6"><label class="form-label small">Section</label><select id="resSec" class="form-select form-select-sm">${sections.map((s) => `<option value="${s.id}" ${Number(s.id) === Number(st.section_id) ? 'selected' : ''}>${esc(s.class_name)} - ${esc(s.name)}</option>`).join('')}</select></div>
                  <div class="col-sm-6"><label class="form-label small">Gender</label><select id="resGen" class="form-select form-select-sm">${['Male', 'Female', 'Other'].map((g) => `<option ${st.gender === g ? 'selected' : ''}>${g}</option>`).join('')}</select></div>
                  <div class="col-sm-6"><label class="form-label small">New Password (Optional)</label><input id="resPass" type="password" class="form-control form-control-sm" placeholder="Leave blank to keep" autocomplete="new-password" minlength="6" /></div>
                  <div class="col-12 text-end mt-2"><button type="submit" class="btn btn-primary btn-sm">Save Changes</button></div>
                </form>`
              );
              document.getElementById('repEditStForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                try {
                  const pw = document.getElementById('resPass').value;
                  await api.put(`/students/${st.id}`, {
                    fullName: document.getElementById('resName').value.trim(),
                    email: document.getElementById('resEmail').value.trim(),
                    admissionNo: document.getElementById('resAdm').value.trim(),
                    rollNo: document.getElementById('resRoll').value.trim(),
                    phone: document.getElementById('resPhone').value.trim() || null,
                    classId: Number(document.getElementById('resCls').value),
                    sectionId: Number(document.getElementById('resSec').value),
                    gender: document.getElementById('resGen').value,
                    ...(pw ? { password: pw } : {}),
                  });
                  closeModal(); showToast('Student updated'); load();
                } catch (err) { showToast(err.message, 'error'); }
              });
            } else if (tab === 'parents') {
              const p = await api.get(`/parents/${b.dataset.gid}`);
              openModal(
                `Edit Parent — ${esc(p.full_name)}`,
                `<form id="repEditPForm" class="row g-2" autocomplete="off">
                  <div class="col-sm-6"><label class="form-label small">Full Name</label><input id="repPName" class="form-control form-control-sm" value="${esc(p.full_name)}" required /></div>
                  <div class="col-sm-6"><label class="form-label small">Email</label><input id="repPEmail" type="email" class="form-control form-control-sm" value="${esc(p.email)}" required /></div>
                  <div class="col-sm-6"><label class="form-label small">Phone</label><input id="repPPhone" class="form-control form-control-sm" value="${esc(p.phone || '')}" /></div>
                  <div class="col-sm-6"><label class="form-label small">Occupation</label><input id="repPOcc" class="form-control form-control-sm" value="${esc(p.occupation || '')}" /></div>
                  <div class="col-12"><label class="form-label small">New Password (Optional)</label><input id="repPPass" type="password" class="form-control form-control-sm" placeholder="Leave blank to keep" autocomplete="new-password" minlength="6" /></div>
                  <div class="col-12 text-end mt-2"><button type="submit" class="btn btn-primary btn-sm">Save Changes</button></div>
                </form>`
              );
              document.getElementById('repEditPForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                try {
                  const pw = document.getElementById('repPPass').value;
                  await api.put(`/parents/${p.id}`, {
                    fullName: document.getElementById('repPName').value.trim(),
                    email: document.getElementById('repPEmail').value.trim(),
                    phone: document.getElementById('repPPhone').value.trim() || null,
                    occupation: document.getElementById('repPOcc').value.trim() || null,
                    ...(pw ? { password: pw } : {}),
                  });
                  closeModal(); showToast('Parent updated'); load();
                } catch (err) { showToast(err.message, 'error'); }
              });
            } else if (tab === 'teachers') {
              const row = rows.find((x) => String(x.teacher_id) === String(b.dataset.tid));
              if (!row) return;
              openModal(
                `Edit Teacher — ${esc(row.full_name)}`,
                `<form id="repEditTForm" class="row g-2" autocomplete="off">
                  <div class="col-sm-6"><label class="form-label small">Full Name</label><input id="repTName" class="form-control form-control-sm" value="${esc(row.full_name)}" required /></div>
                  <div class="col-sm-6"><label class="form-label small">Email</label><input id="repTEmail" type="email" class="form-control form-control-sm" value="${esc(row.email)}" required /></div>
                  <div class="col-sm-4"><label class="form-label small">Employee Code</label><input id="repTCode" class="form-control form-control-sm" value="${esc(row.employee_code)}" required /></div>
                  <div class="col-sm-4"><label class="form-label small">Phone</label><input id="repTPhone" class="form-control form-control-sm" value="${esc(row.phone || '')}" /></div>
                  <div class="col-sm-4"><label class="form-label small">Department</label><input id="repTDept" class="form-control form-control-sm" value="${esc(row.department)}" required /></div>
                  <div class="col-sm-6"><label class="form-label small">Qualification</label><input id="repTQual" class="form-control form-control-sm" value="${esc(row.qualification)}" required /></div>
                  <div class="col-sm-6"><label class="form-label small">New Password (Optional)</label><input id="repTPass" type="password" class="form-control form-control-sm" placeholder="Leave blank to keep" autocomplete="new-password" minlength="6" /></div>
                  <div class="col-12 text-end mt-2"><button type="submit" class="btn btn-primary btn-sm">Save Changes</button></div>
                </form>`
              );
              document.getElementById('repEditTForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                try {
                  const pw = document.getElementById('repTPass').value;
                  await api.put(`/teachers/${row.teacher_id}`, {
                    fullName: document.getElementById('repTName').value.trim(),
                    email: document.getElementById('repTEmail').value.trim(),
                    employeeCode: document.getElementById('repTCode').value.trim(),
                    phone: document.getElementById('repTPhone').value.trim() || null,
                    department: document.getElementById('repTDept').value.trim(),
                    qualification: document.getElementById('repTQual').value.trim(),
                    ...(pw ? { password: pw } : {}),
                  });
                  closeModal(); showToast('Teacher updated'); load();
                } catch (err) { showToast(err.message, 'error'); }
              });
            }
          } catch (err) {
            showToast(err.message, 'error');
          }
        })
      );
    }
    document.getElementById('pageContent').innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div><h3 class="fw-bold mb-0">Academic &amp; Administrative Reports</h3><p class="small text-secondary mb-0">View, edit records, and export CSV/PDF across all reports</p></div>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary btn-sm" id="expCsv"><i class="bi bi-download"></i> Export CSV</button>
          <button class="btn btn-primary btn-sm" id="expPdf"><i class="bi bi-file-earmark-pdf"></i> Export PDF</button>
        </div>
      </div>
      <div class="card et-card p-3 bg-white mb-3">
        <div class="row g-2 align-items-end">
          <div class="col-sm-4" id="repClassWrap"><label class="form-label small">Filter by Class</label><select id="repClass" class="form-select form-select-sm"><option value="">All Classes</option>${classes.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div>
          <div class="col-sm-4 d-none" id="repExamWrap"><label class="form-label small">Exam</label><select id="repExam" class="form-select form-select-sm">${exams.map((e) => `<option value="${e.id}">${esc(e.name)}</option>`).join('')}</select></div>
          <div class="col-sm-4 d-none" id="repThrWrap"><label class="form-label small">Threshold (%)</label><input id="repThreshold" type="number" class="form-control form-control-sm" value="75" min="1" max="100" /></div>
        </div>
      </div>
      <ul class="nav nav-tabs mb-3">
        <li class="nav-item"><button class="nav-link active rep-tab" data-tab="attendance">Attendance</button></li>
        <li class="nav-item"><button class="nav-link rep-tab" data-tab="defaulters">Defaulters (&lt;75%)</button></li>
        <li class="nav-item"><button class="nav-link rep-tab" data-tab="results">Exam Results</button></li>
        <li class="nav-item"><button class="nav-link rep-tab" data-tab="students">Students</button></li>
        <li class="nav-item"><button class="nav-link rep-tab" data-tab="parents">Parents</button></li>
        <li class="nav-item"><button class="nav-link rep-tab" data-tab="teachers">Teachers</button></li>
      </ul>
      <div class="card et-card p-3 bg-white table-responsive" id="repTable"></div>`;

    document.querySelectorAll('.rep-tab').forEach((b) =>
      b.addEventListener('click', () => {
        document.querySelectorAll('.rep-tab').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        tab = b.dataset.tab;
        load();
      })
    );
    document.getElementById('repClass').addEventListener('change', load);
    document.getElementById('repExam').addEventListener('change', load);
    document.getElementById('repThreshold').addEventListener('change', load);
    document.getElementById('expCsv').addEventListener('click', () => api.download(`/reports/${tab}${buildQuery({ format: 'csv' })}`, `${tab}-report.csv`));
    document.getElementById('expPdf').addEventListener('click', () => api.download(`/reports/${tab}${buildQuery({ format: 'pdf' })}`, `${tab}-report.pdf`));
    load();
  }

  async function renderAdminUsers(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    let roleFilter = '';
    let search = '';
    const studentsRes = await api.get('/students?limit=200').catch(() => ({ items: [] }));
    const studentList = studentsRes.items || [];

    async function load() {
      const q = new URLSearchParams({ limit: 50, ...(roleFilter ? { role: roleFilter } : {}), ...(search ? { search } : {}) });
      const res = await api.get(`/users?${q.toString()}`);
      const rows = res.items || [];
      document.getElementById('usersBody').innerHTML = rows
        .map(
          (r) => `
          <tr>
            <td class="fw-semibold">${esc(r.full_name)}</td>
            <td>${esc(r.email)}</td>
            <td><span class="badge text-bg-primary text-uppercase">${esc(r.role)}</span></td>
            <td><span class="badge ${r.is_active ? 'text-bg-success' : 'text-bg-danger'}">${r.is_active ? 'Active' : 'Inactive'}</span></td>
            <td>
              <button class="btn btn-sm btn-outline-secondary edit-u" data-id="${r.id}" title="Edit User"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-sm btn-outline-warning tog-u" data-id="${r.id}" data-active="${r.is_active ? '1' : '0'}" title="${r.is_active ? 'Deactivate' : 'Activate'}"><i class="bi ${r.is_active ? 'bi-pause-circle' : 'bi-play-circle'}"></i></button>
              <button class="btn btn-sm btn-outline-secondary rst-pw" data-id="${r.id}" title="Reset Password"><i class="bi bi-key"></i></button>
              ${Number(r.id) !== Number(state.user.id) ? `<button class="btn btn-sm btn-outline-danger del-u" data-id="${r.id}" data-name="${esc(r.full_name)}" title="Remove User"><i class="bi bi-trash"></i></button>` : ''}
            </td>
          </tr>`
        )
        .join('') || '<tr><td colspan="5" class="text-center text-muted py-4">No users found</td></tr>';

      document.querySelectorAll('.edit-u').forEach((b) =>
        b.addEventListener('click', () => {
          const u = rows.find((x) => String(x.id) === String(b.dataset.id));
          if (!u) return;
          openModal(
            `Edit User — ${esc(u.full_name)}`,
            `<form id="editUForm" class="row g-2" autocomplete="off">
              <div class="col-sm-6"><label class="form-label small">Full Name</label><input id="euName" class="form-control form-control-sm" value="${esc(u.full_name)}" required /></div>
              <div class="col-sm-6"><label class="form-label small">Email</label><input id="euEmail" type="email" class="form-control form-control-sm" value="${esc(u.email)}" required /></div>
              <div class="col-sm-6"><label class="form-label small">Phone</label><input id="euPhone" class="form-control form-control-sm" value="${esc(u.phone || '')}" /></div>
              <div class="col-sm-6"><label class="form-label small">New Password (Optional)</label><input id="euPass" type="password" class="form-control form-control-sm" placeholder="Leave blank to keep" autocomplete="new-password" minlength="6" /></div>
              <div class="col-12 text-end mt-2"><button type="submit" class="btn btn-primary btn-sm">Save Changes</button></div>
            </form>`
          );
          document.getElementById('editUForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
              const pw = document.getElementById('euPass').value;
              await api.put(`/users/${u.id}`, {
                fullName: document.getElementById('euName').value.trim(),
                email: document.getElementById('euEmail').value.trim(),
                phone: document.getElementById('euPhone').value.trim() || null,
                ...(pw ? { password: pw } : {}),
              });
              closeModal(); showToast('User updated'); load();
            } catch (err) { showToast(err.message, 'error'); }
          });
        })
      );
      document.querySelectorAll('.tog-u').forEach((b) =>
        b.addEventListener('click', async () => {
          try {
            const next = b.dataset.active !== '1';
            await api.patch(`/users/${b.dataset.id}/status`, { isActive: next });
            showToast(next ? 'User activated' : 'User deactivated');
            load();
          } catch (err) { showToast(err.message, 'error'); }
        })
      );
      document.querySelectorAll('.rst-pw').forEach((b) =>
        b.addEventListener('click', async () => {
          await api.patch(`/users/${b.dataset.id}/reset-password`, { newPassword: 'Demo@123' });
          showToast('Password reset to Demo@123');
        })
      );
      document.querySelectorAll('.del-u').forEach((b) =>
        b.addEventListener('click', () => {
          openModal('Remove User', `<p>Permanently remove <strong>${esc(b.dataset.name)}</strong>?</p><div class="text-end"><button class="btn btn-danger" id="cfDelU">Remove</button></div>`);
          document.getElementById('cfDelU').addEventListener('click', async () => {
            await api.del(`/users/${b.dataset.id}`);
            closeModal();
            showToast('User removed permanently');
            load();
          });
        })
      );
    }

    function openAddUserModal(defaultRole) {
      openModal(
        defaultRole === 'parent' ? 'Add Parent / Guardian' : 'Add User Account',
        `<form id="addUserForm" class="row g-2" autocomplete="off">
          <div class="col-sm-6"><label class="form-label small">Full Name</label><input id="uName" class="form-control form-control-sm" required /></div>
          <div class="col-sm-6"><label class="form-label small">Email</label><input id="uEmail" type="email" class="form-control form-control-sm" placeholder="Enter email" autocomplete="off" required /></div>
          <div class="col-sm-4"><label class="form-label small">Role</label>
            <select id="uRole" class="form-select form-select-sm">
              <option value="parent" ${defaultRole === 'parent' ? 'selected' : ''}>Parent</option>
              <option value="admin" ${defaultRole === 'admin' ? 'selected' : ''}>Admin</option>
              <option value="teacher" ${defaultRole === 'teacher' ? 'selected' : ''}>Teacher</option>
              <option value="student" ${defaultRole === 'student' ? 'selected' : ''}>Student</option>
            </select>
          </div>
          <div class="col-sm-4"><label class="form-label small">Phone</label><input id="uPhone" class="form-control form-control-sm" placeholder="Optional" /></div>
          <div class="col-sm-4"><label class="form-label small">Password</label><input id="uPass" type="password" class="form-control form-control-sm" placeholder="Min 6 characters" autocomplete="new-password" minlength="6" required /></div>
          <div id="parentExtraFields" class="col-12 row g-2 mt-1 ${defaultRole === 'parent' ? '' : 'd-none'}">
            <div class="col-sm-4"><label class="form-label small">Occupation</label><input id="uOcc" class="form-control form-control-sm" placeholder="Optional" /></div>
            <div class="col-sm-5"><label class="form-label small">Link Student (Optional)</label>
              <select id="uStudent" class="form-select form-select-sm">
                <option value="">-- None --</option>
                ${studentList.map((s) => `<option value="${s.id}">${esc(s.full_name)} (${esc(s.class_name)}-${esc(s.section_name)})</option>`).join('')}
              </select>
            </div>
            <div class="col-sm-3"><label class="form-label small">Relationship</label>
              <select id="uRel" class="form-select form-select-sm">
                <option value="Father">Father</option>
                <option value="Mother">Mother</option>
                <option value="Guardian" selected>Guardian</option>
              </select>
            </div>
          </div>
          <div class="col-12 text-end mt-3"><button type="submit" class="btn btn-primary btn-sm">Create Account</button></div>
        </form>`
      );

      document.getElementById('uRole').addEventListener('change', (e) => {
        document.getElementById('parentExtraFields').classList.toggle('d-none', e.target.value !== 'parent');
      });

      document.getElementById('addUserForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const role = document.getElementById('uRole').value;
          const payload = {
            fullName: document.getElementById('uName').value.trim(),
            email: document.getElementById('uEmail').value.trim(),
            role,
            phone: document.getElementById('uPhone').value.trim() || null,
            password: document.getElementById('uPass').value,
          };
          if (role === 'parent') {
            payload.occupation = document.getElementById('uOcc').value.trim() || null;
            const stId = document.getElementById('uStudent').value;
            if (stId) {
              payload.studentId = Number(stId);
              payload.relationship = document.getElementById('uRel').value;
            }
          }
          await api.post('/users', payload);
          closeModal();
          showToast(role === 'parent' ? 'Parent account created' : 'User account created');
          load();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    }

    document.getElementById('pageContent').innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div><h3 class="fw-bold mb-0">User Accounts</h3><p class="small text-secondary mb-0">Manage accounts, add parents, or reset passwords</p></div>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-primary btn-sm" id="btnAddUser"><i class="bi bi-person-plus"></i> Add User</button>
          <button class="btn btn-primary btn-sm" id="btnAddParent"><i class="bi bi-plus-lg"></i> Add Parent</button>
        </div>
      </div>
      <div class="card et-card p-3 bg-white">
        <div class="row g-2 mb-3">
          <div class="col-sm-6"><input id="uSearch" class="form-control form-control-sm" placeholder="Search name or email..." /></div>
          <div class="col-sm-4">
            <select id="uRoleFilter" class="form-select form-select-sm">
              <option value="">All Roles</option>
              <option value="admin">Admin</option>
              <option value="teacher">Teacher</option>
              <option value="student">Student</option>
              <option value="parent">Parent</option>
            </select>
          </div>
        </div>
        <div class="table-responsive">
          <table class="table table-hover small align-middle">
            <thead class="table-light"><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody id="usersBody"></tbody>
          </table>
        </div>
      </div>`;

    document.getElementById('uSearch').addEventListener('input', (e) => { search = e.target.value; load(); });
    document.getElementById('uRoleFilter').addEventListener('change', (e) => { roleFilter = e.target.value; load(); });
    document.getElementById('btnAddParent').addEventListener('click', () => openAddUserModal('parent'));
    document.getElementById('btnAddUser').addEventListener('click', () => openAddUserModal('admin'));
    load();
  }

  async function renderAdminAuditLogs(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    const res = await api.get('/audit-logs?limit=25');
    document.getElementById('pageContent').innerHTML = `
      <h3 class="fw-bold mb-3">Audit Logs</h3>
      <div class="card et-card p-3 bg-white table-responsive">
        <table class="table table-hover small align-middle">
          <thead class="table-light"><tr><th>Timestamp</th><th>Action</th><th>Actor</th><th>Entity</th><th>IP</th></tr></thead>
          <tbody>${(res.items || []).map((l) => `<tr><td>${esc(l.created_at)}</td><td><span class="badge ${String(l.action).includes('FAILED') ? 'text-bg-danger' : 'text-bg-primary'}">${esc(l.action)}</span></td><td>${esc(l.user_email || 'Anonymous')}</td><td>${esc(l.entity_type)} #${esc(l.entity_id || '')}</td><td>${esc(l.ip_address || '-')}</td></tr>`).join('')}</tbody>
        </table>
      </div>`;
  }

  // --- Teacher Views ---
  async function renderTeacherDashboard(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    const data = await api.get('/dashboard/teacher');
    const k = data.kpis;
    document.getElementById('pageContent').innerHTML = `
      <h3 class="fw-bold mb-1">Faculty Dashboard</h3>
      <p class="small text-secondary mb-4">${esc(data.teacher?.department)} • ${esc(data.teacher?.qualification)}</p>
      <div class="row g-3 mb-4">
        <div class="col-6 col-lg-3"><div class="card et-stat-card et-stat-blue p-3 bg-white"><div class="text-muted small fw-semibold">ASSIGNED SUBJECTS</div><div class="h2 fw-bold mt-1 mb-0">${k.assignedSubjects}</div></div></div>
        <div class="col-6 col-lg-3"><div class="card et-stat-card et-stat-emerald p-3 bg-white"><div class="text-muted small fw-semibold">WEEKLY PERIODS</div><div class="h2 fw-bold mt-1 mb-0">${k.weeklyPeriods}</div></div></div>
        <div class="col-6 col-lg-3"><div class="card et-stat-card et-stat-amber p-3 bg-white"><div class="text-muted small fw-semibold">PENDING GRADING</div><div class="h2 fw-bold mt-1 mb-0">${k.pendingGrading}</div></div></div>
        <div class="col-6 col-lg-3"><div class="card et-stat-card et-stat-blue p-3 bg-white"><div class="text-muted small fw-semibold">CLASS SEATS</div><div class="h2 fw-bold mt-1 mb-0">${k.totalStudents}</div></div></div>
      </div>
      <div class="card et-card p-3 bg-white">
        <h6 class="fw-bold mb-3">Section Attendance (%)</h6>
        <canvas id="tAttChart" height="110"></canvas>
      </div>`;

    activeCharts.push(
      new Chart(document.getElementById('tAttChart'), {
        type: 'bar',
        data: {
          labels: data.sectionAttendance.map((x) => x.sectionName),
          datasets: [{ label: 'Attendance %', data: data.sectionAttendance.map((x) => x.percentage), backgroundColor: '#2563eb' }],
        },
        options: { scales: { y: { min: 0, max: 100 } } },
      })
    );
  }

  async function renderTeacherClasses(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    const list = await api.get('/teachers/assignments');
    document.getElementById('pageContent').innerHTML = `
      <h3 class="fw-bold mb-3">My Assigned Classes</h3>
      <div class="card et-card p-3 bg-white table-responsive">
        <table class="table table-hover small align-middle">
          <thead class="table-light"><tr><th>Class</th><th>Section</th><th>Subject</th><th>Students</th></tr></thead>
          <tbody>${list.map((a) => `<tr><td>${esc(a.class_name)}</td><td>${esc(a.section_name)}</td><td class="fw-semibold">${esc(a.subject_code)} — ${esc(a.subject_name)}</td><td>${a.student_count}</td></tr>`).join('')}</tbody>
        </table>
      </div>`;
  }

  async function renderTeacherAttendance(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    const allocs = await api.get('/teachers/assignments');
    const uniqueSecs = Array.from(new Map(allocs.map((a) => [a.section_id, a])).values());
    let secId = uniqueSecs[0] ? String(uniqueSecs[0].section_id) : '';
    let clsId = uniqueSecs[0] ? String(uniqueSecs[0].class_id) : '';
    let dateStr = new Date().toISOString().slice(0, 10);
    let sheet = [];

    async function loadSheet() {
      if (!secId) return;
      const rows = await api.get(`/attendance/sheet?sectionId=${secId}&date=${dateStr}`);
      sheet = rows.map((r) => ({ ...r, status: r.status || 'present', remarks: r.remarks || '' }));
      renderTable();
    }

    function renderTable() {
      document.getElementById('attBody').innerHTML = sheet
        .map(
          (r, i) => `
        <tr>
          <td>${esc(r.roll_no)}</td>
          <td class="fw-semibold">${esc(r.full_name)}</td>
          <td>
            <select class="form-select form-select-sm att-st" data-idx="${i}">
              ${['present', 'absent', 'late', 'excused'].map((st) => `<option value="${st}" ${r.status === st ? 'selected' : ''}>${st}</option>`).join('')}
            </select>
          </td>
        </tr>`
        )
        .join('');
      document.querySelectorAll('.att-st').forEach((sel) => sel.addEventListener('change', (e) => { sheet[Number(e.target.dataset.idx)].status = e.target.value; }));
    }

    document.getElementById('pageContent').innerHTML = `
      <h3 class="fw-bold mb-3">Attendance Grid</h3>
      <div class="card et-card p-3 bg-white">
        <div class="row g-2 align-items-end mb-3">
          <div class="col-sm-4"><label class="form-label small">Section</label><select id="attSec" class="form-select form-select-sm">${uniqueSecs.map((s) => `<option value="${s.section_id}" data-cls="${s.class_id}">${esc(s.class_name)} - ${esc(s.section_name)}</option>`).join('')}</select></div>
          <div class="col-sm-3"><label class="form-label small">Date</label><input id="attDate" type="date" class="form-control form-control-sm" value="${dateStr}" max="${dateStr}" /></div>
          <div class="col-sm-5 text-sm-end">
            <button class="btn btn-outline-secondary btn-sm" id="markAllP">Mark All Present</button>
            <button class="btn btn-primary btn-sm" id="saveAtt">Save Attendance</button>
          </div>
        </div>
        <div class="table-responsive"><table class="table table-hover small align-middle"><thead class="table-light"><tr><th>Roll</th><th>Student</th><th>Status</th></tr></thead><tbody id="attBody"></tbody></table></div>
      </div>`;

    document.getElementById('attSec').addEventListener('change', (e) => { secId = e.target.value; clsId = e.target.options[e.target.selectedIndex].dataset.cls; loadSheet(); });
    document.getElementById('attDate').addEventListener('change', (e) => { dateStr = e.target.value; loadSheet(); });
    document.getElementById('markAllP').addEventListener('click', () => { sheet.forEach((r) => (r.status = 'present')); renderTable(); });
    document.getElementById('saveAtt').addEventListener('click', async () => {
      try {
        await api.post('/attendance/bulk', {
          classId: Number(clsId),
          sectionId: Number(secId),
          attendanceDate: dateStr,
          records: sheet.map((r) => ({ studentId: r.student_id, status: r.status, remarks: r.remarks })),
        });
        showToast('Attendance saved');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
    loadSheet();
  }

  async function renderTeacherAssignments(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    const allocs = await api.get('/teachers/assignments');

    async function load() {
      const items = await api.get('/assignments');
      document.getElementById('pageContent').innerHTML = `
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div><h3 class="fw-bold mb-0">Assignments &amp; Grading</h3><p class="small text-secondary mb-0">Create, edit assignments and grade student submissions</p></div>
          <button class="btn btn-primary btn-sm" id="btnAddAsg"><i class="bi bi-plus-lg"></i> Add Assignment</button>
        </div>
        <div class="card et-card p-3 bg-white table-responsive">
          <table class="table table-hover small align-middle">
            <thead class="table-light"><tr><th>Title</th><th>Class</th><th>Subject</th><th>Due Date</th><th>Max</th><th>Status Breakdown</th><th>Actions</th></tr></thead>
            <tbody>
              ${items.map((a) => `
                <tr>
                  <td class="fw-semibold">${esc(a.title)}</td>
                  <td>${esc(a.class_name)}-${esc(a.section_name)}</td>
                  <td>${esc(a.subject_code)}</td>
                  <td>${esc(a.due_date)}</td>
                  <td>${a.max_marks}</td>
                  <td>
                    <span class="badge text-bg-success">${a.on_time_count || 0} on time</span>
                    <span class="badge text-bg-warning">${a.late_count || 0} late</span>
                    <span class="badge text-bg-primary">${a.graded_count || 0}/${a.total_students || 0} graded</span>
                  </td>
                  <td class="text-nowrap">
                    <button class="btn btn-sm btn-outline-success grade-asg me-1" data-id="${a.id}" title="Grade Students"><i class="bi bi-check2-square"></i> Grade</button>
                    <button class="btn btn-sm btn-outline-secondary edit-asg me-1" data-id="${a.id}" title="Edit Assignment"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-sm btn-outline-danger del-asg" data-id="${a.id}" data-title="${esc(a.title)}" title="Remove Assignment"><i class="bi bi-trash"></i></button>
                  </td>
                </tr>`).join('') || '<tr><td colspan="7" class="text-center text-muted py-4">No assignments yet</td></tr>'}
            </tbody>
          </table>
        </div>`;

      document.getElementById('btnAddAsg').addEventListener('click', () => {
        if (!allocs.length) {
          showToast('No class/subject assigned to you yet', 'error');
          return;
        }
        openModal(
          'Add Assignment',
          `<form id="addAsgForm" class="row g-2">
            <div class="col-12"><label class="form-label small">Class &amp; Subject</label><select id="naAlloc" class="form-select form-select-sm">${allocs.map((al, i) => `<option value="${i}">${esc(al.class_name)}-${esc(al.section_name)} (${esc(al.subject_code)} - ${esc(al.subject_name)})</option>`).join('')}</select></div>
            <div class="col-12"><label class="form-label small">Title</label><input id="naTitle" class="form-control form-control-sm" required /></div>
            <div class="col-12"><label class="form-label small">Description</label><textarea id="naDesc" rows="3" class="form-control form-control-sm" required></textarea></div>
            <div class="col-sm-6"><label class="form-label small">Due Date</label><input id="naDue" type="date" class="form-control form-control-sm" value="${new Date().toISOString().slice(0, 10)}" required /></div>
            <div class="col-sm-6"><label class="form-label small">Max Marks</label><input id="naMax" type="number" min="1" step="0.5" class="form-control form-control-sm" value="20" required /></div>
            <div class="col-12 text-end mt-2"><button type="submit" class="btn btn-primary btn-sm">Create Assignment</button></div>
          </form>`
        );
        document.getElementById('addAsgForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          try {
            const al = allocs[Number(document.getElementById('naAlloc').value)];
            await api.post('/assignments', {
              classId: al.class_id,
              sectionId: al.section_id,
              subjectId: al.subject_id,
              title: document.getElementById('naTitle').value.trim(),
              description: document.getElementById('naDesc').value.trim(),
              dueDate: document.getElementById('naDue').value,
              maxMarks: Number(document.getElementById('naMax').value),
            });
            closeModal();
            showToast('Assignment created');
            load();
          } catch (err) { showToast(err.message, 'error'); }
        });
      });

      document.querySelectorAll('.edit-asg').forEach((b) =>
        b.addEventListener('click', () => {
          const a = items.find((x) => String(x.id) === String(b.dataset.id));
          if (!a) return;
          const curIdx = allocs.findIndex((al) => Number(al.section_id) === Number(a.section_id) && Number(al.subject_id) === Number(a.subject_id));
          openModal(
            `Edit Assignment — ${esc(a.title)}`,
            `<form id="editAsgForm" class="row g-2">
              <div class="col-12"><label class="form-label small">Class &amp; Subject</label><select id="eaAlloc" class="form-select form-select-sm">${allocs.map((al, i) => `<option value="${i}" ${i === curIdx ? 'selected' : ''}>${esc(al.class_name)}-${esc(al.section_name)} (${esc(al.subject_code)} - ${esc(al.subject_name)})</option>`).join('')}</select></div>
              <div class="col-12"><label class="form-label small">Title</label><input id="eaTitle" class="form-control form-control-sm" value="${esc(a.title)}" required /></div>
              <div class="col-12"><label class="form-label small">Description</label><textarea id="eaDesc" rows="3" class="form-control form-control-sm" required>${esc(a.description || '')}</textarea></div>
              <div class="col-sm-6"><label class="form-label small">Due Date</label><input id="eaDue" type="date" class="form-control form-control-sm" value="${esc(String(a.due_date || '').slice(0, 10))}" required /></div>
              <div class="col-sm-6"><label class="form-label small">Max Marks</label><input id="eaMax" type="number" min="1" step="0.5" class="form-control form-control-sm" value="${a.max_marks}" required /></div>
              <div class="col-12 text-end mt-2"><button type="submit" class="btn btn-primary btn-sm">Save Changes</button></div>
            </form>`
          );
          document.getElementById('editAsgForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
              const al = allocs[Number(document.getElementById('eaAlloc').value)] || { class_id: a.class_id, section_id: a.section_id, subject_id: a.subject_id };
              await api.put(`/assignments/${a.id}`, {
                classId: al.class_id,
                sectionId: al.section_id,
                subjectId: al.subject_id,
                title: document.getElementById('eaTitle').value.trim(),
                description: document.getElementById('eaDesc').value.trim(),
                dueDate: document.getElementById('eaDue').value,
                maxMarks: Number(document.getElementById('eaMax').value),
              });
              closeModal();
              showToast('Assignment updated');
              load();
            } catch (err) { showToast(err.message, 'error'); }
          });
        })
      );

      document.querySelectorAll('.del-asg').forEach((b) =>
        b.addEventListener('click', () => {
          openModal('Remove Assignment', `<p>Remove assignment <strong>${esc(b.dataset.title)}</strong>?</p><div class="text-end"><button class="btn btn-danger" id="cfDelAsg">Remove</button></div>`);
          document.getElementById('cfDelAsg').addEventListener('click', async () => {
            try {
              await api.del(`/assignments/${b.dataset.id}`);
              closeModal();
              showToast('Assignment removed');
              load();
            } catch (err) { showToast(err.message, 'error'); }
          });
        })
      );

      async function openGradeModal(asg, activeFilter = 'all') {
        const subs = await api.get(`/assignments/${asg.id}/submissions`);
        const onTimeCnt = subs.filter((s) => s.submission_status === 'on_time').length;
        const lateCnt = subs.filter((s) => s.submission_status === 'late').length;
        const notSubCnt = subs.filter((s) => s.submission_status === 'not_submitted').length;
        const gradedCnt = subs.filter((s) => s.marks_obtained !== null && s.marks_obtained !== undefined).length;

        const filtered = subs.filter((s) => {
          if (activeFilter === 'on_time') return s.submission_status === 'on_time';
          if (activeFilter === 'late') return s.submission_status === 'late';
          if (activeFilter === 'not_submitted') return s.submission_status === 'not_submitted';
          if (activeFilter === 'graded') return s.marks_obtained !== null && s.marks_obtained !== undefined;
          return true;
        });

        openModal(
          `Grade &amp; Status — ${esc(asg.title)} (Max: ${asg.max_marks})`,
          `<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
             <div class="btn-group btn-group-sm" role="group">
               <button type="button" class="btn ${activeFilter === 'all' ? 'btn-primary' : 'btn-outline-secondary'} gr-flt" data-flt="all">All (${subs.length})</button>
               <button type="button" class="btn ${activeFilter === 'on_time' ? 'btn-primary' : 'btn-outline-secondary'} gr-flt" data-flt="on_time">On Time (${onTimeCnt})</button>
               <button type="button" class="btn ${activeFilter === 'late' ? 'btn-primary' : 'btn-outline-secondary'} gr-flt" data-flt="late">Late (${lateCnt})</button>
               <button type="button" class="btn ${activeFilter === 'not_submitted' ? 'btn-primary' : 'btn-outline-secondary'} gr-flt" data-flt="not_submitted">Pending (${notSubCnt})</button>
               <button type="button" class="btn ${activeFilter === 'graded' ? 'btn-primary' : 'btn-outline-secondary'} gr-flt" data-flt="graded">Graded (${gradedCnt})</button>
             </div>
             <div class="d-flex gap-1">
               <button type="button" class="btn btn-outline-success btn-sm" id="grMarkAllDone"><i class="bi bi-check-all me-1"></i>All On Time</button>
               <button type="button" class="btn btn-primary btn-sm" id="grSaveAll">Save All</button>
             </div>
           </div>
           <div class="table-responsive" style="max-height:400px">
             <table class="table table-sm align-middle small">
               <thead class="table-light"><tr><th>Roll</th><th>Student</th><th>Submission / Work</th><th>Status</th><th>Marks (0-${asg.max_marks})</th><th>Feedback</th><th>Save</th></tr></thead>
               <tbody>
                 ${filtered.map((s) => `
                   <tr>
                     <td>${esc(s.roll_no)}</td>
                     <td class="fw-semibold">${esc(s.student_name)}<div class="text-muted" style="font-size:11px">${esc(s.admission_no)}</div></td>
                     <td>
                       <span class="badge ${s.submission_status === 'on_time' ? 'text-bg-success' : s.submission_status === 'late' ? 'text-bg-warning' : 'text-bg-secondary'}">${esc(s.submission_status)}</span>
                       ${s.has_file && s.submission_file_name ? `<div class="mt-1"><button type="button" class="btn btn-sm btn-outline-primary py-0 px-2 dl-sub-file" data-subid="${s.id}" data-fname="${esc(s.submission_file_name)}"><i class="bi bi-file-earmark-arrow-down me-1"></i>${esc(s.submission_file_name)}</button></div>` : ''}
                       ${s.submission_text ? `<div class="text-secondary mt-1" style="max-width:160px;white-space:normal">${esc(s.submission_text)}</div>` : ''}
                       ${s.submission_link ? `<div><a href="${esc(s.submission_link)}" target="_blank" rel="noopener">Link</a></div>` : ''}
                     </td>
                     <td>
                       <select class="form-select form-select-sm gr-st" data-sid="${s.student_id}" style="min-width:105px">
                         <option value="on_time" ${s.submission_status === 'on_time' ? 'selected' : ''}>on_time</option>
                         <option value="late" ${s.submission_status === 'late' ? 'selected' : ''}>late</option>
                       </select>
                     </td>
                     <td><input type="number" min="0" max="${asg.max_marks}" step="0.5" class="form-control form-control-sm gr-mk" data-sid="${s.student_id}" value="${s.marks_obtained ?? ''}" style="max-width:80px" /></td>
                     <td><input class="form-control form-control-sm gr-fb" data-sid="${s.student_id}" value="${esc(s.feedback || '')}" placeholder="Feedback" /></td>
                     <td><button type="button" class="btn btn-sm btn-primary py-0 px-2 gr-save" data-sid="${s.student_id}" data-subid="${s.id || ''}">Save</button></td>
                   </tr>`).join('') || '<tr><td colspan="7" class="text-center text-muted py-3">No students match this filter</td></tr>'}
               </tbody>
             </table>
           </div>`
        );
        document.querySelectorAll('.gr-flt').forEach((fb) =>
          fb.addEventListener('click', () => openGradeModal(asg, fb.dataset.flt))
        );
        document.querySelectorAll('.dl-sub-file').forEach((fb) =>
          fb.addEventListener('click', () => api.download(`/assignments/submissions/${fb.dataset.subid}/file`, fb.dataset.fname || 'submission'))
        );
        document.getElementById('grMarkAllDone')?.addEventListener('click', () => {
          document.querySelectorAll('.gr-st').forEach((sel) => { sel.value = 'on_time'; });
          showToast('All visible rows set to on_time — click Save All to apply');
        });
        document.getElementById('grSaveAll')?.addEventListener('click', async () => {
          try {
            const records = Array.from(document.querySelectorAll('.gr-st')).map((sel) => {
              const sid = Number(sel.dataset.sid);
              const mkStr = document.querySelector(`.gr-mk[data-sid="${sid}"]`).value;
              const fbStr = document.querySelector(`.gr-fb[data-sid="${sid}"]`).value.trim();
              return {
                studentId: sid,
                submissionStatus: sel.value,
                ...(mkStr !== '' ? { marksObtained: Number(mkStr) } : {}),
                ...(fbStr ? { feedback: fbStr } : {}),
              };
            });
            if (!records.length) return;
            await api.post(`/assignments/${asg.id}/grade`, { records });
            showToast('All student statuses and grades saved');
            await openGradeModal(asg, activeFilter);
            load();
          } catch (err) { showToast(err.message, 'error'); }
        });
        document.querySelectorAll('.gr-save').forEach((gb) =>
          gb.addEventListener('click', async () => {
            try {
              const sid = gb.dataset.sid;
              const subId = gb.dataset.subid;
              const statusVal = document.querySelector(`.gr-st[data-sid="${sid}"]`).value;
              const valStr = document.querySelector(`.gr-mk[data-sid="${sid}"]`).value;
              const payload = {
                submissionStatus: statusVal,
                ...(valStr !== '' ? { marksObtained: Number(valStr) } : {}),
                feedback: document.querySelector(`.gr-fb[data-sid="${sid}"]`).value.trim() || null,
              };
              if (subId) {
                await api.patch(`/assignments/submissions/${subId}/grade`, payload);
              } else {
                await api.post(`/assignments/${asg.id}/grade`, { studentId: Number(sid), ...payload });
              }
              showToast('Student status & grade saved');
              await openGradeModal(asg, activeFilter);
              load();
            } catch (err) { showToast(err.message, 'error'); }
          })
        );
      }

      document.querySelectorAll('.grade-asg').forEach((b) =>
        b.addEventListener('click', () => {
          const asg = items.find((x) => String(x.id) === String(b.dataset.id));
          if (asg) openGradeModal(asg);
        })
      );
    }
    load();
  }

  async function renderTeacherMarks(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    const [exams, allocs] = await Promise.all([api.get('/exams'), api.get('/teachers/assignments')]);
    document.getElementById('pageContent').innerHTML = `
      <h3 class="fw-bold mb-3">Marks Entry</h3>
      <div class="card et-card p-3 bg-white">
        <div class="row g-2 mb-3">
          <div class="col-sm-4"><select id="mExam" class="form-select form-select-sm">${exams.map((e) => `<option value="${e.id}">${esc(e.name)}</option>`).join('')}</select></div>
          <div class="col-sm-5"><select id="mAlloc" class="form-select form-select-sm">${allocs.map((a, i) => `<option value="${i}">${esc(a.class_name)}-${esc(a.section_name)} (${esc(a.subject_code)})</option>`).join('')}</select></div>
          <div class="col-sm-3"><button id="loadMarksBtn" class="btn btn-primary btn-sm w-100">Load Sheet</button></div>
        </div>
        <div id="marksArea"></div>
      </div>`;

    async function loadMarks() {
      const exId = document.getElementById('mExam').value;
      const al = allocs[Number(document.getElementById('mAlloc').value)];
      if (!exId || !al) return;
      try {
        const res = await api.get(`/exams/${exId}/marks-sheet?sectionId=${al.section_id}&subjectId=${al.subject_id}`);
        document.getElementById('marksArea').innerHTML = `
          <table class="table table-sm align-middle small"><thead><tr><th>Roll</th><th>Student</th><th>Marks (0-${res.examSubject.max_marks})</th><th>Remarks</th></tr></thead>
          <tbody>${res.students.map((s) => `<tr><td>${esc(s.roll_no)}</td><td>${esc(s.full_name)}</td><td><input type="number" step="0.5" min="0" max="${res.examSubject.max_marks}" class="form-control form-control-sm m-inp" data-sid="${s.student_id}" value="${s.marks_obtained ?? ''}" style="max-width:110px"/></td><td><input class="form-control form-control-sm m-rem" data-sid="${s.student_id}" value="${esc(s.remarks || '')}" placeholder="Optional" /></td></tr>`).join('')}</tbody></table>
          <button class="btn btn-primary btn-sm" id="saveMarksBtn">Save Marks</button>`;
        document.getElementById('saveMarksBtn').addEventListener('click', async () => {
          const marks = Array.from(document.querySelectorAll('.m-inp'))
            .filter((i) => i.value !== '')
            .map((i) => ({
              studentId: Number(i.dataset.sid),
              marksObtained: Number(i.value),
              remarks: document.querySelector(`.m-rem[data-sid="${i.dataset.sid}"]`)?.value.trim() || null,
            }));
          try {
            await api.post(`/exams/${exId}/marks`, { sectionId: al.section_id, subjectId: al.subject_id, marks });
            showToast('Marks saved');
          } catch (err) {
            showToast(err.message, 'error');
          }
        });
      } catch (err) {
        document.getElementById('marksArea').innerHTML = `<div class="alert alert-warning small">${esc(err.message)}</div>`;
      }
    }
    document.getElementById('loadMarksBtn').addEventListener('click', loadMarks);
    loadMarks();
  }

  // --- Student & Parent Portal Views ---
  async function renderPortalDashboard(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    const isParent = state.user.role === 'parent';
    const raw = isParent
      ? await api.get(`/dashboard/parent${state.selectedChildId ? `?studentId=${state.selectedChildId}` : ''}`)
      : await api.get('/dashboard/student');
    const data = isParent ? raw.activeChild : raw;
    if (!data) {
      document.getElementById('pageContent').innerHTML = '<div class="alert alert-warning">No student linked.</div>';
      return;
    }
    const s = data.attendanceSummary;
    document.getElementById('pageContent').innerHTML = `
      <h3 class="fw-bold mb-1">${isParent ? `Parent Dashboard — ${esc(data.student.full_name)}` : 'Student Dashboard'}</h3>
      <p class="small text-secondary mb-4">${esc(data.student.class_name)} - Section ${esc(data.student.section_name)} • Adm No: ${esc(data.student.admission_no)}</p>
      <div class="row g-3 mb-4">
        <div class="col-6 col-lg-3"><div class="card et-stat-card ${s.percentage < 75 ? 'et-stat-red' : 'et-stat-emerald'} p-3 bg-white"><div class="text-muted small fw-semibold">ATTENDANCE</div><div class="h2 fw-bold mt-1 mb-0">${s.percentage}%</div><small class="text-muted">${s.attendedDays}/${s.totalDays} days</small></div></div>
        <div class="col-6 col-lg-3"><div class="card et-stat-card et-stat-amber p-3 bg-white"><div class="text-muted small fw-semibold">PENDING TASKS</div><div class="h2 fw-bold mt-1 mb-0">${data.pendingAssignments.length}</div></div></div>
        <div class="col-6 col-lg-3"><div class="card et-stat-card et-stat-blue p-3 bg-white"><div class="text-muted small fw-semibold">SUBJECTS GRADED</div><div class="h2 fw-bold mt-1 mb-0">${data.subjectMarks.length}</div></div></div>
        <div class="col-6 col-lg-3"><div class="card et-stat-card et-stat-blue p-3 bg-white"><div class="text-muted small fw-semibold">ROLL NUMBER</div><div class="h2 fw-bold mt-1 mb-0">${esc(data.student.roll_no)}</div></div></div>
      </div>
      <div class="row g-4">
        <div class="col-lg-6"><div class="card et-card p-3 bg-white"><h6 class="fw-bold mb-3">Recent Exam Marks</h6><canvas id="stMarksChart" height="160"></canvas></div></div>
        <div class="col-lg-6"><div class="card et-card p-3 bg-white"><h6 class="fw-bold mb-3">Latest Announcements</h6>${data.announcements.map((a) => `<div class="border-bottom py-2"><div class="fw-semibold small">${esc(a.title)}</div><div class="small text-secondary">${esc(a.content)}</div></div>`).join('') || '<p class="small text-muted">None</p>'}</div></div>
      </div>`;

    activeCharts.push(
      new Chart(document.getElementById('stMarksChart'), {
        type: 'bar',
        data: {
          labels: data.subjectMarks.map((x) => x.subjectCode),
          datasets: [{ label: 'Marks', data: data.subjectMarks.map((x) => x.marks), backgroundColor: '#2563eb' }],
        },
        options: { scales: { y: { min: 0, max: 100 } } },
      })
    );
  }

  async function renderPortalAttendance(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    const studentId = state.user.role === 'parent' ? state.selectedChildId : state.user.student?.id;
    let month = '2026-12';
    async function load() {
      const data = await api.get(`/attendance/student/${studentId}?month=${month}`);
      const s = data.summary;
      const [yStr, mStr] = month.split('-');
      const firstDay = new Date(Number(yStr), Number(mStr) - 1, 1).getDay();
      const daysInMonth = new Date(Number(yStr), Number(mStr), 0).getDate();
      const recMap = new Map(data.records.map((r) => [String(r.attendance_date).slice(0, 10), r.status]));
      const cells = [];
      for (let i = 0; i < firstDay; i++) cells.push('<div class="et-cal-cell bg-light"></div>');
      for (let d = 1; d <= daysInMonth; d++) {
        const dt = `${yStr}-${mStr}-${String(d).padStart(2, '0')}`;
        const st = recMap.get(dt);
        cells.push(`<div class="et-cal-cell ${st ? `et-cal-${st}` : ''}"><strong>${d}</strong>${st ? `<span style="font-size:10px">${st}</span>` : ''}</div>`);
      }

      document.getElementById('pageContent').innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h3 class="fw-bold mb-0">Attendance Calendar</h3>
          <input type="month" id="attMonth" class="form-control form-control-sm" value="${month}" style="max-width:160px" />
        </div>
        <div class="row g-3 mb-3">
          <div class="col-6 col-sm-3"><div class="card et-card p-3 bg-white"><small class="text-muted">Percentage</small><div class="h4 fw-bold mb-0">${s.percentage}%</div></div></div>
          <div class="col-6 col-sm-3"><div class="card et-card p-3 bg-white"><small class="text-muted">Present</small><div class="h4 fw-bold mb-0 text-success">${s.presentDays}</div></div></div>
          <div class="col-6 col-sm-3"><div class="card et-card p-3 bg-white"><small class="text-muted">Absent</small><div class="h4 fw-bold mb-0 text-danger">${s.absentDays}</div></div></div>
          <div class="col-6 col-sm-3"><div class="card et-card p-3 bg-white"><small class="text-muted">Late/Excused</small><div class="h4 fw-bold mb-0 text-warning">${s.lateDays + s.excusedDays}</div></div></div>
        </div>
        <div class="card et-card p-3 bg-white">
          <div class="et-cal-grid text-center small fw-semibold text-secondary mb-2"><div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div></div>
          <div class="et-cal-grid">${cells.join('')}</div>
        </div>`;

      document.getElementById('attMonth').addEventListener('change', (e) => { month = e.target.value; load(); });
    }
    load();
  }

  async function renderTimetablePage(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    const q = state.user.role === 'parent' && state.selectedChildId ? `?studentId=${state.selectedChildId}` : '';
    const slots = await api.get(`/timetable${q}`);
    document.getElementById('pageContent').innerHTML = `
      <h3 class="fw-bold mb-3">Weekly Timetable</h3>
      ${renderTimetableMatrix(slots, state.user.role, false)}`;
  }

  async function renderPortalAssignments(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    const isStudent = state.user.role === 'student';
    const items = await api.get(`/assignments${!isStudent && state.selectedChildId ? `?studentId=${state.selectedChildId}` : ''}`);
    document.getElementById('pageContent').innerHTML = `
      <h3 class="fw-bold mb-3">Assignments</h3>
      <div class="row g-3">
        ${items
        .map(
          (a) => {
            const submitted = Boolean(a.my_submission_status);
            return `
          <div class="col-md-6">
            <div class="card et-card p-3 bg-white h-100">
              <div class="d-flex justify-content-between align-items-start mb-1">
                <h6 class="fw-bold mb-0">${esc(a.title)}</h6>
                <span class="badge ${a.my_submission_status === 'on_time' ? 'text-bg-success' : a.my_submission_status === 'late' ? 'text-bg-warning' : 'text-bg-secondary'}">${esc(a.my_submission_status || 'Pending')}</span>
              </div>
              <small class="text-muted mb-2">${esc(a.subject_code)} - ${esc(a.subject_name)} • Due ${esc(a.due_date)}</small>
              <p class="small text-secondary">${esc(a.description)}</p>
              ${a.my_submission_file_name && a.my_submission_id ? `<div class="mb-2"><button type="button" class="btn btn-sm btn-outline-primary py-0 px-2 dl-my-file" data-subid="${a.my_submission_id}" data-fname="${esc(a.my_submission_file_name)}"><i class="bi bi-file-earmark-arrow-down me-1"></i>${esc(a.my_submission_file_name)}</button></div>` : ''}
              ${a.my_feedback ? `<div class="small text-info-emphasis bg-light border rounded p-2 mb-2"><strong>Feedback:</strong> ${esc(a.my_feedback)}</div>` : ''}
              <div class="mt-auto d-flex justify-content-between align-items-center small">
                <span>Max: <strong>${a.max_marks}</strong> ${a.my_marks !== null && a.my_marks !== undefined ? `| Marks: <strong class="text-primary">${a.my_marks}</strong>` : ''}</span>
                ${isStudent
                  ? (submitted
                      ? '<span class="badge text-bg-light border text-success"><i class="bi bi-lock-fill me-1"></i>Submitted</span>'
                      : `<button class="btn btn-primary btn-sm sub-asg" data-id="${a.id}" data-title="${esc(a.title)}"><i class="bi bi-upload me-1"></i>Upload &amp; Submit</button>`)
                  : ''}
              </div>
            </div>
          </div>`;
          }
        )
        .join('') || '<div class="col-12"><div class="card et-card p-4 bg-white text-muted">No assignments found.</div></div>'}
      </div>`;

    document.querySelectorAll('.dl-my-file').forEach((fb) =>
      fb.addEventListener('click', () => api.download(`/assignments/submissions/${fb.dataset.subid}/file`, fb.dataset.fname || 'submission'))
    );

    document.querySelectorAll('.sub-asg').forEach((b) =>
      b.addEventListener('click', () => {
        openModal(
          `Upload & Submit — ${b.dataset.title}`,
          `<form id="subForm" class="vstack gap-2">
            <div>
              <label class="form-label small fw-semibold">Upload File (PDF or Word: .pdf, .doc, .docx)</label>
              <input id="subFile" type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" class="form-control form-control-sm" required />
              <div class="form-text">Once submitted, you cannot re-upload or re-submit this assignment.</div>
            </div>
            <div>
              <label class="form-label small">Notes (Optional)</label>
              <textarea id="subTxt" rows="2" class="form-control form-control-sm" placeholder="Answer / Notes"></textarea>
            </div>
            <div>
              <label class="form-label small">Reference Link (Optional)</label>
              <input id="subLnk" type="url" class="form-control form-control-sm" placeholder="https://..." />
            </div>
            <button type="submit" class="btn btn-primary btn-sm mt-1">Submit Work</button>
          </form>`
        );
        document.getElementById('subForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          try {
            const fileEl = document.getElementById('subFile');
            const file = fileEl.files?.[0];
            if (!file) {
              showToast('Please select a PDF or Word file', 'error');
              return;
            }
            const ext = file.name.split('.').pop().toLowerCase();
            if (!['pdf', 'doc', 'docx'].includes(ext)) {
              showToast('Only PDF or Word (.pdf, .doc, .docx) files are allowed', 'error');
              return;
            }
            const fd = new FormData();
            fd.append('file', file);
            const txt = document.getElementById('subTxt').value.trim();
            const lnk = document.getElementById('subLnk').value.trim();
            if (txt) fd.append('submissionText', txt);
            if (lnk) fd.append('submissionLink', lnk);

            await api.postForm(`/assignments/${b.dataset.id}/submit`, fd);
            closeModal();
            showToast('Assignment submitted');
            renderPortalAssignments(route);
          } catch (err) {
            showToast(err.message, 'error');
          }
        });
      })
    );
  }

  async function renderPortalResults(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    const studentId = state.user.role === 'parent' ? state.selectedChildId : state.user.student?.id;
    const data = await api.get(`/exams/1/student/${studentId}/result`);
    const r = data.result;
    document.getElementById('pageContent').innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div><h3 class="fw-bold mb-0">Examination Results</h3><small class="text-secondary">${esc(data.exam.name)} • ${r.totalObtained}/${r.totalMax} (${r.percentage}%) • Grade: ${esc(r.grade)}</small></div>
        <button class="btn btn-primary btn-sm" id="dlPdf"><i class="bi bi-download"></i> Download Report Card PDF</button>
      </div>
      <div class="card et-card p-3 bg-white table-responsive">
        <table class="table table-hover small align-middle">
          <thead class="table-light"><tr><th>Code</th><th>Subject</th><th>Max</th><th>Pass</th><th>Obtained</th><th>Grade</th><th>Status</th></tr></thead>
          <tbody>${r.subjects.map((s) => `<tr><td>${esc(s.subject_code)}</td><td class="fw-semibold">${esc(s.subject_name)}</td><td>${s.max_marks}</td><td>${s.pass_marks}</td><td>${s.marks_obtained}</td><td><span class="badge text-bg-primary">${esc(s.grade)}</span></td><td><span class="badge ${s.status === 'PASS' ? 'text-bg-success' : 'text-bg-danger'}">${esc(s.status)}</span></td></tr>`).join('')}</tbody>
        </table>
      </div>`;

    document.getElementById('dlPdf').addEventListener('click', () => api.download(`/exams/1/student/${studentId}/report-card.pdf`, `report-card-exam-1.pdf`));
  }

  async function renderPortalAnnouncements(route) {
    renderLayout(route, '<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>');
    const items = await api.get('/announcements');
    document.getElementById('pageContent').innerHTML = `
      <h3 class="fw-bold mb-3">Announcements &amp; Circulars</h3>
      ${items.map((a) => `<div class="card et-card p-3 bg-white mb-2"><div class="fw-bold">${esc(a.title)} <span class="badge text-bg-primary">${esc(a.target_type)}</span></div><div class="small text-secondary mt-1">${esc(a.content)}</div></div>`).join('') || '<p class="text-muted">No announcements</p>'}`;
  }

  // --- Router ---
  const ROUTES = {
    '/profile': renderProfile,
    '/admin/dashboard': renderAdminDashboard,
    '/admin/students': renderAdminStudents,
    '/admin/teachers': renderAdminTeachers,
    '/admin/parents': renderAdminParents,
    '/admin/academics': renderAdminAcademics,
    '/admin/teacher-assignments': renderAdminTeacherAssignments,
    '/admin/timetable': renderAdminTimetable,
    '/admin/exams': renderAdminExams,
    '/admin/marks': renderAdminMarks,
    '/admin/announcements': renderAdminAnnouncements,
    '/admin/reports': renderAdminReports,
    '/admin/users': renderAdminUsers,
    '/admin/audit-logs': renderAdminAuditLogs,
    '/teacher/dashboard': renderTeacherDashboard,
    '/teacher/classes': renderTeacherClasses,
    '/teacher/attendance': renderTeacherAttendance,
    '/teacher/assignments': renderTeacherAssignments,
    '/teacher/marks': renderTeacherMarks,
    '/teacher/timetable': renderTimetablePage,
    '/student/dashboard': renderPortalDashboard,
    '/student/attendance': renderPortalAttendance,
    '/student/timetable': renderTimetablePage,
    '/student/assignments': renderPortalAssignments,
    '/student/results': renderPortalResults,
    '/student/announcements': renderPortalAnnouncements,
    '/parent/dashboard': renderPortalDashboard,
    '/parent/attendance': renderPortalAttendance,
    '/parent/timetable': renderTimetablePage,
    '/parent/assignments': renderPortalAssignments,
    '/parent/results': renderPortalResults,
    '/parent/announcements': renderPortalAnnouncements,
  };

  async function renderRoute() {
    destroyCharts();
    const route = currentRoute();
    if (route === '/login') {
      renderLogin();
      return;
    }
    if (!state.user) {
      await refreshMe();
    }
    if (!state.user) {
      navigate('/login');
      return;
    }
    const handler = ROUTES[route];
    if (!handler) {
      navigate(roleHome(state.user.role));
      return;
    }
    try {
      await handler(route);
    } catch (err) {
      showToast(err.message || 'Failed to load view', 'error');
    }
  }

  window.addEventListener('hashchange', renderRoute);
  window.addEventListener('DOMContentLoaded', async () => {
    if (api.getToken()) await refreshMe();
    renderRoute();
  });
})();
