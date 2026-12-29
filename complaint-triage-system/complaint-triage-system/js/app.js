/* Pure HTML/CSS/JS SPA controller — works directly on GitHub Pages with zero backend. */

(function () {
  "use strict";

  const ML = window.TriageML;
  const Store = window.TriageStore;

  const SAMPLE_COMPLAINTS = [
    {
      label: "Payment Deducted",
      orderId: "ORD-90124",
      subject: "Payment deducted, order not confirmed",
      message: "My payment was deducted, but my order was not confirmed.",
    },
    {
      label: "Damaged Item",
      orderId: "ORD-90218",
      subject: "Broken screen on arrival",
      message: "My tablet arrived damaged on arrival with a cracked screen and bent box.",
    },
    {
      label: "Refund Delay",
      orderId: "ORD-89770",
      subject: "Waiting for delayed refund",
      message: "I returned my order last week and there is a refund delay on my card.",
    },
  ];

  const state = {
    flash: null, // { type: 'success'|'error'|'info', text: string }
    lastTriage: null,
    filters: { department: "", priority: "", status: "" },
  };

  const root = document.getElementById("app-root");
  const navRight = document.getElementById("nav-right");
  const navRole = document.getElementById("nav-role");
  const navEmail = document.getElementById("nav-email");
  const logoutBtn = document.getElementById("logout-btn");
  const brandLink = document.getElementById("brand-link");

  function esc(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function statusClass(status) {
    return "badge-" + String(status || "").toLowerCase().replace(/\s+/g, "-");
  }

  function priorityClass(priority) {
    return "badge-" + String(priority || "").toLowerCase();
  }

  function setFlash(type, text) {
    state.flash = { type, text };
  }

  function renderFlash() {
    if (!state.flash) return "";
    const { type, text } = state.flash;
    state.flash = null;
    const safeType = type === "error" ? "error" : type === "success" ? "success" : "info";
    return `<div class="flash-stack"><div class="alert alert-${safeType}">${esc(text)}</div></div>`;
  }

  function updateNavbar(user) {
    if (!user) {
      navRight.hidden = true;
      return;
    }
    navRight.hidden = false;
    navEmail.textContent = user.email;
    navRole.textContent = user.role === "admin" ? "Support Admin" : "Customer";
    navRole.className = "role-pill " + (user.role === "admin" ? "role-admin" : "role-customer");
  }

  function navigate(hash) {
    if (window.location.hash === hash) {
      render();
    } else {
      window.location.hash = hash;
    }
  }

  function renderLogin() {
    document.title = "Sign In · AI Complaint Triage";
    root.className = "auth-wrapper";
    root.innerHTML = `
      ${renderFlash()}
      <div class="auth-card">
        <h1 class="auth-title">Sign in</h1>
        <p class="auth-subtitle">Access the Customer Portal or Admin Support Dashboard.</p>

        <form id="login-form">
          <div class="form-group">
            <label for="login-email">Email address</label>
            <input class="form-control" type="email" id="login-email" placeholder="you@example.com" required autocomplete="username" />
          </div>

          <div class="form-group">
            <label for="login-password">Password</label>
            <input class="form-control" type="password" id="login-password" placeholder="Enter password" required autocomplete="current-password" />
          </div>

          <button type="submit" class="btn btn-primary btn-full">Sign In</button>
        </form>

        <div class="demo-box">
          <p class="demo-box-title">Demo Accounts (Quick Testing)</p>

          <div class="demo-account">
            <div>
              <strong>Customer Account</strong><br />
              <code>customer@demo.com</code> / <code>1234</code>
            </div>
            <button type="button" class="btn btn-secondary btn-sm fill-btn" data-email="customer@demo.com" data-password="1234">Fill</button>
          </div>

          <div class="demo-account">
            <div>
              <strong>Admin / Support Agent</strong><br />
              <code>admin@demo.com</code> / <code>admin123</code>
            </div>
            <button type="button" class="btn btn-secondary btn-sm fill-btn" data-email="admin@demo.com" data-password="admin123">Fill</button>
          </div>
        </div>

        <p class="auth-footer">
          New customer? <a href="#register">Create an account</a>
        </p>
      </div>
      <p class="subtle-footer">Runs 100% in your browser (HTML, CSS &amp; JavaScript · No server required).</p>
    `;

    root.querySelectorAll(".fill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.getElementById("login-email").value = btn.dataset.email;
        document.getElementById("login-password").value = btn.dataset.password;
      });
    });

    document.getElementById("login-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("login-email").value.trim();
      const password = document.getElementById("login-password").value;
      const user = Store.authenticate(email, password);
      if (!user) {
        setFlash("error", "Invalid email or password. Please try again.");
        renderLogin();
        return;
      }
      setFlash("success", `Welcome back, ${user.name}!`);
      navigate(user.role === "admin" ? "#admin" : "#customer");
    });
  }

  function renderRegister(prefill = { name: "", email: "" }) {
    document.title = "Register · AI Complaint Triage";
    root.className = "auth-wrapper";
    root.innerHTML = `
      ${renderFlash()}
      <div class="auth-card">
        <h1 class="auth-title">Create customer account</h1>
        <p class="auth-subtitle">Register to submit complaints and track support replies.</p>

        <form id="register-form">
          <div class="form-group">
            <label for="reg-name">Full name</label>
            <input class="form-control" type="text" id="reg-name" value="${esc(prefill.name)}" placeholder="Jordan Lee" required />
          </div>

          <div class="form-group">
            <label for="reg-email">Email address</label>
            <input class="form-control" type="email" id="reg-email" value="${esc(prefill.email)}" placeholder="jordan@example.com" required />
          </div>

          <div class="form-group">
            <label for="reg-password">Password</label>
            <input class="form-control" type="password" id="reg-password" placeholder="Minimum 4 characters" minlength="4" required />
          </div>

          <div class="form-group">
            <label for="reg-confirm">Confirm password</label>
            <input class="form-control" type="password" id="reg-confirm" placeholder="Re-enter password" minlength="4" required />
          </div>

          <button type="submit" class="btn btn-primary btn-full">Register &amp; Continue</button>
        </form>

        <p class="auth-footer">
          Already have an account? <a href="#login">Back to login</a>
        </p>
      </div>
    `;

    document.getElementById("register-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("reg-name").value.trim();
      const email = document.getElementById("reg-email").value.trim().toLowerCase();
      const password = document.getElementById("reg-password").value;
      const confirm = document.getElementById("reg-confirm").value;

      if (!name || !email || !password) {
        setFlash("error", "All fields are required to create an account.");
        renderRegister({ name, email });
        return;
      }
      if (password !== confirm) {
        setFlash("error", "Passwords do not match.");
        renderRegister({ name, email });
        return;
      }
      if (password.length < 4) {
        setFlash("error", "Password must be at least 4 characters long.");
        renderRegister({ name, email });
        return;
      }

      const result = Store.registerUser(name, email, password);
      if (result.error) {
        setFlash("error", result.error);
        renderRegister({ name, email });
        return;
      }
      setFlash("success", "Account created successfully! You can now submit complaints.");
      navigate("#customer");
    });
  }

  function renderCustomer(user) {
    document.title = "Customer Portal · AI Complaint Triage";
    root.className = "container";
    const tickets = Store.getTicketsByUser(user.id);
    const last = state.lastTriage;
    state.lastTriage = null;

    const lastCardHtml = last
      ? `
      <div class="card triage-result-card">
        <div class="card-title" style="margin-bottom:0.4rem;">
          <span>Ticket ${esc(last.ticketCode)} Triaged &amp; Routed</span>
          <span class="badge ${priorityClass(last.priority)}">${esc(last.priority)} Priority</span>
        </div>
        <div class="triage-result-grid">
          <div class="triage-kv">
            <div class="k">Predicted Category</div>
            <div class="v">${esc(last.predictedCategory)}</div>
          </div>
          <div class="triage-kv">
            <div class="k">Confidence</div>
            <div class="v">${esc(last.confidence)}%</div>
          </div>
          <div class="triage-kv">
            <div class="k">Assigned Department</div>
            <div class="v">${esc(last.department)}</div>
          </div>
          <div class="triage-kv">
            <div class="k">Status</div>
            <div class="v">Open</div>
          </div>
        </div>
        <p class="form-hint" style="margin-top:0.75rem; color: var(--text-muted);">
          <strong>Prepared Draft for Agent Review:</strong> “${esc(last.draftReply)}”
        </p>
      </div>`
      : "";

    const sampleChips = SAMPLE_COMPLAINTS.map(
      (s, i) => `<button type="button" class="btn-chip sample-btn" data-idx="${i}">${esc(s.label)}</button>`
    ).join("");

    const rowsHtml = tickets.length
      ? `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Ticket ID</th>
              <th>Subject &amp; Category</th>
              <th>Priority</th>
              <th>Assigned Department</th>
              <th>Status</th>
              <th>Support Reply</th>
            </tr>
          </thead>
          <tbody>
            ${tickets
              .map(
                (t) => `
              <tr>
                <td>
                  <div class="ticket-code">${esc(t.ticketCode)}</div>
                  ${t.orderId ? `<div class="cell-muted">${esc(t.orderId)}</div>` : ""}
                </td>
                <td>
                  <strong>${esc(t.subject)}</strong>
                  <div class="cell-muted">${esc(t.predictedCategory)}</div>
                </td>
                <td>
                  <span class="badge ${priorityClass(t.priority)}">${esc(t.priority)}</span>
                </td>
                <td>
                  <span class="badge badge-dept">${esc(t.department)}</span>
                </td>
                <td>
                  <span class="badge ${statusClass(t.status)}">${esc(t.status)}</span>
                </td>
                <td class="reply-snippet">
                  ${
                    t.supportReply
                      ? `<div>${esc(t.supportReply)}</div>
                         <div class="cell-muted" style="margin-top:0.25rem;">
                           Replied by ${esc(t.repliedBy || "Support")} · ${esc(t.repliedAt)}
                         </div>`
                      : `<span class="awaiting-reply">Awaiting support agent review</span>`
                  }
                </td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>`
      : `
      <div class="empty-state">
        <p>You have not submitted any complaints yet. Use the form above or click a sample complaint to get started.</p>
      </div>`;

    root.innerHTML = `
      ${renderFlash()}
      <div class="page-header">
        <div>
          <h1>Customer Support Portal</h1>
          <p class="page-subtitle">Submit a complaint and our in-browser AI will classify, prioritize, and route it automatically.</p>
        </div>
      </div>

      ${lastCardHtml}

      <section class="card">
        <h2 class="card-title">Submit a Complaint</h2>

        <div class="sample-strip">
          <span class="sample-label">Try Sample Complaint:</span>
          ${sampleChips}
        </div>

        <form id="complaint-form">
          <div class="form-grid">
            <div class="form-group">
              <label for="order_id">Order ID <span class="cell-muted">(optional)</span></label>
              <input class="form-control" type="text" id="order_id" placeholder="e.g. ORD-90124" />
            </div>

            <div class="form-group">
              <label for="subject">Subject</label>
              <input class="form-control" type="text" id="subject" placeholder="Brief summary of the issue" required />
            </div>
          </div>

          <div class="form-group">
            <label for="message">Complaint Message</label>
            <textarea class="form-control" id="message" placeholder="Describe what happened in detail..." required></textarea>
          </div>

          <div class="preview-box" id="triage-preview">
            <div class="preview-header">Live AI Triage Preview</div>
            <div class="preview-items">
              <span><strong>Category:</strong> <span id="prev-category">—</span> (<span id="prev-confidence">—</span>%)</span>
              <span><strong>Priority:</strong> <span id="prev-priority" class="badge">—</span></span>
              <span><strong>Department:</strong> <span id="prev-dept" class="badge badge-dept">—</span></span>
            </div>
          </div>

          <button type="submit" class="btn btn-primary">Submit Complaint</button>
        </form>
      </section>

      <section class="card">
        <div class="card-title">
          <span>My Submitted Tickets</span>
          <span class="cell-muted">${tickets.length} total</span>
        </div>
        ${rowsHtml}
      </section>
    `;

    const orderInput = document.getElementById("order_id");
    const subjectInput = document.getElementById("subject");
    const messageInput = document.getElementById("message");
    const previewBox = document.getElementById("triage-preview");

    function updatePreview() {
      const msg = messageInput.value.trim();
      if (msg.length < 8) {
        previewBox.classList.remove("visible");
        return;
      }
      const data = ML.analyzeComplaint(subjectInput.value.trim(), msg, orderInput.value.trim());
      document.getElementById("prev-category").textContent = data.category;
      document.getElementById("prev-confidence").textContent = data.confidence;
      const prioEl = document.getElementById("prev-priority");
      prioEl.textContent = data.priority;
      prioEl.className = "badge " + priorityClass(data.priority);
      document.getElementById("prev-dept").textContent = data.department;
      previewBox.classList.add("visible");
    }

    root.querySelectorAll(".sample-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const s = SAMPLE_COMPLAINTS[Number(btn.dataset.idx)];
        orderInput.value = s.orderId;
        subjectInput.value = s.subject;
        messageInput.value = s.message;
        updatePreview();
      });
    });

    subjectInput.addEventListener("input", updatePreview);
    messageInput.addEventListener("input", updatePreview);

    document.getElementById("complaint-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const orderId = orderInput.value.trim();
      const subject = subjectInput.value.trim();
      const message = messageInput.value.trim();
      if (!subject || !message) {
        setFlash("error", "Please provide both a Subject and a Complaint Message.");
        renderCustomer(user);
        return;
      }
      const created = Store.createTicket(user, orderId, subject, message);
      state.lastTriage = created;
      setFlash(
        "success",
        `Ticket ${created.ticketCode} submitted! Auto-routed to ${created.department} (${created.priority} priority).`
      );
      renderCustomer(user);
    });
  }

  function renderAdmin() {
    document.title = "Admin Dashboard · AI Complaint Triage";
    root.className = "container";
    const stats = Store.getStats();
    const tickets = Store.getFilteredTickets(state.filters);

    const deptOptions = ML.DEPARTMENTS.map(
      (d) => `<option value="${esc(d)}" ${state.filters.department === d ? "selected" : ""}>${esc(d)}</option>`
    ).join("");
    const prioOptions = ML.PRIORITIES.map(
      (p) => `<option value="${esc(p)}" ${state.filters.priority === p ? "selected" : ""}>${esc(p)}</option>`
    ).join("");
    const statusOptions = ML.STATUSES.map(
      (s) => `<option value="${esc(s)}" ${state.filters.status === s ? "selected" : ""}>${esc(s)}</option>`
    ).join("");

    const tableHtml = tickets.length
      ? `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Ticket ID</th>
              <th>Customer &amp; Subject</th>
              <th>Category / Confidence</th>
              <th>Priority</th>
              <th>Department</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${tickets
              .map(
                (t) => `
              <tr class="clickable-row" data-id="${t.id}">
                <td>
                  <div class="ticket-code">${esc(t.ticketCode)}</div>
                  ${t.orderId ? `<div class="cell-muted">${esc(t.orderId)}</div>` : ""}
                </td>
                <td>
                  <strong>${esc(t.subject)}</strong>
                  <div class="cell-muted">${esc(t.customerName)} · ${esc(t.customerEmail)}</div>
                </td>
                <td>
                  <div>${esc(t.predictedCategory)}</div>
                  <div class="cell-muted">${esc(t.confidence)}% confidence</div>
                </td>
                <td>
                  <span class="badge ${priorityClass(t.priority)}">${esc(t.priority)}</span>
                </td>
                <td>
                  <span class="badge badge-dept">${esc(t.department)}</span>
                </td>
                <td>
                  <span class="badge ${statusClass(t.status)}">${esc(t.status)}</span>
                </td>
                <td>
                  <a class="btn btn-secondary btn-sm" href="#ticket/${t.id}">Open &rarr;</a>
                </td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>`
      : `
      <div class="empty-state">
        <p>No tickets match the selected filters.</p>
        <button type="button" class="btn btn-secondary btn-sm" id="empty-reset-btn">Clear filters</button>
      </div>`;

    root.innerHTML = `
      ${renderFlash()}
      <div class="page-header">
        <div>
          <h1>Admin Support Dashboard</h1>
          <p class="page-subtitle">Review triaged tickets, reassign departments, and approve AI-drafted replies.</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="reset-demo-btn">Reset Demo Data</button>
      </div>

      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Total Tickets</div>
          <div class="kpi-value">${stats.total}</div>
        </div>
        <div class="kpi-card kpi-high">
          <div class="kpi-label">High Priority</div>
          <div class="kpi-value">${stats.highPriority}</div>
        </div>
        <div class="kpi-card kpi-open">
          <div class="kpi-label">Open Tickets</div>
          <div class="kpi-value">${stats.openCount}</div>
        </div>
        <div class="kpi-card kpi-resolved">
          <div class="kpi-label">Resolved Tickets</div>
          <div class="kpi-value">${stats.resolvedCount}</div>
        </div>
      </section>

      <section class="card">
        <form class="filter-bar" id="filter-form">
          <div class="form-group" style="margin-bottom:0;">
            <label for="f-department">Department</label>
            <select class="form-control" id="f-department">
              <option value="">All Departments</option>
              ${deptOptions}
            </select>
          </div>

          <div class="form-group" style="margin-bottom:0;">
            <label for="f-priority">Priority</label>
            <select class="form-control" id="f-priority">
              <option value="">All Priorities</option>
              ${prioOptions}
            </select>
          </div>

          <div class="form-group" style="margin-bottom:0;">
            <label for="f-status">Status</label>
            <select class="form-control" id="f-status">
              <option value="">All Statuses</option>
              ${statusOptions}
            </select>
          </div>

          <div class="filter-actions">
            <button type="submit" class="btn btn-primary">Filter</button>
            <button type="button" class="btn btn-secondary" id="clear-filters-btn">Reset</button>
          </div>
        </form>
      </section>

      <section class="card">
        <div class="card-title">
          <span>Incoming Ticket Queue</span>
          <span class="cell-muted">Showing ${tickets.length} ticket${tickets.length === 1 ? "" : "s"}</span>
        </div>
        ${tableHtml}
      </section>
    `;

    function applyFilters() {
      state.filters.department = document.getElementById("f-department").value;
      state.filters.priority = document.getElementById("f-priority").value;
      state.filters.status = document.getElementById("f-status").value;
      renderAdmin();
    }

    function clearFilters() {
      state.filters = { department: "", priority: "", status: "" };
      renderAdmin();
    }

    document.getElementById("filter-form").addEventListener("submit", (e) => {
      e.preventDefault();
      applyFilters();
    });
    document.getElementById("f-department").addEventListener("change", applyFilters);
    document.getElementById("f-priority").addEventListener("change", applyFilters);
    document.getElementById("f-status").addEventListener("change", applyFilters);
    document.getElementById("clear-filters-btn").addEventListener("click", clearFilters);

    const emptyReset = document.getElementById("empty-reset-btn");
    if (emptyReset) emptyReset.addEventListener("click", clearFilters);

    document.getElementById("reset-demo-btn").addEventListener("click", () => {
      Store.resetDemoData();
      state.filters = { department: "", priority: "", status: "" };
      setFlash("info", "Demo database reset to the 5 initial sample tickets.");
      renderAdmin();
    });

    root.querySelectorAll(".clickable-row").forEach((row) => {
      row.addEventListener("click", (e) => {
        if (e.target.closest("a, button")) return;
        navigate(`#ticket/${row.dataset.id}`);
      });
    });
  }

  function renderTicketDetail(user, ticketId) {
    const ticket = Store.getTicketById(ticketId);
    if (!ticket) {
      setFlash("error", "Ticket not found.");
      navigate("#admin");
      return;
    }

    document.title = `${ticket.ticketCode} · Ticket Details`;
    root.className = "container";

    const deptOptions = ML.DEPARTMENTS.map(
      (d) => `<option value="${esc(d)}" ${ticket.department === d ? "selected" : ""}>${esc(d)}</option>`
    ).join("");
    const statusOptions = ML.STATUSES.map(
      (s) => `<option value="${esc(s)}" ${ticket.status === s ? "selected" : ""}>${esc(s)}</option>`
    ).join("");

    root.innerHTML = `
      ${renderFlash()}
      <div class="page-header">
        <div>
          <div style="margin-bottom:0.35rem;">
            <a href="#admin">&larr; Back to Dashboard</a>
          </div>
          <h1>
            <span class="ticket-code" style="font-size:1.35rem;">${esc(ticket.ticketCode)}</span>
            &nbsp;${esc(ticket.subject)}
          </h1>
          <p class="page-subtitle">
            Submitted by ${esc(ticket.customerName)} (${esc(ticket.customerEmail)}) on ${esc(ticket.createdAt)}
          </p>
        </div>
        <div style="display:flex; gap:0.5rem; align-items:center;">
          <span class="badge ${priorityClass(ticket.priority)}">${esc(ticket.priority)} Priority</span>
          <span class="badge ${statusClass(ticket.status)}">${esc(ticket.status)}</span>
        </div>
      </div>

      <div class="detail-grid">
        <div>
          <section class="card">
            <h2 class="card-title">Customer Complaint</h2>
            <div class="meta-row">
              <div><strong>Order ID:</strong> ${esc(ticket.orderId || "Not provided")}</div>
              <div><strong>Current Dept:</strong> ${esc(ticket.department)}</div>
              <div><strong>Updated:</strong> ${esc(ticket.updatedAt)}</div>
            </div>
            <div class="complaint-message">${esc(ticket.message)}</div>
          </section>

          <section class="card">
            <h2 class="card-title">Published Support Reply</h2>
            ${
              ticket.supportReply
                ? `<div class="published-reply-box">
                     <p style="margin:0 0 0.45rem;">${esc(ticket.supportReply)}</p>
                     <div class="cell-muted">
                       Approved by ${esc(ticket.repliedBy || "Support Agent")} · ${esc(ticket.repliedAt)}
                     </div>
                   </div>`
                : `<p class="awaiting-reply" style="margin:0;">
                     No reply published to the customer yet. Review or edit the AI draft in
                     <strong>Routing &amp; Response</strong> and click <strong>Approve &amp; Send Reply</strong>.
                   </p>`
            }
          </section>
        </div>

        <div>
          <section class="card">
            <h2 class="card-title">AI Triage Analysis</h2>
            <div class="triage-result-grid" style="margin-bottom:0.85rem;">
              <div class="triage-kv">
                <div class="k">Predicted Category</div>
                <div class="v">${esc(ticket.predictedCategory)}</div>
              </div>
              <div class="triage-kv">
                <div class="k">Priority Level</div>
                <div class="v">
                  <span class="badge ${priorityClass(ticket.priority)}">${esc(ticket.priority)}</span>
                </div>
              </div>
            </div>

            <div style="margin-bottom:0.85rem;">
              <div style="display:flex; justify-content:space-between; font-size:0.84rem; font-weight:600;">
                <span>Model Confidence</span>
                <span>${esc(ticket.confidence)}%</span>
              </div>
              <div class="confidence-bar">
                <div class="confidence-fill" style="width:${Math.min(100, Math.max(0, ticket.confidence))}%;"></div>
              </div>
            </div>

            <div class="form-hint" style="margin:0; color:var(--text-muted);">
              <strong>Priority Signal:</strong> ${esc(ticket.priorityReason)}
            </div>
          </section>

          <section class="card">
            <h2 class="card-title">Routing &amp; Response</h2>
            <form id="ticket-update-form">
              <div class="form-grid" style="grid-template-columns: 1fr 1fr;">
                <div class="form-group">
                  <label for="t-department">Assign / Redirect Department</label>
                  <select class="form-control" id="t-department">${deptOptions}</select>
                </div>

                <div class="form-group">
                  <label for="t-status">Ticket Status</label>
                  <select class="form-control" id="t-status">${statusOptions}</select>
                </div>
              </div>

              <div class="form-group">
                <label for="t-draft">Editable Draft Reply</label>
                <textarea class="form-control" id="t-draft" required>${esc(ticket.draftReply)}</textarea>
                <div class="form-hint">
                  Clicking “Approve &amp; Send Reply” publishes this message to the customer’s portal and sets Open tickets to Resolved.
                </div>
              </div>

              <div class="action-row">
                <button type="submit" data-action="approve_send" class="btn btn-success">Approve &amp; Send Reply</button>
                <button type="submit" data-action="save" class="btn btn-secondary">Save Routing / Status</button>
              </div>
            </form>
          </section>
        </div>
      </div>
    `;

    let pendingAction = "save";
    root.querySelectorAll('#ticket-update-form button[type="submit"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        pendingAction = btn.dataset.action || "save";
      });
    });

    document.getElementById("ticket-update-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const department = document.getElementById("t-department").value;
      let status = document.getElementById("t-status").value;
      const draftReply = document.getElementById("t-draft").value.trim();
      const approveSend = pendingAction === "approve_send";

      if (approveSend && !draftReply) {
        setFlash("error", "Please enter a reply message before approving and sending.");
        renderTicketDetail(user, ticketId);
        return;
      }

      if (approveSend && status === "Open") {
        status = "Resolved";
      }

      Store.updateTicketAdmin(ticketId, {
        department,
        status,
        draftReply,
        approveSend,
        agentName: user.name,
      });

      if (approveSend) {
        setFlash(
          "success",
          `Reply approved & published for ${ticket.ticketCode} (Department: ${department}, Status: ${status}).`
        );
      } else {
        setFlash(
          "success",
          `Updated ${ticket.ticketCode} — routed to ${department} with status '${status}'.`
        );
      }
      renderTicketDetail(user, ticketId);
    });
  }

  function render() {
    const user = Store.getCurrentUser();
    const hash = window.location.hash || "#home";
    updateNavbar(user);

    if (hash === "#register") {
      renderRegister();
      return;
    }

    if (hash === "#login") {
      renderLogin();
      return;
    }

    if (!user) {
      if (hash !== "#home") {
        setFlash("info", "Please sign in to continue.");
      }
      renderLogin();
      return;
    }

    if (hash === "#home") {
      navigate(user.role === "admin" ? "#admin" : "#customer");
      return;
    }

    if (hash === "#customer") {
      if (user.role !== "customer") {
        setFlash("error", "That view is for customer accounts.");
        navigate("#admin");
        return;
      }
      renderCustomer(user);
      return;
    }

    if (hash === "#admin") {
      if (user.role !== "admin") {
        setFlash("error", "You do not have permission to access the Admin Dashboard.");
        navigate("#customer");
        return;
      }
      renderAdmin();
      return;
    }

    if (hash.startsWith("#ticket/")) {
      if (user.role !== "admin") {
        setFlash("error", "You do not have permission to access ticket details.");
        navigate("#customer");
        return;
      }
      const id = Number(hash.slice("#ticket/".length));
      renderTicketDetail(user, id);
      return;
    }

    navigate(user.role === "admin" ? "#admin" : "#customer");
  }

  logoutBtn.addEventListener("click", () => {
    Store.logout();
    state.lastTriage = null;
    setFlash("info", "You have been logged out.");
    navigate("#login");
  });

  brandLink.addEventListener("click", (e) => {
    e.preventDefault();
    const user = Store.getCurrentUser();
    navigate(user ? (user.role === "admin" ? "#admin" : "#customer") : "#login");
  });

  window.addEventListener("hashchange", render);
  render();
})();
