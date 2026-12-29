/* Client-side localStorage persistence with demo users and 5 seeded complaints.
 * Zero backend required — works directly on GitHub Pages or file:// in any browser.
 */

window.TriageStore = (function () {
  "use strict";

  const KEYS = {
    USERS: "triage_users_v1",
    TICKETS: "triage_tickets_v1",
    SESSION: "triage_session_v1",
  };

  function nowFormatted() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function buildSeedUsers() {
    const now = nowFormatted();
    return [
      {
        id: 1,
        name: "Alex Rivera",
        email: "customer@demo.com",
        password: "1234",
        role: "customer",
        createdAt: now,
      },
      {
        id: 2,
        name: "Support Agent",
        email: "admin@demo.com",
        password: "admin123",
        role: "admin",
        createdAt: now,
      },
    ];
  }

  function buildSeedTickets() {
    const now = nowFormatted();
    const samples = [
      {
        orderId: "ORD-88412",
        subject: "Payment deducted but order missing",
        message: "My payment was deducted, but my order was not confirmed.",
        status: "Open",
        supportReply: null,
        repliedBy: null,
        repliedAt: null,
      },
      {
        orderId: "ORD-87905",
        subject: "Ceramic mug arrived shattered",
        message: "My ceramic coffee mug arrived broken on arrival with shattered pieces inside the box.",
        status: "Open",
        supportReply: null,
        repliedBy: null,
        repliedAt: null,
      },
      {
        orderId: "ORD-86531",
        subject: "Refund delay on cancelled order",
        message: "I cancelled my order ten days ago and there is a refund delay on my original credit card.",
        status: "In Progress",
        supportReply:
          "Regarding order ORD-86531: Our Billing & Refunds team confirmed your refund was initiated and is awaiting bank settlement within 2–3 business days.",
        repliedBy: "Support Agent",
        repliedAt: now,
      },
      {
        orderId: "",
        subject: "Mobile app crashes at checkout",
        message: "The mobile app keeps crashing whenever I open the checkout page after a login error.",
        status: "Open",
        supportReply: null,
        repliedBy: null,
        repliedAt: null,
      },
      {
        orderId: "ORD-85210",
        subject: "Invoice copy and gift wrap question",
        message: "Could you please send me an invoice copy for my recent order? Also a feature question about gift wrapping.",
        status: "Resolved",
        supportReply:
          "Regarding order ORD-85210: We have emailed your GST invoice copy to customer@demo.com. Yes, gift wrapping is available at checkout!",
        repliedBy: "Support Agent",
        repliedAt: now,
      },
    ];

    return samples.map((item, idx) => {
      const analysis = window.TriageML.analyzeComplaint(
        item.subject,
        item.message,
        item.orderId
      );
      return {
        id: idx + 1,
        ticketCode: `TKT-${1001 + idx}`,
        userId: 1,
        customerName: "Alex Rivera",
        customerEmail: "customer@demo.com",
        orderId: item.orderId,
        subject: item.subject,
        message: item.message,
        predictedCategory: analysis.category,
        confidence: analysis.confidence,
        priority: analysis.priority,
        priorityReason: analysis.priorityReason,
        department: analysis.department,
        status: item.status,
        draftReply: analysis.draftReply,
        supportReply: item.supportReply,
        repliedBy: item.repliedBy,
        repliedAt: item.repliedAt,
        createdAt: now,
        updatedAt: now,
      };
    });
  }

  function ensureSeeded() {
    if (!localStorage.getItem(KEYS.USERS)) {
      writeJson(KEYS.USERS, buildSeedUsers());
    }
    if (!localStorage.getItem(KEYS.TICKETS)) {
      writeJson(KEYS.TICKETS, buildSeedTickets());
    }
  }

  function resetDemoData() {
    writeJson(KEYS.USERS, buildSeedUsers());
    writeJson(KEYS.TICKETS, buildSeedTickets());
  }

  function getUsers() {
    ensureSeeded();
    return readJson(KEYS.USERS, []);
  }

  function findUserByEmail(email) {
    const target = String(email || "").trim().toLowerCase();
    return getUsers().find((u) => u.email.toLowerCase() === target) || null;
  }

  function registerUser(name, email, password) {
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (findUserByEmail(cleanEmail)) {
      return { error: "An account with that email already exists." };
    }
    const users = getUsers();
    const nextId = users.reduce((m, u) => Math.max(m, u.id), 0) + 1;
    const newUser = {
      id: nextId,
      name: String(name || "").trim(),
      email: cleanEmail,
      password: String(password || ""),
      role: "customer",
      createdAt: nowFormatted(),
    };
    users.push(newUser);
    writeJson(KEYS.USERS, users);
    setSession(newUser.id);
    return { user: newUser };
  }

  function authenticate(email, password) {
    const user = findUserByEmail(email);
    if (user && user.password === String(password || "")) {
      setSession(user.id);
      return user;
    }
    return null;
  }

  function setSession(userId) {
    writeJson(KEYS.SESSION, { userId });
  }

  function getCurrentUser() {
    ensureSeeded();
    const sess = readJson(KEYS.SESSION, null);
    if (!sess || !sess.userId) return null;
    return getUsers().find((u) => u.id === sess.userId) || null;
  }

  function logout() {
    localStorage.removeItem(KEYS.SESSION);
  }

  function getTickets() {
    ensureSeeded();
    return readJson(KEYS.TICKETS, []);
  }

  function getTicketsByUser(userId) {
    return getTickets()
      .filter((t) => t.userId === userId)
      .sort((a, b) => b.id - a.id);
  }

  function getFilteredTickets({ department = "", priority = "", status = "" } = {}) {
    const rank = { High: 1, Medium: 2, Low: 3 };
    return getTickets()
      .filter((t) => (!department || t.department === department))
      .filter((t) => (!priority || t.priority === priority))
      .filter((t) => (!status || t.status === status))
      .sort((a, b) => (rank[a.priority] - rank[b.priority]) || (b.id - a.id));
  }

  function getTicketById(id) {
    return getTickets().find((t) => t.id === Number(id)) || null;
  }

  function getStats() {
    const tickets = getTickets();
    return {
      total: tickets.length,
      highPriority: tickets.filter((t) => t.priority === "High").length,
      openCount: tickets.filter((t) => t.status === "Open").length,
      inProgress: tickets.filter((t) => t.status === "In Progress").length,
      resolvedCount: tickets.filter((t) => t.status === "Resolved").length,
    };
  }

  function createTicket(user, orderId, subject, message) {
    const tickets = getTickets();
    const maxId = tickets.reduce((m, t) => Math.max(m, t.id), 0);
    const nextId = maxId + 1;
    const now = nowFormatted();
    const analysis = window.TriageML.analyzeComplaint(subject, message, orderId);

    const ticket = {
      id: nextId,
      ticketCode: `TKT-${1001 + maxId}`,
      userId: user.id,
      customerName: user.name,
      customerEmail: user.email,
      orderId: String(orderId || "").trim(),
      subject: String(subject || "").trim(),
      message: String(message || "").trim(),
      predictedCategory: analysis.category,
      confidence: analysis.confidence,
      priority: analysis.priority,
      priorityReason: analysis.priorityReason,
      department: analysis.department,
      status: "Open",
      draftReply: analysis.draftReply,
      supportReply: null,
      repliedBy: null,
      repliedAt: null,
      createdAt: now,
      updatedAt: now,
    };

    tickets.push(ticket);
    writeJson(KEYS.TICKETS, tickets);
    return ticket;
  }

  function updateTicketAdmin(ticketId, { department, status, draftReply, approveSend, agentName }) {
    const tickets = getTickets();
    const idx = tickets.findIndex((t) => t.id === Number(ticketId));
    if (idx === -1) return null;

    const now = nowFormatted();
    const cleanReply = String(draftReply || "").trim();
    const updated = {
      ...tickets[idx],
      department,
      status,
      draftReply: cleanReply,
      updatedAt: now,
    };

    if (approveSend) {
      updated.supportReply = cleanReply;
      updated.repliedBy = agentName || "Support Agent";
      updated.repliedAt = now;
    }

    tickets[idx] = updated;
    writeJson(KEYS.TICKETS, tickets);
    return updated;
  }

  ensureSeeded();

  return {
    resetDemoData,
    authenticate,
    registerUser,
    getCurrentUser,
    logout,
    getTicketsByUser,
    getFilteredTickets,
    getTicketById,
    getStats,
    createTicket,
    updateTicketAdmin,
  };
})();
