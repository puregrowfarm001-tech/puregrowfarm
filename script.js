const SUPABASE_URL = 'https://prukoxvmwuzaacctjxph.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_3xW-grMnyyVpoFdRy5sgLg_kQoUMHyd';

const { createClient } = supabase;
const _supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// =========================================================
// CONFIGURATION & GLOBAL CONSTANTS
// =========================================================
const farmEmail = "puregrowfarm001@gmail.com";
const farmWhatsapp = "919067891039";
const farmUpiId = "puregrowfarm@ybl";
const farmName = "Pure Grow Farm";

const ADMIN_USERS = [
  { 
    user: "soham_gajera", 
    pass: "Soham@2026pgf", 
    name: "Soham N Gajera (Co-Founder & Managing Director)",
    phone: "919067891039"
  },
  { 
    user: "jeet_gajera", 
    pass: "Jeet@2026pgf", 
    name: "Jeet A Gajera (Co-Founder & Director – Agriculture & Production)",
    phone: "918200145732"
  }
];

const BASE_PRODUCTS = [
  { id: 1, name: "Fresh blue Oyster Mushroom", price: 180, delivery: 50, unit: "1kg", image: "mushroom/Screenshot 2025-10-24 154001.png", detail: "Freshly harvested green oyster mushrooms, carefully packed to deliver freshness and quality.", type: "green", stock: 0 },
  { id: 7, name: "Fresh Pink Oyster Mushroom", price: 200, delivery: 50, unit: "1kg", image: "mushroom/fresh pink 1.jpg", detail: "Freshly harvested exotic pink oyster mushrooms, rich in protein, antioxidants and natural flavour.", type: "pink_green", stock: 0 },
  { id: 2, name: "Dried blue Oyster Mushroom", price: 800, delivery: 40, unit: "1kg pack", image: "mushroom/oyst dry.webp", detail: "Carefully dried oyster mushrooms to preserve their natural flavour and quality.", type: "dry", stock: 0 },
  { id: 8, name: "Dried Pink Oyster Mushroom", price: 900, delivery: 40, unit: "1kg pack", image: "mushroom/dry pink 1.jpg", detail: "Carefully dehydrated pink oyster mushrooms for long shelf life, soups, curries and gourmet cooking.", type: "pink_dry", stock: 0 },
  { id: 3, name: "Oyster Mushroom Powder", price: 130, delivery: 30, unit: "100gm pack", image: "mushroom/oyster powder.png", detail: "Finely processed oyster mushroom powder for soups, curries, and healthy recipes.", type: "powder", stock: 0 },
  { id: 4, name: "Methi Mushroom Khakhra", price: 70, delivery: 20, unit: "200gm pack", image: "mushroom/methikhakhra2.png", detail: "Crispy and flavourful methi khakhra enriched with oyster mushroom powder.", type: "khakhra", stock: 0 },
  { id: 5, name: "Adad Mushroom Papad", price: 120, delivery: 25, unit: "1 pack", image: "mushroom/adadpapad2.png", detail: "Traditional adad papad enriched with mushroom powder for a unique flavour.", type: "papad", stock: 0 },
  { id: 6, name: "Bulk and Wholesale Supply", price: 0, delivery: 0, unit: "Custom", bulk: true, image: "mushroom/bulk.png", detail: "Reliable mushroom supply for restaurants, retailers, wholesalers, and businesses.", stock: 99999 }
];

// Purane localStorage cache ke saath naye BASE_PRODUCTS (ID 7, 8) ko automatic merge karein
const savedLocalProducts = JSON.parse(localStorage.getItem('pgf_live_products')) || [];
let products = BASE_PRODUCTS.map(baseItem => {
  const cachedItem = savedLocalProducts.find(p => p.id === baseItem.id);
  return cachedItem
    ? { ...baseItem, price: cachedItem.price, delivery: cachedItem.delivery, stock: cachedItem.stock }
    : baseItem;
});
saveProductsToStorage();
const cart = new Map();

function saveProductsToStorage() {
  localStorage.setItem('pgf_live_products', JSON.stringify(products));
}

function getCleanData(key) {
  try {
    const raw = JSON.parse(localStorage.getItem(key)) || [];
    if (!Array.isArray(raw)) return [];
    return raw.filter(item => item && (item.name || item.orderId || item.bookingId || item.saleId || item.expId || item.dryId || item.purId || item.id));
  } catch (e) {
    return [];
  }
}

let usersDatabase = getCleanData('pgf_user_db');
let orderRegistry = getCleanData('pgf_orders');
let bookingsRegistry = getCleanData('pgf_bookings');
let expensesRegistry = getCleanData('pgf_expenses');
let salesRegistry = getCleanData('pgf_sales');
let purchasesRegistry = getCleanData('pgf_purchases');
let dailyDryStockRegistry = getCleanData('pgf_daily_dry_stock');
let notificationsRegistry = getCleanData('pgf_notifications');


let currentUser = JSON.parse(localStorage.getItem('pgf_session')) || null;

function getOrderProductImage(orderProductsText) {
  const text = (orderProductsText || "").toLowerCase();
  if (text.includes("khakhra")) return "mushroom/methikhakhra2.png"; 
  if (text.includes("papad")) return "mushroom/adadpapad2.png"; 
  if (text.includes("pink") && text.includes("dry")) return "mushroom/pink dry.png";
  if (text.includes("pink")) return "mushroom/pink fresh.png";  
  if (text.includes("dry") || text.includes("dried")) return "mushroom/oyst dry.webp";
  if (text.includes("powder")) return "mushroom/oyster powder.png";
  if (text.includes("blue") || text.includes("green") || text.includes("fresh")) return "mushroom/Screenshot 2025-10-24 154001.png";
  return "mushroom/g mushroom.png";
}

function copyToClipboard(text) {
  if (!text || text === 'N/A') return;
  navigator.clipboard.writeText(text).then(() => {
    alert(`📋 Copied: ${text}`);
  }).catch(() => {
    prompt("Copy UPI ID:", text);
  });
}

function openOrdersModalFromProfile() {
  const panel = document.getElementById("userProfileDropdownPanel");
  if (panel) panel.style.display = "none";
  openOrdersModal();
}

function openBookingsModalFromProfile() {
  const panel = document.getElementById("userProfileDropdownPanel");
  if (panel) panel.style.display = "none";
  openBookingsModal();
}

function openOrdersModal() {
  const modal = document.getElementById("userOrdersModal");
  if (!modal) return;
  // Direct body me move karein taaki kabhi bhi parent div ki wajah se neeche na khisake
  document.body.appendChild(modal);
  modal.classList.add("active-modal");
  document.body.style.overflow = "hidden"; // Background scroll band
  loadUserPanelData();
}

function closeOrdersModal() {
  const modal = document.getElementById("userOrdersModal");
  if (modal) modal.classList.remove("active-modal");
  document.body.style.overflow = ""; // Background scroll wapas chalu
}

async function openBookingsModal() {
  const modal = document.getElementById("userBookingsModal");
  if (!modal) return;
  document.body.appendChild(modal);
  modal.classList.add("active-modal");
  document.body.style.overflow = "hidden";
  await loadUserPanelDataFromCloud();
  loadUserPanelData();
}

function closeBookingsModal() {
  const modal = document.getElementById("userBookingsModal");
  if (modal) modal.classList.remove("active-modal");
  document.body.style.overflow = "";
}

function closeModalOutside(e, modalId) {
  if (e.target.id === modalId) {
    document.getElementById(modalId).classList.remove("active-modal");
    document.body.style.overflow = "";
  }
}

function togglePasswordVisibility(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  if (input.type === "password") {
    input.type = "text";
    btn.textContent = "🙈";
  } else {
    input.type = "password";
    btn.textContent = "👁️";
  }
}

function isPasswordStrong(pwd) {
  const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return regex.test(pwd);
}

function checkPasswordStrength(pwd) {
  const feedback = document.getElementById("passwordStrengthFeedback");
  if (!feedback) return;

  if (pwd.length === 0) {
    feedback.style.color = "#94a3b8";
    feedback.textContent = "Password must have 8+ chars, 1 uppercase, 1 number & 1 special character (@$!%*?&).";
    return;
  }

  if (isPasswordStrong(pwd)) {
    feedback.style.color = "#16a34a";
    feedback.textContent = "✅ Strong password!";
  } else {
    feedback.style.color = "#ef4444";
    feedback.textContent = "❌ Weak password! Ensure 8+ chars, 1 uppercase (A-Z), 1 number (0-9), and 1 symbol (@$!%*?&).";
  }
}

function pushNotification(targetRecipient, title, message, targetAction = 'general') {
  const newNotif = {
    id: "NOTIF-" + Date.now(),
    recipient: targetRecipient,
    title: title,
    message: message,
    action: targetAction,
    time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
    date: new Date().toLocaleDateString('en-IN'),
    isRead: false
  };

  notificationsRegistry.unshift(newNotif);
  localStorage.setItem('pgf_notifications', JSON.stringify(notificationsRegistry));
  renderNotificationBadge();
}

function markAllNotificationsAsRead() {
  const currentRecipient = currentUser ? (currentUser.isAdmin ? 'ADMIN' : currentUser.email) : null;
  if (!currentRecipient) return;

  let changed = false;
  notificationsRegistry.forEach(n => {
    if ((n.recipient === currentRecipient || (currentUser.isAdmin && n.recipient === 'ADMIN')) && !n.isRead) {
      n.isRead = true;
      changed = true;
    }
  });

  if (changed) {
    localStorage.setItem('pgf_notifications', JSON.stringify(notificationsRegistry));
    renderNotificationBadge();
  }
}

function handleNotificationClick(notifId) {
  const notif = notificationsRegistry.find(n => n.id === notifId);
  if (!notif) return;

  notif.isRead = true;
  localStorage.setItem('pgf_notifications', JSON.stringify(notificationsRegistry));
  renderNotificationBadge();

  const panel = document.getElementById("notificationDropdownPanel");
  if (panel) panel.style.display = "none";

  if (currentUser && currentUser.isAdmin) {
    if (notif.action === 'order') switchErpTab('erpOrdersTab', 'tabNavOrders');
    else if (notif.action === 'booking' || notif.action === 'certificate') switchErpTab('erpBookingsTab', 'tabNavBookings');
    else switchErpTab('erpOrdersTab', 'tabNavOrders');
  } else {
    if (notif.action === 'certificate' || notif.action === 'booking') {
      openBookingsModal();
    } else {
      openOrdersModal();
    }
  }
}

function renderNotificationBadge() {
  const badge = document.getElementById("notificationCountBadge");
  const adminBadge = document.getElementById("adminNotifCountBadge");
  const listBody = document.getElementById("notificationListBody");
  if (!listBody) return;

  if (!currentUser) {
    if (badge) badge.style.display = "none";
    if (adminBadge) adminBadge.style.display = "none";
    listBody.innerHTML = `<span class="muted" style="font-size:12px; text-align:center; padding:10px;">Please login to view notifications.</span>`;
    return;
  }

  const myNotifs = notificationsRegistry.filter(n => {
    if (currentUser.isAdmin) {
      return n.recipient === 'ADMIN';
    } else {
      return n.recipient === currentUser.email || 
             n.recipient === currentUser.phone || 
             n.recipient === 'GENERAL' || 
             n.recipient === 'all';
    }
  });

  const unreadCount = myNotifs.filter(n => !n.isRead).length;

  // Admin aur User dono ke badges update karein
  [badge, adminBadge].forEach(b => {
    if (!b) return;
    if (unreadCount > 0) {
      b.textContent = unreadCount;
      b.style.display = "inline-block";
    } else {
      b.style.display = "none";
    }
  });

  if (myNotifs.length === 0) {
    listBody.innerHTML = `<span class="muted" style="font-size:12px; text-align:center; padding:10px;">No new alerts.</span>`;
  } else {
    listBody.innerHTML = myNotifs.map(n => `
      <div class="notif-interactive-card" onclick="handleNotificationClick('${n.id}')" style="background:${n.isRead ? '#f8fafc' : '#eff6ff'}; border:1px solid ${n.isRead ? '#e2e8f0' : '#bfdbfe'}; border-radius:8px; padding:10px; font-size:12px; margin-bottom:6px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:3px;">
          <strong style="color:${n.isRead ? '#334155' : '#1d4ed8'};">${n.title}</strong>
          <span style="font-size:10px; color:#64748b;">${n.time}</span>
        </div>
        <div style="color:#475569; line-height:1.3;">${n.message}</div>
      </div>
    `).join("");
  }
}

function toggleNotificationDropdown() {
  const panel = document.getElementById("notificationDropdownPanel");
  if (!panel) return;
  if (panel.style.display === "none" || panel.style.display === "") {
    panel.style.display = "block";
    renderNotificationBadge();
    markAllNotificationsAsRead();
  } else {
    panel.style.display = "none";
  }
}

function clearAllNotifications() {
  const currentRecipient = currentUser ? (currentUser.isAdmin ? 'ADMIN' : currentUser.email) : null;
  if (!currentRecipient) return;

  notificationsRegistry = notificationsRegistry.filter(n => n.recipient !== currentRecipient && !(currentUser.isAdmin && n.recipient === 'ADMIN'));
  localStorage.setItem('pgf_notifications', JSON.stringify(notificationsRegistry));
  renderNotificationBadge();
}

document.addEventListener('click', function(e) {
  const userBellWrapper = document.getElementById("notificationBellWrapper");
  const adminBellWrapper = document.getElementById("adminNotifWrapper");
  const panel = document.getElementById("notificationDropdownPanel");
  
  const clickedInsideBell = (userBellWrapper && userBellWrapper.contains(e.target)) || 
                            (adminBellWrapper && adminBellWrapper.contains(e.target));

  if (panel && !clickedInsideBell && !panel.contains(e.target)) {
    if (panel.style.display === "block") {
      markAllNotificationsAsRead();
    }
    panel.style.display = "none";
  }
});

function scrollToCartSection() {
  const target = document.getElementById("cartBasketSidebar");
  if (target) {
    target.scrollIntoView({ behavior: 'smooth' });
    target.style.boxShadow = "0 0 15px rgba(22, 163, 74, 0.5)";
    setTimeout(() => { target.style.boxShadow = ""; }, 1500);
  }
}

function getTodayIsoString() {
  const d = new Date();
  const month = '' + (d.getMonth() + 1), day = '' + d.getDate(), year = d.getFullYear();
  return [year, month.padStart(2, '0'), day.padStart(2, '0')].join('-');
}

function initDefaultDatePickers() {
  const today = getTodayIsoString();
  if(document.getElementById("expLogDate")) document.getElementById("expLogDate").value = today;
  if(document.getElementById("saleLogDate")) document.getElementById("saleLogDate").value = today;
  if(document.getElementById("purLogDate")) document.getElementById("purLogDate").value = today;
  if(document.getElementById("dmgLogDate")) document.getElementById("dmgLogDate").value = today;
  if(document.getElementById("dryLogDate")) document.getElementById("dryLogDate").value = today;
}

function switchAuthBox(boxId) {
  document.querySelectorAll('.auth-box').forEach(b => b.classList.remove('active'));
  document.getElementById(boxId).classList.add('active');
}

async function triggerAdminView() {

// Mobile par Laptop (Desktop) view dene ke liye, aur Laptop par 100% normal scale rakhne ke liye
const viewportMeta = document.querySelector('meta[name="viewport"]');
if (viewportMeta) {
  if (window.innerWidth <= 1024) {
    // Agar Mobile ya Tablet hai toh Laptop jaisa zoom-out view dikhaye
    viewportMeta.setAttribute('content', 'width=1280, initial-scale=0.32, user-scalable=yes');
  } else {
    // Agar asli Laptop / Desktop hai toh exact 100% normal laptop view rakhe
    viewportMeta.setAttribute('content', 'width=device-width, initial-scale=1');
  }
}

  await fetchProductPricingFromCloud();
renderAdminProductPricingCards();
// 1. Subtitle hide karein (Sirf Logo + Pure Grow Farm dikhega)
  const brandSub = document.getElementById("brandSubtitleText");
  if (brandSub) brandSub.style.display = "none";

  // 2. Upar wali user bell hide karein aur Admin Header Controls (Name + Bell + Exit) show karein
  const userBell = document.getElementById("notificationBellWrapper");
  if (userBell) userBell.style.display = "none";

  const adminControls = document.getElementById("adminHeaderControls");
  const adminNameDisplay = document.getElementById("adminTopHeaderName");
  if (adminControls) adminControls.style.display = "flex";
  if (adminNameDisplay) adminNameDisplay.textContent = currentUser ? currentUser.name : "Admin";
  // Header me logged-in admin ka naam dikhane ke liye
  const adminBadge = document.getElementById("adminHeaderBadge");
  const adminNameText = document.getElementById("adminHeaderNameDisplay");

  if (adminBadge && adminNameText) {
    adminBadge.style.display = "inline-flex";
    adminNameText.textContent = currentUser ? currentUser.name : "Admin";
  }
  document.getElementById("mainNav").style.display = "none";
  document.getElementById("authSection").style.display = "none";
  document.getElementById("dashboardWorkspace").style.display = "none";
  document.getElementById("publicContent").style.display = "none";
  document.getElementById("adminErpView").classList.add("active");
  document.body.classList.add("admin-mode-active");
  const mainFooter = document.getElementById("mainWebsiteFooter");
  if (mainFooter) mainFooter.style.display = "none";

  document.getElementById("adminErpView").classList.add("active");
  
  // 1. Orders Fetch
  const { data: cloudOrders } = await _supabase.from('pgf_orders').select('*');
  if (cloudOrders) {
    orderRegistry = cloudOrders.map(o => ({
      orderId: o.order_id, name: o.name, phone: o.phone, email: o.email, address: o.address,
      userUpiId: o.user_upi_id, products: o.products, subtotal: o.subtotal, delivery: o.delivery,
      total: o.total, paymentMode: o.payment_mode, txnId: o.txn_id, dateLogged: o.date_logged,
      paymentDate: o.payment_date || o.date_logged, rawIsoDate: o.raw_iso_date, deliveryDays: o.delivery_days,
      courierName: o.courier_name, trackingStage: o.tracking_stage, currentLocation: o.current_location,
      deliveredDate: o.delivered_date, cancelledDate: o.cancelled_date, refundStage: o.refund_stage,
      refundCreditedDate: o.refund_credited_date, status: o.status
    }));
  }

  // 2. Bookings Fetch (Sirf ek bar declare karein)
  const { data: cloudBookings } = await _supabase.from('pgf_bookings').select('*');
  if (cloudBookings) {
    bookingsRegistry = cloudBookings.map(b => ({
      bookingId: b.booking_id,
      type: b.type,
      name: b.name,
      phone: b.phone,
      email: b.email,
      enrollment: b.enrollment,
      college: b.college,
      course: b.course,
      start: b.start_date,
      end: b.end_date,
      date: b.session_date,
      userUpiId: b.user_upi_id,
      fee: Number(b.fee || b.total_fee || 0),
      baseFee: Number(b.base_fee || 0),
      taxLogistics: Number(b.tax_logistics || 0),
      lateFee: Number(b.late_fee || 0),
      totalFee: Number(b.total_fee || b.fee || 0),
      paidFee: Number(b.paid_fee || b.fee || 0),
      paymentMode: b.payment_mode,
      txnId: b.txn_id,
      dateLogged: b.date_logged,
      status: b.status,
      approvedDate: b.approved_date,
      certIssued: b.cert_issued,
      certIssueDate: b.cert_issue_date,
      letterpadIssued: b.letterpad_issued || false,
      letterpadIssueDate: b.letterpad_issue_date || ""
    }));
  }

  // 3. Dry Stock, Expense, Sales, Purchases, Damages Fetch
  const { data: cloudDry } = await _supabase.from('pgf_daily_dry_stock').select('*');
  if (cloudDry) {
    dailyDryStockRegistry = cloudDry.map(d => ({
      dryId: d.dry_id, date: d.date, rawIsoDate: d.raw_iso_date, qty: Number(d.qty), notes: d.notes
    }));
  }

  const { data: cloudExp } = await _supabase.from('pgf_expenses').select('*');
  if (cloudExp) {
    expensesRegistry = cloudExp.map(e => ({
      expId: e.exp_id, date: e.date, category: e.category, payer: e.payer, mode: e.mode, desc: e.desc, amount: Number(e.amount), notes: e.notes
    }));
  }

  const { data: cloudSales } = await _supabase.from('pgf_sales').select('*');
  if (cloudSales) {
    salesRegistry = cloudSales.map(s => ({
      saleId: s.sale_id, date: s.date, product: s.product, collector: s.collector, buyer: s.buyer, phone: s.phone, address: s.address, qty: Number(s.qty), rate: Number(s.rate), subtotal: Number(s.subtotal), delivery: Number(s.delivery), total: Number(s.total), paidAmount: Number(s.paid_amount), notes: s.notes
    }));
  }

  const { data: cloudPurchases } = await _supabase.from('pgf_purchases').select('*');
  if (cloudPurchases) {
    purchasesRegistry = cloudPurchases.map(p => ({
      purId: p.pur_id, date: p.date, product: p.product, funder: p.funder, vendor: p.vendor, vendorPhone: p.vendor_phone, qty: Number(p.qty), rate: Number(p.rate), delivery: Number(p.delivery), total: Number(p.total), paidAmount: Number(p.paid_amount), notes: p.notes
    }));
  }

  const { data: cloudDamages } = await _supabase.from('pgf_damages').select('*');
  if (cloudDamages) {
    const mappedDamages = cloudDamages.map(d => ({
      expId: d.exp_id, date: d.date, category: "Damage Received", payer: d.payer, mode: "Internal Allocation", desc: d.desc, amount: Number(d.amount), notes: d.notes
    }));
    expensesRegistry.push(...mappedDamages);
  }

  const { data: cloudUsers } = await _supabase.from('pgf_users').select('*');
  if (cloudUsers) {
    usersDatabase = cloudUsers.map(u => ({
      name: u.name,
      phone: u.phone,
      email: u.email,
      password: u.password,
      registeredOn: u.registered_on
    }));
  }

  initDefaultDatePickers();
  populateAdminDashboardTables();
  computeFinancialLedgerStatements();
  renderNotificationBadge();
  renderAdminLiveStockSummary();
  renderDailyDryStockTable();
  switchSubAccountingTab('subTabDryStock');

  await fetchAdminManagerDataFromCloud();
  await loadTrainingBatchesFromCloud(); // 👈 Isse admin batch table reload hoga
}

function exitAdminPanel() { handleLogout(); }

async function checkUserSession() {

  // Normal customer view ke liye mobile-friendly viewport restore karein
const viewportMeta = document.querySelector('meta[name="viewport"]');
if (viewportMeta && (!currentUser || !currentUser.isAdmin)) {
  viewportMeta.setAttribute('content', 'width=device-width, initial-scale=1');
}


  document.body.classList.remove("admin-mode-active");
  const mainFooter = document.getElementById("mainWebsiteFooter");
  if (mainFooter) mainFooter.style.display = "block";
  // Normal state restore karein
  const brandSub = document.getElementById("brandSubtitleText");
  if (brandSub) brandSub.style.display = "block";

  const userBell = document.getElementById("notificationBellWrapper");
  if (userBell) userBell.style.display = "inline-block";

  const adminControls = document.getElementById("adminHeaderControls");
  if (adminControls) adminControls.style.display = "none";

  renderNotificationBadge();


  if (!currentUser) {
    const savedSession = localStorage.getItem('pgf_session');
    if (savedSession) {
      try {
        currentUser = JSON.parse(savedSession);
      } catch (e) {
        currentUser = null;
      }
    }
  }

  const profileWrapper = document.getElementById("userProfileMenuWrapper");

  if (currentUser) {
    document.getElementById("authSection").style.display = "none";
    document.getElementById("authNavBtn").style.display = "none";
    
    // 🛑 Agar user Admin hai, toh header me profile menu hide rakho!
    if (currentUser.isAdmin) {
      if (profileWrapper) profileWrapper.style.display = "none";
      triggerAdminView();
    } else {
      // Normal Customer ke liye profile menu dikhao
      if (profileWrapper) profileWrapper.style.display = "inline-block";

      // 👇 YAHAN YEH CODE ADD KAREIN (taaki customer login ho tab admin badge na dikhe)
      const adminBadge = document.getElementById("adminHeaderBadge");
      if (adminBadge) {
        adminBadge.style.display = "none";
      }
      
      if (document.getElementById("headerUserNameDisplay")) document.getElementById("headerUserNameDisplay").textContent = currentUser.name;
      if (document.getElementById("dropUserName")) document.getElementById("dropUserName").textContent = currentUser.name;
      if (document.getElementById("dropUserEmail")) document.getElementById("dropUserEmail").textContent = currentUser.email;
      if (document.getElementById("dropUserPhone")) document.getElementById("dropUserPhone").textContent = currentUser.phone || "No Phone";

      document.getElementById("mainNav").style.display = "flex";
      document.getElementById("dashboardWorkspace").style.display = "block";
      document.getElementById("userDashboardName").textContent = currentUser.name;
      
      document.getElementById("checkoutGuardBlock").style.display = "none";
      document.getElementById("orderForm").style.display = "grid";
      document.getElementById("name").value = currentUser.name;
      document.getElementById("phone").value = currentUser.phone || "";
      document.getElementById("email").value = currentUser.email;

      document.getElementById("trainingGuardBlock").style.display = "none";
      document.getElementById("trainingMainContent").style.display = "block";
      document.getElementById("sname").value = currentUser.name;
      document.getElementById("sphone").value = currentUser.phone || "";
      document.getElementById("semail").value = currentUser.email;
      document.getElementById("fname").value = currentUser.name;
      document.getElementById("fphone").value = currentUser.phone || "";
      document.getElementById("femail").value = currentUser.email;

      loadUserPanelDataFromCloud();
    }
  } else {
    document.getElementById("mainNav").style.display = "flex";
    document.getElementById("authSection").style.display = "block";
    if (profileWrapper) profileWrapper.style.display = "none";
    document.getElementById("authNavBtn").style.display = "inline-flex";
    document.getElementById("dashboardWorkspace").style.display = "none";
    document.getElementById("adminErpView").classList.remove("active");
    document.getElementById("publicContent").style.display = "block";

    document.getElementById("checkoutGuardBlock").style.display = "block";
    document.getElementById("orderForm").style.display = "none";
    document.getElementById("trainingGuardBlock").style.display = "block";
    document.getElementById("trainingMainContent").style.display = "none";
  }
}

let registerGeneratedOtp = "";
let isRegisterEmailVerified = false;
let verifiedRegisterEmail = "";

// 1. Check real domain & Send OTP via EmailJS
async function handleSendRegisterOtp(e) {
  if (e && e.preventDefault) e.preventDefault();

  const emailInput = document.getElementById("regEmail");
  const email = emailInput ? emailInput.value.trim().toLowerCase() : "";

  // Basic format check
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!email || !emailRegex.test(email)) {
    alert("⚠️ Kripya sahi format wala valid Email address dalein (e.g. name@gmail.com)!");
    return;
  }

  // Common fake domain block (temp mail blocking)
  const fakeDomains = ["tempmail.com", "10minutemail.com", "throwawaymail.com", "mailinator.com", "guerrillamail.com"];
  const domain = email.split("@")[1];
  if (fakeDomains.includes(domain)) {
    alert("⚠️ Temporary / Fake email address allow nahi hai! Kripya apna real Gmail address dalein.");
    return;
  }

  showPgfLoader("Checking email & sending verification code...");

  try {
    // Pehle check karein ki ye email database me pehle se registered to nahi hai
    const { data: existingUser } = await _supabase
      .from('pgf_users')
      .select('email')
      .eq('email', email)
      .limit(1)
      .maybeSingle();

    if (existingUser) {
      hidePgfLoader();
      alert("⚠️ Is Email ID se account pehle se bana hua hai! Kripya Sign In karein.");
      return;
    }

    // 6-digit OTP generate karein
    registerGeneratedOtp = Math.floor(100000 + Math.random() * 900000).toString();

    const templateParams = {
      to_email: email,
      to_name: document.getElementById("regName")?.value.trim() || "User",
      otp_code: registerGeneratedOtp
    };

    // EmailJS se user ke Gmail par OTP send karein
    emailjs.send('service_jk9zdkf', 'template_zihxosq', templateParams)
      .then(function() {
        hidePgfLoader();
        alert(`✅ 6-digit OTP aapke Gmail (${email}) par bhej diya gaya hai! Kripya check karke enter karein.`);

        document.getElementById("regOtpSection").style.display = "block";
        document.getElementById("btnSendRegOtp").textContent = "Resend";
      }, function(error) {
        hidePgfLoader();
        alert("❌ Is Email par message send nahi ho paya! Kripya check karein ki email sach me exist karta hai ya nahi.");
      });

  } catch (err) {
    hidePgfLoader();
    alert("Connection error! Please try again.");
  }
}

// 2. OTP Verify karna
function handleVerifyRegisterOtp() {
  const enteredOtp = document.getElementById("regOtpInput")?.value.trim();
  const currentEmail = document.getElementById("regEmail")?.value.trim().toLowerCase();

  if (!enteredOtp || enteredOtp !== registerGeneratedOtp) {
    alert("❌ Invalid OTP! Kripya aapke Gmail par aaya hua sahi 6-digit code dalein.");
    return;
  }

  // Agar OTP sahi hai
  isRegisterEmailVerified = true;
  verifiedRegisterEmail = currentEmail;

  // UI Unlock karein
  document.getElementById("regEmail").readOnly = true;
  document.getElementById("regEmail").style.background = "#f1f5f9";
  document.getElementById("btnSendRegOtp").style.display = "none";
  document.getElementById("regOtpInput").disabled = true;
  document.getElementById("regEmailVerifiedBadge").style.display = "block";

  // Password & Submit button unlock
  document.getElementById("regPassword").disabled = false;
  document.getElementById("regSubmitBtn").disabled = false;

  alert("✅ Email verify ho chuka hai! Ab apna password banayein aur account create karein.");
}

// 3. Form Submit aur Account Save
async function handleRegister(e) {
  e.preventDefault();

  if (!isRegisterEmailVerified) {
    alert("⚠️ Pehle apna Email OTP daal kar verify karein!");
    return;
  }

  const name = document.getElementById("regName").value.trim();
  const phone = document.getElementById("regPhone").value.trim();
  const email = verifiedRegisterEmail;
  const password = document.getElementById("regPassword").value;

  if (!isPasswordStrong(password)) {
    alert("⚠️ Kripya Strong Password dalein!\n(8+ chars, 1 Uppercase, 1 Number, 1 Special character)");
    return;
  }

  showPgfLoader("Creating your verified account...");

  try {
    const cleanPhone = phone.replace(/[^0-9]/g, '').slice(-10);
    const { data: existingPhoneUser } = await _supabase
      .from('pgf_users')
      .select('phone')
      .eq('phone', cleanPhone)
      .limit(1)
      .maybeSingle();

    if (existingPhoneUser) {
      hidePgfLoader();
      alert("⚠️ Is Mobile Number se account pehle se registered hai! Duplicate number allow nahi hai.");
      return;
    }

    const now = new Date();
    const currentFormattedDateTime = now.toLocaleDateString('en-IN') + " " + now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
    const newUser = { name, phone: cleanPhone, email, password, registered_on: currentFormattedDateTime };

    const { error } = await _supabase.from('pgf_users').insert([newUser]);
    if (error) {
      hidePgfLoader();
      alert("Registration error: " + error.message);
      return;
    }

    pushNotification('ADMIN', '👤 New Verified Account', `${name} (${email}) has registered.`, 'general');

    currentUser = { name, email, phone: cleanPhone, isAdmin: false };
    localStorage.setItem('pgf_session', JSON.stringify(currentUser));
    hidePgfLoader();
    alert("✅ Real Email Verified & Account Successfully Created!");
    checkUserSession();
  } catch (err) {
    hidePgfLoader();
    alert("Something went wrong while creating account.");
  }
}

// Form submit event attach karein
document.getElementById("userRegistrationForm")?.addEventListener("submit", handleRegister);

async function handleLogin(e) {
  e.preventDefault();
  showPgfLoader("Logging into your account...");

  try {
    let userInput = document.getElementById("loginEmail").value.trim();
    const passInput = document.getElementById("loginPassword").value;

    // Check for Multiple Admin Logins
// Check for Multiple Admin Logins
const matchedAdmin = ADMIN_USERS.find(adm => adm.user.toLowerCase() === userInput.toLowerCase() && adm.pass === passInput);

if (matchedAdmin) {
  currentUser = { 
    name: matchedAdmin.name, 
    email: `${matchedAdmin.user}@puregrowfarm.internal`, 
    phone: matchedAdmin.phone, // 👈 Admin ka phone number session me save hoga
    isAdmin: true 
  };
  localStorage.setItem('pgf_session', JSON.stringify(currentUser));
  hidePgfLoader();
  alert(`✅ Welcome Admin, ${matchedAdmin.name}!`);
  checkUserSession();
  return;
}

    if (userInput.includes('@')) {
      userInput = userInput.toLowerCase();
    }

    const { data: dbUser, error } = await _supabase
      .from('pgf_users')
      .select('name, email, phone, password')
      .or(`email.eq.${userInput},phone.eq.${userInput}`)
      .limit(1)
      .maybeSingle();

    if (error || !dbUser || dbUser.password !== passInput) {
      hidePgfLoader();
      alert("Invalid credentials or Account does not exist!");
      return;
    }

    currentUser = { name: dbUser.name, email: dbUser.email, phone: dbUser.phone, isAdmin: false };
    localStorage.setItem('pgf_session', JSON.stringify(currentUser));
    hidePgfLoader();
    alert(`✅ Welcome back, ${currentUser.name}!`);
    checkUserSession();

  } catch (err) {
    hidePgfLoader();
    console.error("Login Error:", err);
    alert("Connection error! Please try again.");
  }
}

let pendingResetEmail = "";
let generatedOtpCode = "";
let otpExpiryTimestamp = 0;
let forgotTimerInterval = null;

// 1. Timer Function for Forgot Password Form
function startForgotOtpTimer(durationSeconds = 90) {
  if (forgotTimerInterval) {
    clearInterval(forgotTimerInterval);
    forgotTimerInterval = null;
  }

  let timeLeft = durationSeconds;
  otpExpiryTimestamp = Date.now() + (durationSeconds * 1000);

  const countdownEl = document.getElementById("forgotCountdown");
  const timerTextEl = document.getElementById("forgotTimerText");
  const resendBtn = document.getElementById("forgotResendOtpBtn");
  const verifyBtn = document.getElementById("verifyResetBtn");
  const wrapper = document.getElementById("forgotOtpTimerWrapper");

  if (countdownEl) countdownEl.textContent = timeLeft;
  if (timerTextEl) {
    timerTextEl.innerHTML = `⏳ OTP Expires in: <span id="forgotCountdown">${timeLeft}</span>s`;
    timerTextEl.style.color = "#15803d";
  }
  if (wrapper) {
    wrapper.style.background = "#f0fdf4";
    wrapper.style.borderColor = "#bbf7d0";
  }
  if (resendBtn) resendBtn.style.display = "none";
  if (verifyBtn) verifyBtn.disabled = false;

  forgotTimerInterval = setInterval(() => {
    timeLeft--;
    const currentCountdown = document.getElementById("forgotCountdown");
    if (currentCountdown) currentCountdown.textContent = timeLeft;

    if (timeLeft <= 0) {
      clearInterval(forgotTimerInterval);
      forgotTimerInterval = null;

      const tText = document.getElementById("forgotTimerText");
      const tWrap = document.getElementById("forgotOtpTimerWrapper");
      const rBtn = document.getElementById("forgotResendOtpBtn");
      const vBtn = document.getElementById("verifyResetBtn");

      if (tText) {
        tText.textContent = "❌ OTP Expired! Kripya naya OTP mangwayein.";
        tText.style.color = "#dc2626";
      }
      if (tWrap) {
        tWrap.style.background = "#fef2f2";
        tWrap.style.borderColor = "#fca5a5";
      }
      if (rBtn) rBtn.style.display = "inline-flex";
      if (vBtn) vBtn.disabled = true;
    }
  }, 1000);
}

// 2. Forgot Password - Send OTP
async function handleSendOtp(e) {
  if (e && e.preventDefault) e.preventDefault();

  const emailInput = document.getElementById("forgotEmail");
  let email = (emailInput && emailInput.value ? emailInput.value.trim() : pendingResetEmail).toLowerCase();

  if (!email) {
    alert("Kripya valid email address dalein!");
    return;
  }

  showPgfLoader("Verifying email & sending OTP...");

  try {
    const { data: user, error } = await _supabase
      .from('pgf_users')
      .select('name, email')
      .eq('email', email)
      .limit(1)
      .maybeSingle();

    if (error || !user) {
      hidePgfLoader();
      alert("⚠️ Yeh email hamare database me registered nahi hai!");
      return;
    }

    generatedOtpCode = Math.floor(100000 + Math.random() * 900000).toString();
    pendingResetEmail = email;

    await _supabase
      .from('pgf_users')
      .update({ forgot_otp: generatedOtpCode })
      .eq('email', email);

    const templateParams = {
      to_email: email,
      to_name: user.name,
      otp_code: generatedOtpCode
    };

    emailjs.send('service_jk9zdkf', 'template_zihxosq', templateParams)
      .then(function() {
        hidePgfLoader();
        alert(`✅ 6-digit OTP successfully aapke Gmail (${email}) par bhej diya gaya hai! Yeh 90 seconds tak valid hai.`);

        const reqForm = document.getElementById("forgotRequestForm");
        const verForm = document.getElementById("forgotVerifyForm");
        const otpInput = document.getElementById("otpInputCode");

        if (reqForm) reqForm.style.display = "none";
        if (verForm) verForm.style.display = "grid";
        if (otpInput) otpInput.value = "";

        startForgotOtpTimer(90);
      }, function(error) {
        hidePgfLoader();
        alert("❌ Email send karne me error aayi: " + JSON.stringify(error));
      });
  } catch (err) {
    hidePgfLoader();
    alert("Error sending OTP.");
  }
}

// 3. Forgot Password - Verify OTP & Reset
async function handleVerifyAndReset(e) {
  if (e && e.preventDefault) e.preventDefault();

  if (Date.now() > otpExpiryTimestamp) {
    alert("❌ OTP Expire ho chuka hai! Kripya 'Resend OTP' button par click karke naya code mangwayein.");
    return;
  }

  const enteredOtp = document.getElementById("otpInputCode") ? document.getElementById("otpInputCode").value.trim() : "";
  const newPassword = document.getElementById("newResetPassword") ? document.getElementById("newResetPassword").value : "";

  if (!isPasswordStrong(newPassword)) {
    alert("⚠️ Kripya Strong Password dalein!\n(8+ chars, 1 Uppercase, 1 Number, 1 Special character)");
    return;
  }

  showPgfLoader("Updating your password...");

  try {
    const { data: user, error } = await _supabase
      .from('pgf_users')
      .select('forgot_otp')
      .eq('email', pendingResetEmail)
      .limit(1)
      .maybeSingle();

    if (error || !user || user.forgot_otp !== enteredOtp) {
      hidePgfLoader();
      alert("❌ Invalid OTP! Kripya sahi 6-digit OTP enter karein.");
      return;
    }

    const { error: updateError } = await _supabase
      .from('pgf_users')
      .update({ password: newPassword, forgot_otp: null })
      .eq('email', pendingResetEmail);

    hidePgfLoader();

    if (updateError) {
      alert("Password update karne me error aayi: " + updateError.message);
      return;
    }

    if (forgotTimerInterval) {
      clearInterval(forgotTimerInterval);
      forgotTimerInterval = null;
    }

    alert("✅ Password successfully change ho gaya hai! Ab aap naye password se Sign In kar sakte hain.");

    const verForm = document.getElementById("forgotVerifyForm");
    const reqForm = document.getElementById("forgotRequestForm");
    if (verForm) {
      verForm.reset();
      verForm.style.display = "none";
    }
    if (reqForm) {
      reqForm.reset();
      reqForm.style.display = "grid";
    }

    switchAuthBox('loginBox');
  } catch (err) {
    hidePgfLoader();
    alert("Error updating password.");
  }
}

// =========================================================
// PROFILE POPUP: CHANGE PASSWORD VIA OTP
// =========================================================

let profileResetOtpCode = "";
let profileOtpExpiryTimestamp = 0;
let profileTimerInterval = null;

function startProfileOtpTimer(durationSeconds = 90) {
  if (profileTimerInterval) {
    clearInterval(profileTimerInterval);
    profileTimerInterval = null;
  }

  let timeLeft = durationSeconds;
  profileOtpExpiryTimestamp = Date.now() + (durationSeconds * 1000);

  const countdownEl = document.getElementById("profileCountdown");
  const timerTextEl = document.getElementById("profileTimerText");
  const resendBtn = document.getElementById("profileResendOtpBtn");
  const verifyBtn = document.getElementById("profileVerifyResetBtn");
  const wrapper = document.getElementById("profileOtpTimerWrapper");

  if (countdownEl) countdownEl.textContent = timeLeft;
  if (timerTextEl) {
    timerTextEl.innerHTML = `⏳ OTP Expires in: <span id="profileCountdown">${timeLeft}</span>s`;
    timerTextEl.style.color = "#15803d";
  }
  if (wrapper) {
    wrapper.style.background = "#f0fdf4";
    wrapper.style.borderColor = "#bbf7d0";
  }
  if (resendBtn) resendBtn.style.display = "none";
  if (verifyBtn) verifyBtn.disabled = false;

  profileTimerInterval = setInterval(() => {
    timeLeft--;
    const currentCountdown = document.getElementById("profileCountdown");
    if (currentCountdown) currentCountdown.textContent = timeLeft;

    if (timeLeft <= 0) {
      clearInterval(profileTimerInterval);
      profileTimerInterval = null;

      const pText = document.getElementById("profileTimerText");
      const pWrap = document.getElementById("profileOtpTimerWrapper");
      const pResend = document.getElementById("profileResendOtpBtn");
      const pVerify = document.getElementById("profileVerifyResetBtn");

      if (pText) {
        pText.textContent = "❌ OTP Expired! Kripya naya OTP mangwayein.";
        pText.style.color = "#dc2626";
      }
      if (pWrap) {
        pWrap.style.background = "#fef2f2";
        pWrap.style.borderColor = "#fca5a5";
      }
      if (pResend) pResend.style.display = "inline-flex";
      if (pVerify) pVerify.disabled = true;
    }
  }, 1000);
}

async function sendProfileResetOtp() {
  if (!currentUser) return;

  showPgfLoader("Sending 6-digit OTP...");
  profileResetOtpCode = Math.floor(100000 + Math.random() * 900000).toString();

  const { error: dbErr } = await _supabase
    .from('pgf_users')
    .update({ forgot_otp: profileResetOtpCode })
    .eq('email', currentUser.email);

  if (dbErr) {
    hidePgfLoader();
    alert("Database error: " + dbErr.message);
    return;
  }

  const templateParams = {
    to_email: currentUser.email,
    to_name: currentUser.name,
    otp_code: profileResetOtpCode
  };

  emailjs.send('service_jk9zdkf', 'template_zihxosq', templateParams)
    .then(function() {
      hidePgfLoader();
      alert(`✅ 6-digit OTP has been sent to your email (${currentUser.email})! Yeh 90 seconds tak valid hai.`);

      const sendBtn = document.getElementById("sendProfileOtpBtn");
      const verifyBlock = document.getElementById("otpVerifySectionBlock");
      const otpCodeInput = document.getElementById("profileOtpInputCode");

      if (sendBtn) sendBtn.style.display = "none";
      if (verifyBlock) verifyBlock.style.display = "grid";
      if (otpCodeInput) otpCodeInput.value = "";

      startProfileOtpTimer(90);
    }, function(error) {
      hidePgfLoader();
      alert("❌ Failed to send email: " + JSON.stringify(error));
    });
}

async function handleVerifyOtpAndChangePassword(e) {
  if (e && e.preventDefault) e.preventDefault();

  if (Date.now() > profileOtpExpiryTimestamp) {
    alert("❌ OTP Expire ho chuka hai! Kripya 'Resend OTP' button par click karein.");
    return;
  }

  const enteredOtp = document.getElementById("profileOtpInputCode") ? document.getElementById("profileOtpInputCode").value.trim() : "";
  const newPass = document.getElementById("newOtpPasswordInput") ? document.getElementById("newOtpPasswordInput").value : "";

  if (!isPasswordStrong(newPass)) {
    alert("⚠️ Please enter a strong password!\n(8+ chars, 1 Uppercase, 1 Number, 1 Special character)");
    return;
  }

  showPgfLoader("Updating password...");

  const { data: dbUser, error } = await _supabase
    .from('pgf_users')
    .select('forgot_otp')
    .eq('email', currentUser.email)
    .limit(1)
    .maybeSingle();

  if (error || !dbUser || dbUser.forgot_otp !== enteredOtp) {
    hidePgfLoader();
    alert("❌ Invalid OTP! Please enter the correct 6-digit OTP.");
    return;
  }

  const { error: updateErr } = await _supabase
    .from('pgf_users')
    .update({ password: newPass, forgot_otp: null })
    .eq('email', currentUser.email);

  hidePgfLoader();

  if (updateErr) {
    alert("Password update error: " + updateErr.message);
    return;
  }

  if (profileTimerInterval) {
    clearInterval(profileTimerInterval);
    profileTimerInterval = null;
  }

  closeChangePasswordModal();

  const otpForm = document.getElementById("passwordChangeOtpForm");
  if (otpForm) otpForm.reset();

  switchToStandardPasswordMode();

  const pSendBtn = document.getElementById("sendProfileOtpBtn");
  const pVerBlock = document.getElementById("otpVerifySectionBlock");
  if (pSendBtn) pSendBtn.style.display = "block";
  if (pVerBlock) pVerBlock.style.display = "none";

  alert("✅ Password successfully reset & updated in Supabase cloud!");
}

function handleLogout() {
  // 1. Loader show karo ane message aapo
  showPgfLoader("Logging out, please wait...");

  // 2. Thodi sec (500ms) no smooth time aapo jethi user ne loading ane blur asar dekhay
  setTimeout(() => {
    currentUser = null;
    localStorage.removeItem('pgf_session');
    
    const ordersModal = document.getElementById("userOrdersModal");
    if (ordersModal) ordersModal.classList.remove("active-modal");

    const bookingsModal = document.getElementById("userBookingsModal");
    if (bookingsModal) bookingsModal.classList.remove("active-modal");

    const filterModal = document.getElementById("adminFilterPopupModal");
    if (filterModal) filterModal.classList.remove("active-modal");

    const userProfileDropdown = document.getElementById("userProfileDropdownPanel");
    if (userProfileDropdown) userProfileDropdown.style.display = "none";

    // 👇 YAHAN YEH CODE ADD KAREIN (taaki logout hote hi admin badge gayab ho jaye)
    const adminBadge = document.getElementById("adminHeaderBadge");
    if (adminBadge) {
      adminBadge.style.display = "none";
    }

    // Session update karo
    checkUserSession();

    // 3. Logout thai gaya pachi loader bandh karo
    hidePgfLoader();
  }, 500);
}

function toggleOrderDetailsView(orderId) {
  const panel = document.getElementById(`order-details-${orderId}`);
  const arrow = document.getElementById(`arrow-${orderId}`);
  if (!panel) return;
  if (panel.style.display === "none" || panel.style.display === "") {
    panel.style.display = "block";
    if (arrow) arrow.textContent = "▲";
  } else {
    panel.style.display = "none";
    if (arrow) arrow.textContent = "▼";
  }
}

function loadUserPanelData() {
  if (!currentUser) return;
  const oList = document.getElementById("userOrdersList");
  const bList = document.getElementById("userBookingsList");
  const historyCertWrapper = document.getElementById("historyCertificateWrapper");
  const historyCertContainer = document.getElementById("historyCertificatesContainer");
  
  const myOrders = orderRegistry.filter(o => o && o.email === currentUser.email);
  const myBookings = bookingsRegistry.filter(b => b && b.email === currentUser.email);

  if (oList) {
    oList.innerHTML = myOrders.length ? myOrders.map(o => {
      const isDelivered = o.status === 'Delivered' || o.trackingStage === 'Delivered';
      const isApproved = o.status === 'Approved' || isDelivered;
      const isCancelled = o.status && o.status.startsWith('Cancelled');
      const isRejected = o.status && o.status.startsWith('Rejected');
      const isPending = o.status === 'Pending Verification';

      const stage = o.trackingStage || (isDelivered ? 'Delivered' : (isApproved ? 'Packed' : 'Placed'));
      const orderPlacedDate = o.dateLogged || new Date().toLocaleDateString('en-IN');
      const paymentDateStr = o.paymentDate || orderPlacedDate;
      const courier = o.courierName || "Ekart Logistics";
      const awb = o.trackingNumber || ("FMPC" + Math.floor(1000000000 + Math.random() * 9000000000));
      const loc = o.currentLocation || "Farm Facility";
      const arrivalDeliveryDate = o.deliveryDays || "2-4 Business Days";
      const exactDeliveredDate = o.deliveredDate || orderPlacedDate;
      const exactCancelledDate = o.cancelledDate || orderPlacedDate;
      const refundCompletedDate = o.refundCreditedDate || orderPlacedDate;
      const prodImg = getOrderProductImage(o.products);

      const stageMap = { 'Placed': 1, 'Packed': 2, 'Shipped': 3, 'OutForDelivery': 4, 'Delivered': 5 };
      const curLevel = stageMap[stage] || (isDelivered ? 5 : (isApproved ? 2 : 1));

      let statusDotColor = "#16a34a";
      let statusText = "Delivered on " + (isDelivered ? exactDeliveredDate : arrivalDeliveryDate);
      let subtitleText = `Delivered via ${courier} | Current Location: ${loc}`;

      if (isPending) {
        statusDotColor = "#eab308";
        statusText = "Verification Pending";
        subtitleText = `Payment made on ${paymentDateStr} - Reviewing`;
      } else if (isCancelled) {
        if (o.refundStage === 'Refund Credited') {
          statusDotColor = "#16a34a";
          statusText = "Refund Completed " + refundCompletedDate;
          subtitleText = `Cancelled on ${exactCancelledDate} | Refund credited to UPI`;
        } else {
          statusDotColor = "#ea580c";
          statusText = "Cancelled on " + exactCancelledDate;
          subtitleText = `Live Status: Cancelled | ${o.refundStage || 'Refund Initiated'}`;
        }
      } else if (isRejected) {
        statusDotColor = "#ef4444";
        statusText = "Order Rejected";
        subtitleText = "Payment Not Verified / Invalid UTR";
      } else {
        if (stage === 'Placed') { statusText = "Order Placed " + orderPlacedDate; subtitleText = `Payment Date: ${paymentDateStr} | Status: Order Placed at Farm Desk`; }
        else if (stage === 'Packed') { statusText = "Seller Packed & Ready"; subtitleText = `Dispatched with ${courier} | 📍 Location: ${loc}`; }
        else if (stage === 'Shipped') { statusText = "Shipped via " + courier; subtitleText = `AWB: ${awb} | 📍 Live Location: ${loc}`; }
        else if (stage === 'OutForDelivery') { statusText = "Out For Delivery"; subtitleText = `Arriving Today via ${courier} | 📍 Location: ${loc}`; }
        else if (stage === 'Delivered') { statusText = "Delivered on " + exactDeliveredDate; subtitleText = `Delivered safely to doorstep via ${courier}`; }
      }

      return `
        <div style="border: 1px solid #e2e8f0; border-radius: 12px; margin-bottom: 14px; background:#fff; overflow: hidden; box-shadow: 0 1px 4px rgba(0,0,0,0.04);">
          <div onclick="toggleOrderDetailsView('${o.orderId}')" style="display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; cursor: pointer; gap: 10px; background: #ffffff; overflow-x: auto; -webkit-overflow-scrolling: touch;">
            <div style="display: flex; align-items: center; gap: 12px; min-width: 180px; flex: 1;">
              <img src="${prodImg}" alt="Product Photo" style="width: 58px; height: 58px; object-fit: cover; border-radius: 8px; border: 1px solid #e2e8f0; flex-shrink: 0; background:#f8fafc;">
              <div>
                <strong style="font-size: 13.5px; color: #1e293b; display: block; line-height: 1.3;">${o.products}</strong>
                <span style="font-size: 11.5px; color: #64748b; margin-top: 2px; display: block;">
                  Ref: ${o.orderId} | Paid Date: <strong>${paymentDateStr}</strong><br>Total: <strong style="color: #0f172a;">₹${o.total}</strong>
                </span>
              </div>
            </div>

            <div style="text-align: right; min-width: 160px; flex-shrink: 0;">
              <div style="display: flex; align-items: center; justify-content: flex-end; gap: 5px;">
                <span style="width: 8px; height: 8px; border-radius: 50%; background: ${statusDotColor}; display: inline-block; flex-shrink: 0;"></span>
                <strong style="font-size: 12.5px; color: #1e293b; white-space: nowrap;">${statusText}</strong>
              </div>
              <div style="font-size: 11px; color: #64748b; margin-top: 2px; line-height: 1.2;">${subtitleText}</div>
            </div>

            <span id="arrow-${o.orderId}" style="font-size: 11px; color: #94a3b8; margin-left: 4px; flex-shrink: 0;">▼</span>
          </div>

          <div id="order-details-${o.orderId}" style="display: none; padding: 14px 16px; background: #f8fafc; border-top: 1px solid #f1f5f9;">
            <div style="background:#fff; padding: 12px; border-radius: 8px; border: 1px solid #e2e8f0; font-size:13px; margin-bottom: 12px; line-height:1.6;">
              <div><strong>📅 Order Placed Date:</strong> <span style="color:#0284c7; font-weight:bold;">${orderPlacedDate}</span></div>
              <div><strong>💳 Payment Date & Time:</strong> <span style="color:#16a34a; font-weight:bold;">${paymentDateStr}</span></div>
              <div><strong>Shipping Address:</strong> <span style="color:#475569;">${o.address || 'N/A'}</span></div>
              <div><strong>Contact Number:</strong> <span style="color:#475569;">${o.phone || 'N/A'}</span></div>
              <div style="margin-top:4px;"><strong>Payment Mode:</strong> <span class="badge" style="background:#eef2ff; color:#3730a3;">${o.paymentMode || 'UPI'}</span> | <strong>Txn ID:</strong> <code>${o.txnId || 'N/A'}</code> | <strong>Your UPI:</strong> <code style="color:var(--accent); font-weight:bold;">${o.userUpiId || 'N/A'}</code></div>
              
              ${isDelivered ? `
                <div style="margin-top:8px; background:#f0fdf4; padding:10px 12px; border-radius:6px; border:1px solid #bbf7d0; color:#15803d; font-size:13px; line-height:1.5;">
                  <strong>🎉 Successfully Delivered On:</strong> <span style="font-weight:800; font-size:14px; text-decoration:underline;">${exactDeliveredDate}</span><br>
                  <strong>📦 Courier Partner:</strong> <span>${courier}</span> (AWB: <code>${awb}</code>)<br>
                  <strong>📍 Final Destination Location:</strong> <span>${loc}</span>
                </div>
              ` : (isApproved && !isCancelled && !isRejected ? `
                <div style="margin-top:8px; background:#f0fdf4; padding:10px 12px; border-radius:6px; border:1px solid #bbf7d0; color:#15803d; font-size:13px; line-height:1.5;">
                  <strong>🚚 Expected Delivery Date:</strong> <span style="font-weight:800; font-size:14px; text-decoration:underline;">${arrivalDeliveryDate}</span><br>
                  <strong>📦 Dispatched Courier:</strong> <span>${courier}</span> (AWB: <code>${awb}</code>)<br>
                  <strong>📍 Live Current Location (Order Kaha Hai):</strong> <span style="color:#0284c7; font-weight:bold; font-size:14px;">${loc}</span>
                </div>
              ` : '')}
            </div>

            ${isPending ? `
              <div style="background: #fffbeb; border: 1px solid #fcd34d; border-radius: 8px; padding: 10px; font-size: 13px; color: #92400e;">
                ⏳ <strong>Status: Verification Pending</strong><br>
                <span style="font-size:12px;">Admin payment verify kar raha hai. Payment Date: <strong>${paymentDateStr}</strong>. Approve hote hi live tracking aur current location activate ho jayegi.</span>
              </div>
            ` : ''}

            ${(isApproved || stage === 'Placed') && !isCancelled && !isRejected ? `
              <div style="background: #ffffff; padding: 16px; border-radius: 8px; border: 1px solid #e2e8f0;">
                <div class="vertical-timeline">
                  <div class="timeline-step ${curLevel >= 1 ? 'completed' : ''}">
                    <div class="timeline-dot"></div>
                    <div class="timeline-title">Order Confirmed & Paid <span>(${paymentDateStr})</span></div>
                    <div class="timeline-desc">Payment confirmed on ${paymentDateStr}. Order placed successfully.</div>
                  </div>

                  <div class="timeline-step ${curLevel >= 2 ? 'completed' : ''}">
                    <div class="timeline-dot"></div>
                    <div class="timeline-title">Seller Processed & Packed</div>
                    <div class="timeline-desc">Packed at Farm Hub. Dispatched via <strong>${courier}</strong>.</div>
                    <div class="timeline-desc" style="color:#0284c7; font-size:12px;">📍 Current Live Status Location: <strong>${loc}</strong></div>
                  </div>

                  <div class="timeline-step ${curLevel >= 3 ? 'completed' : ''}">
                    <div class="timeline-dot"></div>
                    <div class="timeline-title">Shipped (In Transit)</div>
                    <div class="timeline-desc"><strong>${courier} - AWB: ${awb}</strong></div>
                    <div class="timeline-desc" style="color:#0284c7; font-size:12px;">📍 Current Live Location Hub: <strong>${loc}</strong></div>
                  </div>

                  <div class="timeline-step ${curLevel >= 4 ? 'completed' : ''}">
                    <div class="timeline-dot"></div>
                    <div class="timeline-title">Out For Delivery</div>
                    <div class="timeline-desc">Out for delivery with ${courier} executive. (📍 ${loc})</div>
                  </div>

                  <div class="timeline-step ${curLevel >= 5 ? 'completed' : ''}">
                    <div class="timeline-dot"></div>
                    <div class="timeline-title" style="${isDelivered ? 'color:#16a34a; font-weight:bold;' : ''}">
                      ${isDelivered ? `Delivered Safely (${exactDeliveredDate})` : `Arriving By (${arrivalDeliveryDate})`}
                    </div>
                    <div class="timeline-desc">${isDelivered ? `Successfully delivered to your doorstep on ${exactDeliveredDate}.` : 'Item will arrive at your address soon.'}</div>
                  </div>
                </div>
              </div>
            ` : ''}

            ${isCancelled ? `
              <div style="background: #ffffff; padding: 16px; border-radius: 8px; border: 1px solid ${o.refundStage === 'Refund Credited' ? '#86efac' : '#fed7aa'};">
                <div style="background:${o.refundStage === 'Refund Credited' ? '#f0fdf4' : '#fff7ed'}; padding:12px; border-radius:8px; border-left:4px solid ${o.refundStage === 'Refund Credited' ? '#16a34a' : '#ea580c'}; margin-bottom:12px;">
                  <strong style="color:${o.refundStage === 'Refund Credited' ? '#15803d' : '#c2410c'}; font-size:14px;">
                    ${o.refundStage === 'Refund Credited' ? `✅ Refund Completed on ${refundCompletedDate}` : `Order Cancelled on ${exactCancelledDate}`}
                  </strong>
                  <p style="margin: 4px 0 0 0; font-size: 12.5px; color:${o.refundStage === 'Refund Credited' ? '#166534' : '#7c2d12'};">
                    ${o.refundStage === 'Refund Credited' 
                      ? `• Refund of <strong>₹${o.total}</strong> has been transferred successfully on <strong>${refundCompletedDate}</strong> to your UPI ID: <strong>${o.userUpiId || 'Linked Bank'}</strong>.` 
                      : `• Order was cancelled on <strong>${exactCancelledDate}</strong>. Refund of ₹${o.total} will be credited to your UPI ID: <strong>${o.userUpiId || 'Registered Account'}</strong>.`}
                  </p>
                </div>

                <div class="vertical-timeline">
                  <div class="timeline-step completed cancelled-line">
                    <div class="timeline-dot"></div>
                    <div class="timeline-title">Order Placed & Paid <span>(${paymentDateStr})</span></div>
                    <div class="timeline-desc">Payment was logged on ${paymentDateStr}.</div>
                  </div>
                  
                  <div class="timeline-step ${o.refundStage === 'Refund Credited' ? 'completed' : 'cancelled'}">
                    <div class="timeline-dot" style="${o.refundStage === 'Refund Credited' ? 'background:#16a34a;' : ''}"></div>
                    <div class="timeline-title" style="color:${o.refundStage === 'Refund Credited' ? '#16a34a' : '#ef4444'};">
                      ${o.refundStage === 'Refund Credited' ? `Refund Completed (${refundCompletedDate})` : `Order Cancelled (${exactCancelledDate})`}
                    </div>
                    <div class="timeline-desc">${o.refundStage === 'Refund Credited' ? `Full refund of ₹${o.total} credited to your UPI.` : `Live Status: Cancelled on ${exactCancelledDate}. Reason: ${o.status.replace('Cancelled (Reason: ', '').replace(')', '')}`}</div>
                  </div>
                </div>
              </div>
            ` : ''}

            ${isRejected ? `
              <div style="background: #fef2f2; border: 1px solid #f87171; border-radius: 8px; padding: 12px;">
                <strong style="color: #991b1b; font-size: 14px;">❌ Order Rejected</strong>
                <p style="margin: 4px 0 0 0; font-size: 12px; color: #7f1d1d;"><strong>Payment Date:</strong> ${paymentDateStr} | <strong>Reason:</strong> ${o.status.replace('Rejected (Reason: ', '').replace(')', '')}</p>
              </div>
            ` : ''}

          </div>
        </div>
      `;
    }).join("") : "No active orders mapped for this profile.";
  }

  if (bList) {
    bList.innerHTML = myBookings.length ? myBookings.map(b => {
      const isConfirmed = b.status === 'Confirmed' || b.status === 'Approved';
      const isRejectedBooking = b.status && b.status.startsWith('Rejected');
      let statusColor = isConfirmed ? 'var(--accent)' : (isRejectedBooking ? 'var(--danger)' : 'var(--warn)');
      
      let statusText = isConfirmed ? 'Booking Confirmed' : (b.status || 'Pending Verification');
      
      // Certificate Approved hone par show hoga
      const certActionSection = b.certIssued ? `
        <div style="margin-top: 10px; background: #f0fdf4; padding: 10px 12px; border-radius: 8px; border: 1px solid #bbf7d0; display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
          <div>
            <span style="color: var(--accent); font-weight: bold; font-size: 13px;">📜 Training Certificate Approved & Ready!</span><br>
            <small class="muted">Approved Date: ${b.certIssueDate || 'Issued'}</small>
          </div>
          <button type="button" class="btn" style="padding: 6px 14px; font-size: 12px; min-height: 32px; background: var(--accent);" onclick="downloadCertificatePDF('${b.bookingId}')">📥 Download Certificate PDF</button>
        </div>
      ` : '';

      // Letterpad Approved hone par show hoga
      const letterpadActionSection = b.letterpadIssued ? `
        <div style="margin-top: 10px; background: #f5f3ff; padding: 10px 12px; border-radius: 8px; border: 1px solid #ddd6fe; display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
          <div>
            <span style="color: #6d28d9; font-weight: bold; font-size: 13px;">📝 Official Letterpad Approved & Ready!</span><br>
            <small class="muted">Approved Date: ${b.letterpadIssueDate || 'Issued'}</small>
          </div>
          <button type="button" class="btn" style="padding: 6px 14px; font-size: 12px; min-height: 32px; background: #7c3aed;" onclick="downloadLetterpadPDF('${b.bookingId}')">📥 Download Letterpad PDF</button>
        </div>
      ` : '';

      const pendingNoteSection = (isConfirmed && !b.certIssued && !b.letterpadIssued)
        ? `<div style="margin-top:8px; color:#d97706; font-size:12px;">⏳ Step 1: Booking Confirmed. Certificate / Letterpad approval pending hai.</div>`
        : '';
      return `
        <div style="border: 1px solid #cbd5e1; border-radius: 10px; margin-bottom: 12px; background:#fff; overflow:hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.04);">
         <div onclick="toggleBookingDetailsView('${b.bookingId}')" style="padding: 12px 14px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; background: #fff;">
            <div>
              <strong>${b.type || 'Program'} Training Booking</strong><br>
              <div style="display:flex; gap:6px; flex-wrap:wrap; margin: 4px 0;">
                ${b.certIssued ? `<span class="badge" style="background:#dcfce7; color:#15803d; font-size:10px;">📜 Certificate Ready</span>` : ''}
                ${b.letterpadIssued ? `<span class="badge" style="background:#ede9fe; color:#6d28d9; font-size:10px;">📝 Letterpad Ready</span>` : ''}
              </div>
              <small class="muted">Ref ID: ${b.bookingId} | Date: ${b.dateLogged || ''}</small>
            </div>
            <div style="text-align: right;">
              <span style="color:${statusColor}; font-weight:bold; font-size:12.5px;">${statusText}</span>
              <span id="booking-arrow-${b.bookingId}" style="font-size: 11px; color: #94a3b8; margin-left: 6px;">▼</span>
            </div>
          </div>

          <div id="booking-details-${b.bookingId}" style="display: none; padding: 14px; background: #f8fafc; border-top: 1px solid #f1f5f9; font-size: 13px; line-height: 1.6;">
            <div><strong>📌 Booking Type:</strong> <span style="font-weight:bold; color:var(--accent);">${b.type} Program</span></div>
            <div><strong>📅 Booked Date & Time:</strong> <span>${b.dateLogged || 'N/A'}</span></div>
            <div><strong>💰 Fee Paid:</strong> <span style="color:#16a34a; font-weight:bold;">Rs ${b.fee || 0}</span></div>
            <div><strong>💳 Payment Mode & UTR:</strong> <span>${b.paymentMode || 'UPI'}</span> | Txn: <code>${b.txnId || 'N/A'}</code></div>
            <div><strong>📱 Your UPI ID:</strong> <code style="color:var(--accent); font-weight:bold;">${b.userUpiId || 'N/A'}</code></div>
            ${b.type === 'Student' ? `
              <div><strong>🎓 College:</strong> ${b.college || 'N/A'} (${b.course || 'N/A'})</div>
              <div><strong>🏷️ Roll / Enrollment:</strong> ${b.enrollment || 'N/A'}</div>
              <div><strong>⏳ Internship Period:</strong> ${b.start || 'N/A'} to ${b.end || 'N/A'}</div>
            ` : `
              <div><strong>👨‍🌾 Training Session Date:</strong> ${b.date || 'N/A'}</div>
            `}
            ${certActionSection}
            ${letterpadActionSection}
            ${pendingNoteSection}
          </div>
        </div>
      `;
    }).join("") : "No course training applications logged.";
  }
}

// =========================================================
// APPROVE & DOWNLOAD OFFICIAL LETTERPAD FOR USER
// =========================================================

window.issueUserLetterpad = async function(idx) {
  const target = bookingsRegistry[idx];
  if (!target) return;

  if (confirm(`Kya aap ${target.name} ke liye Official Letterpad approve karna chahte hain?`)) {
    const todayDate = getTodayIsoString();
    showPgfLoader("Approving Official Letterpad...");

    const { error } = await _supabase
      .from('pgf_bookings')
      .update({
        letterpad_issued: true,
        letterpad_issue_date: todayDate
      })
      .eq('booking_id', target.bookingId);

    hidePgfLoader();

    if (error) {
      alert("❌ Error approving letterpad: " + error.message);
      return;
    }

    target.letterpadIssued = true;
    target.letterpadIssueDate = todayDate;

    pushNotification(
      target.email,
      '📝 Official Letterpad Approved!',
      `Your Pure Grow Farm Official Letterpad (#${target.bookingId}) is approved and ready to download.`,
      'certificate'
    );

    alert(`✅ Official Letterpad Approved on ${todayDate} & Saved to Supabase!`);
    populateAdminDashboardTables();
  }
};

window.downloadLetterpadPDF = function(bookingId) {
  const targetBooking = bookingsRegistry.find(b => b && b.bookingId === bookingId);
  if (!targetBooking) return alert("Record not found.");
  if (!targetBooking.letterpadIssued) return alert("Letterpad has not been approved yet by Farm Admin.");

  const basePath = window.location.origin + window.location.pathname.substring(0, window.location.pathname.lastIndexOf('/') + 1);
  const bgImgUrl = basePath + "mushroom/PGF latter pad.jpg";
  const sohamSignUrl = basePath + "mushroom/soham sign1.png";
  const jeetSignUrl = basePath + "mushroom/jeet sign1.png";

  const issueDate = targetBooking.letterpadIssueDate || getTodayIsoString();
  const isStudent = targetBooking.type === "Student";

  const certHeading = isStudent 
    ? "INTERNSHIP COMPLETION LETTER" 
    : "FARMER TRAINING COMPLETION LETTER";

  const letterBodyHTML = isStudent
    ? `
      <div style="text-align:center; font-size:17px; font-weight:800; text-decoration:underline; color:#1e4620; margin-bottom:10px; letter-spacing:0.5px;">
        ${certHeading}
      </div>
      <div style="text-align:center; font-size:13.5px; font-weight:700; color:#0f172a; margin-bottom:14px;">
        TO WHOMSOEVER IT MAY CONCERN
      </div>
      <p style="margin:0 0 10px 0;">
        This is to certify that Mr./Ms. <strong>${targetBooking.name.toUpperCase()}</strong> (Enrollment No.: <strong>${targetBooking.enrollment || 'N/A'}</strong>), a student of <strong>${targetBooking.college || 'N/A'}</strong>, has successfully completed an Internship Program at <strong>PURE GROW FARM</strong>.
      </p>
      <p style="margin:0 0 10px 0;">
        The internship was conducted from <strong>${targetBooking.start || 'N/A'}</strong> to <strong>${targetBooking.end || 'N/A'}</strong> in the field of Mushroom Cultivation and Farming.
      </p>
      <p style="margin:0 0 6px 0;">
        During the internship, the student received practical and theoretical knowledge of:
      </p>
      <div style="padding-left:18px; margin:0 0 10px 0; line-height:1.55;">
        1. Introduction to Mushroom Cultivation.<br>
        2. Raw Material and Substrate Preparation.<br>
        3. Mushroom Spawn and Spawning Techniques.<br>
        4. Bag Filling and Incubation Process.<br>
        5. Fruiting, Temperature and Humidity Management.<br>
        6. Mushroom Harvesting and Post-Harvest Management.<br>
        7. Mushroom Drying, Powder Processing and Packaging.<br>
        8. Basic Mushroom Farming and Business Management.
      </div>
      <p style="margin:0 0 8px 0;">
        During the internship period, the student's performance, discipline and participation were found to be satisfactory.
      </p>
      <p style="margin:0 0 12px 0;">
        We wish the student every success in their future academic and professional career.
      </p>
      <div style="font-weight:bold; color:#1e4620; margin-top:8px;">
        For PURE GROW FARM
      </div>
    `
    : `
      <div style="text-align:center; font-size:17px; font-weight:800; text-decoration:underline; color:#1e4620; margin-bottom:10px; letter-spacing:0.5px;">
        ${certHeading}
      </div>
      <div style="text-align:center; font-size:13.5px; font-weight:700; color:#0f172a; margin-bottom:14px;">
        TO WHOMSOEVER IT MAY CONCERN
      </div>
      <p style="margin:0 0 10px 0;">
        This is to certify that Mr./Ms. <strong>${targetBooking.name.toUpperCase()}</strong>, has successfully participated in a One-Day Mushroom Cultivation Training Program organized by <strong>PURE GROW FARM</strong> on <strong>${targetBooking.date || 'N/A'}</strong>.
      </p>
      <p style="margin:0 0 6px 0;">
        During the training program, the participant received theoretical and practical knowledge of:
      </p>
      <div style="padding-left:18px; margin:0 0 10px 0; line-height:1.6;">
        1. Introduction to Oyster Mushroom Cultivation.<br>
        2. Raw Material and Substrate Preparation.<br>
        3. Mushroom Spawn and Spawning Techniques.<br>
        4. Bag Filling and Incubation Process.<br>
        5. Fruiting and Environmental Management.<br>
        6. Mushroom Harvesting and Post-Harvest Management.<br>
        7. Mushroom Drying and Processing.
      </div>
      <p style="margin:0 0 8px 0;">
        The participant actively participated in the training and gained basic practical knowledge of mushroom cultivation.
      </p>
      <p style="margin:0 0 12px 0;">
        We appreciate their interest in modern agricultural practices and wish them success in their future farming activities.
      </p>
      <div style="font-weight:bold; color:#1e4620; margin-top:8px;">
        For PURE GROW FARM
      </div>
    `;

  const letterHTML = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Pure Grow Farm - ${certHeading} (${targetBooking.name})</title>
  <style>
    @page { size: A4 portrait; margin: 0; }
    html, body {
      width: 210mm;
      height: 297mm;
      margin: 0 !important;
      padding: 0 !important;
      background: #fff;
      font-family: Arial, Helvetica, sans-serif;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .page-sheet {
      position: relative;
      width: 210mm;
      height: 297mm;
      overflow: hidden;
    }
    .bg-template {
      position: absolute;
      top: 0; left: 0;
      width: 210mm;
      height: 297mm;
      object-fit: fill;
      z-index: 1;
    }
    .content-layer {
      position: relative;
      z-index: 2;
      padding: 50mm 18mm 58mm 18mm;
      box-sizing: border-box;
    }
    .date-line {
      text-align: right;
      font-size: 13px;
      font-weight: bold;
      color: #111;
      margin-bottom: 10px;
    }
    .body-text {
      font-size: 13.5px;
      line-height: 1.55;
      color: #0f172a;
      text-align: justify;
    }
    .signatures-row {
  position: absolute;
  bottom: 40.8mm;
  left: 0;
  width: 210mm;
  display: flex;
  justify-content: space-between;
  padding: 0 14mm;
  box-sizing: border-box;
  z-index: 3;
}
    .sign-slot {
      width: 62mm;
      height: 20mm;
      display: flex;
      align-items: flex-end; /* center ki jagah flex-end */
      justify-content: center;
    }
    .sign-slot img {
      max-width: 52mm;
      max-height: 20mm;
      object-fit: contain;
      mix-blend-mode: multiply;
    }
  </style>
</head>
<body>
  <div class="page-sheet">
    <img src="${bgImgUrl}" class="bg-template" alt="Pure Grow Farm Letterpad">
    <div class="content-layer">
      <div class="date-line">Date: ${issueDate}</div>
      <div class="body-text">${letterBodyHTML}</div>
    </div>
    <div class="signatures-row">
      <div class="sign-slot"><img src="${sohamSignUrl}" alt="Soham N Gajera"></div>
      <div class="sign-slot"><img src="${jeetSignUrl}" alt="Jeet A Gajera"></div>
    </div>
  </div>
  <script>
    window.onload = function() { setTimeout(function() { window.print(); }, 450); };
  <\/script>
</body>
</html>`;

  const blob = new Blob([letterHTML], { type: 'text/html;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);
  const win = window.open(blobUrl, '_blank');
  if (!win) window.location.href = blobUrl;
}; 

function toggleBookingDetailsView(bookingId) {
  const panel = document.getElementById(`booking-details-${bookingId}`);
  const arrow = document.getElementById(`booking-arrow-${bookingId}`);
  if (!panel) return;
  if (panel.style.display === "none" || panel.style.display === "") {
    panel.style.display = "block";
    if (arrow) arrow.textContent = "▲";
  } else {
    panel.style.display = "none";
    if (arrow) arrow.textContent = "▼";
  }
}

// =========================================================
// 3-DOTS MENU TOGGLE & SELECTION LOGIC
// =========================================================

// 3-Dot Dropdown Open/Close Toggle
function toggleAdminNavDropdown(e) {
  if (e) e.stopPropagation();
  const panel = document.getElementById("adminNavDropdownPanel");
  if (!panel) return;
  panel.style.display = (panel.style.display === "flex") ? "none" : "flex";
}

// Menu item select hone par tab switch + title update + auto-close
function selectErpMenuTab(tabId, buttonId, pageTitle) {
  switchErpTab(tabId, buttonId);

  // Active Page Title Label update
  const titleEl = document.getElementById("activeErpPageTitle");
  if (titleEl && pageTitle) {
    titleEl.textContent = pageTitle;
  }

  // Active Menu Highlight update
  document.querySelectorAll(".admin-menu-item").forEach(item => {
    item.classList.remove("active-menu-item");
  });
  const selectedBtn = document.getElementById(buttonId);
  if (selectedBtn) {
    selectedBtn.classList.add("active-menu-item");
  }

  // Dropdown close karein
  const panel = document.getElementById("adminNavDropdownPanel");
  if (panel) {
    panel.style.display = "none";
  }
}

// Updated Tab Switcher
function switchErpTab(tabId, buttonId) {
  document.querySelectorAll('.erp-section').forEach(s => s.classList.remove('active'));
  const targetTab = document.getElementById(tabId);
  if (targetTab) targetTab.classList.add('active');

  // Agar user Product Price & Delivery tab par click kare to cards re-render ho jayein
  if (tabId === 'erpProductPricingTab') {
    if (typeof fetchProductPricingFromCloud === "function") {
      fetchProductPricingFromCloud();
    }
    if (typeof renderAdminProductPricingCards === "function") {
      renderAdminProductPricingCards();
    }
  }
}

// Outside click hone par 3-Dot dropdown automatically close ho jaye
document.addEventListener("click", function(e) {
  const panel = document.getElementById("adminNavDropdownPanel");
  const btn = document.getElementById("btnAdmin3Dots");
  if (panel && btn && !btn.contains(e.target) && !panel.contains(e.target)) {
    panel.style.display = "none";
  }
});

function switchSubAccountingTab(subTabId) {
  document.querySelectorAll('.sub-accounting-section').forEach(section => section.style.display = 'none');
  document.getElementById(subTabId).style.display = 'block';
  
  const buttons = ['btnSubTabDryStock', 'btnSubTabExpense', 'btnSubTabSell', 'btnSubTabBuy', 'btnSubTabDamage'];
  buttons.forEach(bId => {
    if(document.getElementById(bId)) document.getElementById(bId).style.background = 'var(--muted)';
  });
  
  let targetActiveButton = 'btn' + subTabId.charAt(0).toUpperCase() + subTabId.slice(1);
  if(document.getElementById(targetActiveButton)) document.getElementById(targetActiveButton).style.background = 'var(--accent)';
}

function switchExpCategoryTab(secId) {
  document.querySelectorAll('.exp-cat-section').forEach(sec => sec.style.display = 'none');
  document.getElementById(secId).style.display = 'block';
  
  ['btnExpCatFarm', 'btnExpCatMushroom', 'btnExpCatStudent'].forEach(bId => {
    const btn = document.getElementById(bId);
    if(btn) btn.style.background = 'var(--muted)';
  });
  
  if(secId === 'expCatFarmSec') {
    const btn = document.getElementById('btnExpCatFarm');
    if(btn) btn.style.background = 'var(--accent)';
  }
  if(secId === 'expCatMushroomSec') {
    const btn = document.getElementById('btnExpCatMushroom');
    if(btn) btn.style.background = 'var(--accent)';
  }
  if(secId === 'expCatStudentSec') {
    const btn = document.getElementById('btnExpCatStudent');
    if(btn) btn.style.background = 'var(--accent)';
  }
}

async function deleteUserAccount(idx) {
  const targetUser = usersDatabase[idx];
  if (!targetUser) return;

  if (confirm(`⚠️ Kya aap sach me ${targetUser.name} (${targetUser.email}) ka account database se permanently delete karna chahte hain?\n\nUser ko dobara naya account banana padega.`)) {
    
    const { error } = await _supabase
      .from('pgf_users')
      .delete()
      .eq('email', targetUser.email);

    if (error) {
      alert("❌ Database se delete karne me error aayi: " + error.message);
      return;
    }

    const deletionTime = new Date().toLocaleDateString('en-IN') + " " + new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
    
    await _supabase.from('pgf_deleted_users_log').insert([{
      name: targetUser.name,
      email: targetUser.email,
      phone: targetUser.phone || 'N/A',
      deleted_on: deletionTime,
      deleted_by: currentUser ? currentUser.name : 'Admin'
    }]);

    usersDatabase.splice(idx, 1);
    populateAdminDashboardTables();
    
    alert(`✅ Account successfully delete ho gaya hai aur database se remove kar diya gaya hai.`);
  }
}

function renderAdminLiveStockSummary() {
  const container = document.getElementById("adminLiveStockCardsContainer");
  if (!container) return;

  const dryProd = products.find(p => p.type === "dry") || { stock: 0 };
  const pinkDryProd = products.find(p => p.type === "pink_dry") || { stock: 0 };
  const powderProd = products.find(p => p.type === "powder") || { stock: 0 };
  const khakhraProd = products.find(p => p.type === "khakhra") || { stock: 0 };
  const papadProd = products.find(p => p.type === "papad") || { stock: 0 };

  // 1. Regular Dry Mushroom Stock (Pink ko chhodkar)
  const totalDailyDryKg = dailyDryStockRegistry
    .filter(item => item && !(item.notes || "").toLowerCase().includes("pink"))
    .reduce((sum, item) => sum + Number(item.qty || 0), 0);
  
  const totalBuyDryKg = purchasesRegistry
    .filter(p => p && p.product && p.product.toLowerCase().includes("dry") && !p.product.toLowerCase().includes("pink"))
    .reduce((sum, p) => sum + Number(p.qty || 0), 0);

  const totalSellDryKg = salesRegistry
    .filter(s => s && s.product && s.product.toLowerCase().includes("dry") && !s.product.toLowerCase().includes("pink"))
    .reduce((sum, s) => sum + Number(s.qty || 0), 0);

  // 2. Dry Pink Oyster Mushroom Stock (Alag Calculation)
  const totalDailyPinkDryKg = dailyDryStockRegistry
    .filter(item => item && (item.notes || "").toLowerCase().includes("pink"))
    .reduce((sum, item) => sum + Number(item.qty || 0), 0);

  const totalBuyPinkDryKg = purchasesRegistry
    .filter(p => p && p.product && p.product.toLowerCase().includes("pink") && p.product.toLowerCase().includes("dry"))
    .reduce((sum, p) => sum + Number(p.qty || 0), 0);

  const totalSellPinkDryKg = salesRegistry
    .filter(s => s && s.product && s.product.toLowerCase().includes("pink") && s.product.toLowerCase().includes("dry"))
    .reduce((sum, s) => sum + Number(s.qty || 0), 0);

  // 3. Powder, Khakhra & Papad Stock
  const totalBuyPowderKg = purchasesRegistry
    .filter(p => p && p.product && p.product.toLowerCase().includes("powder"))
    .reduce((sum, p) => sum + Number(p.qty || 0), 0);

  const totalSellPowder = salesRegistry
    .filter(s => s && s.product && s.product.toLowerCase().includes("powder"))
    .reduce((sum, s) => sum + Number(s.qty || 0), 0);

  const totalBuyKhakhraKg = purchasesRegistry
    .filter(p => p && p.product && p.product.toLowerCase().includes("khakhra"))
    .reduce((sum, p) => sum + Number(p.qty || 0), 0);
  const totalBuyKhakhraPackets = totalBuyKhakhraKg * 5;

  const totalSellKhakhra = salesRegistry
    .filter(s => s && s.product && s.product.toLowerCase().includes("khakhra"))
    .reduce((sum, s) => sum + Number(s.qty || 0), 0);

  const totalBuyPapadKg = purchasesRegistry
    .filter(p => p && p.product && p.product.toLowerCase().includes("papad"))
    .reduce((sum, p) => sum + Number(p.qty || 0), 0);
  const totalBuyPapadPackets = totalBuyPapadKg * 5;

  const totalSellPapad = salesRegistry
    .filter(s => s && s.product && s.product.toLowerCase().includes("papad"))
    .reduce((sum, s) => sum + Number(s.qty || 0), 0);

  // Helper function to extract exact ordered quantity from product string
  function getOrderQty(productsText, keyword, excludeKeyword = "") {
    try {
      let total = 0;
      const parts = productsText.split(',');
      parts.forEach(part => {
        const lowerPart = part.toLowerCase();
        const hasKeyword = lowerPart.includes(keyword);
        const hasExcluded = excludeKeyword ? lowerPart.includes(excludeKeyword) : false;

        if (hasKeyword && !hasExcluded) {
          const match = part.match(/\[x(\d+)\]/);
          if (match && match[1]) {
            total += parseInt(match[1], 10);
          } else {
            total += 1;
          }
        }
      });
      return total;
    } catch(e) {
      return 1;
    }
  }

  // Online Approved/Delivered Orders Calculation
  const approvedOrders = orderRegistry.filter(o => o && o.status && (o.status === 'Approved' || o.status === 'Delivered') && o.products);

  const totalOrderDryKg = approvedOrders.reduce((sum, o) => sum + getOrderQty(o.products, "dry", "pink"), 0);
  const totalOrderPinkDryKg = approvedOrders.reduce((sum, o) => sum + getOrderQty(o.products, "pink"), 0);
  const totalOrderPowder = approvedOrders.reduce((sum, o) => sum + getOrderQty(o.products, "powder"), 0);
  const totalOrderKhakhra = approvedOrders.reduce((sum, o) => sum + getOrderQty(o.products, "khakhra"), 0);
  const totalOrderPapad = approvedOrders.reduce((sum, o) => sum + getOrderQty(o.products, "papad"), 0);

  // Final Live Stock Calculations
  let calculatedDryStockKg = Math.max(0, (totalDailyDryKg + totalBuyDryKg) - (totalOrderDryKg + totalSellDryKg));
  dryProd.stock = calculatedDryStockKg;

  let calculatedPinkDryStockKg = Math.max(0, (totalDailyPinkDryKg + totalBuyPinkDryKg) - (totalOrderPinkDryKg + totalSellPinkDryKg));
  pinkDryProd.stock = calculatedPinkDryStockKg;

  let calculatedPowderStock = Math.max(0, ((calculatedDryStockKg + totalBuyPowderKg) * 10 - totalOrderPowder - totalSellPowder) / 10);
  powderProd.stock = calculatedPowderStock;

  let calculatedKhakhraStock = Math.max(0, totalBuyKhakhraPackets - (totalOrderKhakhra + totalSellKhakhra));
  khakhraProd.stock = calculatedKhakhraStock;

  let calculatedPapadStock = Math.max(0, totalBuyPapadPackets - (totalOrderPapad + totalSellPapad));
  papadProd.stock = calculatedPapadStock;

  saveProductsToStorage();
  renderProducts();

  container.innerHTML = `
    <div style="background: ${calculatedDryStockKg > 0 ? '#fefce8' : '#fee2e2'}; border: 1px solid ${calculatedDryStockKg > 0 ? '#fef08a' : '#fca5a5'}; padding: 12px; border-radius: 10px;">
      <div style="font-size: 12px; color: ${calculatedDryStockKg > 0 ? '#854d0e' : '#991b1b'}; font-weight: bold;">🌾 Dry Mushroom Stock</div>
      <div style="font-size: 20px; font-weight: 900; color: ${calculatedDryStockKg > 0 ? '#a16207' : '#dc2626'}; margin: 4px 0;">${calculatedDryStockKg.toFixed(2)} kg</div>
      <div style="font-size: 11px; font-weight: bold; color: ${calculatedDryStockKg > 0 ? '#16a34a' : '#dc2626'};">
        ${calculatedDryStockKg > 0 ? '🟢 Stock Available' : '🔴 Out of Stock'}
      </div>
    </div>

    <div style="background: ${calculatedPinkDryStockKg > 0 ? '#fdf2f8' : '#fee2e2'}; border: 1px solid ${calculatedPinkDryStockKg > 0 ? '#fbcfe8' : '#fca5a5'}; padding: 12px; border-radius: 10px;">
      <div style="font-size: 12px; color: ${calculatedPinkDryStockKg > 0 ? '#9d174d' : '#991b1b'}; font-weight: bold;">🌸 Dry Pink Mushroom Stock</div>
      <div style="font-size: 20px; font-weight: 900; color: ${calculatedPinkDryStockKg > 0 ? '#be185d' : '#dc2626'}; margin: 4px 0;">${calculatedPinkDryStockKg.toFixed(2)} kg</div>
      <div style="font-size: 11px; font-weight: bold; color: ${calculatedPinkDryStockKg > 0 ? '#16a34a' : '#dc2626'};">
        ${calculatedPinkDryStockKg > 0 ? '🟢 Stock Available' : '🔴 Out of Stock'}
      </div>
    </div>

    <div style="background: ${calculatedPowderStock > 0 ? '#f0fdf4' : '#fee2e2'}; border: 1px solid ${calculatedPowderStock > 0 ? '#bbf7d0' : '#fca5a5'}; padding: 12px; border-radius: 10px;">
      <div style="font-size: 12px; color: ${calculatedPowderStock > 0 ? '#166534' : '#991b1b'}; font-weight: bold;">🧪 Powder Stock (1kg=10 Packets)</div>
      <div style="font-size: 20px; font-weight: 900; color: ${calculatedPowderStock > 0 ? '#15803d' : '#dc2626'}; margin: 4px 0;">${(calculatedPowderStock * 10).toFixed(0)} packets</div>
      <div style="font-size: 11px; font-weight: bold; color: ${calculatedPowderStock > 0 ? '#16a34a' : '#dc2626'};">
        ${calculatedPowderStock > 0 ? '🟢 Stock Available' : '🔴 Out of Stock'}
      </div>
    </div>

    <div style="background: ${calculatedKhakhraStock > 0 ? '#fff7ed' : '#fee2e2'}; border: 1px solid ${calculatedKhakhraStock > 0 ? '#ffedd5' : '#fca5a5'}; padding: 12px; border-radius: 10px;">
      <div style="font-size: 12px; color: ${calculatedKhakhraStock > 0 ? '#9a3412' : '#991b1b'}; font-weight: bold;">🧇 Khakhra Stock (1kg=5 Packets)</div>
      <div style="font-size: 20px; font-weight: 900; color: ${calculatedKhakhraStock > 0 ? '#ea580c' : '#dc2626'}; margin: 4px 0;">${calculatedKhakhraStock} packs</div>
      <div style="font-size: 11px; font-weight: bold; color: ${calculatedKhakhraStock > 0 ? '#16a34a' : '#dc2626'};">
        ${calculatedKhakhraStock > 0 ? '🟢 Stock Available' : '🔴 Out of Stock'}
      </div>
    </div>

    <div style="background: ${calculatedPapadStock > 0 ? '#f0fdf4' : '#fee2e2'}; border: 1px solid ${calculatedPapadStock > 0 ? '#bbf7d0' : '#fca5a5'}; padding: 12px; border-radius: 10px;">
      <div style="font-size: 12px; color: ${calculatedPapadStock > 0 ? '#166534' : '#991b1b'}; font-weight: bold;">🫓 Papad Stock (1kg=5 Packets)</div>
      <div style="font-size: 20px; font-weight: 900; color: ${calculatedPapadStock > 0 ? '#15803d' : '#dc2626'}; margin: 4px 0;">${calculatedPapadStock} packs</div>
      <div style="font-size: 11px; font-weight: bold; color: ${calculatedPapadStock > 0 ? '#16a34a' : '#dc2626'};">
        ${calculatedPapadStock > 0 ? '🟢 Stock Available' : '🔴 Out of Stock'}
      </div>
    </div>
  `;
}


async function saveDailyDryStockEntry(e) {
  e.preventDefault();
  const rawDate = document.getElementById("dryLogDate").value;
  const qty = parseFloat(document.getElementById("dryLogQty").value);
 const variety = document.getElementById("dryLogVariety")?.value || "Dry";
const rawNotes = document.getElementById("dryLogNotes").value.trim();
const notes = variety === "Pink Dry" ? `[Pink Dry] ${rawNotes}` : rawNotes;
  

  if (isNaN(qty) || qty <= 0) {
    alert("Kripya valid dry weight dalein!");
    return;
  }

  const dryEntry = {
    dry_id: "DRY-" + Date.now().toString().slice(-4),
    date: rawDate ? new Date(rawDate).toLocaleDateString('en-IN') : new Date().toLocaleDateString('en-IN'),
    raw_iso_date: rawDate || getTodayIsoString(),
    qty: qty,
    notes: notes || "Daily Farm Drying Batch"
  };

  // 👇 Supabase cloud me insert
  const { error } = await _supabase.from('pgf_daily_dry_stock').insert([dryEntry]);
  if (error) { alert("Cloud Error: " + error.message); return; }

  dailyDryStockRegistry.unshift({
    dryId: dryEntry.dry_id, date: dryEntry.date, rawIsoDate: dryEntry.raw_iso_date, qty: dryEntry.qty, notes: dryEntry.notes
  });
  localStorage.setItem('pgf_daily_dry_stock', JSON.stringify(dailyDryStockRegistry));

  const dryProd = products.find(p => p.type === "dry");
  if (dryProd) {
    dryProd.stock = (dryProd.stock || 0) + qty;
    saveProductsToStorage();
    renderProducts();
  }

  e.target.reset();
  initDefaultDatePickers();
  renderDailyDryStockTable();
  renderAdminLiveStockSummary();
  alert(`✅ ${qty} kg Daily Dry Mushroom Stock successfully saved to Cloud!`);
}

async function deleteDailyDryEntry(idx) {
  const item = dailyDryStockRegistry[idx];
  if (!item) return;

  if (confirm(`Delete this dry stock entry (${item.qty} kg)?`)) {
    // 1. Supabase database se delete karein
    const { error } = await _supabase
      .from('pgf_daily_dry_stock')
      .delete()
      .eq('dry_id', item.dryId);

    if (error) {
      alert("Database delete error: " + error.message);
      return;
    }

    // 2. Local array & storage update
    const dryProd = products.find(p => p.type === "dry");
    if (dryProd) {
      dryProd.stock = Math.max(0, (dryProd.stock || 0) - item.qty);
      saveProductsToStorage();
      renderProducts();
    }
    
    dailyDryStockRegistry.splice(idx, 1);
    localStorage.setItem('pgf_daily_dry_stock', JSON.stringify(dailyDryStockRegistry));
    renderDailyDryStockTable();
    renderAdminLiveStockSummary();
    alert("✅ Dry stock entry successfully deleted from cloud!");
  }
}

function renderDailyDryStockTable() {
  const tbody = document.getElementById("dailyDryStockTableBody");
  const totalDisplay = document.getElementById("dailyDryTotalSum");
  if (!tbody) return;

  const selectedYear = document.getElementById("adminYearFilterSelect")?.value || "ALL";

  const filteredData = dailyDryStockRegistry.filter(item => {
    if (selectedYear === "ALL") return true;
    const itemDate = item.rawIsoDate || item.date || "";
    return itemDate.includes(selectedYear);
  });

  const totalDryWeight = filteredData.reduce((sum, item) => sum + Number(item.qty || 0), 0);
  if (totalDisplay) totalDisplay.textContent = `${totalDryWeight.toFixed(2)} kg`;

  if (!filteredData.length) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--muted); padding:16px;">No daily dry mushroom records found for year ${selectedYear}.</td></tr>`;
    return;
  }

  tbody.innerHTML = filteredData.map((item) => `
    <tr>
      <td>${item.date}</td>
      <td>${item.notes}</td>
      <td style="color:#a16207; font-weight:bold; font-size:14px;">${item.qty} kg</td>
      <td>
        <button type="button" class="btn" style="padding:2px 6px; min-height:auto; font-size:11px; background:var(--danger);" onclick="deleteDailyDryEntry(${dailyDryStockRegistry.indexOf(item)})">Delete</button>
      </td>
    </tr>
  `).join("");
}

function filterAdminOrdersTable() {
  const query = (document.getElementById("adminOrdersSearchInput")?.value || "").toLowerCase().trim();
  const rows = document.querySelectorAll("#adminOrdersTableBody tr");
  rows.forEach(row => {
    const text = row.textContent.toLowerCase();
    row.style.display = text.includes(query) ? "" : "none";
  });
}

function filterAdminBookingsTable() {
  const query = (document.getElementById("adminBookingsSearchInput")?.value || "").toLowerCase().trim();
  const rows = document.querySelectorAll("#adminBookingsTableBody tr");
  rows.forEach(row => {
    const text = row.textContent.toLowerCase();
    row.style.display = text.includes(query) ? "" : "none";
  });
}

function filterAdminUsersTable() {
  const query = (document.getElementById("adminUsersSearchInput")?.value || "").toLowerCase().trim();
  const rows = document.querySelectorAll("#adminUsersTableBody tr");
  rows.forEach(row => {
    const text = row.textContent.toLowerCase();
    row.style.display = text.includes(query) ? "" : "none";
  });
}

function filterSubTable(inputId, tbodyId) {
  const query = (document.getElementById(inputId)?.value || "").toLowerCase().trim();
  const rows = document.querySelectorAll(`#${tbodyId} tr`);
  rows.forEach(row => {
    const text = row.textContent.toLowerCase();
    row.style.display = text.includes(query) ? "" : "none";
  });
}

function handleAdminYearFilterChange() {
  populateAdminDashboardTables();
  computeFinancialLedgerStatements();
}

function clearPrintDateRange() {
  const s = document.getElementById("printStartDate");
  const e = document.getElementById("printEndDate");
  if (s) s.value = "";
  if (e) e.value = "";
}

// Helper: Kisi bhi date string (DD/MM/YYYY ya YYYY-MM-DD) ko midnight timestamp me badalne ke liye
function clearPrintDateRange() {
  const s = document.getElementById("printStartDate");
  const e = document.getElementById("printEndDate");
  if (s) s.value = "";
  if (e) e.value = "";
}

function parseRecordDateToMs(dateStr) {
  if (!dateStr) return 0;
  const clean = String(dateStr).split(" ")[0].replace(/,/g, "").trim();

  // Format: YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
    const [y, m, d] = clean.split("-").map(Number);
    return new Date(y, m - 1, d).getTime();
  }

  // Format: DD/MM/YYYY or D/M/YYYY
  if (clean.includes("/")) {
    const parts = clean.split("/").map(Number);
    if (parts.length >= 3) {
      let [d, m, y] = parts;
      if (y < 100) y += 2000;
      return new Date(y, m - 1, d).getTime();
    }
  }

  const fallback = new Date(dateStr).getTime();
  return isNaN(fallback) ? 0 : new Date(new Date(fallback).setHours(0, 0, 0, 0)).getTime();
}

function printActiveAdminReport() {
  const selectedYear = document.getElementById("adminYearFilterSelect")?.value || "ALL";
  const selectedSection = document.getElementById("printSectionFilterSelect")?.value || "ALL";
  const startDateVal = document.getElementById("printStartDate")?.value || "";
  const endDateVal = document.getElementById("printEndDate")?.value || "";

  let startMs = 0;
  let endMs = Infinity;
  let isCustomRange = false;

  if (startDateVal || endDateVal) {
    if (!startDateVal || !endDateVal) {
      alert("⚠️ Kripya Start Date aur End Date dono select karein!");
      return;
    }
    startMs = parseRecordDateToMs(startDateVal);
    endMs = parseRecordDateToMs(endDateVal);
    if (startMs > endMs) {
      alert("⚠️ Start Date, End Date se pehle ki honi chahiye!");
      return;
    }
    isCustomRange = true;
  }

  // Filter Matcher: Custom Date Range OR Selected Year
  const matchesFilter = (dateString) => {
    if (isCustomRange) {
      const recMs = parseRecordDateToMs(dateString);
      return recMs >= startMs && recMs <= endMs;
    }
    if (selectedYear === "ALL") return true;
    return String(dateString || "").includes(selectedYear);
  };

  const sectionLabels = {
    ALL: "All Sections (Complete Report)",
    OVERVIEW: "Overview & Live Summary Ledger",
    ORDERS: "Orders Manager Page",
    BOOKINGS: "Farm Bookings Page",
    ACCOUNTING: "Financial & Stock Page"
  };

  const filterBadgeText = isCustomRange
    ? `Date Range: ${new Date(startMs).toLocaleDateString('en-IN')} to ${new Date(endMs).toLocaleDateString('en-IN')}`
    : (selectedYear === "ALL" ? "All Years (Cumulative)" : `Fiscal Year: ${selectedYear}`);

  // 1. Orders Calculation
  const filteredOrders = orderRegistry.filter(o => {
    if (!o || !(o.status === 'Approved' || o.status === 'Delivered')) return false;
    return matchesFilter(o.rawIsoDate || o.dateLogged);
  });
  filteredOrders.sort((a, b) => parseRecordDateToMs(a.rawIsoDate || a.dateLogged) - parseRecordDateToMs(b.rawIsoDate || b.dateLogged));
  const orderTotal = filteredOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);

  // 2. Bookings Calculation
  const filteredBookings = bookingsRegistry.filter(b => {
    if (!b || !b.name || !(b.status === "Confirmed" || b.status === "Approved")) return false;
    return matchesFilter(b.dateLogged || b.date);
  });
  filteredBookings.sort((a, b) => parseRecordDateToMs(a.dateLogged || a.date) - parseRecordDateToMs(b.dateLogged || b.date));
  const farmBookingTotal = filteredBookings.reduce((sum, b) => sum + Number(b.fee || 0), 0);

  // 3. Sales Calculation
  const filteredSales = salesRegistry.filter(s => s && matchesFilter(s.date));
  const sellTotal = filteredSales.reduce((sum, s) => sum + Number(s.paidAmount !== undefined ? s.paidAmount : s.total || 0), 0);

  // 4. Purchases Calculation
  const filteredPurchases = purchasesRegistry.filter(p => p && matchesFilter(p.date));
  const buyTotal = filteredPurchases.reduce((sum, p) => sum + Number(p.paidAmount !== undefined ? p.paidAmount : p.total || 0), 0);

  // 5. Expenses Calculation
  const filteredExpenses = expensesRegistry.filter(e => e && e.category !== "Damage Received" && matchesFilter(e.date));
  const expenseTotal = filteredExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  let sohamBuyTotal = 0, jeetBuyTotal = 0, farmBuyTotal = 0;
  filteredPurchases.forEach(p => {
    const amt = Number(p.paidAmount !== undefined ? p.paidAmount : p.total || 0);
    if (p.funder === "Soham") sohamBuyTotal += amt;
    else if (p.funder === "Jeet") jeetBuyTotal += amt;
    else if (p.funder === "Farm") farmBuyTotal += amt;
  });

  let sohamExpOnly = 0, jeetExpOnly = 0, farmExpOnly = 0;
  filteredExpenses.forEach(e => {
    const amt = Number(e.amount || 0);
    if (e.payer === "Soham") sohamExpOnly += amt;
    else if (e.payer === "Jeet") jeetExpOnly += amt;
    else if (e.payer === "Farm") farmExpOnly += amt;
  });

  let sohamExpTotal = sohamExpOnly + sohamBuyTotal;
  let jeetExpTotal = jeetExpOnly + jeetBuyTotal;
  let farmExpTotal = farmExpOnly + farmBuyTotal;

  // 6. Damages Calculation
  const filteredDamages = expensesRegistry.filter(e => e && e.category === "Damage Received" && matchesFilter(e.date));
  const damageTotal = filteredDamages.reduce((sum, d) => sum + Number(d.amount || 0), 0);

  let sohamDmgTotal = 0, jeetDmgTotal = 0, farmDmgTotal = 0;
  filteredDamages.forEach(d => {
    const amt = Number(d.amount || 0);
    if (d.payer === "Soham") sohamDmgTotal += amt;
    else if (d.payer === "Jeet") jeetDmgTotal += amt;
    else if (d.payer === "Farm") farmDmgTotal += amt;
  });

  let sohamNetExp = sohamExpTotal - sohamDmgTotal;
  let jeetNetExp = jeetExpTotal - jeetDmgTotal;

  const farmAvailableBalance = (orderTotal + farmBookingTotal + sellTotal + farmDmgTotal) - farmExpTotal;
  const netProfit = (orderTotal + farmBookingTotal + sellTotal) - buyTotal - expenseTotal;

  // Overview Summary HTML (Sirf tab dikhega jab ALL ya OVERVIEW select ho)
  let overviewHTML = "";
  if (selectedSection === "ALL" || selectedSection === "OVERVIEW") {
    overviewHTML = `
      <h3 style="color: #1e293b; border-bottom: 2px solid #2b8a3e; padding-bottom: 4px; font-size: 15px;">📈 Farm Core Financial & Stock Overview Summary Ledger</h3>
      <div class="summary-container">
        <div class="card"><h4>1) Order Total (Online Sales)</h4><div class="amount">Rs ${orderTotal.toFixed(2)}</div></div>
        <div class="card"><h4>2) Farm Booking Total</h4><div class="amount">Rs ${farmBookingTotal.toFixed(2)}</div></div>
        <div class="card"><h4>3) Sell Total (Offline Wholesale)</h4><div class="amount">Rs ${sellTotal.toFixed(2)}</div></div>
        <div class="card">
          <h4>4) Buy Total (Purchases)</h4><div class="amount">Rs ${buyTotal.toFixed(2)}</div>
          <span class="sub-text">Soham: Rs ${sohamBuyTotal.toFixed(2)} | Jeet: Rs ${jeetBuyTotal.toFixed(2)} | Farm: Rs ${farmBuyTotal.toFixed(2)}</span>
        </div>
        <div class="card">
          <h4>5) Expense Total</h4><div class="amount">Rs ${expenseTotal.toFixed(2)}</div>
          <span class="sub-text">Soham: Rs ${sohamExpOnly.toFixed(2)} | Jeet: Rs ${jeetExpOnly.toFixed(2)} | Farm: Rs ${farmExpOnly.toFixed(2)}</span>
        </div>
        <div class="card">
          <h4>6) Partner & Farm Total (Buy + Expense)</h4>
          <span class="sub-text">👤 Soham Total: Rs ${sohamExpTotal.toFixed(2)}</span>
          <span class="sub-text">👤 Jeet Total: Rs ${jeetExpTotal.toFixed(2)}</span>
          <span class="sub-text">🏢 Farm Total: Rs ${farmExpTotal.toFixed(2)}</span>
        </div>
        <div class="card"><h4>7) Farm Available Balance (Net Vault)</h4><div class="amount" style="color: ${farmAvailableBalance >= 0 ? '#16a34a' : '#dc2626'};">Rs ${farmAvailableBalance.toFixed(2)}</div></div>
        <div class="card"><h4>8) Unified Net Profit (P&L)</h4><div class="amount" style="color: ${netProfit >= 0 ? '#16a34a' : '#dc2626'};">Rs ${netProfit.toFixed(2)}</div></div>
        <div class="card">
          <h4>9) Total Damage Losses</h4><div class="amount">Rs ${damageTotal.toFixed(2)}</div>
          <span class="sub-text">Soham: Rs ${sohamDmgTotal.toFixed(2)} | Jeet: Rs ${jeetDmgTotal.toFixed(2)} | Farm: Rs ${farmDmgTotal.toFixed(2)}</span>
        </div>
        <div class="card">
          <h4>10) Soham & Jeet Net Expenses (6 - 9)</h4>
          <span class="sub-text">👤 Soham Net: Rs ${sohamNetExp.toFixed(2)}</span>
          <span class="sub-text">👤 Jeet Net: Rs ${jeetNetExp.toFixed(2)}</span>
        </div>
      </div>
    `;
  }

  // Option 3 ke hisab se kaunse table sections print karne hain
  let targetSectionIds = [];
  if (selectedSection === "ALL") {
    targetSectionIds = ['erpOrdersTab', 'erpBookingsTab', 'erpAccountingTab'];
  } else if (selectedSection === "ORDERS") {
    targetSectionIds = ['erpOrdersTab'];
  } else if (selectedSection === "BOOKINGS") {
    targetSectionIds = ['erpBookingsTab'];
  } else if (selectedSection === "ACCOUNTING") {
    targetSectionIds = ['erpAccountingTab'];
  }

  let combinedHTML = '';
  targetSectionIds.forEach((secId, index) => {
    const section = document.getElementById(secId);
    if (!section) return;

    const sectionClone = section.cloneNode(true);
    const sectionTitle = sectionClone.querySelector('h3')?.textContent || 'Statement Section';
    
    const filterCards = sectionClone.querySelectorAll('div[onclick*="openAdminFilterModal"]');
    filterCards.forEach(card => card.remove());

    const allCards = sectionClone.querySelectorAll('.db-card');
    allCards.forEach(card => {
      if (!card.querySelector('table')) card.remove();
    });

    const inputs = sectionClone.querySelectorAll('form, input, select, button, input[type="search"]');
    inputs.forEach(el => el.remove());

    const tables = sectionClone.querySelectorAll('table');
    tables.forEach(table => {
      const headers = table.querySelectorAll('th');
      const rows = table.querySelectorAll('tbody tr');

      let removeIndices = [];
      let dateColIndex = -1;

      headers.forEach((th, thIndex) => {
        const text = th.textContent.toLowerCase();
        if (text.includes('date')) dateColIndex = thIndex;
        if (text.includes('delivery & tracking') || text.includes('actions & whatsapp') || text.includes('action')) {
          removeIndices.push(thIndex);
        }
      });

      rows.forEach(row => {
        const cols = row.querySelectorAll('td');
        if (cols.length > 1 && dateColIndex !== -1 && cols[dateColIndex]) {
          const cellText = cols[dateColIndex].textContent;
          const dateMatch = cellText.match(/(\d{1,2}\/\d{1,2}\/\d{2,4}|\d{4}-\d{2}-\d{2})/);
          if (dateMatch && !matchesFilter(dateMatch[0])) {
            row.remove();
            return;
          }
        }
        removeIndices.forEach(colIndex => {
          if (cols[colIndex]) cols[colIndex].remove();
        });
      });

      const headerCols = table.querySelectorAll('thead th');
      removeIndices.forEach(colIndex => {
        if (headerCols[colIndex]) headerCols[colIndex].remove();
      });
    });

    sectionClone.style.display = 'block';
    const subSections = sectionClone.querySelectorAll('.sub-accounting-section, .exp-cat-section');
    subSections.forEach(sub => {
      sub.style.display = 'block';
      sub.style.visibility = 'visible';
    });

    // Agar sirf 1 section select hai toh pehle page par hi start hoga (extra blank page nahi banega)
    const pageBreakRule = (selectedSection === "ALL") ? "page-break-before: always;" : (index > 0 ? "page-break-before: always;" : "");

    combinedHTML += `
      <div class="print-section-wrapper" style="${pageBreakRule} margin-top: 20px;">
        <h3 style="background: #eef7ee; color: #2b8a3e; padding: 10px 14px; border-left: 5px solid #2b8a3e; font-size: 16px; margin-bottom: 15px; border-radius: 4px;">${sectionTitle}</h3>
        ${sectionClone.innerHTML}
      </div>
    `;
  });

  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Pure Grow Farm - Official Report (${filterBadgeText})</title>
      <style>
        @page { size: A4 portrait; margin: 10mm; }
        body { font-family: Arial, sans-serif; padding: 15px; color: #111; background: #fff; }
        h2 { color: #2b8a3e; margin-bottom: 4px; font-size: 20px; text-align: center; }
        .meta { font-size: 12.5px; color: #1e293b; margin-bottom: 16px; text-align: center; background: #f1f5f9; padding: 8px; border-radius: 6px; border: 1px solid #cbd5e1; }
        .summary-container { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-bottom: 20px; }
        .card { border: 1px solid #cbd5e1; padding: 10px; border-radius: 8px; background: #f8fafc; }
        .card h4 { margin: 0 0 4px 0; color: #0f172a; font-size: 12px; }
        .amount { font-weight: bold; color: #0284c7; font-size: 15px; }
        .sub-text { font-size: 10.5px; color: #475569; margin-top: 3px; display: block; }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; margin-bottom: 16px; font-size: 11px; }
        th, td { border: 1px solid #94a3b8; padding: 5px 7px; text-align: left; }
        th { background: #2b8a3e !important; color: white !important; -webkit-print-color-adjust: exact; font-weight: bold; }
        tr:nth-child(even) { background-color: #f8fafc; }
        .exp-cat-section, .sub-accounting-section { display: block !important; visibility: visible !important; margin-bottom: 15px; }
      </style>
    </head>
    <body>
      <h2>Pure Grow Farm - Official Financial & Operational Ledger Report</h2>
      <div class="meta">
        <strong>Section:</strong> ${sectionLabels[selectedSection]} &nbsp;|&nbsp; 
        <strong>Period:</strong> ${filterBadgeText} &nbsp;|&nbsp; 
        <strong>Generated:</strong> ${new Date().toLocaleString('en-IN')}
      </div>
      
      ${overviewHTML}
      ${combinedHTML}
      
      <script>
        window.onload = function() { setTimeout(function() { window.print(); }, 500); };
      <\/script>
    </body>
    </html>
  `);
  printWindow.document.close();
}

window.toggleCustomPrintDropdown = function(menuId) {
  const targetMenu = document.getElementById(menuId);
  if (!targetMenu) return;

  const isOpen = targetMenu.style.display === "flex" || targetMenu.classList.contains("open-menu");

  // Pehle sabhi custom dropdown menus band karein
  document.querySelectorAll(".pgf-dropdown-menu").forEach(m => {
    m.style.display = "none";
    m.classList.remove("open-menu");
  });

  if (!isOpen) {
    targetMenu.style.display = "flex";
    targetMenu.classList.add("open-menu");
  }
};

// =========================================================
// CUSTOM LARGE DROPDOWN CONTROLLERS (GLOBAL WINDOW SCOPE)
// =========================================================

window.toggleCustomPrintDropdown = function(menuId) {
  const targetMenu = document.getElementById(menuId);
  if (!targetMenu) return;

  const isOpen = targetMenu.style.display === "flex" || targetMenu.classList.contains("open-menu");

  document.querySelectorAll(".pgf-dropdown-menu").forEach(m => {
    m.style.display = "none";
    m.classList.remove("open-menu");
  });

  if (!isOpen) {
    targetMenu.style.display = "flex";
    targetMenu.classList.add("open-menu");
  }
};

window.selectCustomYearOption = function(val, labelText, el) {
  const hiddenInput = document.getElementById("adminYearFilterSelect");
  const labelDisplay = document.getElementById("yearDropdownSelectedLabel");
  const menu = document.getElementById("yearDropdownMenu");

  if (hiddenInput) hiddenInput.value = val;
  if (labelDisplay) labelDisplay.textContent = labelText;

  if (menu) {
    menu.querySelectorAll(".pgf-dropdown-item").forEach(item => item.classList.remove("active-item"));
    if (el) el.classList.add("active-item");
    menu.style.display = "none";
    menu.classList.remove("open-menu");
  }

  if (typeof handleAdminYearFilterChange === "function") {
    handleAdminYearFilterChange();
  }
};

window.selectCustomSectionOption = function(val, labelText, el) {
  const hiddenInput = document.getElementById("printSectionFilterSelect");
  const labelDisplay = document.getElementById("sectionDropdownSelectedLabel");
  const menu = document.getElementById("sectionDropdownMenu");

  if (hiddenInput) hiddenInput.value = val;
  if (labelDisplay) labelDisplay.textContent = labelText;

  if (menu) {
    menu.querySelectorAll(".pgf-dropdown-item").forEach(item => item.classList.remove("active-item"));
    if (el) el.classList.add("active-item");
    menu.style.display = "none";
    menu.classList.remove("open-menu");
  }
};

document.addEventListener("click", function (e) {
  if (!e.target.closest(".pgf-custom-dropdown")) {
    document.querySelectorAll(".pgf-dropdown-menu").forEach(m => {
      m.style.display = "none";
      m.classList.remove("open-menu");
    });
  }
});

function sendAdminWhatsAppMessage(type, refIdOrIndex) {
  let targetPhone = "";
  let customerName = "";
  let messageText = "";

  // Check karein kaunsa admin logged in hai (Soham ya Jeet)
  const activeAdminName = currentUser && currentUser.isAdmin ? currentUser.name : "Pure Grow Farm Admin";

  if (type === 'order') {
    const o = orderRegistry[refIdOrIndex] || orderRegistry.find(item => item && item.orderId === refIdOrIndex);
    if (!o) return;
    targetPhone = o.phone;
    customerName = o.name;

    const status = o.status || "Pending Verification";
    const stage = o.trackingStage || "Placed";
    const courier = o.courierName || "Ekart Logistics";
    const loc = o.currentLocation || "Pure Grow Farm Central Hub";
    const eta = o.deliveryDays || "2-4 Business Days";
    const refundSt = o.refundStage || "Initiated";
    const refundDt = o.refundCreditedDate || new Date().toLocaleDateString('en-IN');

    if (status.startsWith('Rejected')) {
      const reason = status.replace('Rejected (Reason: ', '').replace(')', '');
      messageText = `Hello *${customerName}*,\n\n❌ *Order Rejected Update*\nAapka Order Ref (*#${o.orderId}*) reject kar diya gaya hai.\n🔍 *Reason:* ${reason}\n\nRegards,\n*${activeAdminName}*\nPure Grow Farm`;
    } 
    else if (status.startsWith('Cancelled')) {
      const reason = status.replace('Cancelled (Reason: ', '').replace(')', '');
      messageText = `Hello *${customerName}*,\n\n⚠️ *Order Cancelled & Refund Update*\nAapka Order (*#${o.orderId}*) cancel ho gaya hai.\n🔍 *Reason:* ${reason}\n💰 *Refund Status:* ${refundSt} (Date: ${refundDt})\nAapke UPI ID par payment process ki ja rahi hai.\n\nRegards,\n*${activeAdminName}*\nPure Grow Farm`;
    } 
    else if (refundSt === 'Refund Credited') {
      messageText = `Hello *${customerName}*,\n\n💸 *Refund Successfully Credited!*\nAapke Order (*#${o.orderId}*) ka poora refund amount date *${refundDt}* ko aapke UPI ID (${o.userUpiId || 'Linked Bank'}) par safely transfer kar diya gaya hai. ✅\n\nRegards,\n*${activeAdminName}*\nPure Grow Farm`;
    }
    else if (stage === 'Delivered' || status === 'Delivered') {
      messageText = `Hello *${customerName}*,\n\n🎉 *Order Delivered Successfully!*\nAapka Pure Grow Farm order (*#${o.orderId}*) successfully deliver ho chuka hai via *${courier}*.\n\nUmeed hai aapko hamare organic oyster mushroom products pasand aaye honge! ⭐\n\nRegards,\n*${activeAdminName}*\nPure Grow Farm`;
    }
    else {
      messageText = `Hello *${customerName}*,\n\n📦 *Pure Grow Farm - Live Order Update* (*#${o.orderId}*)\n\n📍 *Current Status / Stage:* ${stage}\n🚚 *Courier Partner:* ${courier}\n📍 *Current Location:* ${loc}\n📅 *Expected Delivery Date:* ${eta}\n\nThank you for choosing Pure Grow Farm! 🌱\n\nRegards,\n*${activeAdminName}*`;
    }

  } else if (type === 'booking') {
    const b = bookingsRegistry[refIdOrIndex] || bookingsRegistry.find(item => item && item.bookingId === refIdOrIndex);
    if (!b) return;
    targetPhone = b.phone;
    customerName = b.name;

    const bStatus = b.status || "Pending Verification";
    const isCertIssued = b.certIssued === true;

    if (bStatus.startsWith('Rejected')) {
      const reason = bStatus.replace('Rejected (Reason: ', '').replace(')', '');
      messageText = `Hello *${customerName}*,\n\n❌ *Farm Booking / Certificate Rejected*\nAapka ${b.type} application (*#${b.bookingId}*) reject kar diya gaya hai.\n🔍 *Reason:* ${reason}\n\nRegards,\n*${activeAdminName}*\nPure Grow Farm`;
    }
    else if (isCertIssued) {
      messageText = `Hello *${customerName}*,\n\n📜 *Certificate Approved & Ready!* 🎉\nBadhai ho! Aapka *Pure Grow Farm ${b.type} Training Certificate* (*#${b.bookingId}*) approve kar liya gaya hai.\nAap apni profile me login karke PDF download kar sakte hain!\n\nRegards,\n*${activeAdminName}*\nPure Grow Farm`;
    }
    else if (bStatus === 'Confirmed' || bStatus === 'Approved') {
      messageText = `Hello *${customerName}*,\n\n✅ *Farm Booking Confirmed!*\nAapka ${b.type} session/internship booking (*#${b.bookingId}*) confirm kar liya gaya hai. Makhiyala farm training hub me aapka swagat hai! 🎓\n\nRegards,\n*${activeAdminName}*\nPure Grow Farm`;
    }
    else {
      messageText = `Hello *${customerName}*,\n\n⏳ *Farm Booking Update*\nAapka ${b.type} booking (*#${b.bookingId}*) abhi *${bStatus}* state me hai. Verification ke baad update mil jayega.\n\nRegards,\n*${activeAdminName}*`;
    }

  } else if (type === 'user') {
    const u = usersDatabase[refIdOrIndex];
    if (!u) return;
    targetPhone = u.phone;
    customerName = u.name;
    messageText = `Hello *${customerName}*,\n\nWelcome to *Pure Grow Farm* official portal! 🌱\nAapka account successfully registered ho gaya hai. Aap hamare store se Oyster mushrooms product aur training sessions access kar sakte hain.\n\nRegards,\n*${activeAdminName}*\nPure Grow Farm`;
  }

  if (!targetPhone) {
    alert("⚠️ Is user ka valid mobile number available nahi hai!");
    return;
  }

  let cleanPhone = targetPhone.replace(/[^0-9]/g, '');
  if (cleanPhone.length === 10) {
    cleanPhone = "91" + cleanPhone;
  }

  window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`, '_blank');
}

function populateAdminDashboardTables() {
  renderAdminLiveStockSummary();
  renderDailyDryStockTable();

  const selectedYear = document.getElementById("adminYearFilterSelect")?.value || "ALL";

  const validOrders = orderRegistry.filter(o => {
    if (!o || !o.name || !o.orderId) return false;
    if (selectedYear === "ALL") return true;
    const orderDateStr = o.rawIsoDate || o.dateLogged || "";
    return orderDateStr.includes(selectedYear);
  });
  
  // 🔄 FIX: Secure Sorting for Orders (Newest / Latest Order First)
  validOrders.sort((a, b) => {
    let timeA = 0, timeB = 0;
    try {
      timeA = new Date(a.rawIsoDate || a.dateLogged || a.paymentDate || 0).getTime();
      if (isNaN(timeA)) timeA = 0;
    } catch(e) { timeA = 0; }

    try {
      timeB = new Date(b.rawIsoDate || b.dateLogged || b.paymentDate || 0).getTime();
      if (isNaN(timeB)) timeB = 0;
    } catch(e) { timeB = 0; }

    // Agar timestamps barabar ho ya na ho, Order ID ke numbers se bhi check karenge
    if (timeA === timeB) {
      let idNumA = parseInt((a.orderId || "").replace(/[^0-9]/g, "")) || 0;
      let idNumB = parseInt((b.orderId || "").replace(/[^0-9]/g, "")) || 0;
      return idNumB - idNumA;
    }

    return timeB - timeA; // Newest / Largest timestamp first
  });
  
  const approvedOrdersList = validOrders.filter(o => o.status === 'Approved' || o.status === 'Delivered');
  const approvedOnlineRevenue = approvedOrdersList.reduce((sum, o) => sum + Number(o.total || 0), 0);
  
  const pendingConfirmCount = validOrders.filter(o => o && o.status === 'Pending Verification').length;
  const pendingDeliveryCount = validOrders.filter(o => o && o.status === 'Approved' && o.trackingStage !== 'Delivered' && o.status !== 'Delivered').length;
  const refundPendingCount = validOrders.filter(o => o && o.status && o.status.startsWith('Cancelled') && o.refundStage !== 'Refund Credited').length;

  if (document.getElementById("adminPendingConfirmCount")) document.getElementById("adminPendingConfirmCount").textContent = pendingConfirmCount;
  if (document.getElementById("adminPendingDeliveryCount")) document.getElementById("adminPendingDeliveryCount").textContent = pendingDeliveryCount;
  if (document.getElementById("adminApprovedRevenueValue")) document.getElementById("adminApprovedRevenueValue").textContent = `Rs ${approvedOnlineRevenue.toFixed(2)}`;
  if (document.getElementById("adminRefundPendingCount")) document.getElementById("adminRefundPendingCount").textContent = refundPendingCount;

  if (document.getElementById("adminOrdersTableBody")) {
    if (!validOrders.length) {
      document.getElementById("adminOrdersTableBody").innerHTML = `<tr><td colspan="10" style="text-align:center; color:var(--muted); padding:24px; font-weight:bold;">No customer orders found for year ${selectedYear}.</td></tr>`;
    } else {
      document.getElementById("adminOrdersTableBody").innerHTML = validOrders.map((o) => {
        const idx = orderRegistry.indexOf(o);
        const grandTotal = Number(o.total || 0);
        const mode = o.paymentMode || "Online UPI";
        const status = o.status || "Pending Verification";
        const isDelivered = status === 'Delivered' || o.trackingStage === 'Delivered';
        const isApproved = status === 'Approved' || isDelivered;
        const isCancelled = status.startsWith('Cancelled');
        const isRejected = status.startsWith('Rejected');
        
        const stage = o.trackingStage || (isDelivered ? 'Delivered' : (isApproved ? 'Packed' : 'Placed'));
        const loc = o.currentLocation || 'Farm Facility';
        const eta = o.deliveryDays || '';
        const courier = o.courierName || 'Ekart Logistics';
        const refundDate = o.refundCreditedDate || getTodayIsoString();
        const displayDateTime = o.dateLogged || new Date().toLocaleDateString('en-IN');
        const paymentDate = o.paymentDate || displayDateTime;
        const userUpi = o.userUpiId || "N/A";

        // 1) Delivery charge aur subtotal nikalna
        const deliveryChargeVal = Number(o.delivery || 0);
        const orderSubtotalVal = Number(o.subtotal || (grandTotal - deliveryChargeVal));

        // Total ordered quantity nikalna (purane orders ke fallback calculation ke liye)
        const orderItemsArray = o.products ? o.products.split(",").map(s => s.trim()).filter(Boolean) : [];
        const totalOrderedQty = orderItemsArray.reduce((sum, itemStr) => {
          const qtyMatch = itemStr.match(/\[x(\d+)\]/i);
          return sum + (qtyMatch ? parseInt(qtyMatch[1], 10) : 1);
        }, 0);

        // 2) Har product ki order-time 1 unit price dikhana (latest price nahi)
        const unitPriceDisplay = orderItemsArray.length ? orderItemsArray.map(cleanItem => {
          const savedRateMatch = cleanItem.match(/@₹(\d+(?:\.\d+)?)/);
          const qtyMatch = cleanItem.match(/\[x(\d+)\]/i);
          const itemQty = qtyMatch ? parseInt(qtyMatch[1], 10) : 1;

          let historicalUnitPrice = "-";
          if (savedRateMatch && savedRateMatch[1]) {
            historicalUnitPrice = savedRateMatch[1];
          } else if (orderSubtotalVal > 0 && totalOrderedQty > 0) {
            if (orderItemsArray.length === 1) {
              historicalUnitPrice = (orderSubtotalVal / itemQty).toFixed(0);
            } else {
              historicalUnitPrice = (orderSubtotalVal / totalOrderedQty).toFixed(0);
            }
          }

          const displayItemTitle = cleanItem.replace(/\s*@₹\d+(?:\.\d+)?/, "");

          return `
            <div style="margin-bottom: 4px;">
              <strong>• ${displayItemTitle}</strong><br>
              <span style="font-size: 11px; color: #0284c7; background: #e0f2fe; padding: 1px 6px; border-radius: 4px; font-weight: bold;">
                1 Unit Price: ₹${historicalUnitPrice}
              </span>
            </div>
          `;
        }).join("") : 'N/A';

        return `
          <tr>
            <td><strong>${o.orderId}</strong></td>
            <td style="white-space: nowrap;">
              <span style="color:#0284c7; font-weight:bold; font-size:12px;">📅 Placed: ${displayDateTime}</span><br>
              <span style="color:#16a34a; font-weight:bold; font-size:11px;">💳 Paid: ${paymentDate}</span>
            </td>
            <td>
              <strong>${o.name}</strong><br>
              <small>${o.phone || 'N/A'}</small><br>
              <small class="muted">${o.email || ''}</small>
            </td>
            <td><small>${o.address || 'N/A'}</small></td>
            
            <!-- Products Ordered Column me order-time 1 Unit price show hogi -->
            <td>${unitPriceDisplay}</td>

            <!-- Total Column me (1 Unit Rate ka subtotal + Delivery Charge + Grand Total) ka breakdown aayega -->
            <td>
              <div style="line-height: 1.4; min-width: 140px; font-size: 12px;">
                <div>Items Subtotal: <strong>₹${orderSubtotalVal}</strong></div>
                <div style="color: #0284c7;">Delivery Charge: <strong>₹${deliveryChargeVal}</strong></div>
                <hr style="border: 0; border-top: 1px dashed #cbd5e1; margin: 4px 0;">
                <div style="color: var(--accent); font-weight: 800; font-size: 14px;">
                  Grand Total: ₹${grandTotal}
                </div>
              </div>
            </td>

            <td>
              <span class="badge" style="background:#eef2ff; color:#3730a3; margin-bottom:3px; font-weight:bold;">${mode}</span><br>
              <small>Txn: <code>${o.txnId || 'N/A'}</code></small><br>
              <div style="display:flex; align-items:center; gap:4px; margin-top:2px;">
                <code style="background:#f1f5f9; padding:2px 4px; border-radius:4px; color:#0f172a; font-size:11px;">UPI: ${userUpi}</code>
                ${userUpi !== 'N/A' ? `<button type="button" title="Copy UPI ID" style="padding:1px 5px; min-height:auto; font-size:10px; background:#0284c7;" onclick="copyToClipboard('${userUpi}')">📋</button>` : ''}
              </div>
            </td>
            <td>
              <span class="badge ${isDelivered ? 'badge-confirmed' : (isCancelled ? 'badge-pending' : (isRejected ? 'badge-pending' : (isApproved ? 'badge-confirmed' : 'badge-pending')))}" style="${isRejected ? 'background:#fee2e2; color:#991b1b;' : (isCancelled ? 'background:#ffedd5; color:#c2410c;' : (isDelivered ? 'background:#16a34a; color:#fff;' : ''))}">
                ${status}
              </span>
              ${isCancelled ? `<br><small style="color:${o.refundStage === 'Refund Credited' ? '#16a34a' : '#ea580c'}; font-weight:bold;">Refund: ${o.refundStage || 'Initiated'} ${o.refundCreditedDate ? `(${o.refundCreditedDate})` : ''}</small>` : ''}
              ${isDelivered && o.deliveredDate ? `<br><small style="color:#16a34a; font-weight:bold;">Delivered: ${o.deliveredDate}</small>` : ''}
            </td>
            
            <!-- Courier, Live Tracking aur Refund Control -->
            <td style="min-width: 280px;">
              ${isApproved && !isCancelled && !isRejected ? `
                <div style="background:#f8fafc; padding:8px; border-radius:8px; border:1px solid #e2e8f0; font-size:12px;">
                  <div style="margin-bottom:6px; display:flex; align-items:center; gap:4px; background:#fff; padding:4px 6px; border-radius:6px; border:1px solid #cbd5e1;">
                    <label style="font-size:11px; font-weight:bold; color:#0f172a; white-space:nowrap;">📅 Delivery Date:</label>
                    <input type="date" value="${eta}" style="padding:2px 4px; font-size:11px; width:100%; border:1px solid #94a3b8; border-radius:4px;" onchange="updateExpectedDeliveryDate(${idx}, this.value)">
                  </div>
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px; gap:4px;">
                    <span style="font-weight:bold; color:#0284c7; white-space:nowrap;">Courier:</span>
                    <input type="text" value="${courier}" placeholder="Courier Name" style="padding:2px 6px; font-size:11px; font-weight:bold; color:#334155; border:1px solid #94a3b8; border-radius:4px; width:140px; text-align:right;" onchange="updateOrderCourierDirect(${idx}, this.value)">
                  </div>
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; gap:4px;">
                    <span style="font-weight:bold; color:#0284c7; white-space:nowrap;">📍 Location (Kaha he):</span>
                    <input type="text" value="${loc}" placeholder="Order Location (e.g. Surat Hub)" style="padding:2px 6px; font-size:11px; font-weight:bold; color:#334155; border:1px solid #94a3b8; border-radius:4px; width:130px; text-align:right;" onchange="updateOrderLocationDirect(${idx}, this.value)">
                  </div>
                  <div style="display:flex; gap:3px; flex-wrap:wrap;">
                    <button type="button" class="btn" style="padding:2px 5px; font-size:10px; min-height:22px; background:${stage==='Placed'?'#2b8a3e':'#94a3b8'};" onclick="setOrderStageDirect(${idx}, 'Placed')">Placed</button>
                    <button type="button" class="btn" style="padding:2px 5px; font-size:10px; min-height:22px; background:${stage==='Packed'?'#2b8a3e':'#94a3b8'};" onclick="setOrderStageDirect(${idx}, 'Packed')">Packed</button>
                    <button type="button" class="btn" style="padding:2px 5px; font-size:10px; min-height:22px; background:${stage==='Shipped'?'#2b8a3e':'#94a3b8'};" onclick="setOrderStageDirect(${idx}, 'Shipped')">Shipped</button>
                    <button type="button" class="btn" style="padding:2px 5px; font-size:10px; min-height:22px; background:${stage==='OutForDelivery'?'#2b8a3e':'#94a3b8'};" onclick="setOrderStageDirect(${idx}, 'OutForDelivery')">Out Delivery</button>
                    <button type="button" class="btn" style="padding:2px 5px; font-size:10px; min-height:22px; background:${stage==='Delivered'?'#16a34a':'#94a3b8'};" onclick="setOrderStageDirect(${idx}, 'Delivered')">Delivered</button>
                  </div>
                </div>
              ` : (isCancelled ? `
                <div style="background:#fffaf5; padding:8px; border-radius:8px; border:1px solid #fdba74; font-size:12px;">
                  <span style="font-weight:bold; color:#ea580c;">Refund Control Action</span>
                  <div style="margin: 6px 0 4px 0; display:flex; align-items:center; gap:4px; background:#fff; padding:3px 6px; border-radius:4px; border:1px solid #cbd5e1;">
                    <label style="font-size:10.5px; font-weight:bold; white-space:nowrap;">📅 Refund Date:</label>
                    <input type="date" value="${refundDate}" id="refundDateInput_${idx}" style="padding:1px 4px; font-size:11px; width:100%; border:1px solid #94a3b8; border-radius:4px;" onchange="updateOrderRefundDate(${idx}, this.value)">
                  </div>
                  <div style="display:flex; gap:4px; flex-wrap:wrap; margin-top:4px;">
                    <button type="button" class="btn" style="padding:3px 6px; font-size:11px; min-height:24px; background:${o.refundStage==='Refund Initiated'?'#ea580c':'#94a3b8'};" onclick="setRefundStageDirect(${idx}, 'Refund Initiated')">Initiated</button>
                    <button type="button" class="btn" style="padding:3px 6px; font-size:11px; min-height:24px; background:${o.refundStage==='Refund Processing'?'#ea580c':'#94a3b8'};" onclick="setRefundStageDirect(${idx}, 'Refund Processing')">Processing</button>
                    <button type="button" class="btn" style="padding:3px 6px; font-size:11px; min-height:24px; background:${o.refundStage==='Refund Credited'?'#16a34a':'#dc2626'}; font-weight:bold;" onclick="setRefundStageDirect(${idx}, 'Refund Credited')">💸 Credited (Deduct Cash)</button>
                  </div>
                </div>
              ` : (isRejected ? `<span style="color:#dc2626; font-weight:bold; font-size:12px;">Rejected</span>` : `<span style="color:#d97706; font-weight:bold; font-size:12px;">Approve or Cancel to track</span>`))}
            </td>

            <td>
              <div style="display:flex; flex-direction:column; gap:4px;">
                <button class="btn" style="padding:5px 8px; font-size:11px; background:#0f172a; border-radius:6px;" onclick="openOrderActionsMenu(${idx})">⚙️ Manage</button>
                <button class="btn" style="padding:5px 8px; font-size:11px; background:#25d366; border-radius:6px;" onclick="sendAdminWhatsAppMessage('order', '${o.orderId}')">💬 WhatsApp</button>
                <button class="btn" style="padding:5px 8px; font-size:11px; background:var(--danger); border-radius:6px;" onclick="adminDeleteOrder(${idx})">🗑️ Delete</button>
              </div>
            </td>
          </tr>
        `;
      }).join("");
    }
  }

  const validBookings = bookingsRegistry.filter(b => {
    if (!b || !b.name || !b.bookingId) return false;
    if (selectedYear === "ALL") return true;
    const bookingDateStr = b.date || b.dateLogged || "";
    return bookingDateStr.includes(selectedYear);
  });

  // 🔄 FIX: Secure Sorting for Bookings (New Data First / Descending Order)
  validBookings.sort((a, b) => {
    let timeA = 0, timeB = 0;
    try {
      timeA = new Date(a.dateLogged || a.date || 0).getTime();
      if (isNaN(timeA)) timeA = 0;
    } catch(e) { timeA = 0; }

    try {
      timeB = new Date(b.dateLogged || b.date || 0).getTime();
      if (isNaN(timeB)) timeB = 0;
    } catch(e) { timeB = 0; }

    return timeB - timeA; // Newest first
  });

  const totalStudents = validBookings.filter(b => b.type === "Student").length;
  const totalFarmers = validBookings.filter(b => b.type === "Farmer").length;
  const totalBookingsFee = validBookings.filter(b => b.status === "Confirmed" || b.status === "Approved").reduce((sum, b) => sum + Number(b.fee || 0), 0);
  const pendingBookings = validBookings.filter(b => b.status === "Pending Verification").length;
  const pendingCertificates = validBookings.filter(b => (b.status === "Confirmed" || b.status === "Approved") && !b.certIssued).length;

  if (document.getElementById("adminTotalStudentsCount")) document.getElementById("adminTotalStudentsCount").textContent = totalStudents;
  if (document.getElementById("adminTotalFarmersCount")) document.getElementById("adminTotalFarmersCount").textContent = totalFarmers;
  if (document.getElementById("adminTotalBookingsFee")) document.getElementById("adminTotalBookingsFee").textContent = `Rs ${totalBookingsFee.toFixed(2)}`;
  if (document.getElementById("adminBookingsPendingCount")) document.getElementById("adminBookingsPendingCount").textContent = pendingBookings;
  if (document.getElementById("adminCertificatesPendingCount")) document.getElementById("adminCertificatesPendingCount").textContent = pendingCertificates;

  if (document.getElementById("adminBookingsTableBody")) {
    if (!validBookings.length) {
      document.getElementById("adminBookingsTableBody").innerHTML = `<tr><td colspan="10" style="text-align:center; color:var(--muted); padding:24px; font-weight:bold;">No farm training bookings found for year ${selectedYear}.</td></tr>`;
    } else {
      const bookingsTbody = document.getElementById("adminBookingsTableBody");
      bookingsTbody.innerHTML = validBookings.map((b) => {
        const idx = bookingsRegistry.indexOf(b);
        const isStudent = b.type === "Student";
        const submittedDetails = isStudent ? `
          <div style="line-height:1.4;">
            <strong>College:</strong> ${b.college || 'N/A'}<br>
            <strong>Course:</strong> ${b.course || 'N/A'} (Roll: ${b.enrollment || 'N/A'})<br>
            <strong>Dates:</strong> <span style="color:#0369a1; font-weight:600;">${b.start || 'N/A'}</span> to <span style="color:#0369a1; font-weight:600;">${b.end || 'N/A'}</span>
          </div>
        ` : `
          <div style="line-height:1.4;">
            <strong>Session Date:</strong> <span style="color:#92400e; font-weight:600;">${b.date || 'N/A'}</span><br>
            <span class="muted">Farmer Practical Training</span>
          </div>
        `;

        const mode = b.paymentMode || "UPI Gateway";
        const isConfirmed = b.status === "Confirmed" || b.status === "Approved";
        const certIssued = b.certIssued === true;
        const letterpadIssued = b.letterpadIssued === true;
        const bUpi = b.userUpiId || "N/A";
        const isRejectedBooking = b.status && b.status.startsWith('Rejected');
        const feeTotal = Number(b.totalFee || b.fee || 0);
        const feePaid = Number(b.paidFee || b.fee || 0);
        const feeLate = Number(b.lateFee || 0);

        const feeDisplayHTML = `
          <div style="line-height: 1.4; min-width: 130px;">
            <div><strong>Total Fee:</strong> <span style="color:#0f172a; font-weight:bold;">Rs ${feeTotal}</span></div>
            <div><strong>Paid Fee:</strong> <span style="color:#16a34a; font-weight:bold;">Rs ${feePaid}</span></div>
            ${feeLate > 0 ? `<div style="color:#dc2626; font-size:11px; font-weight:bold;">Late Fee: +Rs ${feeLate}</div>` : ''}
          </div>
        `;

        return `
          <tr>
            <td><strong>${b.bookingId}</strong></td>
            <td><span class="badge" style="background:${isStudent ? '#e0f2fe; color:#0369a1;' : '#fef3c7; color:#92400e;'}">${b.type || 'Booking'}</span></td>
            <td>
              <strong>${b.name}</strong><br>
              <small>${b.phone || 'N/A'}</small><br>
              <small class="muted">${b.email || 'N/A'}</small>
            </td>
            <td><small>${submittedDetails}</small></td>
            <td>${feeDisplayHTML}</td>
            <td>
              <span class="badge" style="background:#eef2ff; color:#3730a3; margin-bottom:3px; font-weight:bold;">${mode}</span><br>
              <small>Txn: <code>${b.txnId || 'N/A'}</code></small><br>
              <div style="display:flex; align-items:center; gap:4px; margin-top:2px;">
                <code style="background:#f1f5f9; padding:2px 4px; border-radius:4px; color:#0f172a; font-size:11px;">UPI: ${bUpi}</code>
                ${bUpi !== 'N/A' ? `<button type="button" title="Copy UPI ID" style="padding:1px 5px; min-height:auto; font-size:10px; background:#0284c7;" onclick="copyToClipboard('${bUpi}')">📋</button>` : ''}
              </div>
            </td>
            <td><small style="color:#0284c7; font-weight:bold;">${b.dateLogged || 'N/A'}</small></td>
            <td>
              <span class="badge ${isConfirmed ? 'badge-confirmed' : 'badge-pending'}" style="${isRejectedBooking ? 'background:#fee2e2; color:#991b1b;' : ''}">
                ${isConfirmed ? '1. Confirmed' : (b.status || 'Pending Verification')}
              </span>
              ${b.approvedDate ? `<br><small style="color:#16a34a;">Approved: ${b.approvedDate}</small>` : ''}
            </td>
            <td>
              <div style="display:flex; flex-direction:column; gap:4px;">
                <span class="badge ${certIssued ? 'badge-confirmed' : 'badge-pending'}">
                  📜 Cert: ${certIssued ? 'Approved' : 'Pending'}
                </span>
                ${b.certIssueDate ? `<small style="color:#0284c7; font-size:10.5px;">Cert Date: ${b.certIssueDate}</small>` : ''}

                <span class="badge ${letterpadIssued ? 'badge-confirmed' : 'badge-pending'}" style="${letterpadIssued ? 'background:#dcfce7; color:#15803d;' : ''}">
                  📝 Letterpad: ${letterpadIssued ? 'Approved' : 'Pending'}
                </span>
                ${b.letterpadIssueDate ? `<small style="color:#7c3aed; font-size:10.5px;">Pad Date: ${b.letterpadIssueDate}</small>` : ''}
              </div>
            </td>
            <td>
              <div style="display:flex; flex-direction:column; gap:5px; min-width:155px;">
                ${!isConfirmed && !isRejectedBooking ? `
                  <button class="btn" style="padding:5px 8px; min-height:auto; font-size:11px; background:var(--accent);" onclick="confirmBookingSlot(${idx})">1. Approve Farm Book</button>
                  <button class="btn" style="padding:5px 8px; min-height:auto; font-size:11px; background:var(--danger);" onclick="rejectTrainingBooking(${idx})">Reject Booking</button>
                ` : (isConfirmed ? `
                  <!-- Certificate Action -->
                  ${!certIssued ? `
                    <button class="btn" style="padding:5px 8px; min-height:auto; font-size:11px; background:#0284c7;" onclick="issueUserCertificate(${idx})">📜 Approve Certificate</button>
                  ` : `
                    <button type="button" class="btn" style="padding:4px 8px; min-height:auto; font-size:11px; background:var(--accent);" onclick="downloadCertificatePDF('${b.bookingId}')">📥 Download Certificate</button>
                  `}

                  <!-- Letterpad Action -->
                  ${!letterpadIssued ? `
                    <button class="btn" style="padding:5px 8px; min-height:auto; font-size:11px; background:#7c3aed;" onclick="issueUserLetterpad(${idx})">📝 Approve Letterpad</button>
                  ` : `
                    <button type="button" class="btn" style="padding:4px 8px; min-height:auto; font-size:11px; background:#6d28d9;" onclick="downloadLetterpadPDF('${b.bookingId}')">📥 Download Letterpad</button>
                  `}

                  ${(!certIssued || !letterpadIssued) ? `
                    <button class="btn" style="padding:4px 8px; min-height:auto; font-size:11px; background:var(--danger);" onclick="rejectTrainingBooking(${idx})">Reject</button>
                  ` : ''}
                  
                  <button type="button" class="btn" style="padding:4px 8px; min-height:auto; font-size:11px; background:#4b5563;" onclick="adminEditCertificateData(${idx})">✏️ Edit Details</button>
                ` : `<span style="color:#dc2626; font-weight:bold; font-size:12px;">Rejected</span>`)}
                
                <button type="button" class="btn" style="padding:5px 8px; font-size:11px; background:#25d366;" onclick="sendAdminWhatsAppMessage('booking', '${b.bookingId}')">💬 WhatsApp</button>
                <button type="button" class="btn" style="padding:5px 8px; font-size:11px; background:var(--danger);" onclick="adminDeleteBooking(${idx})">🗑️ Delete</button>
              </div>
            </td>
          </tr>
        `;
      }).join("");
    }
  }

  if (document.getElementById("adminUsersTableBody")) {
    const validUsers = usersDatabase.filter(u => {
      if (!u || !u.name || !u.email) return false;
      if (selectedYear === "ALL") return true;
      const regDateStr = u.registeredOn || "";
      return regDateStr.includes(selectedYear);
    });

    if (!validUsers.length) {
      document.getElementById("adminUsersTableBody").innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--muted); padding:24px; font-weight:bold;">No registered accounts found for year ${selectedYear}.</td></tr>`;
    } else {
      document.getElementById("adminUsersTableBody").innerHTML = validUsers.map((u) => {
        const idx = usersDatabase.indexOf(u);
        return `
          <tr>
            <td>${idx + 1}</td>
            <td><strong>${u.name}</strong></td>
            <td>${u.phone || 'N/A'}</td>
            <td><code>${u.email}</code></td>
            <td><mark style="background:#f3f4f6; padding:2px 4px; border-radius:4px;">${u.password || '******'}</mark></td>
            <td>
              <div style="display:flex; gap:4px; flex-wrap:wrap;">
                <button class="btn" style="padding:4px 8px; min-height:auto; background:var(--danger);" onclick="deleteUserAccount(${idx})">Delete</button>
                <button class="btn" style="padding:4px 8px; min-height:auto; background:#25d366;" onclick="sendAdminWhatsAppMessage('user', ${idx})">💬 WhatsApp</button>
              </div>
            </td>
          </tr>
        `;
      }).join("");
    }
  }
}

function openAdminFilterModal(type) {
  const modal = document.getElementById("adminFilterPopupModal");
  const titleEl = document.getElementById("adminFilterModalTitle");
  const listEl = document.getElementById("adminFilterModalContentList");
  if (!modal || !titleEl || !listEl) return;

  modal.classList.add("active-modal");
  let htmlContent = "";

  if (type === 'orders_pending_confirm') {
    titleEl.textContent = "⌛ Pending Confirm Orders List";
    const pendingConfirmList = orderRegistry.filter(o => o && o.name && o.status === 'Pending Verification');
    
    if (pendingConfirmList.length === 0) {
      htmlContent = `<p class="muted" style="text-align:center; padding:15px;">No pending confirmation orders.</p>`;
    } else {
      htmlContent = pendingConfirmList.map(o => `
        <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; padding:12px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
          <div>
            <strong>${o.orderId} - ${o.name}</strong><br>
            <small class="muted">Products: ${o.products} | Total: ₹${o.total}</small><br>
            <small style="color:var(--warn); font-weight:bold;">UPI: ${o.userUpiId || 'N/A'} | Txn: ${o.txnId || 'N/A'}</small>
          </div>
          <button type="button" class="btn" style="font-size:12px; padding:6px 12px; min-height:auto;" onclick="closeModalOutside({target:{id:'adminFilterPopupModal'}}, 'adminFilterPopupModal'); switchErpTab('erpOrdersTab', 'tabNavOrders'); adminEditOrderDetails(${orderRegistry.indexOf(o)}); ">✏️ Edit & Approve</button>
        </div>
      `).join("");
    }
  } else if (type === 'orders_pending_delivery') {
    titleEl.textContent = "🚚 Orders Pending Delivery List";
    const pendingDeliveryList = orderRegistry.filter(o => o && o.name && o.status === 'Approved' && o.trackingStage !== 'Delivered' && o.status !== 'Delivered');
    
    if (pendingDeliveryList.length === 0) {
      htmlContent = `<p class="muted" style="text-align:center; padding:15px;">No orders pending delivery.</p>`;
    } else {
      htmlContent = pendingDeliveryList.map(o => `
        <div style="background:#fffbeb; border:1px solid #fde68a; border-radius:8px; padding:12px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
          <div>
            <strong>${o.orderId} - ${o.name}</strong><br>
            <small class="muted">Products: ${o.products} | Total: ₹${o.total}</small><br>
            <small style="color:#d97706; font-weight:bold;">Current Stage: ${o.trackingStage || 'Packed'} (📍 ${o.currentLocation || 'Farm Hub'})</small>
          </div>
          <button type="button" class="btn" style="font-size:12px; padding:6px 12px; min-height:auto; background:var(--accent);" onclick="closeModalOutside({target:{id:'adminFilterPopupModal'}}, 'adminFilterPopupModal'); switchErpTab('erpOrdersTab', 'tabNavOrders');">Manage Delivery</button>
        </div>
      `).join("");
    }
  } else if (type === 'orders_refund_pending') {
    titleEl.textContent = "🔄 Refund Pending Orders";
    const refundList = orderRegistry.filter(o => o && o.status && o.status.startsWith('Cancelled') && o.refundStage !== 'Refund Credited');

    if (refundList.length === 0) {
      htmlContent = `<p class="muted" style="text-align:center; padding:15px;">No refund pending orders.</p>`;
    } else {
      htmlContent = refundList.map(o => `
        <div style="background:#fff7ed; border:1px solid #fed7aa; border-radius:8px; padding:12px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
          <div>
            <strong>${o.orderId} - ${o.name}</strong><br>
            <small class="muted">Refund Amount: ₹${o.total} | UPI: ${o.userUpiId || 'N/A'}</small><br>
            <small style="color:#ea580c; font-weight:bold;">Refund Status: ${o.refundStage || 'Initiated'}</small>
          </div>
          <button type="button" class="btn" style="font-size:12px; padding:6px 12px; min-height:auto;" onclick="closeModalOutside({target:{id:'adminFilterPopupModal'}}, 'adminFilterPopupModal'); switchErpTab('erpOrdersTab', 'tabNavOrders');">Process Refund</button>
        </div>
      `).join("");
    }
  } else if (type === 'bookings_pending') {
    titleEl.textContent = "⏳ Farm Bookings Pending Verification";
    const pendingBookingsList = bookingsRegistry.filter(b => b && b.name && b.status === "Pending Verification");

    if (pendingBookingsList.length === 0) {
      htmlContent = `<p class="muted" style="text-align:center; padding:15px;">No farm bookings pending verification.</p>`;
    } else {
      htmlContent = pendingBookingsList.map(b => `
        <div style="background:#fffbeb; border:1px solid #fde68a; border-radius:8px; padding:12px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
          <div>
            <strong>${b.bookingId} - ${b.name} (${b.type})</strong><br>
            <small class="muted">Fee: ₹${b.fee} | UPI: ${b.userUpiId || 'N/A'} | Txn: ${b.txnId || 'N/A'}</small>
          </div>
          <button type="button" class="btn" style="font-size:12px; padding:6px 12px; min-height:auto;" onclick="closeModalOutside({target:{id:'adminFilterPopupModal'}}, 'adminFilterPopupModal'); switchErpTab('erpBookingsTab', 'tabNavBookings');">Approve Booking</button>
        </div>
      `).join("");
    }
  } else if (type === 'certificates_pending') {
    titleEl.textContent = "📜 Certificates Pending Approval";
    const pendingCertList = bookingsRegistry.filter(b => b && b.name && (b.status === "Confirmed" || b.status === "Approved") && !b.certIssued);

    if (pendingCertList.length === 0) {
      htmlContent = `<p class="muted" style="text-align:center; padding:15px;">No certificates pending approval.</p>`;
    } else {
      htmlContent = pendingCertList.map(b => `
        <div style="background:#fff7ed; border:1px solid #fed7aa; border-radius:8px; padding:12px; display:flex; justify-content:space-between; align-items:center; gap:10px;">
          <div>
            <strong>${b.bookingId} - ${b.name} (${b.type})</strong><br>
            <small class="muted">Status: Booking Confirmed | Training Completed</small>
          </div>
          <button type="button" class="btn" style="font-size:12px; padding:6px 12px; min-height:auto;" onclick="closeModalOutside({target:{id:'adminFilterPopupModal'}}, 'adminFilterPopupModal'); switchErpTab('erpBookingsTab', 'tabNavBookings');">Issue Certificate</button>
        </div>
      `).join("");
    }
  } else if (type === 'list_orders') {
    titleEl.textContent = "📋 All Orders List";
    htmlContent = orderRegistry.length ? orderRegistry.map(o => `
      <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; padding:10px; font-size:13px;">
        <strong>${o.orderId} - ${o.name}</strong> | Total: ₹${o.total} | Status: <strong>${o.status}</strong><br>
        <small class="muted">Products: ${o.products} | Location: 📍 ${o.currentLocation || 'Farm Hub'} | Date: ${o.dateLogged}</small>
      </div>
    `).join("") : `<p class="muted" style="text-align:center;">No orders recorded.</p>`;
  } else if (type === 'list_bookings') {
    titleEl.textContent = "📋 All Farm Training Bookings List";
    htmlContent = bookingsRegistry.length ? bookingsRegistry.map(b => `
      <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; padding:10px; font-size:13px;">
        <strong>${b.bookingId} - ${b.name} (${b.type})</strong> | Fee: ₹${b.fee} | Status: <strong>${b.status}</strong><br>
        <small class="muted">Date: ${b.dateLogged}</small>
      </div>
    `).join("") : `<p class="muted" style="text-align:center;">No bookings recorded.</p>`;
  } else if (type === 'list_sales') {
    titleEl.textContent = "📋 All Wholesale Sales List";
    htmlContent = salesRegistry.length ? salesRegistry.map(s => `
      <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:8px; padding:10px; font-size:13px;">
        <strong>${s.saleId || 'SALE'} - ${s.product}</strong> | Buyer: ${s.buyer} | Qty: ${s.qty} | Price: ₹${s.rate} | Delivery: ₹${s.delivery || 0} | Total: ₹${s.total} (Paid: ₹${s.paidAmount})<br>
        <small class="muted">Date: ${s.date} | Notes: ${s.notes || '-'}</small>
      </div>
    `).join("") : `<p class="muted" style="text-align:center;">No wholesale sales recorded.</p>`;
  } else if (type === 'list_purchases') {
    titleEl.textContent = "📋 All Purchases (Buy) List";
    htmlContent = purchasesRegistry.length ? purchasesRegistry.map(p => `
      <div style="background:#fff7ed; border:1px solid #fed7aa; border-radius:8px; padding:10px; font-size:13px;">
        <strong>${p.purId || 'PUR'} - ${p.product}</strong> | Pese Diye: ${p.funder} | Vendor: ${p.vendor} | Qty: ${p.qty} | Total: ₹${p.total} (Paid: ₹${p.paidAmount})<br>
        <small class="muted">Date: ${p.date} | Notes: ${p.notes || '-'}</small>
      </div>
    `).join("") : `<p class="muted" style="text-align:center;">No purchase records.</p>`;
  } else if (type === 'list_expenses') {
    titleEl.textContent = "📋 All Expenses List";
    const exps = expensesRegistry.filter(e => e.category !== "Damage Received");
    htmlContent = exps.length ? exps.map(e => `
      <div style="background:#fef3c7; border:1px solid #fde68a; border-radius:8px; padding:10px; font-size:13px;">
        <strong>${e.expId || 'EXP'} - ${e.category}</strong> | Payer: ${e.payer} | Amount: ₹${e.amount}<br>
        <small class="muted">Desc: ${e.desc} | Date: ${e.date}</small>
      </div>
    `).join("") : `<p class="muted" style="text-align:center;">No expense records.</p>`;
  } else if (type === 'list_damages') {
    titleEl.textContent = "📋 All Damage Losses List";
    const dmgs = expensesRegistry.filter(e => e.category === "Damage Received");
    htmlContent = dmgs.length ? dmgs.map(d => `
      <div style="background:#fef2f2; border:1px solid #fca5a5; border-radius:8px; padding:10px; font-size:13px;">
        <strong>${d.expId || 'DMG'} - ${d.desc}</strong> | Pese Rakhe: ${d.payer} | Amount: ₹${d.amount}<br>
        <small class="muted">Date: ${d.date} | Notes: ${d.notes || '-'}</small>
      </div>
    `).join("") : `<p class="muted" style="text-align:center;">No damage records.</p>`;
  } else if (type === 'list_partner_expenses') {
    titleEl.textContent = "📋 Soham & Jeet Net Expenses List (6 - 9)";
    htmlContent = `
      <div style="background:#eef2ff; border:1px solid #c7d2fe; border-radius:8px; padding:12px; font-size:14px; line-height:1.6;">
        <strong>Net Expense Summary (Card 6 minus Card 9):</strong><br>
        • Soham Net Expense: <span id="modalSohamNet" style="font-weight:bold; color:#2563eb;">Rs 0.00</span><br>
        • Jeet Net Expense: <span id="modalJeetNet" style="font-weight:bold; color:#d97706;">Rs 0.00</span>
      </div>
    `;
  }

  listEl.innerHTML = htmlContent;
}

async function openOrderActionsMenu(idx) {
  const o = orderRegistry[idx];
  const choice = prompt(
    `👉 Select an action for Order #${o.orderId} (${o.name}):\n\n` +
    `1. Approve Order (Sets Delivery Date, Courier & Location)\n` +
    `2. Reject Order\n` +
    `3. Cancel & Refund\n` +
    `4. Edit Details (Phone, Address, Payment Mode, Txn ID & UPI ID)\n\n` +
    `Enter option number (1, 2, 3 or 4):`,
    "1"
  );

  if (!choice) return;

  if (choice.trim() === "1") {
    await handleOrderApprove(idx);
  } else if (choice.trim() === "2") {
    await handleOrderReject(idx);
  } else if (choice.trim() === "3") {
    await handleOrderCancelRefund(idx);
  } else if (choice.trim() === "4") {
    adminEditOrderDetails(idx);
  } else {
    alert("⚠️ Invalid option selected. Please enter 1, 2, 3, or 4.");
  }
}

async function updateOrderCourierDirect(idx, newCourier) {
  if (!newCourier) return;
  orderRegistry[idx].courierName = newCourier.trim();
  localStorage.setItem('pgf_orders', JSON.stringify(orderRegistry));
  
  await _supabase
    .from('pgf_orders')
    .update({ courier_name: orderRegistry[idx].courierName })
    .eq('order_id', orderRegistry[idx].orderId);

  pushNotification(orderRegistry[idx].email, '🚚 Courier Partner Updated', `Your Order #${orderRegistry[idx].orderId} will be delivered via: ${newCourier}.`, 'order');
}

async function updateOrderLocationDirect(idx, newLocation) {
  if (!newLocation) return;
  orderRegistry[idx].currentLocation = newLocation.trim();
  localStorage.setItem('pgf_orders', JSON.stringify(orderRegistry));
  
  await _supabase
    .from('pgf_orders')
    .update({ current_location: orderRegistry[idx].currentLocation })
    .eq('order_id', orderRegistry[idx].orderId);

  pushNotification(orderRegistry[idx].email, '📍 Live Order Location Update', `Your Order #${orderRegistry[idx].orderId} is currently at: ${newLocation}.`, 'order');
}

// =========================================================
// ADMIN: DELETE ORDER & FARM BOOKING (SUPABASE SYNCED)
// =========================================================

async function adminDeleteOrder(idx) {
  const o = orderRegistry[idx];
  if (!o) return;

  if (!confirm(`⚠️ Kya aap sach me Order #${o.orderId} (${o.name}) ko permanently delete karna chahte hain?`)) {
    return;
  }

  showPgfLoader("Deleting order from database...");

  const { error } = await _supabase
    .from('pgf_orders')
    .delete()
    .eq('order_id', o.orderId);

  hidePgfLoader();

  if (error) {
    alert("❌ Order delete karne me error aayi: " + error.message);
    return;
  }

  orderRegistry.splice(idx, 1);
  localStorage.setItem('pgf_orders', JSON.stringify(orderRegistry));

  populateAdminDashboardTables();
  computeFinancialLedgerStatements();
  alert(`✅ Order #${o.orderId} successfully delete ho gaya hai!`);
}

async function adminDeleteBooking(idx) {
  const b = bookingsRegistry[idx];
  if (!b) return;

  if (!confirm(`⚠️ Kya aap sach me Booking #${b.bookingId} (${b.name} - ${b.type}) ko permanently delete karna chahte hain?`)) {
    return;
  }

  showPgfLoader("Deleting booking from database...");

  const { error } = await _supabase
    .from('pgf_bookings')
    .delete()
    .eq('booking_id', b.bookingId);

  hidePgfLoader();

  if (error) {
    alert("❌ Booking delete karne me error aayi: " + error.message);
    return;
  }

  bookingsRegistry.splice(idx, 1);
  localStorage.setItem('pgf_bookings', JSON.stringify(bookingsRegistry));

  populateAdminDashboardTables();
  computeFinancialLedgerStatements();
  if (typeof renderAdminRegBookingTable === "function") renderAdminRegBookingTable();
  if (typeof renderBatchHistoryTables === "function") renderBatchHistoryTables();
  alert(`✅ Booking #${b.bookingId} successfully delete ho gayi hai!`);
}

async function updateExpectedDeliveryDate(idx, newDate) {
  if (!newDate) return;
  orderRegistry[idx].deliveryDays = newDate.trim();
  localStorage.setItem('pgf_orders', JSON.stringify(orderRegistry));
  
  await _supabase
    .from('pgf_orders')
    .update({ delivery_days: orderRegistry[idx].deliveryDays })
    .eq('order_id', orderRegistry[idx].orderId);

  pushNotification(orderRegistry[idx].email, '🚚 Delivery Date Scheduled', `Your Order #${orderRegistry[idx].orderId} is scheduled to arrive on: ${newDate}.`, 'order');
  populateAdminDashboardTables();
}

async function updateOrderRefundDate(idx, newDate) {
  if (!newDate) return;
  orderRegistry[idx].refundCreditedDate = newDate.trim();
  localStorage.setItem('pgf_orders', JSON.stringify(orderRegistry));

  await _supabase
    .from('pgf_orders')
    .update({ refund_credited_date: orderRegistry[idx].refundCreditedDate })
    .eq('order_id', orderRegistry[idx].orderId);
}

function adminEditOrderDetails(idx) {
  const o = orderRegistry[idx];

  const newPhone = prompt("1. Customer Phone Number edit karein:", o.phone || "");
  if (newPhone !== null && newPhone.trim() !== "") o.phone = newPhone.trim();

  const newAddress = prompt("2. Customer Shipping Address edit karein:", o.address || "");
  if (newAddress !== null && newAddress.trim() !== "") o.address = newAddress.trim();

  const newMode = prompt("3. Payment Mode edit karein (e.g. GPay, PhonePe, Paytm, UPI, Cash):", o.paymentMode || "Online UPI");
  if (newMode !== null && newMode.trim() !== "") o.paymentMode = newMode.trim();

  const newTxnId = prompt("4. Online Payment Transaction ID (UTR) edit karein:", o.txnId || "");
  if (newTxnId !== null && newTxnId.trim() !== "") o.txnId = newTxnId.trim();

  const newUpi = prompt("5. Customer UPI ID edit karein (e.g. name@okhdfcbank):", o.userUpiId || "");
  if (newUpi !== null && newUpi.trim() !== "") o.userUpiId = newUpi.trim();

  localStorage.setItem('pgf_orders', JSON.stringify(orderRegistry));
  pushNotification(o.email, '🚚 Order Details Updated', `Your Order #${o.orderId} details have been updated by Admin.`, 'order');
  populateAdminDashboardTables();
  alert("✅ Order Details updated successfully!");
}

function adminEditCertificateData(idx) {
  const b = bookingsRegistry[idx];
  const newName = prompt("Candidate Name for Certificate:", b.name);
  if (newName !== null && newName.trim() !== "") b.name = newName.trim();

  if (b.type === "Student") {
    const newCollege = prompt("College Name:", b.college || "");
    if (newCollege !== null && newCollege.trim() !== "") b.college = newCollege.trim();

    const newStart = prompt("Internship Start Date (YYYY-MM-DD):", b.start || "");
    if (newStart !== null && newStart.trim() !== "") b.start = newStart.trim();

    const newEnd = prompt("Internship End Date (YYYY-MM-DD):", b.end || "");
    if (newEnd !== null && newEnd.trim() !== "") b.end = newEnd.trim();
  } else {
    const newDate = prompt("Training Session Date:", b.date || "");
    if (newDate !== null && newDate.trim() !== "") b.date = newDate.trim();
  }

  localStorage.setItem('pgf_bookings', JSON.stringify(bookingsRegistry));
  populateAdminDashboardTables();
  alert("✅ Certificate records successfully updated!");
}

async function handleOrderApprove(idx) {
  const o = orderRegistry[idx];

  const defaultDeliveryDate = o.deliveryDays || getTodayIsoString();
  const inputDeliveryDate = prompt("Order kis Date tak customer ko milega? (YYYY-MM-DD):", defaultDeliveryDate);
  if (inputDeliveryDate === null) return;
  const finalDeliveryDate = inputDeliveryDate.trim() || defaultDeliveryDate;

  const defaultCourier = o.courierName || "Ekart Logistics";
  const inputCourier = prompt("Order kis Courier partner se dispatch hoga? (e.g. Ekart, Delhivery, BlueDart):", defaultCourier);
  if (inputCourier === null) return;
  const finalCourier = inputCourier.trim() || defaultCourier;

  const defaultLocation = o.currentLocation || "Pure Grow Farm Central Hub, Makhiyala";
  const inputLocation = prompt("Order ki abhi ki live location kya hai? (e.g. Rajkot Sorting Hub / Out for Delivery):", defaultLocation);
  if (inputLocation === null) return;
  const finalLocation = inputLocation.trim() || defaultLocation;

  o.status = "Approved";
  o.trackingStage = "Packed";
  o.deliveryDays = finalDeliveryDate;
  o.courierName = finalCourier;
  o.trackingNumber = o.trackingNumber || ("FMPC" + Math.floor(1000000000 + Math.random() * 9000000000));
  o.currentLocation = finalLocation;
  o.paymentReceived = true;
  o.refundStage = "";
  
  await _supabase
    .from('pgf_orders')
    .update({
      status: o.status,
      tracking_stage: o.trackingStage,
      delivery_days: o.deliveryDays,
      courier_name: o.courierName,
      current_location: o.currentLocation
    })
    .eq('order_id', o.orderId);
  
  pushNotification(
    o.email, 
    '📦 Order Approved & Dispatched!', 
    `Your Order #${o.orderId} is confirmed. Delivery Date: ${finalDeliveryDate} via ${finalCourier}. Location: ${finalLocation}.`, 
    'order'
  );

  alert(`✅ Order Approved Successfully & Synced to Cloud!\n\n• Delivery Date: ${finalDeliveryDate}\n• Courier: ${finalCourier}\n• Location: ${finalLocation}`);
  populateAdminDashboardTables();
  computeFinancialLedgerStatements();
}

async function handleOrderReject(idx) {
  const o = orderRegistry[idx];
  let reason = prompt("Reject karne ka reason likhein (Payment nahi mila / Fake UTR):", "Payment Not Received / Invalid Txn ID");
  if (reason === null) return;

  o.status = `Rejected (Reason: ${reason})`;
  o.paymentReceived = false;
  o.trackingStage = "";
  o.refundStage = "";

  await _supabase
    .from('pgf_orders')
    .update({ status: o.status })
    .eq('order_id', o.orderId);

  pushNotification(o.email, '❌ Order Rejected', `Your Order #${o.orderId} was rejected. Reason: ${reason}.`, 'order');

  alert("❌ Order Rejected & Cloud Updated!");
  populateAdminDashboardTables();
  computeFinancialLedgerStatements();
}

async function handleOrderCancelRefund(idx) {
  const o = orderRegistry[idx];
  let reason = prompt("Order Cancel karne ka reason likhein (User ko message jayega):", "Item Out of Stock / Unserviceable Pincode");
  if (reason === null) return;

  const cancelDate = getTodayIsoString();
  o.status = `Cancelled (Reason: ${reason})`;
  o.trackingStage = "Cancelled";
  o.cancelledDate = cancelDate;
  o.refundStage = "Refund Initiated";
  o.currentLocation = "Order Cancelled - Refund Processing";

  await _supabase
    .from('pgf_orders')
    .update({ 
      status: o.status,
      tracking_stage: o.trackingStage,
      cancelled_date: o.cancelledDate,
      refund_stage: o.refundStage,
      current_location: o.currentLocation
    })
    .eq('order_id', o.orderId);
  
  pushNotification(o.email, '⚠️ Order Cancelled', `Aapka Order #${o.orderId} cancel kar diya gaya hai on ${cancelDate}. Reason: ${reason}. Refund aapke UPI ID par process kiya ja raha hai.`, 'order');

  alert("🔄 Order Cancelled & Synced to Cloud!");
  populateAdminDashboardTables();
  computeFinancialLedgerStatements();
}

async function setOrderStageDirect(idx, newStage) {
  const o = orderRegistry[idx];
  o.trackingStage = newStage;

  let updateFields = { tracking_stage: newStage };

  if (newStage === 'Placed') {
    o.currentLocation = "Farm Order Desk";
  } else if (newStage === 'Packed') {
    o.currentLocation = `Pure Grow Farm Central Hub (${o.courierName || 'Ekart Logistics'})`;
  } else if (newStage === 'Shipped') {
    o.currentLocation = `In Transit via ${o.courierName || 'Ekart Logistics'} Transit Hub`;
  } else if (newStage === 'OutForDelivery') {
    o.currentLocation = `Out for Delivery with local ${o.courierName || 'Ekart Logistics'} executive`;
  } else if (newStage === 'Delivered') {
    o.currentLocation = "Delivered safely to Customer Doorstep";
    o.status = "Delivered";
    o.deliveredDate = getTodayIsoString();
    updateFields.status = "Delivered";
    updateFields.delivered_date = o.deliveredDate;
  }

  updateFields.current_location = o.currentLocation;

  localStorage.setItem('pgf_orders', JSON.stringify(orderRegistry));
  
  await _supabase
    .from('pgf_orders')
    .update(updateFields)
    .eq('order_id', o.orderId);

  pushNotification(o.email, '🚚 Order Shipment Update', `Order #${o.orderId} stage updated to: ${newStage}. (📍 Location: ${o.currentLocation})`, 'order');
  populateAdminDashboardTables();
}

async function setRefundStageDirect(idx, newRefStage) {
  const o = orderRegistry[idx];
  o.refundStage = newRefStage;
  
  const refundInput = document.getElementById(`refundDateInput_${idx}`);
  const selectedDate = refundInput ? refundInput.value : getTodayIsoString();
  o.refundCreditedDate = selectedDate;

  localStorage.setItem('pgf_orders', JSON.stringify(orderRegistry));
  
  await _supabase
    .from('pgf_orders')
    .update({ 
      refund_stage: o.refundStage,
      refund_credited_date: selectedDate 
    })
    .eq('order_id', o.orderId);

  if (newRefStage === 'Refund Credited') {
    pushNotification(o.email, '💰 Refund Completed', `₹${o.total} has been successfully credited on ${selectedDate} to your UPI ID: ${o.userUpiId || 'Bank Account'}.`, 'order');
    alert(`💸 Refund of ₹${o.total} marked as Credited on ${selectedDate}!`);
  } else {
    pushNotification(o.email, '💰 Refund Status Update', `Refund for Order #${o.orderId} status: ${newRefStage}.`, 'order');
  }
  
  populateAdminDashboardTables();
  computeFinancialLedgerStatements();
}

async function confirmBookingSlot(idx) {
  const target = bookingsRegistry[idx];
  const todayDate = getTodayIsoString();
  target.status = "Confirmed";
  target.approvedDate = todayDate;
  target.certIssued = false;
  
  await _supabase
    .from('pgf_bookings')
    .update({ 
      status: "Confirmed", 
      approved_date: todayDate,
      cert_issued: false 
    })
    .eq('booking_id', target.bookingId);

  pushNotification(target.email, '🎓 Farm Booking Confirmed!', `Your ${target.type} program booking #${target.bookingId} has been confirmed.`, 'booking');

  alert(`✅ Farm Booking Approved on ${todayDate} & Synced to Cloud!`);
  populateAdminDashboardTables();
  computeFinancialLedgerStatements();
}

async function rejectTrainingBooking(idx) {
  const target = bookingsRegistry[idx];
  let reason = prompt("Farm booking ya certificate reject karne ka reason likhein:", "Payment unverified / Attendance criteria not met");
  if (reason === null) return;
  
  target.status = `Rejected (Reason: ${reason})`;
  target.certIssued = false;
  
  await _supabase
    .from('pgf_bookings')
    .update({ status: target.status, cert_issued: false })
    .eq('booking_id', target.bookingId);

  pushNotification(target.email, '❌ Farm Booking / Certificate Rejected', `Your booking/certificate #${target.bookingId} was rejected. Reason: ${reason}.`, 'booking');

  alert(`❌ Farm Booking / Certificate Rejected & Cloud Synced Successfully!`);
  populateAdminDashboardTables();
  computeFinancialLedgerStatements();
}

async function issueUserCertificate(idx) {
  const target = bookingsRegistry[idx];
  if (confirm(`Kya aap ${target.name} ke liye certificate approve karna chahte hain?`)) {
    const todayDate = getTodayIsoString();
    target.certIssued = true;
    target.certIssueDate = todayDate;
    
    await _supabase
      .from('pgf_bookings')
      .update({ 
        cert_issued: true,
        cert_issue_date: todayDate 
      })
      .eq('booking_id', target.bookingId);

    pushNotification(target.email, '📜 Certificate Issued & Ready!', `Your certificate for ${target.type} program (#${target.bookingId}) is ready to download.`, 'certificate');

    alert(`✅ Certificate Issued on ${todayDate} & Saved to Supabase!`);
    populateAdminDashboardTables();
  }
}

async function adminEditExpense(idx) {
  const exp = expensesRegistry[idx];
  if (!exp) return;

  const newDate = prompt("1. Operation Date:", exp.date || getTodayIsoString());
  if (newDate === null) return;
  
  const newCategory = prompt("2. Category (Farm / Mushroom / Student & Farmer):", exp.category || "Farm");
  if (newCategory === null) return;

  const newPayer = prompt("3. Payer Party (Soham / Jeet / Farm):", exp.payer || "Farm");
  if (newPayer === null) return;

  const newDesc = prompt("4. Context / Item Summary:", exp.desc || "");
  if (newDesc === null) return;

  const newAmt = prompt("5. Amount (Rs):", exp.amount);
  if (newAmt === null || isNaN(parseFloat(newAmt))) return;

  const newNotes = prompt("6. Additional Notes / Memo:", exp.notes || "");

  // 1. Supabase database me update karein
  const { error } = await _supabase
    .from('pgf_expenses')
    .update({
      date: newDate.trim(),
      category: newCategory.trim(),
      payer: newPayer.trim(),
      "desc": newDesc.trim(),
      amount: parseFloat(newAmt),
      notes: newNotes !== null ? newNotes.trim() : exp.notes
    })
    .eq('exp_id', exp.expId);

  if (error) {
    alert("Database update error: " + error.message);
    return;
  }

  // 2. Local array update
  exp.date = newDate.trim();
  exp.category = newCategory.trim();
  exp.payer = newPayer.trim();
  exp.desc = newDesc.trim();
  exp.amount = parseFloat(newAmt);
  if (newNotes !== null) exp.notes = newNotes.trim();

  localStorage.setItem('pgf_expenses', JSON.stringify(expensesRegistry));
  computeFinancialLedgerStatements();
  alert("✅ Expense updated successfully in cloud!");
}

async function adminDeleteExpense(idx) {
  const exp = expensesRegistry[idx];
  if (!exp) return;

  if (confirm("Kya aap sach me ye Expense entry delete karna chahte hain?")) {
    const { error } = await _supabase
      .from('pgf_expenses')
      .delete()
      .eq('exp_id', exp.expId);

    if (error) {
      alert("Database delete error: " + error.message);
      return;
    }

    expensesRegistry.splice(idx, 1);
    localStorage.setItem('pgf_expenses', JSON.stringify(expensesRegistry));
    computeFinancialLedgerStatements();
    alert("✅ Expense deleted successfully from cloud!");
  }
}

async function adminEditSale(idx) {
  const s = salesRegistry[idx];
  if (!s) return;
  
  const newDate = prompt("1. Sale Date:", s.date || getTodayIsoString());
  if (newDate === null) return;

  const newBuyer = prompt("2. Buyer Name:", s.buyer || "");
  if (newBuyer === null) return;

  const newPhone = prompt("3. Buyer Phone:", s.phone || "");
  if (newPhone === null) return;

  const newQty = prompt("4. Qty:", s.qty);
  if (newQty === null || isNaN(parseFloat(newQty))) return;

  const newRate = prompt("5. Price per unit (Rate):", s.rate);
  if (newRate === null || isNaN(parseFloat(newRate))) return;

  const newDel = prompt("6. Delivery Charge (Rs):", s.delivery || 0);
  if (newDel === null) return;

  const sub = parseFloat(newQty) * parseFloat(newRate);
  const total = sub + parseFloat(newDel || 0);

  const newPaid = prompt(`7. Received Payment Amount (Total Rs ${total}):`, s.paidAmount !== undefined ? s.paidAmount : total);
  if (newPaid === null || isNaN(parseFloat(newPaid))) return;

  const newNotes = prompt("8. Sale Notes / Remarks:", s.notes || "");

  // 1. Supabase update
  const { error } = await _supabase
    .from('pgf_sales')
    .update({
      date: newDate.trim(),
      buyer: newBuyer.trim(),
      phone: newPhone.trim(),
      qty: parseFloat(newQty),
      rate: parseFloat(newRate),
      subtotal: sub,
      delivery: parseFloat(newDel || 0),
      total: total,
      paid_amount: parseFloat(newPaid),
      notes: newNotes !== null ? newNotes.trim() : s.notes
    })
    .eq('sale_id', s.saleId);

  if (error) {
    alert("Database update error: " + error.message);
    return;
  }

  // 2. Local array update
  s.date = newDate.trim();
  s.buyer = newBuyer.trim();
  s.phone = newPhone.trim();
  s.qty = parseFloat(newQty);
  s.rate = parseFloat(newRate);
  s.subtotal = sub;
  s.delivery = parseFloat(newDel || 0);
  s.total = total;
  s.paidAmount = parseFloat(newPaid);
  if (newNotes !== null) s.notes = newNotes.trim();

  localStorage.setItem('pgf_sales', JSON.stringify(salesRegistry));
  computeFinancialLedgerStatements();
  alert("✅ Sell Entry successfully updated in cloud!");
}

async function adminDeleteSale(idx) {
  const s = salesRegistry[idx];
  if (!s) return;

  if (confirm("Kya aap sach me ye Sell entry delete karna chahte hain?")) {
    const { error } = await _supabase
      .from('pgf_sales')
      .delete()
      .eq('sale_id', s.saleId);

    if (error) {
      alert("Database delete error: " + error.message);
      return;
    }

    salesRegistry.splice(idx, 1);
    localStorage.setItem('pgf_sales', JSON.stringify(salesRegistry));
    computeFinancialLedgerStatements();
    alert("✅ Sell entry successfully deleted from cloud!");
  }
}

async function adminEditPurchase(idx) {
  const p = purchasesRegistry[idx];
  if (!p) return;
  
  const newDate = prompt("1. Purchase Date:", p.date || getTodayIsoString());
  if (newDate === null) return;

  const newFunder = prompt("2. Pese Diye (Funder: Farm / Soham / Jeet):", p.funder || "Farm");
  if (newFunder === null) return;

  const newVendor = prompt("3. Kiske Pas Se Liya (Vendor Name):", p.vendor || "");
  if (newVendor === null) return;

  const newQty = prompt("4. Kitna Liya (Qty):", p.qty);
  if (newQty === null || isNaN(parseFloat(newQty))) return;

  const newRate = prompt("5. Rate (Rs):", p.rate);
  if (newRate === null || isNaN(parseFloat(newRate))) return;

  const deliveryAmt = Number(p.delivery || 0);
  const total = (parseFloat(newQty) * parseFloat(newRate)) + deliveryAmt;

  const newPaid = prompt(`6. Paid Amount to Vendor (Total Rs ${total}):`, p.paidAmount !== undefined ? p.paidAmount : total);
  if (newPaid === null || isNaN(parseFloat(newPaid))) return;

  const newNotes = prompt("7. Vendor Notes / Memo:", p.notes || "");

  // 1. Supabase update
  const { error } = await _supabase
    .from('pgf_purchases')
    .update({
      date: newDate.trim(),
      funder: newFunder.trim(),
      vendor: newVendor.trim(),
      qty: parseFloat(newQty),
      rate: parseFloat(newRate),
      total: total,
      paid_amount: parseFloat(newPaid),
      notes: newNotes !== null ? newNotes.trim() : p.notes
    })
    .eq('pur_id', p.purId);

  if (error) {
    alert("Database update error: " + error.message);
    return;
  }

  // 2. Local array update
  p.date = newDate.trim();
  p.funder = newFunder.trim();
  p.vendor = newVendor.trim();
  p.qty = parseFloat(newQty);
  p.rate = parseFloat(newRate);
  p.total = total;
  p.paidAmount = parseFloat(newPaid);
  if (newNotes !== null) p.notes = newNotes.trim();

  localStorage.setItem('pgf_purchases', JSON.stringify(purchasesRegistry));
  computeFinancialLedgerStatements();
  alert("✅ Purchase record successfully updated in cloud!");
}

async function adminDeletePurchase(idx) {
  const p = purchasesRegistry[idx];
  if (!p) return;

  if (confirm("Kya aap sach me ye Buy record delete karna chahte hain?")) {
    const { error } = await _supabase
      .from('pgf_purchases')
      .delete()
      .eq('pur_id', p.purId);

    if (error) {
      alert("Database delete error: " + error.message);
      return;
    }

    purchasesRegistry.splice(idx, 1);
    localStorage.setItem('pgf_purchases', JSON.stringify(purchasesRegistry));
    computeFinancialLedgerStatements();
    alert("✅ Purchase record successfully deleted from cloud!");
  }
}

async function adminEditDamage(idx) {
  const dmg = expensesRegistry[idx];
  if (!dmg) return;
  
  const newDate = prompt("1. Damage Date:", dmg.date || getTodayIsoString());
  if (newDate === null) return;

  const newPayer = prompt("2. Pese Kisne Rakhe (Farm / Soham / Jeet):", dmg.payer || "Farm");
  if (newPayer === null) return;

  const newDesc = prompt("3. Damage Reason:", dmg.desc || "");
  if (newDesc === null) return;

  const newAmt = prompt("4. Damage Amount (Rs):", dmg.amount);
  if (newAmt === null || isNaN(parseFloat(newAmt))) return;

  const newNotes = prompt("5. Audit Notes:", dmg.notes || "");

  // 1. Supabase update (`pgf_damages` table)
  const { error } = await _supabase
    .from('pgf_damages')
    .update({
      date: newDate.trim(),
      payer: newPayer.trim(),
      "desc": newDesc.trim(),
      amount: parseFloat(newAmt),
      notes: newNotes !== null ? newNotes.trim() : dmg.notes
    })
    .eq('exp_id', dmg.expId);

  if (error) {
    alert("Database update error: " + error.message);
    return;
  }

  // 2. Local array update
  dmg.date = newDate.trim();
  dmg.payer = newPayer.trim();
  dmg.desc = newDesc.trim();
  dmg.amount = parseFloat(newAmt);
  if (newNotes !== null) dmg.notes = newNotes.trim();

  localStorage.setItem('pgf_expenses', JSON.stringify(expensesRegistry));
  computeFinancialLedgerStatements();
  alert("✅ Damage log successfully updated in cloud!");
}

async function adminDeleteDamage(idx) {
  const dmg = expensesRegistry[idx];
  if (!dmg) return;

  if (confirm("Kya aap sach me ye Damage entry delete karna chahte hain?")) {
    const { error } = await _supabase
      .from('pgf_damages')
      .delete()
      .eq('exp_id', dmg.expId);

    if (error) {
      alert("Database delete error: " + error.message);
      return;
    }

    expensesRegistry.splice(idx, 1);
    localStorage.setItem('pgf_expenses', JSON.stringify(expensesRegistry));
    computeFinancialLedgerStatements();
    alert("✅ Damage entry successfully deleted from cloud!");
  }
}

function computeFinancialLedgerStatements() {
  const selectedYear = document.getElementById("adminYearFilterSelect")?.value || "ALL";

  const filteredOrders = orderRegistry.filter(o => {
    if (!o || !(o.status === 'Approved' || o.status === 'Delivered')) return false;
    if (selectedYear === "ALL") return true;
    return (o.rawIsoDate || o.dateLogged || "").includes(selectedYear);
  });
  const orderTotal = filteredOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);

  const filteredBookings = bookingsRegistry.filter(b => {
    if (!b || !b.name || !(b.status === "Confirmed" || b.status === "Approved")) return false;
    if (selectedYear === "ALL") return true;
    return (b.date || b.dateLogged || "").includes(selectedYear);
  });
  const farmBookingTotal = filteredBookings.reduce((sum, b) => sum + Number(b.fee || 0), 0);

  const filteredSales = salesRegistry.filter(s => {
    if (!s) return false;
    if (selectedYear === "ALL") return true;
    return (s.date || "").includes(selectedYear);
  });
  const sellTotal = filteredSales.reduce((sum, s) => sum + Number(s.paidAmount !== undefined ? s.paidAmount : s.total || 0), 0);

  const filteredPurchases = purchasesRegistry.filter(p => {
    if (!p) return false;
    if (selectedYear === "ALL") return true;
    return (p.date || "").includes(selectedYear);
  });
  const buyTotal = filteredPurchases.reduce((sum, p) => sum + Number(p.paidAmount !== undefined ? p.paidAmount : p.total || 0), 0);

  const filteredExpenses = expensesRegistry.filter(e => {
    if (!e || e.category === "Damage Received") return false;
    if (selectedYear === "ALL") return true;
    return (e.date || "").includes(selectedYear);
  });
  const expenseTotal = filteredExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  let sohamBuyTotal = 0, jeetBuyTotal = 0, farmBuyTotal = 0;
  filteredPurchases.forEach(p => {
    const amt = Number(p.paidAmount !== undefined ? p.paidAmount : p.total || 0);
    if(p.funder === "Soham") sohamBuyTotal += amt;
    else if(p.funder === "Jeet") jeetBuyTotal += amt;
    else if(p.funder === "Farm") farmBuyTotal += amt;
  });

  let sohamExpOnly = 0, jeetExpOnly = 0, farmExpOnly = 0;
  filteredExpenses.forEach(e => {
    const amt = Number(e.amount || 0);
    if(e.payer === "Soham") sohamExpOnly += amt;
    else if(e.payer === "Jeet") jeetExpOnly += amt;
    else if(e.payer === "Farm") farmExpOnly += amt;
  });

  let sohamExpTotal = sohamExpOnly + sohamBuyTotal;
  let jeetExpTotal = jeetExpOnly + jeetBuyTotal;
  let farmExpTotal = farmExpOnly + farmBuyTotal;

  const filteredDamages = expensesRegistry.filter(e => {
    if (!e || e.category !== "Damage Received") return false;
    if (selectedYear === "ALL") return true;
    return (e.date || "").includes(selectedYear);
  });
  const damageTotal = filteredDamages.reduce((sum, d) => sum + Number(d.amount || 0), 0);

  let sohamDmgTotal = 0, jeetDmgTotal = 0, farmDmgTotal = 0;
  filteredDamages.forEach(d => {
    const amt = Number(d.amount || 0);
    if(d.payer === "Soham") sohamDmgTotal += amt;
    else if(d.payer === "Jeet") jeetDmgTotal += amt;
    else if(d.payer === "Farm") farmDmgTotal += amt;
  });

  let sohamNetExp = sohamExpTotal - sohamDmgTotal;
  let jeetNetExp = jeetExpTotal - jeetDmgTotal;

  const farmAvailableBalance = (orderTotal + farmBookingTotal + sellTotal + farmDmgTotal) - farmExpTotal;
  const netProfit = (orderTotal + farmBookingTotal + sellTotal) - buyTotal - expenseTotal;

  if(document.getElementById("ovOrderTotal")) document.getElementById("ovOrderTotal").textContent = "Rs " + orderTotal.toFixed(2);
  if(document.getElementById("ovFarmBookingTotal")) document.getElementById("ovFarmBookingTotal").textContent = "Rs " + farmBookingTotal.toFixed(2);
  if(document.getElementById("ovSellTotal")) document.getElementById("ovSellTotal").textContent = "Rs " + sellTotal.toFixed(2);
  
  if(document.getElementById("ovBuyTotal")) document.getElementById("ovBuyTotal").textContent = "Rs " + buyTotal.toFixed(2);
  if(document.getElementById("ovSohamBuy")) document.getElementById("ovSohamBuy").textContent = "Rs " + sohamBuyTotal.toFixed(2);
  if(document.getElementById("ovJeetBuy")) document.getElementById("ovJeetBuy").textContent = "Rs " + jeetBuyTotal.toFixed(2);
  if(document.getElementById("ovFarmBuy")) document.getElementById("ovFarmBuy").textContent = "Rs " + farmBuyTotal.toFixed(2);

  if(document.getElementById("ovExpenseTotal")) document.getElementById("ovExpenseTotal").textContent = "Rs " + expenseTotal.toFixed(2);
  if(document.getElementById("ovSohamExpOnly")) document.getElementById("ovSohamExpOnly").textContent = "Rs " + sohamExpOnly.toFixed(2);
  if(document.getElementById("ovJeetExpOnly")) document.getElementById("ovJeetExpOnly").textContent = "Rs " + jeetExpOnly.toFixed(2);
  if(document.getElementById("ovFarmExpOnly")) document.getElementById("ovFarmExpOnly").textContent = "Rs " + farmExpOnly.toFixed(2);
  
  if(document.getElementById("ovSohamTotal")) document.getElementById("ovSohamTotal").textContent = "Rs " + sohamExpTotal.toFixed(2);
  if(document.getElementById("ovJeetTotal")) document.getElementById("ovJeetTotal").textContent = "Rs " + jeetExpTotal.toFixed(2);
  if(document.getElementById("ovFarmTotal")) document.getElementById("ovFarmTotal").textContent = "Rs " + farmExpTotal.toFixed(2);

  if(document.getElementById("ovFarmAvailableBalance")) document.getElementById("ovFarmAvailableBalance").textContent = "Rs " + farmAvailableBalance.toFixed(2);
  if(document.getElementById("ovProfit")) document.getElementById("ovProfit").textContent = "Rs " + netProfit.toFixed(2);
  
  if(document.getElementById("ovDamage")) document.getElementById("ovDamage").textContent = "Rs " + damageTotal.toFixed(2);
  if(document.getElementById("ovSohamDmgCard")) document.getElementById("ovSohamDmgCard").textContent = "Rs " + sohamDmgTotal.toFixed(2);
  if(document.getElementById("ovJeetDmgCard")) document.getElementById("ovJeetDmgCard").textContent = "Rs " + jeetDmgTotal.toFixed(2);
  if(document.getElementById("ovFarmDmgCard")) document.getElementById("ovFarmDmgCard").textContent = "Rs " + farmDmgTotal.toFixed(2);

  if(document.getElementById("ovSohamNet")) document.getElementById("ovSohamNet").textContent = "Rs " + sohamNetExp.toFixed(2);
  if(document.getElementById("ovJeetNet")) document.getElementById("ovJeetNet").textContent = "Rs " + jeetNetExp.toFixed(2);

  if(document.getElementById("subTabExpTotalDisplay")) document.getElementById("subTabExpTotalDisplay").textContent = "Rs " + expenseTotal.toFixed(2);
  if(document.getElementById("subTabSohamExp")) document.getElementById("subTabSohamExp").textContent = "Rs " + sohamExpOnly.toFixed(2);
  if(document.getElementById("subTabJeetExp")) document.getElementById("subTabJeetExp").textContent = "Rs " + jeetExpOnly.toFixed(2);
  if(document.getElementById("subTabFarmExp")) document.getElementById("subTabFarmExp").textContent = "Rs " + farmExpOnly.toFixed(2);

  // --- SPLIT EXPENSES BY CATEGORY FOR 3 TABLES ---
  const expFarmList = filteredExpenses.filter(e => e.category === "Farm");
  const expMushroomList = filteredExpenses.filter(e => e.category === "Mushroom");
  const expStudentList = filteredExpenses.filter(e => e.category === "Student & Farmer");

  const totalFarmExp = expFarmList.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const totalMushroomExp = expMushroomList.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const totalStudentExp = expStudentList.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  if(document.getElementById("totalExpFarm")) document.getElementById("totalExpFarm").textContent = "Rs " + totalFarmExp.toFixed(2);
  if(document.getElementById("totalExpMushroom")) document.getElementById("totalExpMushroom").textContent = "Rs " + totalMushroomExp.toFixed(2);
  if(document.getElementById("totalExpStudent")) document.getElementById("totalExpStudent").textContent = "Rs " + totalStudentExp.toFixed(2);

  if(document.getElementById("countExpFarm")) document.getElementById("countExpFarm").textContent = expFarmList.length;
  if(document.getElementById("countExpMushroom")) document.getElementById("countExpMushroom").textContent = expMushroomList.length;
  if(document.getElementById("countExpStudent")) document.getElementById("countExpStudent").textContent = expStudentList.length;

  // Farm Table Render
  if(document.getElementById("subExpenseTableBodyFarm")) {
    document.getElementById("subExpenseTableBodyFarm").innerHTML = expFarmList.map((e) => {
      const idx = expensesRegistry.indexOf(e);
      return `
        <tr>
          <td>${e.date}</td>
          <td>${e.payer}</td>
          <td>${e.desc}</td>
          <td style="color:var(--warn); font-weight:bold;">Rs ${e.amount}</td>
          <td><small>${e.notes || '-'}</small></td>
          <td>
            <button type="button" class="btn" style="padding:2px 5px; font-size:10px; min-height:auto; background:#0284c7;" onclick="adminEditExpense(${idx})">✏️</button>
            <button type="button" class="btn" style="padding:2px 5px; font-size:10px; min-height:auto; background:var(--danger);" onclick="adminDeleteExpense(${idx})">🗑️</button>
          </td>
        </tr>
      `;
    }).join("") || `<tr><td colspan="6" style="text-align:center; color:var(--muted); padding:14px;">No Farm expenses recorded.</td></tr>`;
  }

  // Mushroom Table Render
  if(document.getElementById("subExpenseTableBodyMushroom")) {
    document.getElementById("subExpenseTableBodyMushroom").innerHTML = expMushroomList.map((e) => {
      const idx = expensesRegistry.indexOf(e);
      return `
        <tr>
          <td>${e.date}</td>
          <td>${e.payer}</td>
          <td>${e.desc}</td>
          <td style="color:var(--warn); font-weight:bold;">Rs ${e.amount}</td>
          <td><small>${e.notes || '-'}</small></td>
          <td>
            <button type="button" class="btn" style="padding:2px 5px; font-size:10px; min-height:auto; background:#0284c7;" onclick="adminEditExpense(${idx})">✏️</button>
            <button type="button" class="btn" style="padding:2px 5px; font-size:10px; min-height:auto; background:var(--danger);" onclick="adminDeleteExpense(${idx})">🗑️</button>
          </td>
        </tr>
      `;
    }).join("") || `<tr><td colspan="6" style="text-align:center; color:var(--muted); padding:14px;">No Mushroom expenses recorded.</td></tr>`;
  }

  // Student & Farmer Table Render
  if(document.getElementById("subExpenseTableBodyStudent")) {
    document.getElementById("subExpenseTableBodyStudent").innerHTML = expStudentList.map((e) => {
      const idx = expensesRegistry.indexOf(e);
      return `
        <tr>
          <td>${e.date}</td>
          <td>${e.payer}</td>
          <td>${e.desc}</td>
          <td style="color:var(--warn); font-weight:bold;">Rs ${e.amount}</td>
          <td><small>${e.notes || '-'}</small></td>
          <td>
            <button type="button" class="btn" style="padding:2px 5px; font-size:10px; min-height:auto; background:#0284c7;" onclick="adminEditExpense(${idx})">✏️</button>
            <button type="button" class="btn" style="padding:2px 5px; font-size:10px; min-height:auto; background:var(--danger);" onclick="adminDeleteExpense(${idx})">🗑️</button>
          </td>
        </tr>
      `;
    }).join("") || `<tr><td colspan="6" style="text-align:center; color:var(--muted); padding:14px;">No Training expenses recorded.</td></tr>`;
  }

  const sellPaidTotal = filteredSales.reduce((sum, s) => sum + Number(s.paidAmount !== undefined ? s.paidAmount : s.total || 0), 0);
  const sellPendingTotal = filteredSales.reduce((sum, s) => {
    const tot = Number(s.total || 0);
    const pd = Number(s.paidAmount !== undefined ? s.paidAmount : tot);
    return sum + Math.max(0, tot - pd);
  }, 0);

  if(document.getElementById("subTabSellTotalDisplay")) document.getElementById("subTabSellTotalDisplay").textContent = "Rs " + sellTotal.toFixed(2);
  if(document.getElementById("subTabSellPaid")) document.getElementById("subTabSellPaid").textContent = "Rs " + sellPaidTotal.toFixed(2);
  if(document.getElementById("subTabSellPending")) document.getElementById("subTabSellPending").textContent = "Rs " + sellPendingTotal.toFixed(2);

  if(document.getElementById("subSellTableBody")) {
    document.getElementById("subSellTableBody").innerHTML = filteredSales.map((s) => {
      const idx = salesRegistry.indexOf(s);
      const sub = Number(s.subtotal || (s.qty * s.rate) || s.total);
      const del = Number(s.delivery || 0);
      const grandTotal = Number(s.total || (sub + del));
      const paid = Number(s.paidAmount !== undefined ? s.paidAmount : grandTotal);
      const pending = Math.max(0, grandTotal - paid);

      return `
        <tr>
          <td>${s.date}</td>
          <td>${s.product}</td>
          <td>
            <strong>${s.buyer}</strong><br>
            <small>${s.phone || ''}</small>
            ${s.phone ? `
              <div style="display:flex; gap:4px; margin-top:2px;">
                <a href="tel:${s.phone}" class="btn" style="padding:2px 6px; font-size:10px; min-height:auto; background:#0284c7;">📞 Call</a>
                <a href="https://wa.me/91${s.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent('Hello ' + s.buyer + ', regarding your purchase at Pure Grow Farm:')}" target="_blank" class="btn" style="padding:2px 6px; font-size:10px; min-height:auto; background:#25d366;">💬 WP</a>
              </div>
            ` : ''}
          </td>
          <td>${s.qty}</td>
          <td style="font-weight:600;">Rs ${Number(s.rate || 0).toFixed(2)}</td>
          <td>Rs ${del.toFixed(2)}</td>
          <td style="color:var(--accent); font-weight:bold;">Rs ${grandTotal.toFixed(2)}</td>
          <td>
            <span style="color:#16a34a; font-weight:bold;">Rs ${paid.toFixed(2)}</span>
            ${pending > 0 ? `<br><small style="color:#dc2626; font-weight:bold;">Due: Rs ${pending.toFixed(2)}</small>` : '<br><small style="color:#16a34a;">(Fully Paid)</small>'}
          </td>
          <td>
            <div style="display:flex; gap:3px;">
              <button type="button" class="btn" style="padding:2px 5px; font-size:10px; min-height:auto;" onclick="downloadOfflineSaleInvoice('${s.saleId}')">📄</button>
              <button type="button" class="btn" style="padding:2px 5px; font-size:10px; min-height:auto; background:#0284c7;" onclick="adminEditSale(${idx})">✏️</button>
              <button type="button" class="btn" style="padding:2px 5px; font-size:10px; min-height:auto; background:var(--danger);" onclick="adminDeleteSale(${idx})">🗑️</button>
            </div>
          </td>
        </tr>
      `;
    }).join("") || `<tr><td colspan="9" style="text-align:center; color:var(--muted); padding:14px;">No sales found for year ${selectedYear}.</td></tr>`;
  }

  if(document.getElementById("subTabBuyTotalDisplay")) document.getElementById("subTabBuyTotalDisplay").textContent = "Rs " + buyTotal.toFixed(2);
  if(document.getElementById("subTabSohamBuy")) document.getElementById("subTabSohamBuy").textContent = "Rs " + sohamBuyTotal.toFixed(2);
  if(document.getElementById("subTabJeetBuy")) document.getElementById("subTabJeetBuy").textContent = "Rs " + jeetBuyTotal.toFixed(2);
  if(document.getElementById("subTabFarmBuy")) document.getElementById("subTabFarmBuy").textContent = "Rs " + farmBuyTotal.toFixed(2);

  if(document.getElementById("subBuyTableBody")) {
    document.getElementById("subBuyTableBody").innerHTML = filteredPurchases.map((p) => {
      const idx = purchasesRegistry.indexOf(p);
      const deliveryAmt = Number(p.delivery || 0);
      const totalPayable = Number(p.total || (p.qty * p.rate) + deliveryAmt);
      const paid = Number(p.paidAmount !== undefined ? p.paidAmount : totalPayable);
      const pendingToVendor = Math.max(0, totalPayable - paid);

      return `
        <tr>
          <td>${p.date}</td>
          <td>${p.product}</td>
          <td><span class="badge" style="background:#eef2ff; color:#3730a3;">${p.funder || 'Farm'}</span></td>
          <td>
            <strong>${p.vendor}</strong><br>
            <small>${p.vendorPhone || ''}</small>
            ${p.vendorPhone ? `
              <div style="display:flex; gap:4px; margin-top:2px;">
                <a href="tel:${p.vendorPhone}" class="btn" style="padding:2px 6px; font-size:10px; min-height:auto; background:#0284c7;">📞 Call</a>
                <a href="https://wa.me/91${p.vendorPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent('Hello, regarding purchase of ' + p.product + ' at Pure Grow Farm:')}" target="_blank" class="btn" style="padding:2px 6px; font-size:10px; min-height:auto; background:#25d366;">💬 WP</a>
              </div>
            ` : ''}
          </td>
          <td>${p.qty}</td>
          <td>Rs ${p.rate}</td>
          <td>Rs ${deliveryAmt.toFixed(2)}</td>
          <td style="color:var(--danger); font-weight:bold;">Rs ${totalPayable.toFixed(2)}</td>
          <td>
            <span style="color:#16a34a; font-weight:bold;">Paid: Rs ${paid.toFixed(2)}</span>
            ${pendingToVendor > 0 ? `<br><small style="color:#ea580c; font-weight:bold;">Due: Rs ${pendingToVendor.toFixed(2)}</small>` : '<br><small style="color:#16a34a;">(Clear)</small>'}
          </td>
          <td>
            <button type="button" class="btn" style="padding:2px 5px; font-size:10px; min-height:auto; background:#0284c7;" onclick="adminEditPurchase(${idx})">✏️</button>
            <button type="button" class="btn" style="padding:2px 5px; font-size:10px; min-height:auto; background:var(--danger);" onclick="adminDeletePurchase(${idx})">🗑️</button>
          </td>
        </tr>
      `;
    }).join("") || `<tr><td colspan="10" style="text-align:center; color:var(--muted); padding:14px;">No purchases found for year ${selectedYear}.</td></tr>`;
  }

  if(document.getElementById("subTabDamageTotalDisplay")) document.getElementById("subTabDamageTotalDisplay").textContent = "Rs " + damageTotal.toFixed(2);
  if(document.getElementById("subTabSohamDmg")) document.getElementById("subTabSohamDmg").textContent = "Rs " + sohamDmgTotal.toFixed(2);
  if(document.getElementById("subTabJeetDmg")) document.getElementById("subTabJeetDmg").textContent = "Rs " + jeetDmgTotal.toFixed(2);
  if(document.getElementById("subTabFarmDmg")) document.getElementById("subTabFarmDmg").textContent = "Rs " + farmDmgTotal.toFixed(2);

  if(document.getElementById("subDamageTableBody")) {
    document.getElementById("subDamageTableBody").innerHTML = filteredDamages.map((d) => {
      const idx = expensesRegistry.indexOf(d);
      return `
        <tr>
          <td>${d.date}</td>
          <td>${d.desc}</td>
          <td><span class="badge" style="background:#fee2e2; color:#991b1b;">${d.payer}</span></td>
          <td style="color:var(--danger); font-weight:bold;">Rs ${d.amount}</td>
          <td><small>${d.notes || '-'}</small></td>
          <td>
            <button type="button" class="btn" style="padding:2px 5px; font-size:10px; min-height:auto; background:#0284c7;" onclick="adminEditDamage(${idx})">✏️</button>
            <button type="button" class="btn" style="padding:2px 5px; font-size:10px; min-height:auto; background:var(--danger);" onclick="adminDeleteDamage(${idx})">🗑️</button>
          </td>
        </tr>
      `;
    }).join("") || `<tr><td colspan="6" style="text-align:center; color:var(--muted); padding:14px;">No damages found for year ${selectedYear}.</td></tr>`;
  }
}

async function saveAdminExpense(e) {
  e.preventDefault();
  const rawDate = document.getElementById("expLogDate").value;
  const amountVal = parseFloat(document.getElementById("expAmount").value);
  const payerType = document.getElementById("expPayer").value;

  // 🛑 Strict Check: Agar payer 'Farm' hai toh check karein ki Farm Balance available hai ya nahi
  if (payerType === "Farm") {
    // Live calculation ke mutabiq actual balance nikalte hain taaki DOM text par nirbhar na rehna pade
    const selectedYear = document.getElementById("adminYearFilterSelect")?.value || "ALL";
    
    const filteredOrders = orderRegistry.filter(o => (o.status === 'Approved' || o.status === 'Delivered') && (selectedYear === "ALL" || (o.rawIsoDate || o.dateLogged || "").includes(selectedYear)));
    const orderTotal = filteredOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);

    const filteredBookings = bookingsRegistry.filter(b => (b.status === "Confirmed" || b.status === "Approved") && (selectedYear === "ALL" || (b.date || b.dateLogged || "").includes(selectedYear)));
    const farmBookingTotal = filteredBookings.reduce((sum, b) => sum + Number(b.fee || 0), 0);

    const filteredSales = salesRegistry.filter(s => selectedYear === "ALL" || (s.date || "").includes(selectedYear));
    const sellTotal = filteredSales.reduce((sum, s) => sum + Number(s.paidAmount !== undefined ? s.paidAmount : s.total || 0), 0);

    const filteredExpenses = expensesRegistry.filter(ex => ex.category !== "Damage Received" && (selectedYear === "ALL" || (ex.date || "").includes(selectedYear)));
    const farmExpTotal = filteredExpenses.reduce((sum, ex) => sum + Number(ex.amount || 0), 0);

    const filteredDamages = expensesRegistry.filter(ex => ex.category === "Damage Received" && (selectedYear === "ALL" || (ex.date || "").includes(selectedYear)));
    const farmDmgTotal = filteredDamages.reduce((sum, d) => sum + Number(d.amount || 0), 0);

    const currentFarmBalance = (orderTotal + farmBookingTotal + sellTotal + farmDmgTotal) - farmExpTotal;

    if (amountVal > currentFarmBalance) {
      alert(`❌ Farm Account me utne pese nahi hain!\n\n• Current Farm Balance: Rs ${currentFarmBalance.toFixed(2)}\n• Expense Amount: Rs ${amountVal.toFixed(2)}\n\nKripya pehle income/sales add karein ya Soham/Jeet ko payer banayein.`);
      return;
    }
  }

  const dbData = {
    exp_id: "EXP-" + Date.now().toString().slice(-4),
    date: rawDate ? new Date(rawDate).toLocaleDateString('en-IN') : new Date().toLocaleDateString('en-IN'),
    category: document.getElementById("expCategory").value,
    payer: payerType,
    mode: document.getElementById("expMode").value,
    desc: document.getElementById("expDesc").value.trim(),
    amount: amountVal,
    notes: document.getElementById("expNotes") ? document.getElementById("expNotes").value.trim() : ""
  };

  const { error } = await _supabase.from('pgf_expenses').insert([dbData]);
  if (error) { alert("Cloud Error: " + error.message); return; }

  expensesRegistry.push({
    expId: dbData.exp_id, date: dbData.date, category: dbData.category, payer: dbData.payer, mode: dbData.mode, desc: dbData.desc, amount: dbData.amount, notes: dbData.notes
  });
  localStorage.setItem('pgf_expenses', JSON.stringify(expensesRegistry));

  e.target.reset();
  initDefaultDatePickers();
  computeFinancialLedgerStatements();
  alert(`✅ Expense successfully saved! Amount: Rs ${amountVal}`);
}

async function saveAdminSale(e) {
  e.preventDefault();
  const rawDate = document.getElementById("saleLogDate").value;
  const qty = parseFloat(document.getElementById("saleQty").value);
  const rate = parseFloat(document.getElementById("saleRate").value);
  const delivery = parseFloat(document.getElementById("saleDelivery").value) || 0;
  const paid = parseFloat(document.getElementById("salePaidAmount").value) || 0;
  const notes = document.getElementById("saleNotes") ? document.getElementById("saleNotes").value.trim() : "";
  const prodType = document.getElementById("saleProduct").value;

  // 🛑 Stock Availability Check (Sirf Packaged Inventory Items ke liye)
  const stockTrackedItems = ["Dry", "Pink Dry", "Powder", "Khakhra", "Papad"];

  if (stockTrackedItems.includes(prodType)) {
    const dryProd = products.find(p => p.type === "dry") || { stock: 0 };
    const pinkDryProd = products.find(p => p.type === "pink_dry") || { stock: 0 };
    const powderProd = products.find(p => p.type === "powder") || { stock: 0 };
    const khakhraProd = products.find(p => p.type === "khakhra") || { stock: 0 };
    const papadProd = products.find(p => p.type === "papad") || { stock: 0 };

    let availableStock = 0;
    let stockUnitName = "units";

    if (prodType === "Dry") {
      availableStock = dryProd.stock;
      stockUnitName = "kg";
    } else if (prodType === "Pink Dry") {
      availableStock = pinkDryProd.stock;
      stockUnitName = "kg";
    } else if (prodType === "Powder") {
      availableStock = powderProd.stock * 10;
      stockUnitName = "packets";
    } else if (prodType === "Khakhra") {
      availableStock = khakhraProd.stock;
      stockUnitName = "packs";
    } else if (prodType === "Papad") {
      availableStock = papadProd.stock;
      stockUnitName = "packs";
    }

    if (qty > availableStock) {
      alert(`❌ Stock me utna item available nahi hai!\n\n• Requested Sale Qty: ${qty} ${stockUnitName}\n• Available Stock: ${availableStock.toFixed(2)} ${stockUnitName}\n\nKripya pehle stock add karein.`);
      return;
    }
  }

  const subtotal = qty * rate;
  const grandTotal = subtotal + delivery;

  const dbData = {
    sale_id: "SALE-" + Date.now().toString().slice(-4),
    date: rawDate ? new Date(rawDate).toLocaleDateString('en-IN') : new Date().toLocaleDateString('en-IN'),
    product: prodType,
    collector: "Farm",
    buyer: document.getElementById("saleBuyer").value.trim(),
    phone: document.getElementById("salePhone").value.trim(),
    address: document.getElementById("saleAddress").value.trim(),
    qty: qty,
    rate: rate,
    subtotal: subtotal,
    delivery: delivery,
    total: grandTotal,
    paid_amount: paid,
    notes: notes
  };

  const { error } = await _supabase.from('pgf_sales').insert([dbData]);
  if (error) { alert("Cloud Error: " + error.message); return; }

  salesRegistry.push({
    saleId: dbData.sale_id, date: dbData.date, product: dbData.product, collector: dbData.collector, buyer: dbData.buyer, phone: dbData.phone, address: dbData.address, qty: dbData.qty, rate: dbData.rate, subtotal: dbData.subtotal, delivery: dbData.delivery, total: dbData.total, paidAmount: dbData.paid_amount, notes: dbData.notes
  });
  localStorage.setItem('pgf_sales', JSON.stringify(salesRegistry));

  e.target.reset();
  if (document.getElementById("saleDelivery")) document.getElementById("saleDelivery").value = "0";
  initDefaultDatePickers();
  computeFinancialLedgerStatements();
  renderAdminLiveStockSummary();
  alert(`✅ Wholesale Sale successfully saved! Total: Rs ${grandTotal}`);
}

async function saveAdminPurchase(e) {
  e.preventDefault();
  const rawDate = document.getElementById("purLogDate").value;
  const qty = parseFloat(document.getElementById("purQty").value);
  const rate = parseFloat(document.getElementById("purRate").value);
  const delivery = parseFloat(document.getElementById("purDelivery")?.value) || 0;
  const subtotal = qty * rate;
  const grandTotal = subtotal + delivery;
  const paid = parseFloat(document.getElementById("purPaidAmount").value) || grandTotal;
  const funder = document.getElementById("purFunder").value;

  // 🛑 Strict Check: Agar funder 'Farm' hai toh check karein ki Farm Balance available hai ya nahi
  if (funder === "Farm") {
    const selectedYear = document.getElementById("adminYearFilterSelect")?.value || "ALL";
    
    const filteredOrders = orderRegistry.filter(o => (o.status === 'Approved' || o.status === 'Delivered') && (selectedYear === "ALL" || (o.rawIsoDate || o.dateLogged || "").includes(selectedYear)));
    const orderTotal = filteredOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);

    const filteredBookings = bookingsRegistry.filter(b => (b.status === "Confirmed" || b.status === "Approved") && (selectedYear === "ALL" || (b.date || b.dateLogged || "").includes(selectedYear)));
    const farmBookingTotal = filteredBookings.reduce((sum, b) => sum + Number(b.fee || 0), 0);

    const filteredSales = salesRegistry.filter(s => selectedYear === "ALL" || (s.date || "").includes(selectedYear));
    const sellTotal = filteredSales.reduce((sum, s) => sum + Number(s.paidAmount !== undefined ? s.paidAmount : s.total || 0), 0);

    const filteredExpenses = expensesRegistry.filter(ex => ex.category !== "Damage Received" && (selectedYear === "ALL" || (ex.date || "").includes(selectedYear)));
    const farmExpTotal = filteredExpenses.reduce((sum, ex) => sum + Number(ex.amount || 0), 0);

    const filteredDamages = expensesRegistry.filter(ex => ex.category === "Damage Received" && (selectedYear === "ALL" || (ex.date || "").includes(selectedYear)));
    const farmDmgTotal = filteredDamages.reduce((sum, d) => sum + Number(d.amount || 0), 0);

    const currentFarmBalance = (orderTotal + farmBookingTotal + sellTotal + farmDmgTotal) - farmExpTotal;

    if (paid > currentFarmBalance) {
      alert(`❌ Farm Account me purchase/buy ke liye utne pese nahi hain!\n\n• Current Farm Balance: Rs ${currentFarmBalance.toFixed(2)}\n• Required Paid Amount: Rs ${paid.toFixed(2)}\n\nKripya Soham ya Jeet ko funder banayein.`);
      return;
    }
  }

  const purType = document.getElementById("purProduct").value;
  const vendor = document.getElementById("purVendor").value.trim();
  const vendorPhoneInput = document.getElementById("purVendorPhone") ? document.getElementById("purVendorPhone").value.trim() : "";
  const notes = document.getElementById("purNotes") ? document.getElementById("purNotes").value.trim() : "";

  const dbData = {
    pur_id: "PUR-" + Date.now().toString().slice(-4),
    date: rawDate ? new Date(rawDate).toLocaleDateString('en-IN') : new Date().toLocaleDateString('en-IN'),
    product: purType,
    funder: funder,
    vendor: vendor,
    vendor_phone: vendorPhoneInput,
    qty: qty,
    rate: rate,
    delivery: delivery,
    total: grandTotal,
    paid_amount: paid,
    notes: notes
  };

  const { error } = await _supabase.from('pgf_purchases').insert([dbData]);
  if (error) { alert("Cloud Error: " + error.message); return; }

  purchasesRegistry.unshift({
    purId: dbData.pur_id, date: dbData.date, product: dbData.product, funder: dbData.funder, vendor: dbData.vendor, vendorPhone: dbData.vendor_phone, qty: dbData.qty, rate: dbData.rate, delivery: dbData.delivery, total: dbData.total, paidAmount: dbData.paid_amount, notes: dbData.notes
  });
  localStorage.setItem('pgf_purchases', JSON.stringify(purchasesRegistry));

  e.target.reset();
  if (document.getElementById("purDelivery")) document.getElementById("purDelivery").value = "0";
  initDefaultDatePickers();
  computeFinancialLedgerStatements();
  renderAdminLiveStockSummary();
  alert(`✅ Purchase successfully saved! Total: Rs ${grandTotal}`);
}

async function saveAdminDamage(e) {
  e.preventDefault();
  const rawDate = document.getElementById("dmgLogDate").value;
  const payerType = document.getElementById("dmgPayer").value;
  const amountVal = parseFloat(document.getElementById("dmgAmount").value);
  const notes = document.getElementById("dmgNotes") ? document.getElementById("dmgNotes").value.trim() : "";

  const dbData = {
    exp_id: "DMG-" + Date.now().toString().slice(-4),
    date: rawDate ? new Date(rawDate).toLocaleDateString('en-IN') : new Date().toLocaleDateString('en-IN'),
    payer: payerType,
    desc: document.getElementById("dmgDesc").value.trim(),
    amount: amountVal,
    notes: notes
  };

  const { error } = await _supabase.from('pgf_damages').insert([dbData]);
  if (error) { alert("Cloud Error: " + error.message); return; }

  expensesRegistry.push({
    expId: dbData.exp_id, date: dbData.date, category: "Damage Received", payer: dbData.payer, mode: "Internal Allocation", desc: dbData.desc, amount: dbData.amount, notes: dbData.notes
  });
  
  e.target.reset();
  initDefaultDatePickers();
  computeFinancialLedgerStatements();
  alert(`✅ Data cloud me save ho gaya hai! Damage Loss: Rs ${amountVal}`);
}

function downloadOfflineSaleInvoice(saleId) {
  const targetSale = salesRegistry.find(s => s.saleId === saleId);
  if(!targetSale) return alert("Invoice not found.");
  
  const sub = Number(targetSale.subtotal || (targetSale.qty * targetSale.rate) || targetSale.total);
  const del = Number(targetSale.delivery || 0);
  const grandTotal = Number(targetSale.total || (sub + del));
  const paid = Number(targetSale.paidAmount !== undefined ? targetSale.paidAmount : grandTotal);
  const due = Math.max(0, grandTotal - paid);

  document.getElementById("invNum").textContent = targetSale.saleId;
  document.getElementById("invDate").textContent = targetSale.date;
  document.getElementById("invClientName").textContent = targetSale.buyer;
  document.getElementById("invClientEmail").textContent = "Phone Lines: " + (targetSale.phone || "N/A");
  document.getElementById("invClientAddr").textContent = "Shipping Address: " + (targetSale.address || "Direct Spot Distribution Counter");
  
  document.getElementById("invoiceTableItemsBody").innerHTML = `
    <tr>
      <td style="padding:12px 14px; border-bottom:1px solid #e6e9ec; font-weight: 600;">${targetSale.product} Lot Log Entry</td>
      <td style="padding:12px 14px; border-bottom:1px solid #e6e9ec; text-align:right;">Rs ${Number(targetSale.rate).toFixed(2)}</td>
      <td style="padding:12px 14px; border-bottom:1px solid #e6e9ec; text-align:center;">${targetSale.qty}</td>
      <td style="padding:12px 14px; border-bottom:1px solid #e6e9ec; text-align:right; font-weight:600; color:var(--accent);">Rs ${sub.toFixed(2)}</td>
    </tr>
  `;
  
  document.getElementById("invSub").textContent = `Rs ${sub.toFixed(2)}`;
  document.getElementById("invDelivery").textContent = `Rs ${del.toFixed(2)}`;
  document.getElementById("invTotal").textContent = `Rs ${grandTotal.toFixed(2)}`;

  const notesSec = document.getElementById("invNotesSection");
  if (notesSec) {
    if (targetSale.notes) {
      notesSec.style.display = "block";
      notesSec.innerHTML = `<strong>Memo / Note:</strong> ${targetSale.notes}`;
    } else {
      notesSec.style.display = "none";
    }
  }

  const paidRow = document.getElementById("invPaidRow");
  const dueRow = document.getElementById("invDueRow");
  if (paidRow && dueRow) {
    paidRow.style.display = "flex";
    dueRow.style.display = "flex";
    document.getElementById("invPaid").textContent = `Rs ${paid.toFixed(2)}`;
    document.getElementById("invDue").textContent = `Rs ${due.toFixed(2)}`;
  }

  const waTargetPhone = (targetSale.phone && targetSale.phone.replace(/[^0-9]/g, '')) || farmWhatsapp;
  const cleanPhone = waTargetPhone.length === 10 ? "91" + waTargetPhone : waTargetPhone;

  const waInvoiceText = 
`*PURE GROW FARM - SALES INVOICE RECEIPT*
----------------------------------------
📄 *Invoice Ref:* ${targetSale.saleId}
📅 *Date:* ${targetSale.date}
👤 *Customer:* ${targetSale.buyer}
📞 *Phone:* ${targetSale.phone || 'N/A'}
📍 *Address:* ${targetSale.address || 'Direct Spot Delivery'}
🍄 *Product:* ${targetSale.product} (${targetSale.qty} Units @ Rs ${targetSale.rate}/unit)
----------------------------------------
💰 *Subtotal:* Rs ${sub.toFixed(2)}
🚚 *Delivery:* Rs ${del.toFixed(2)}
💵 *Grand Total:* Rs ${grandTotal.toFixed(2)}
✅ *Paid Amount:* Rs ${paid.toFixed(2)}
${due > 0 ? `⚠️ *Pending Balance:* Rs ${due.toFixed(2)}\n` : `🎉 *Status:* Fully Paid\n`}${targetSale.notes ? `📝 *Note:* ${targetSale.notes}\n` : ''}----------------------------------------
*Thank you for your business!*
Pure Grow Farm, Makhiyala, Gujarat
📞 +91 9067891039 | +91 8200145732`;

  const waBtn = document.getElementById("whatsappInvoice");
  if (waBtn) {
    waBtn.href = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(waInvoiceText)}`;
  }
  
  document.getElementById("invoiceDialog").showModal();
}

function renderProducts(list = products) {
  if (!document.getElementById("productsList")) return;
  
  document.getElementById("productsList").innerHTML = list.map(product => {
    let currentStock = product.stock;
    let isAvailable = (currentStock >= 1) || product.bulk || (product.type === "green");

    const isBulk = product.bulk || product.id === 6;
    const isFresh = product.id === 1 || product.id === 7 || product.type === "green" || product.type === "pink_green";
    const isDirectWhatsApp = isBulk || isFresh;
    const waNumber = farmWhatsapp || "919067891039";
    
    const waMessage = isBulk
  ? encodeURIComponent("Hello Pure Grow Farm, I want to inquire about Bulk and Wholesale Supply.")
  : encodeURIComponent(`Hello Pure Grow Farm, I want to order ${product.name}. Please let me know the current daily price and availability.`);
    return `
      <article class="product" onclick="if(!event.target.closest('button') && !event.target.closest('a')) window.location.href='product-detail.html?id=${product.id}'" style="cursor: pointer;">
        <img src="${product.image}" alt="${product.name}">
        <h3>${product.name}</h3>
        <p class="muted">${product.detail}</p>
        
        <!-- Meta Row: Stock status aur Show More button -->
        <div class="product-meta-row">
          <div>
            ${!isDirectWhatsApp ? `
              <span class="badge ${isAvailable ? 'badge-confirmed' : 'badge-pending'}">
                ${isAvailable ? '🟢 In Stock' : '🔴 Out of Stock'}
              </span>
            ` : `
              <span style="font-size: 11px; font-weight: 700; color: #15803d; background: #f0fdf4; padding: 3px 8px; border-radius: 999px; border: 1px solid #bbf7d0;">
                🌱 Direct Farm Supply
              </span>
            `}
          </div>

          <a href="product-detail.html?id=${product.id}" class="show-more-link" onclick="event.stopPropagation();">
            🔍 Show More / Photos
          </a>
        </div>

        <!-- Bottom Actions Row -->
        <div class="product-actions">
          <!-- Price / Unit Pill -->
          <div>
            ${isFresh ? `
              <div class="pill">Unit: ${product.unit}</div>
            ` : (isBulk ? `
              <div class="pill">Custom Supply</div>
            ` : `
              <div class="pill">₹${product.price} <span style="font-size: 11px; font-weight: 600; color: #64748b;">/ ${product.unit}</span></div>
            `)}
          </div>
          
          <!-- CTA Buttons -->
          <div>
            ${isDirectWhatsApp ? `
              <a href="https://wa.me/${waNumber}?text=${waMessage}" target="_blank" class="btn-action" style="background:#25d366; color:#ffffff;" onclick="event.stopPropagation();">
                💬 WhatsApp Order
              </a>
            ` : `
              <button type="button" class="btn-action" style="background:${isAvailable ? 'var(--accent)' : '#9ca3af'}; color:#ffffff;" onclick="event.stopPropagation(); addToCart(${product.id})">
                ${isAvailable ? '🛒 Add Cart' : '❌ Out of Stock'}
              </button>
            `}
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function updateHeaderCartCounter() {
  const badge = document.getElementById("headerCartCount");
  if (!badge) return;
  const totalCount = [...cart.values()].reduce((sum, item) => sum + item.qty, 0);
  badge.textContent = totalCount;
}

function addToCart(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  // 1. Agar product ka stock 0 ya usse kam hai
  if (!product.bulk && (!product.stock || product.stock <= 0)) {
    alert(
      `⚠️ Out of Stock / स्टॉक उपलब्ध नहीं है!\n\n` +
      `Sorry, "${product.name}" is currently out of stock.\n` +
      `माफ़ कीजिए, "${product.name}" अभी स्टॉक में उपलब्ध नहीं है।`
    );
    return;
  }

  const current = cart.get(id);
  const currentQty = current ? current.qty : 0;

  // 2. Agar user available stock se zyada quantity add karne ki koshish kare
  if (!product.bulk && currentQty + 1 > product.stock) {
    alert(
      `⚠️ Limited Stock / स्टॉक सीमित है!\n\n` +
      `Only ${product.stock} ${product.unit} available in stock.\n` +
      `स्टॉक में केवल ${product.stock} ${product.unit} ही उपलब्ध हैं।`
    );
    return;
  }

  cart.set(id, { 
    ...product, 
    price: Number(product.price),
    delivery: Number(product.delivery || 0),
    qty: currentQty + 1 
  });
  
  renderCart();
  updateHeaderCartCounter();
}

function minusCart(id) {
  const item = cart.get(id);
  if (!item) return;
  if (item.qty === 1) cart.delete(id);
  else cart.set(id, { ...item, qty: item.qty - 1 });
  renderCart();
  updateHeaderCartCounter();
}

// Product ko cart se poori tarah remove/cancel karne ka function
window.removeProductFromCart = function(id) {
  // Number format me convert karein taaki Map key exact match ho
  const prodId = Number(id);
  
  if (cart.has(prodId)) {
    cart.delete(prodId);
    renderCart();
    updateHeaderCartCounter();
  } else {
    // Agar string key ho to fallback check
    for (let key of cart.keys()) {
      if (Number(key) === prodId) {
        cart.delete(key);
        renderCart();
        updateHeaderCartCounter();
        break;
      }
    }
  }
};

// Dynamic Delivery Logic: Cart me mojood sabhi products me se Highest (Max) Delivery Charge lagega
function getTotals() {
  const subtotal = [...cart.values()].reduce((sum, item) => sum + (item.price * item.qty), 0);
  
  let delivery = 0;
  if (cart.size > 0) {
    // Cart me jitne products hain unke dynamic delivery charges ka maximum nikalna
    const deliveryCharges = [...cart.values()].map(item => Number(item.delivery || 0));
    delivery = Math.max(...deliveryCharges, 0);
  }

  return { subtotal, delivery, total: subtotal + delivery };
}

function renderCart() {
  const bill = getTotals();
  if(document.getElementById("subtotal")) document.getElementById("subtotal").textContent = `Rs ${bill.subtotal}`;
  if(document.getElementById("delivery")) document.getElementById("delivery").textContent = `Rs ${bill.delivery}`;
  if(document.getElementById("total")) document.getElementById("total").textContent = `Rs ${bill.total}`;

  updateHeaderCartCounter();

  if (!cart.size) { 
    if(document.getElementById("cartItems")) document.getElementById("cartItems").innerHTML = `<p class="muted">Cart selection is empty.</p>`; 
    if(document.getElementById("paymentMode")) document.getElementById("paymentMode").value = "";
    if(document.getElementById("paymentId")) {
      document.getElementById("paymentId").value = "";
      document.getElementById("paymentId").disabled = true;
    }
    if(document.getElementById("confirmOrderBtn")) document.getElementById("confirmOrderBtn").disabled = true;
    return; 
  }
  
  if(document.getElementById("cartItems")) {
    document.getElementById("cartItems").innerHTML = [...cart.values()].map(item => `
      <div class="cart-item" style="display: flex; justify-content: space-between; align-items: center; padding: 10px; border: 1px solid var(--line); border-radius: 10px; margin-bottom: 8px;">
        <div>
          <strong style="color: #0f172a; font-size: 14px;">${item.name}</strong><br>
          <span class="muted" style="font-size: 12px;">Rs ${item.price} x ${item.qty} = <strong>Rs ${item.price * item.qty}</strong></span>
        </div>
        <div class="qty-actions" style="display: flex; align-items: center; gap: 6px;">
          <!-- Minus Button -->
          <button type="button" style="min-height: 28px; width: 28px; padding: 0; background: #16a34a; font-weight: bold;" onclick="minusCart(${item.id})">-</button>
          
          <!-- Current Qty Number -->
          <span style="font-weight: 800; font-size: 14px; min-width: 20px; text-align: center; color: #1e293b;">${item.qty}</span>
          
          <!-- Plus Button -->
          <button type="button" style="min-height: 28px; width: 28px; padding: 0; background: #16a34a; font-weight: bold;" onclick="addToCart(${item.id})">+</button>
          
          <!-- Cancel / Remove Item Button -->
          <button type="button" title="Remove Product" style="min-height: 28px; padding: 2px 8px; font-size: 11px; background: #ef4444; border-radius: 6px; margin-left: 4px;" onclick="removeProductFromCart(${item.id})">
            ❌ Cancel
          </button>
        </div>
      </div>
    `).join("");
  }
  validateOrderForm();
}





function validateOrderForm() {
  const address = document.getElementById("address") ? document.getElementById("address").value.trim() : "";
  const userUpi = document.getElementById("userUpiId") ? document.getElementById("userUpiId").value.trim() : "";
  const mode = document.getElementById("paymentMode") ? document.getElementById("paymentMode").value : "";
  const txnId = document.getElementById("paymentId") ? document.getElementById("paymentId").value.trim() : "";
  
  const isValid = cart.size > 0 && address.length > 4 && userUpi.length >= 5 && userUpi.includes('@') && mode !== "" && txnId.length >= 6;
  if(document.getElementById("confirmOrderBtn")) document.getElementById("confirmOrderBtn").disabled = !isValid;
}

if(document.getElementById("address")) {
  document.getElementById("address").addEventListener("input", validateOrderForm);
}

async function confirmOrder(e) {
  e.preventDefault();

  const missingMsg = getOrderMissingFieldMessage();
  if (missingMsg) {
    alert("⚠️ " + missingMsg);
    return;
  }

  if (!verifyUpiWithPopup('userUpiId', 'orderUpiFeedback')) {
    return;
  }

  const txnDisabled = document.getElementById("paymentId").disabled;
  if (txnDisabled || !document.getElementById("paymentMode").value) {
    alert("⚠️ Kripya valid payment app se payment complete karke Transaction ID dalein!");
    return;
  }

  const bill = getTotals();
  const currentTimestamp = new Date().toLocaleDateString('en-IN') + " " + new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  const paymentDateStr = new Date().toLocaleDateString('en-IN');
  const generatedOrderId = "PGF-INV-" + Date.now().toString().slice(-5);

  showPgfLoader("Placing your purchase order...");

  const data = {
    order_id: generatedOrderId,
    name: currentUser.name,
    phone: currentUser.phone,
    email: currentUser.email,
    address: document.getElementById("address").value.trim(),
    user_upi_id: document.getElementById("userUpiId").value.trim(),
    products: [...cart.values()].map(i => `${i.name} @₹${i.price} [x${i.qty}]`).join(", "),
    subtotal: bill.subtotal,
    delivery: bill.delivery,
    total: bill.total,
    payment_mode: document.getElementById("paymentMode").value,
    txn_id: document.getElementById("paymentId").value.trim(),
    date_logged: currentTimestamp,
    payment_date: paymentDateStr,
    raw_iso_date: getTodayIsoString(),
    delivery_days: "",
    courier_name: "Ekart Logistics",
    current_location: "Pure Grow Farm Central Hub, Makhiyala",
    refund_credited_date: "",
    status: "Pending Verification"
  };

  try {
    const { error } = await _supabase.from('pgf_orders').insert([data]);
    hidePgfLoader();

    if (error) {
      console.error("Cloud Error:", error);
      alert("Order save karne me error aayi: " + error.message);
      return;
    }

    cart.forEach((item, prodId) => {
      const prod = products.find(p => p.id === prodId);
      if (prod && !prod.bulk) {
        prod.stock = Math.max(0, prod.stock - item.qty);
      }
    });
    saveProductsToStorage();
    renderProducts();

    pushNotification('ADMIN', '📦 New Order Received', `${data.name} ne naya order place kiya hai (Ref: #${data.order_id}).`, 'order');

    orderRegistry.unshift({
      orderId: data.order_id,
      name: data.name,
      phone: data.phone,
      email: data.email,
      address: data.address,
      userUpiId: data.user_upi_id,
      products: data.products,
      subtotal: data.subtotal,
      delivery: data.delivery,
      total: data.total,
      paymentMode: data.payment_mode,
      txnId: data.txn_id,
      dateLogged: data.date_logged,
      paymentDate: data.payment_date,
      rawIsoDate: data.raw_iso_date,
      currentLocation: data.current_location,
      status: data.status
    });

    document.getElementById("invNum").textContent = data.order_id;
    document.getElementById("invDate").textContent = paymentDateStr;
    document.getElementById("invClientName").textContent = data.name;
    document.getElementById("invClientEmail").textContent = "Email: " + data.email + " | Ph: " + data.phone;
    document.getElementById("invClientAddr").textContent = "Address: " + data.address + " | User UPI: " + data.user_upi_id;

    document.getElementById("invoiceTableItemsBody").innerHTML = [...cart.values()].map(item => `
      <tr>
        <td style="padding:12px 14px; border-bottom:1px solid #e6e9ec; font-weight: 600;">${item.name} (${item.unit})</td>
        <td style="padding:12px 14px; border-bottom:1px solid #e6e9ec; text-align:right;">Rs ${item.price}</td>
        <td style="padding:12px 14px; border-bottom:1px solid #e6e9ec; text-align:center;">${item.qty}</td>
        <td style="padding:12px 14px; border-bottom:1px solid #e6e9ec; text-align:right; font-weight:600; color:var(--accent);">Rs ${item.price * item.qty}</td>
      </tr>
    `).join("");

    document.getElementById("invSub").textContent = "Rs " + bill.subtotal;
    document.getElementById("invDelivery").textContent = "Rs " + bill.delivery;
    document.getElementById("invTotal").textContent = "Rs " + bill.total;

    const waMessage = 
`*NEW PRODUCT ORDER - PURE GROW FARM*
----------------------------------------
🆔 *Order ID:* ${data.order_id}
👤 *Customer Name:* ${data.name}
📱 *Phone:* ${data.phone}
✉️ *Email:* ${data.email}
📍 *Address:* ${data.address}
🍄 *Products:* ${data.products}
💰 *Subtotal:* Rs ${bill.subtotal}
🚚 *Delivery:* Rs ${bill.delivery}
💵 *Grand Total:* Rs ${data.total}
💳 *Payment App:* ${data.payment_mode}
🧾 *UTR / Txn ID:* ${data.txn_id}
📱 *Customer UPI:* ${data.user_upi_id}
📅 *Date:* ${paymentDateStr}
----------------------------------------`;

    const waUrl = `https://wa.me/919067891039?text=${encodeURIComponent(waMessage)}`;

    const waInvoiceBtn = document.getElementById("whatsappInvoice");
    if (waInvoiceBtn) {
      waInvoiceBtn.href = waUrl;
    }

    document.getElementById("invoiceDialog").showModal();

    cart.clear();
    renderCart();
    document.getElementById("orderForm").reset();
    checkUserSession();

    const wpWin = window.open(waUrl, '_blank');
    if (!wpWin) {
      window.location.href = waUrl;
    }
  } catch (err) {
    hidePgfLoader();
    console.error("Order processing error:", err);
    alert("Order processing failed.");
  }
}
function closeInvoice() { document.getElementById("invoiceDialog").close(); }

function showVisitForm(id) {
  const studentForm = document.getElementById("studentForm");
  const farmerForm = document.getElementById("farmerForm");
  const indicator = document.getElementById("activeFormIndicatorTitle");
  const btnStudent = document.getElementById("btnTabStudent");
  const btnFarmer = document.getElementById("btnTabFarmer");

  if (id === 'studentForm') {
    if (studentForm) {
      studentForm.classList.add("active");
      studentForm.style.display = "grid";
    }
    if (farmerForm) {
      farmerForm.classList.remove("active");
      farmerForm.style.display = "none";
    }
    if (indicator) indicator.textContent = "📝 Currently Filling: Student Internship Program Application";
    if (btnStudent) btnStudent.style.background = "var(--accent)";
    if (btnFarmer) btnFarmer.style.background = "var(--muted)";
  } else {
    if (farmerForm) {
      farmerForm.classList.add("active");
      farmerForm.style.display = "grid";
    }
    if (studentForm) {
      studentForm.classList.remove("active");
      studentForm.style.display = "none";
    }
    if (indicator) indicator.textContent = "📝 Currently Filling: Farmer Training Workshop Registration";
    if (btnFarmer) btnFarmer.style.background = "var(--accent)";
    if (btnStudent) btnStudent.style.background = "var(--muted)";
  }

  // Batch details aur timer refresh
  if (typeof applyCurrentBatchToForms === "function") {
    applyCurrentBatchToForms();
  }
}

function openVisitPayment(formId, amount) {
  const modeSelectId = formId === "studentForm" ? "spaymentMode" : "fpaymentMode";
  const helpId = formId === "studentForm" ? "studentPaymentHelp" : "farmerPaymentHelp";
  const txnInputId = formId === "studentForm" ? "spayment" : "fpayment";
  const mode = document.getElementById(modeSelectId).value;

  if (!mode) {
    document.getElementById(txnInputId).value = "";
    document.getElementById(txnInputId).disabled = true;
    if(formId === "studentForm") validateStudentForm();
    else validateFarmerForm();
    return;
  }
  
  document.getElementById(helpId).style.display = "block";
  document.getElementById(helpId).textContent = `Launching UPI App for program fee Rs ${amount}.`;
  
  window.location.href = `upi://pay?pa=${encodeURIComponent(farmUpiId)}&pn=${encodeURIComponent(farmName)}&am=${amount}&cu=INR`;
  
  document.getElementById(txnInputId).disabled = false;
  if(formId === "studentForm") validateStudentForm();
  else validateFarmerForm();
}

function validateStudentForm() {
  const enroll = document.getElementById("senroll").value.trim();
  const college = document.getElementById("scollege").value.trim();
  const course = document.getElementById("scourse").value.trim();
  const start = document.getElementById("sstart").value;
  const end = document.getElementById("send").value;
  const userUpi = document.getElementById("suserUpi") ? document.getElementById("suserUpi").value.trim() : "";
  const txn = document.getElementById("spayment").value.trim();
  const isDisabled = document.getElementById("spayment").disabled;
  
  const isValid = !isDisabled && enroll !== "" && college !== "" && course !== "" && start !== "" && end !== "" && userUpi.length >= 5 && userUpi.includes('@') && txn.length >= 6;
  document.getElementById("studentSubmitBtn").disabled = !isValid;
}

function validateFarmerForm() {
  const date = document.getElementById("fdate").value;
  const userUpi = document.getElementById("fuserUpi") ? document.getElementById("fuserUpi").value.trim() : "";
  const txn = document.getElementById("fpayment").value.trim();
  const isDisabled = document.getElementById("fpayment").disabled;
  
  const isValid = !isDisabled && date !== "" && userUpi.length >= 5 && userUpi.includes('@') && txn.length >= 6;
  document.getElementById("farmerSubmitBtn").disabled = !isValid;
}

if(document.getElementById("studentForm")) {
  ['senroll', 'scollege', 'scourse', 'sstart', 'send', 'suserUpi'].forEach(id => {
    if(document.getElementById(id)) document.getElementById(id).addEventListener("input", validateStudentForm);
  });
}
if(document.getElementById("farmerForm")) {
  ['fdate', 'fuserUpi'].forEach(id => {
    if(document.getElementById(id)) document.getElementById(id).addEventListener("input", validateFarmerForm);
  });
}

async function submitStudentVisit(e) {
  e.preventDefault();

  const missingMsg = getStudentMissingFieldMessage();
  if (missingMsg) {
    alert("⚠️ " + missingMsg);
    return;
  }
  const txnDisabled = document.getElementById("spayment").disabled;
  if (txnDisabled || !document.getElementById("spaymentMode").value) {
    alert("⚠️ Kripya payment option select karke UTR ID enter karein!");
    return;
  }

  const baseFee = Number(activeStudentBatch?.base_fee || 0);
  const taxLogistics = Number(activeStudentBatch?.tax_logistics || 0);
  const lateFee = Number(activeStudentBatch?.late_fee || 0);
  const totalPayable = baseFee + taxLogistics + lateFee;

  const currentTimestamp = new Date().toLocaleDateString('en-IN') + " " + new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  showPgfLoader("Submitting Student Internship Booking...");

  const data = {
    booking_id: "PGF-STU-" + Date.now().toString().slice(-4),
    type: "Student",
    name: currentUser.name,
    phone: currentUser.phone,
    email: currentUser.email,
    enrollment: document.getElementById("senroll").value.trim(),
    college: document.getElementById("scollege").value.trim(),
    course: document.getElementById("scourse").value.trim(),
    start_date: document.getElementById("sstart").value,
    end_date: document.getElementById("send").value,
    user_upi_id: document.getElementById("suserUpi").value.trim(),
    base_fee: baseFee,
    tax_logistics: taxLogistics,
    late_fee: lateFee,
    total_fee: totalPayable,
    paid_fee: totalPayable,
    fee: totalPayable,
    payment_mode: document.getElementById("spaymentMode").value,
    txn_id: document.getElementById("spayment").value.trim(),
    date_logged: currentTimestamp,
    status: "Pending Verification",
    cert_issued: false
  };

  try {
    const { error } = await _supabase.from('pgf_bookings').insert([data]);
    hidePgfLoader();

    if (error) {
      alert("Registration Error: " + error.message);
      return;
    }

    pushNotification('ADMIN', '🎓 New Training Booking', `${currentUser.name} ne Student training ke liye booking ki hai (Ref: #${data.booking_id}).`, 'booking');

    bookingsRegistry.unshift({
      bookingId: data.booking_id,
      type: data.type,
      name: data.name,
      phone: data.phone,
      email: data.email,
      enrollment: data.enrollment,
      college: data.college,
      course: data.course,
      start: data.start_date,
      end: data.end_date,
      userUpiId: data.user_upi_id,
      baseFee: data.base_fee,
      taxLogistics: data.tax_logistics,
      lateFee: data.late_fee,
      totalFee: data.total_fee,
      paidFee: data.paid_fee,
      fee: data.fee,
      paymentMode: data.payment_mode,
      txnId: data.txn_id,
      dateLogged: data.date_logged,
      status: data.status,
      certIssued: data.cert_issued
    });

    alert("✅ Success! Aapka Student Internship Registration cloud database me save ho gaya hai.");
    const waStudentMsg = 
`*NEW STUDENT INTERNSHIP BOOKING - PURE GROW FARM*
----------------------------------------
🆔 *Booking ID:* ${data.booking_id}
👤 *Student Name:* ${data.name}
📱 *Phone:* ${data.phone}
✉️ *Email:* ${data.email}
🎓 *College:* ${data.college} (${data.course})
🏷️ *Enrollment:* ${data.enrollment}
📅 *Internship Dates:* ${data.start_date} to ${data.end_date}
💰 *Paid Fee:* Rs ${data.fee}
💳 *Payment Mode:* ${data.payment_mode}
🧾 *UTR / Txn ID:* ${data.txn_id}
📱 *Student UPI:* ${data.user_upi_id}
----------------------------------------`;

    setTimeout(() => {
      window.open(`https://wa.me/919067891039?text=${encodeURIComponent(waStudentMsg)}`, '_blank');
    }, 300);
    document.getElementById("studentForm").reset();
    document.getElementById("spayment").disabled = true;
    checkUserSession();
  } catch (err) {
    hidePgfLoader();
    alert("Internship submission failed.");
  }
}

async function submitFarmerVisit(e) {
  e.preventDefault();

  const missingMsg = getFarmerMissingFieldMessage();
  if (missingMsg) {
    alert("⚠️ " + missingMsg);
    return;
  }
  const txnDisabled = document.getElementById("fpayment").disabled;
  if (txnDisabled || !document.getElementById("fpaymentMode").value) {
    alert("⚠️ Kripya payment option select karke UTR ID enter karein!");
    return;
  }

  const baseFee = Number(activeFarmerBatch?.base_fee || 0);
  const taxLogistics = Number(activeFarmerBatch?.tax_logistics || 0);
  const lateFee = Number(activeFarmerBatch?.late_fee || 0);
  const totalPayable = baseFee + taxLogistics + lateFee;

  const currentTimestamp = new Date().toLocaleDateString('en-IN') + " " + new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  showPgfLoader("Submitting Farmer Training Registration...");

  const data = {
    booking_id: "PGF-FAR-" + Date.now().toString().slice(-4),
    type: "Farmer",
    name: currentUser.name,
    phone: currentUser.phone,
    email: currentUser.email,
    session_date: document.getElementById("fdate").value,
    user_upi_id: document.getElementById("fuserUpi").value.trim(),
    base_fee: baseFee,
    tax_logistics: taxLogistics,
    late_fee: lateFee,
    total_fee: totalPayable,
    paid_fee: totalPayable,
    fee: totalPayable,
    payment_mode: document.getElementById("fpaymentMode").value,
    txn_id: document.getElementById("fpayment").value.trim(),
    date_logged: currentTimestamp,
    status: "Pending Verification",
    cert_issued: false
  };

  try {
    const { error } = await _supabase.from('pgf_bookings').insert([data]);
    hidePgfLoader();

    if (error) {
      alert("Farmer Registration Error: " + error.message);
      return;
    }

    pushNotification('ADMIN', '🎓 New Training Booking', `${currentUser.name} ne Farmer training ke liye booking ki hai (Ref: #${data.booking_id}).`, 'booking');

    bookingsRegistry.unshift({
      bookingId: data.booking_id,
      type: data.type,
      name: data.name,
      phone: data.phone,
      email: data.email,
      date: data.session_date,
      userUpiId: data.user_upi_id,
      baseFee: data.base_fee,
      taxLogistics: data.tax_logistics,
      lateFee: data.late_fee,
      totalFee: data.total_fee,
      paidFee: data.paid_fee,
      fee: data.fee,
      paymentMode: data.payment_mode,
      txnId: data.txn_id,
      dateLogged: data.date_logged,
      status: data.status,
      certIssued: data.cert_issued
    });

    alert("✅ Success! Aapka Farmer Training Workshop booking cloud database me save ho gaya hai.");
    const waFarmerMsg = 
`*NEW FARMER TRAINING BOOKING - PURE GROW FARM*
----------------------------------------
🆔 *Booking ID:* ${data.booking_id}
👨‍🌾 *Farmer Name:* ${data.name}
📱 *Phone:* ${data.phone}
✉️ *Email:* ${data.email}
📅 *Training Date:* ${data.session_date}
💰 *Paid Fee:* Rs ${data.fee}
💳 *Payment Mode:* ${data.payment_mode}
🧾 *UTR / Txn ID:* ${data.txn_id}
📱 *Farmer UPI:* ${data.user_upi_id}
----------------------------------------`;

    setTimeout(() => {
      window.open(`https://wa.me/919067891039?text=${encodeURIComponent(waFarmerMsg)}`, '_blank');
    }, 300);
    document.getElementById("farmerForm").reset();
    document.getElementById("fpayment").disabled = true;
    checkUserSession();
  } catch (err) {
    hidePgfLoader();
    alert("Farmer booking submission failed.");
  }
}



function downloadCertificatePDF(bookingId) {
  const targetBooking = bookingsRegistry.find(b => b && b.bookingId === bookingId);
  if (!targetBooking) return alert("Certificate not found.");
  if (!targetBooking.certIssued) return alert("Certificate has not been issued yet by Farm Admin.");

  const titleText = targetBooking.type === "Student" ? "Certificate of Internship" : "Certificate of Farming";
  const descText = targetBooking.type === "Student" 
    ? `has successfully completed an internship program in Oyster Mushroom Cultivation at Pure Grow Farm, at Makhiyala, Gujarat.`
    : `has successfully completed the practical farmer training framework module in Oyster Mushroom Cultivation at Pure Grow Farm, at Makhiyala, Gujarat.`;
  
  const durationContent = targetBooking.type === "Student" 
    ? `from <strong>${targetBooking.start || 'N/A'}</strong> to <strong>${targetBooking.end || 'N/A'}</strong>`
    : `on target session date <strong>${targetBooking.date || 'N/A'}</strong>`;

  const actualApprovedDate = targetBooking.certIssueDate ? targetBooking.certIssueDate : (targetBooking.dateLogged ? targetBooking.dateLogged.split(" ")[0] : new Date().toLocaleDateString('en-IN'));

  const basePath = window.location.href.substring(0, window.location.href.lastIndexOf('/') + 1);
  const logoUrl = basePath + "mushroom/pgf logo.png";
  const sohamSignUrl = basePath + "mushroom/soham sign1.png";
  const jeetSignUrl = basePath + "mushroom/jeet sign1.png";

  const certificateHTML = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>${titleText} - ${targetBooking.name}</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"><\/script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"><\/script>
  <style>
    * { 
      box-sizing: border-box; 
      -webkit-print-color-adjust: exact !important; 
      print-color-adjust: exact !important; 
    }
    body { 
      margin: 0; 
      padding: 15px; 
      font-family: Arial, sans-serif; 
      background: #1e293b; 
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
    }

    .no-print-bar { 
      margin-bottom: 14px; 
      background: #f0fdf4; 
      border: 1px solid #bbf7d0; 
      padding: 10px 18px; 
      border-radius: 8px; 
      text-align: center;
      z-index: 999;
    }
    .no-print-btn { 
      background: #2b8a3e; 
      color: #fff; 
      border: 0; 
      padding: 10px 20px; 
      font-weight: bold; 
      border-radius: 6px; 
      font-size: 14px; 
      cursor: pointer; 
    }
    .no-print-btn:disabled {
      background: #64748b;
      cursor: wait;
    }

    /* Desktop View (Normal Seedhu) */
    .certificate-frame { 
      width: 1000px; 
      height: 700px;
      background: #ffffff; 
      border: 8px solid #1e4620; 
      padding: 18px; 
      margin: 0 auto; 
      box-shadow: 0 8px 25px rgba(0,0,0,0.25);
      display: flex;
      flex-direction: column;
    }
    .inner-border { 
      border: 2px solid #d97706; 
      padding: 20px 28px; 
      background: #ffffff; 
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      text-align: center;
    }
    .cert-header-top { display: flex; justify-content: center; align-items: center; gap: 15px; }
    .cert-title { font-size: 28px; font-weight: bold; color: #1e4620; text-transform: uppercase; letter-spacing: 1px; font-family: 'Times New Roman', Times, serif; margin: 8px 0 4px 0; }
    .cert-name { font-size: 24px; font-weight: bold; color: #2b8a3e; border-bottom: 2px solid #d97706; display: inline-block; padding: 0 22px; margin: 4px auto; font-family: 'Times New Roman', Times, serif; }
    .cert-desc { font-size: 14px; line-height: 1.6; text-align: justify; margin: 10px auto; max-width: 860px; color: #222; }
    .cert-footer-grid { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 15px; padding: 0 10px; }
    .sign-img { width: 120px; height: 48px; object-fit: contain; display: block; margin: 0 auto -8px auto; mix-blend-mode: multiply; }

    /* =========================================================
       MOBILE PORTRAIT (UBHA PHONE MA AADU SHOW THASE)
       ========================================================= */
    @media screen and (max-width: 768px) and (orientation: portrait) {
      body {
        padding: 0;
        overflow: hidden;
        width: 100vw;
        height: 100vh;
        position: relative;
      }
      .no-print-bar {
        position: fixed;
        top: 12px;
        left: 50%;
        transform: translateX(-50%);
        width: 90vw;
        margin: 0;
        padding: 8px;
      }
      .certificate-frame {
        position: fixed;
        top: 53%;
        left: 50%;
        width: 84vh;
        height: 92vw;
        transform: translate(-50%, -50%) rotate(90deg);
        transform-origin: center center;
        border-width: 5px;
        padding: 8px;
        margin: 0;
      }
      .inner-border { padding: 10px 14px; }
      .cert-header-top img { width: 38px !important; }
      .cert-header-top h2 { font-size: 14px !important; }
      .cert-header-top p { font-size: 9px !important; }
      .cert-title { font-size: 18px; margin: 4px 0 2px 0; }
      .cert-name { font-size: 16px; padding: 0 12px; margin: 2px auto; }
      .cert-desc { font-size: 10.5px; line-height: 1.35; margin: 4px auto; }
      .cert-footer-grid { margin-top: 6px; padding: 0 4px; }
      .sign-img { width: 75px; height: 30px; margin-bottom: -4px; }
      .cert-footer-grid div[style*="height: 50px"] { height: 30px !important; }
      .cert-footer-grid div[style*="width: 160px"] { width: 105px !important; }
      .cert-footer-grid div[style*="font-size: 13px"] { font-size: 10px !important; }
      .cert-footer-grid div[style*="font-size: 10px"] { font-size: 8px !important; }
      .cert-footer-grid img[alt="Stamp"] { width: 35px !important; }
    }

    /* =========================================================
       MOBILE LANDSCAPE (PHONE AADO KARE TYARE SCREEN PAR FIT)
       ========================================================= */
    @media screen and (max-width: 950px) and (orientation: landscape) {
      body { padding: 6px; }
      .no-print-bar { margin-bottom: 6px; padding: 5px 12px; }
      .no-print-btn { padding: 6px 14px; font-size: 12px; }
      .certificate-frame {
        width: 94vw;
        height: 80vh;
        border-width: 5px;
        padding: 8px;
      }
      .inner-border { padding: 10px 16px; }
      .cert-header-top img { width: 40px !important; }
      .cert-header-top h2 { font-size: 15px !important; }
      .cert-title { font-size: 18px; margin: 4px 0; }
      .cert-name { font-size: 16px; }
      .cert-desc { font-size: 11px; line-height: 1.35; margin: 5px auto; }
      .cert-footer-grid { margin-top: 6px; }
      .sign-img { width: 80px; height: 32px; }
      .cert-footer-grid div[style*="height: 50px"] { height: 32px !important; }
      .cert-footer-grid div[style*="width: 160px"] { width: 110px !important; }
      .cert-footer-grid div[style*="font-size: 13px"] { font-size: 10.5px !important; }
      .cert-footer-grid img[alt="Stamp"] { width: 38px !important; }
    }

    /* Hidden HD Template for Clean Rotated PDF Generation */
    #hdCaptureWrapper {
      position: fixed;
      left: -9999px;
      top: 0;
      width: 1000px;
      height: 700px;
      background: #ffffff;
      z-index: -1;
    }
  </style>
</head>
<body>
  <div class="no-print-bar">
    <button id="dlPdfBtn" class="no-print-btn" onclick="generateRotatedPdf()">📥 Download Certificate PDF</button>
  </div>

  <!-- Visible Certificate (Mobile par Aadu Show Thase) -->
  <div id="visibleCertFrame" class="certificate-frame">
    <div class="inner-border">
      <div>
        <div class="cert-header-top">
          <img src="${logoUrl}" alt="Logo" style="width: 60px; height: auto;" crossorigin="anonymous">
          <div style="text-align:left;">
            <h2 style="color: #1e4620; margin: 0; font-size: 20px; font-weight: 800;">PURE GROW FARM</h2>
            <p style="margin: 2px 0 0 0; font-size: 11px; color:#6b7280;">Makhiyala, Gujarat, 362011 | puregrowfarm001@gmail.com</p>
          </div>
        </div>
        <hr style="border:0; border-top: 2px solid #2b8a3e; margin: 8px 0;">
      </div>

      <div>
        <div class="cert-title">${titleText}</div>
        <p style="font-style: italic; margin: 3px 0; color: #555; font-size: 13px;">This is to certify that</p>
        <div class="cert-name">${targetBooking.name.toUpperCase()}</div>
        <p style="font-style: italic; margin: 5px 0; color: #555; font-size: 13px;">${descText}</p>
        <p class="cert-desc">
          The program execution guidelines were conducted ${durationContent}. 
          During this framework index period, the candidate gained foundational knowledge in mushroom biology, substrate preparation, spawn inoculation, and scientific crop management, demonstrating an exceptional work ethic.
        </p>
      </div>
      
      <div class="cert-footer-grid">
        <div style="text-align: center; width: 34%;">
          <div style="height: 50px; display: flex; align-items: flex-end; justify-content: center;">
            <img src="${sohamSignUrl}" alt="Soham Gajera Signature" class="sign-img" crossorigin="anonymous">
          </div>
          <div style="border-top: 1.5px solid #333; width: 160px; margin: 0 auto 4px auto;"></div>
          <div style="font-size: 13px; font-weight: bold; color: #1e4620;">Soham N Gajera</div>
          <div style="font-size: 10px; color: #475569; margin-top: 2px;">Co-Founder & Managing Director</div>
        </div>

        <div style="text-align: center; width: 28%;">
          <img src="${logoUrl}" alt="Stamp" style="width: 55px; height: auto; opacity: 0.95;" crossorigin="anonymous">
          <div style="font-size: 9px; font-weight: 800; color: #1e4620; margin-top: 2px; letter-spacing: 0.5px;">PURE GROW FARM</div>
          <div style="font-size: 11px; color: #334155; margin-top: 3px;">
            <strong>Approved Date:</strong> ${actualApprovedDate}
          </div>
        </div>

        <div style="text-align: center; width: 34%;">
          <div style="height: 50px; display: flex; align-items: flex-end; justify-content: center;">
            <img src="${jeetSignUrl}" alt="Jeet Gajera Signature" class="sign-img" crossorigin="anonymous">
          </div>
          <div style="border-top: 1.5px solid #333; width: 160px; margin: 0 auto 4px auto;"></div>
          <div style="font-size: 13px; font-weight: bold; color: #1e4620;">Jeet A Gajera</div>
          <div style="font-size: 10px; color: #475569; margin-top: 2px;">Co-Founder & Director<br>(Agriculture & Production)</div>
        </div>
      </div>
    </div>
  </div>

  <div id="hdCaptureWrapper"></div>

  <script>
    async function generateRotatedPdf() {
      const btn = document.getElementById('dlPdfBtn');
      const isMobile = window.innerWidth <= 950 || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

      if (!window.html2canvas || !window.jspdf) {
        window.print();
        return;
      }

      if (btn) {
        btn.disabled = true;
        btn.textContent = "⏳ Generating PDF...";
      }

      try {
        // Clone clean full-size certificate off-screen so mobile CSS rotation doesn't distort capture
        const wrapper = document.getElementById('hdCaptureWrapper');
        const clone = document.getElementById('visibleCertFrame').cloneNode(true);
        clone.style.position = 'static';
        clone.style.transform = 'none';
        clone.style.width = '1000px';
        clone.style.height = '700px';
        clone.style.borderWidth = '8px';
        clone.style.padding = '18px';
        clone.style.margin = '0';
        clone.style.boxShadow = 'none';

        // Restore full desktop font/image sizes inside off-screen clone
        const inner = clone.querySelector('.inner-border');
        if (inner) inner.style.padding = '20px 28px';
        const headerImg = clone.querySelector('.cert-header-top img');
        if (headerImg) headerImg.style.width = '60px';
        const headerTitle = clone.querySelector('.cert-header-top h2');
        if (headerTitle) headerTitle.style.fontSize = '20px';
        const headerSub = clone.querySelector('.cert-header-top p');
        if (headerSub) headerSub.style.fontSize = '11px';
        const cTitle = clone.querySelector('.cert-title');
        if (cTitle) cTitle.style.fontSize = '28px';
        const cName = clone.querySelector('.cert-name');
        if (cName) { cName.style.fontSize = '24px'; cName.style.padding = '0 22px'; }
        const cDesc = clone.querySelector('.cert-desc');
        if (cDesc) { cDesc.style.fontSize = '14px'; cDesc.style.lineHeight = '1.6'; }
        clone.querySelectorAll('.sign-img').forEach(img => { img.style.width = '120px'; img.style.height = '48px'; });
        const stampImg = clone.querySelector('img[alt="Stamp"]');
        if (stampImg) stampImg.style.width = '55px';

        wrapper.innerHTML = '';
        wrapper.appendChild(clone);

        const canvas = await html2canvas(clone, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff'
        });

        const { jsPDF } = window.jspdf;

        if (isMobile) {
          // Rotate canvas 90 degrees clockwise onto an A4 Portrait PDF (exact like Farmer c.pdf & Student C.pdf)
          const rotatedCanvas = document.createElement('canvas');
          rotatedCanvas.width = canvas.height;
          rotatedCanvas.height = canvas.width;
          const ctx = rotatedCanvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, rotatedCanvas.width, rotatedCanvas.height);
          ctx.translate(rotatedCanvas.width / 2, rotatedCanvas.height / 2);
          ctx.rotate(90 * Math.PI / 180);
          ctx.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);

          const imgData = rotatedCanvas.toDataURL('image/jpeg', 0.98);
          const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
          });
          // Fit neatly inside 210mm x 297mm A4 Portrait page
          pdf.addImage(imgData, 'JPEG', 6, 8, 198, 281);
          pdf.save('${targetBooking.name.replace(/[^a-zA-Z0-9]/g, '_')}_Certificate.pdf');
        } else {
          // Desktop: Standard A4 Landscape PDF
          const imgData = canvas.toDataURL('image/jpeg', 0.98);
          const pdf = new jsPDF({
            orientation: 'landscape',
            unit: 'mm',
            format: 'a4'
          });
          pdf.addImage(imgData, 'JPEG', 8, 6, 281, 198);
          pdf.save('${targetBooking.name.replace(/[^a-zA-Z0-9]/g, '_')}_Certificate.pdf');
        }

        wrapper.innerHTML = '';
      } catch (err) {
        console.error("PDF generation error:", err);
        window.print();
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.textContent = "📥 Download Certificate PDF";
        }
      }
    }

    // Automatically trigger PDF download on mobile/desktop once loaded
    window.addEventListener('load', function() {
      setTimeout(function() {
        generateRotatedPdf();
      }, 700);
    });
  <\/script>
</body>
</html>`;

  const blob = new Blob([certificateHTML], { type: 'text/html;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);
  const printWindow = window.open(blobUrl, '_blank');
  if (!printWindow) window.location.href = blobUrl;
}

function printDivInvoice() {
  const basePath = window.location.origin + window.location.pathname.substring(0, window.location.pathname.lastIndexOf('/') + 1);
  const absoluteLogoUrl = basePath + "mushroom/pgf logo.png";

  const containerClone = document.getElementById('invoiceCaptureFrame').cloneNode(true);
  const logoImg = containerClone.querySelector('#invoiceBrandLogo');
  if (logoImg) {
    logoImg.src = absoluteLogoUrl;
  }

  const invoiceHTML = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Pure Grow Farm - Invoice</title>
        <style>
          @page { size: A4; margin: 10mm; }
          body { font-family: sans-serif; padding: 20px; background: #fff; color: #222; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 25px; font-size: 14px; }
          th, td { border: 1px solid #e6e9ec; padding: 12px 14px; text-align: left; }
          th { background: #2b8a3e !important; color: white !important; -webkit-print-color-adjust: exact; font-weight: bold; }
        </style>
      </head>
      <body>
        ${containerClone.innerHTML}
        <script>
          window.onload = function() {
            setTimeout(function() { window.print(); }, 400);
          };
        <\/script>
      </body>
    </html>
  `;

  const blob = new Blob([invoiceHTML], { type: 'text/html;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);
  const printWin = window.open(blobUrl, '_blank');
  if (!printWin) window.location.href = blobUrl;
}

renderProducts();
checkUserSession();

async function backgroundDataSync() {
  if (!window._supabase) return;

  try {
    const { data: cloudOrders } = await _supabase.from('pgf_orders').select('*');
    if (cloudOrders) {
      orderRegistry = cloudOrders.map(o => ({
        orderId: o.order_id, name: o.name, phone: o.phone, email: o.email, address: o.address,
        userUpiId: o.user_upi_id, products: o.products, subtotal: o.subtotal, delivery: o.delivery,
        total: o.total, paymentMode: o.payment_mode, txnId: o.txn_id, dateLogged: o.date_logged,
        paymentDate: o.payment_date || o.date_logged, rawIsoDate: o.raw_iso_date, deliveryDays: o.delivery_days,
        courierName: o.courier_name, trackingStage: o.tracking_stage, currentLocation: o.current_location,
        deliveredDate: o.delivered_date, cancelledDate: o.cancelled_date, refundStage: o.refund_stage,
        refundCreditedDate: o.refund_credited_date, status: o.status
      }));
    }

    const { data: cloudBookings } = await _supabase.from('pgf_bookings').select('*');
    if (cloudBookings) {
      bookingsRegistry = cloudBookings.map(b => ({
        bookingId: b.booking_id,
        type: b.type,
        name: b.name,
        phone: b.phone,
        email: b.email,
        enrollment: b.enrollment,
        college: b.college,
        course: b.course,
        start: b.start_date,
        end: b.end_date,
        date: b.session_date,
        userUpiId: b.user_upi_id,
        fee: Number(b.fee || b.total_fee || 0),
        baseFee: Number(b.base_fee || 0),
        taxLogistics: Number(b.tax_logistics || 0),
        lateFee: Number(b.late_fee || 0),
        totalFee: Number(b.total_fee || b.fee || 0),
        paidFee: Number(b.paid_fee || b.fee || 0),
        paymentMode: b.payment_mode,
        txnId: b.txn_id,
        dateLogged: b.date_logged,
        status: b.status,
        approvedDate: b.approved_date,
        certIssued: b.cert_issued,
        certIssueDate: b.cert_issue_date,
        letterpadIssued: b.letterpad_issued || false,
        letterpadIssueDate: b.letterpad_issue_date || ""
      }));
    }

    const localNotifs = JSON.parse(localStorage.getItem('pgf_notifications')) || [];
    if (Array.isArray(localNotifs)) {
      notificationsRegistry = localNotifs;
    }

    if (typeof loadUserPanelData === 'function') {
      loadUserPanelData();
    }
    if (typeof renderNotificationBadge === 'function') {
      renderNotificationBadge();
    }
  } catch (err) {
    console.log("Background sync pause/error:", err);
  }
}

setInterval(backgroundDataSync, 10000);

async function loadUserPanelDataFromCloud() {
  if (!currentUser || currentUser.isAdmin) return;

  try {
    const { data: cloudOrders } = await _supabase
      .from('pgf_orders')
      .select('*')
      .eq('email', currentUser.email);

    if (cloudOrders) {
      orderRegistry = orderRegistry.filter(o => o.email !== currentUser.email);
      const mappedOrders = cloudOrders.map(o => ({
        orderId: o.order_id, name: o.name, phone: o.phone, email: o.email, address: o.address,
        userUpiId: o.user_upi_id, products: o.products, subtotal: o.subtotal, delivery: o.delivery,
        total: o.total, paymentMode: o.payment_mode, txnId: o.txn_id, dateLogged: o.date_logged,
        paymentDate: o.payment_date || o.date_logged, rawIsoDate: o.raw_iso_date, deliveryDays: o.delivery_days,
        courierName: o.courier_name, trackingStage: o.tracking_stage, currentLocation: o.current_location,
        deliveredDate: o.delivered_date, cancelledDate: o.cancelled_date, refundStage: o.refund_stage,
        refundCreditedDate: o.refund_credited_date, status: o.status
      }));
      orderRegistry.push(...mappedOrders);
    }

    const { data: cloudBookings } = await _supabase
      .from('pgf_bookings')
      .select('*')
      .eq('email', currentUser.email);

    if (cloudBookings) {
      bookingsRegistry = bookingsRegistry.filter(b => b.email !== currentUser.email);
      const mappedBookings = cloudBookings.map(b => ({
        bookingId: b.booking_id, type: b.type, name: b.name, phone: b.phone, email: b.email,
        enrollment: b.enrollment, college: b.college, course: b.course, start: b.start_date,
        end: b.end_date, date: b.session_date, userUpiId: b.user_upi_id, fee: b.fee,
        paymentMode: b.payment_mode, txnId: b.txn_id, dateLogged: b.date_logged, status: b.status,
        approvedDate: b.approved_date, certIssued: b.cert_issued, certIssueDate: b.cert_issue_date,
        letterpadIssued: b.letterpad_issued || false,
      letterpadIssueDate: b.letterpad_issue_date || ""
      }));
      bookingsRegistry.push(...mappedBookings);
    }

    loadUserPanelData();
  } catch (err) {
    console.log("Cloud sync error on refresh:", err);
    loadUserPanelData();
  }
}

document.addEventListener("DOMContentLoaded", function() {
  const searchInput = document.getElementById("productSearch");
  if (searchInput) {
    searchInput.addEventListener("input", function(e) {
      const query = e.target.value.toLowerCase().trim();
      if (!query) {
        renderProducts(products);
        return;
      }
      
      const filtered = products.filter(p => 
        (p.name && p.name.toLowerCase().includes(query)) || 
        (p.detail && p.detail.toLowerCase().includes(query)) ||
        (p.type && p.type.toLowerCase().includes(query))
      );
      
      renderProducts(filtered);
    });
  }
});

function sendWhatsAppNotification(customerPhone, customerName, refId, statusType, extraDetails = {}) {
  if (!customerPhone) {
    alert("⚠️ Is user ka valid mobile number available nahi hai!");
    return;
  }

  let cleanPhone = customerPhone.replace(/[^0-9]/g, '');
  if (cleanPhone.length === 10) {
    cleanPhone = "91" + cleanPhone;
  }

  let message = "";

  if (statusType === "order_placed") {
    message = `Hello *${customerName}*,\n\nThank you for shopping with *Pure Grow Farm*! 🌱\nAapka Order Ref (*#${refId}*) successfully receive ho gaya hai aur verification process me hai.\n\nThank you for choosing Pure Grow Farm!`;
  } 
  else if (statusType === "order_approved") {
    message = `Hello *${customerName}*,\n\nGood news! 🌱 Aapka Order Ref (*#${refId}*) *Confirm & Pack* ho gaya hai.\n🚚 *Courier:* ${extraDetails.courier || 'Ekart Logistics'}\n📍 *Current Location:* ${extraDetails.location || 'Farm Hub'}\n📅 *Expected Delivery:* ${extraDetails.eta || '2-4 Days'}`;
  }
  else if (statusType === "shipped") {
    message = `Hello *${customerName}*,\n\nAapka order (*#${refId}*) *Shipped* ho gaya hai aur raste me hai 🚚.\n📦 *Courier:* ${extraDetails.courier || 'Ekart Logistics'}\n📍 *Live Location:* ${extraDetails.location || 'Transit Hub'}`;
  }
  else if (statusType === "delivered") {
    message = `Hello *${customerName}*,\n\nAapka order (*#${refId}*) successfully *Delivered* ho chuka hai! 🎉\n\nUmeed hai aapko hamare organic oyster mushroom products pasand aaye honge. Review zaroor dein!`;
  }
  else if (statusType === "cancelled") {
    message = `Hello *${customerName}*,\n\nKhed hai ki aapka order (*#${refId}*) cancel kar diya gaya hai. ⚠️\n💰 *Refund Status:* ${extraDetails.refund || 'Initiated to your UPI ID'}\n\nAgar koi sawal ho toh sampark karein: +91 9067891039.`;
  }
  else if (statusType === "certificate") {
    message = `Hello *${customerName}*,\n\nBadhai ho! 📜 Aapka *Pure Grow Farm Training Certificate* approve kar liya gaya hai.\nAap apni profile me login karke PDF download kar sakte hain!`;
  }

  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
  window.open(whatsappUrl, '_blank');
}



// Profile Dropdown Toggle
function toggleProfileDropdown() {
  const panel = document.getElementById("userProfileDropdownPanel");
  if (!panel) return;
  panel.style.display = panel.style.display === "block" ? "none" : "block";
}

// Click outside to close profile dropdown
document.addEventListener('click', function(e) {
  const wrapper = document.getElementById("userProfileMenuWrapper");
  const panel = document.getElementById("userProfileDropdownPanel");
  if (wrapper && panel && !wrapper.contains(e.target)) {
    panel.style.display = "none";
  }
});

function openEditProfileModal() {
  document.getElementById("userProfileDropdownPanel").style.display = "none";
  if (!currentUser) return;
  document.getElementById("editProfileName").value = currentUser.name || "";
  document.getElementById("editProfilePhone").value = currentUser.phone || "";
  document.getElementById("editProfileEmail").value = currentUser.email || "";
  document.getElementById("editProfileModal").classList.add("active-modal");
}

function closeEditProfileModal() {
  document.getElementById("editProfileModal").classList.remove("active-modal");
}

function openChangePasswordModal() {
  document.getElementById("userProfileDropdownPanel").style.display = "none";
  document.getElementById("changePasswordModal").classList.add("active-modal");
}

function closeChangePasswordModal() {
  document.getElementById("changePasswordModal").classList.remove("active-modal");
}

// Update Profile & Sync to Supabase Database
async function handleUpdateProfile(e) {
  e.preventDefault();
  if (!currentUser) return;

  const newName = document.getElementById("editProfileName").value.trim();
  const newPhone = document.getElementById("editProfilePhone").value.trim();

  // 1. Loader chalu karo
  showPgfLoader("Updating your profile details...");

  try {
    // Supabase Database me update karein
    const { error } = await _supabase
      .from('pgf_users')
      .update({ name: newName, phone: newPhone })
      .eq('email', currentUser.email);

    // 2. Loader bandh karo
    hidePgfLoader();

    if (error) {
      alert("❌ Profile update karne me error aayi: " + error.message);
      return;
    }

    // Local session update
    currentUser.name = newName;
    currentUser.phone = newPhone;
    localStorage.setItem('pgf_session', JSON.stringify(currentUser));

    closeEditProfileModal();
    checkUserSession();
    alert("✅ Profile successfully updated and synced to Supabase cloud!");
  } catch (err) {
    hidePgfLoader();
    alert("❌ Profile update failed. Please check network connection.");
  }
}

// Update Password & Sync to Supabase Database
async function handleUpdatePassword(e) {
  e.preventDefault();
  if (!currentUser) return;

  const currentPass = document.getElementById("currentPasswordInput").value;
  const newPass = document.getElementById("newPasswordInput").value;

  if (!isPasswordStrong(newPass)) {
    alert("⚠️ Kripya Strong Password dalein!\n(8+ chars, 1 Uppercase, 1 Number, 1 Special character)");
    return;
  }

  // Pehle check karein ki current password sahi hai ya nahi
  const { data: dbUser, error: fetchErr } = await _supabase
    .from('pgf_users')
    .select('password')
    .eq('email', currentUser.email)
    .single();

  if (fetchErr || !dbUser || dbUser.password !== currentPass) {
    alert("❌ Current password galat hai!");
    return;
  }

  // Supabase me naya password update karein
  const { error: updateErr } = await _supabase
    .from('pgf_users')
    .update({ password: newPass })
    .eq('email', currentUser.email);

  if (updateErr) {
    alert("❌ Password update karne me error aayi: " + updateErr.message);
    return;
  }

  closeChangePasswordModal();
  document.getElementById("changePasswordModal").querySelector("form").reset();
  alert("✅ Password successfully updated in Supabase cloud!");
}


// --- Password Change Mode Switcher & OTP Functions ---
function switchToOtpPasswordMode() {
  document.getElementById("passwordChangeStandardForm").style.display = "none";
  document.getElementById("passwordChangeOtpForm").style.display = "grid";
}

function switchToStandardPasswordMode() {
  document.getElementById("passwordChangeOtpForm").style.display = "none";
  document.getElementById("passwordChangeStandardForm").style.display = "grid";
}

// Neeche line 4818 se 'let profileResetOtpCode' hata kar sirf functions rakhein:

async function sendProfileResetOtp() {
  if (!currentUser) return;
  
  showPgfLoader("Sending 6-digit OTP...");
  profileResetOtpCode = Math.floor(100000 + Math.random() * 900000).toString();

  const { error: dbErr } = await _supabase
    .from('pgf_users')
    .update({ forgot_otp: profileResetOtpCode })
    .eq('email', currentUser.email);

  if (dbErr) {
    hidePgfLoader();
    alert("Database error: " + dbErr.message);
    return;
  }

  const templateParams = {
    to_email: currentUser.email,
    to_name: currentUser.name,
    otp_code: profileResetOtpCode
  };

  emailjs.send('service_jk9zdkf', 'template_zihxosq', templateParams)
    .then(function() {
      hidePgfLoader();
      alert(`✅ 6-digit OTP has been sent to your email (${currentUser.email})! Yeh 90 seconds tak valid hai.`);

      const sendBtn = document.getElementById("sendProfileOtpBtn");
      const verifyBlock = document.getElementById("otpVerifySectionBlock");
      const otpCodeInput = document.getElementById("profileOtpInputCode");

      if (sendBtn) sendBtn.style.display = "none";
      if (verifyBlock) verifyBlock.style.display = "grid";
      if (otpCodeInput) otpCodeInput.value = "";

      startProfileOtpTimer(90);
    }, function(error) {
      hidePgfLoader();
      alert("❌ Failed to send email: " + JSON.stringify(error));
    });
}

async function handleVerifyOtpAndChangePassword(e) {
  e.preventDefault();
  const enteredOtp = document.getElementById("profileOtpInputCode").value.trim();
  const newPass = document.getElementById("newOtpPasswordInput").value;

  if (!isPasswordStrong(newPass)) {
    alert("⚠️ Please enter a strong password!\n(8+ chars, 1 Uppercase, 1 Number, 1 Special character)");
    return;
  }

  const { data: dbUser, error } = await _supabase
    .from('pgf_users')
    .select('*')
    .eq('email', currentUser.email)
    .single();

  if (error || !dbUser || dbUser.forgot_otp !== enteredOtp) {
    alert("❌ Invalid OTP! Please enter the correct 6-digit OTP.");
    return;
  }

  const { error: updateErr } = await _supabase
    .from('pgf_users')
    .update({ password: newPass, forgot_otp: null })
    .eq('email', currentUser.email);

  if (updateErr) {
    alert("Password update error: " + updateErr.message);
    return;
  }

  closeChangePasswordModal();
  document.getElementById("changePasswordModal").querySelector("form").reset();
  switchToStandardPasswordMode();
  document.getElementById("sendProfileOtpBtn").style.display = "block";
  document.getElementById("otpVerifySectionBlock").style.display = "none";
  alert("✅ Password successfully reset & updated in Supabase cloud!");
}

// =========================================================
// ADMIN MANAGER: WHATSAPP RIGHT TICK (✅), AUTO-DELETE & TAB 5
// =========================================================
let adminFarmerBookingsRegistry = getCleanData('pgf_admin_farmer_bookings');
let adminFarmConnectorsRegistry = getCleanData('pgf_admin_farm_connectors');
let adminBuyersRegistry = getCleanData('pgf_admin_buyers');

async function fetchAdminManagerDataFromCloud() {
  if (!_supabase) return;

  const { data: cloudFarmers } = await _supabase.from('pgf_admin_farmer_bookings').select('*');
  if (cloudFarmers) {
    adminFarmerBookingsRegistry = cloudFarmers.map(f => ({
      id: f.id, name: f.name, phone: f.phone, address: f.address, notes: f.notes || '', date_logged: f.date_logged
    }));
    localStorage.setItem('pgf_admin_farmer_bookings', JSON.stringify(adminFarmerBookingsRegistry));
  }

  const { data: cloudConnectors } = await _supabase.from('pgf_admin_farm_connectors').select('*');
  if (cloudConnectors) {
    adminFarmConnectorsRegistry = cloudConnectors.map(c => ({
      id: c.id, name: c.name, phone: c.phone, address: c.address, date_logged: c.date_logged
    }));
    localStorage.setItem('pgf_admin_farm_connectors', JSON.stringify(adminFarmConnectorsRegistry));
  }

  const { data: cloudBuyers } = await _supabase.from('pgf_admin_buyers').select('*');
  if (cloudBuyers) {
    adminBuyersRegistry = cloudBuyers.map(b => ({
      id: b.id, name: b.name, company: b.company, phone: b.phone, address: b.address, notes: b.notes || '', date_logged: b.date_logged
    }));
    localStorage.setItem('pgf_admin_buyers', JSON.stringify(adminBuyersRegistry));
  }

  await runAutoCleanupAfterTraining();
  renderAdminFarmerBookingTable();
  renderAdminConnectorTable();
  renderAdminBuyerTable();
  renderAdminRegBookingTable();
}

function checkDuplicateFarmerPhone(phoneInput) {
  const clean = phoneInput.value.replace(/[^0-9]/g, '');
  if (clean.length === 10) {
    const exists = adminFarmerBookingsRegistry.some(f => f.phone && f.phone.replace(/[^0-9]/g, '').slice(-10) === clean);
    if (exists) {
      alert("⚠️ Yeh Phone Number pehle se Farmer Booking me registered hai! Duplicate number allow nahi hai.");
      phoneInput.value = "";
      phoneInput.focus();
    }
  }
}

async function saveFarmerBookingAdmin(e) {
  e.preventDefault();
  const name = document.getElementById("adminFarmerName").value.trim();
  const phone = document.getElementById("adminFarmerPhone").value.trim().replace(/[^0-9]/g, '');
  const address = document.getElementById("adminFarmerAddress").value.trim();
  const notes = document.getElementById("adminFarmerNotes") ? document.getElementById("adminFarmerNotes").value.trim() : "";

  if (phone.length !== 10) return alert("⚠️ Kripya valid 10-digit mobile number dalein!");
  if (adminFarmerBookingsRegistry.some(f => f.phone && f.phone.replace(/[^0-9]/g, '').slice(-10) === phone)) {
    return alert("⚠️ Yeh Phone Number pehle se Farmer Booking me registered hai!");
  }

  const payload = { id: "FB-" + Date.now().toString().slice(-4), name, phone, address, notes, date_logged: new Date().toLocaleDateString('en-IN') };
  showPgfLoader("Saving Farmer Booking to Supabase...");
  const { error } = await _supabase.from('pgf_admin_farmer_bookings').insert([payload]);
  hidePgfLoader();
  if (error) return alert("❌ Supabase Error: " + error.message);

  adminFarmerBookingsRegistry.unshift(payload);
  localStorage.setItem('pgf_admin_farmer_bookings', JSON.stringify(adminFarmerBookingsRegistry));
  e.target.reset();
  renderAdminFarmerBookingTable();
  alert("✅ Farmer Booking saved successfully!");
}

async function editAdminFarmerBooking(idx) {
  const item = adminFarmerBookingsRegistry[idx];
  if (!item) return;
  const newName = prompt("1. Farmer Name:", item.name); if (newName === null) return;
  const newPhone = prompt("2. 10-Digit Mobile:", item.phone); if (newPhone === null) return;
  const cleanPhone = newPhone.replace(/[^0-9]/g, '').slice(-10);
  if (cleanPhone.length !== 10) return alert("⚠️ Mobile number 10 digits ka hona chahiye!");
  const newAddress = prompt("3. Address:", item.address || ""); if (newAddress === null) return;
  const newNotes = prompt("4. Note:", item.notes || ""); if (newNotes === null) return;

  showPgfLoader("Updating Farmer Booking...");
  const { error } = await _supabase.from('pgf_admin_farmer_bookings').update({ name: newName.trim(), phone: cleanPhone, address: newAddress.trim(), notes: newNotes.trim() }).eq('id', item.id);
  hidePgfLoader();
  if (error) return alert("❌ Error: " + error.message);

  Object.assign(item, { name: newName.trim(), phone: cleanPhone, address: newAddress.trim(), notes: newNotes.trim() });
  localStorage.setItem('pgf_admin_farmer_bookings', JSON.stringify(adminFarmerBookingsRegistry));
  renderAdminFarmerBookingTable();
  alert("✅ Farmer Booking updated!");
}

async function deleteAdminFarmerBooking(idx) {
  const item = adminFarmerBookingsRegistry[idx];
  if (!item || !confirm(`Kya aap "${item.name}" ki booking delete karna chahte hain?`)) return;
  showPgfLoader("Deleting...");
  await _supabase.from('pgf_admin_farmer_bookings').delete().eq('id', item.id);
  hidePgfLoader();
  adminFarmerBookingsRegistry.splice(idx, 1);
  localStorage.setItem('pgf_admin_farmer_bookings', JSON.stringify(adminFarmerBookingsRegistry));
  renderAdminFarmerBookingTable();
}

function checkDuplicateConnectorPhone(phoneInput) {
  const clean = phoneInput.value.replace(/[^0-9]/g, '');
  if (clean.length === 10 && adminFarmConnectorsRegistry.some(c => c.phone && c.phone.replace(/[^0-9]/g, '').slice(-10) === clean)) {
    alert("⚠️ Yeh Phone Number pehle se Farm Connector me registered hai!");
    phoneInput.value = "";
    phoneInput.focus();
  }
}

async function saveFarmConnectorAdmin(e) {
  e.preventDefault();
  const name = document.getElementById("adminConnectorName").value.trim();
  const phone = document.getElementById("adminConnectorPhone").value.trim().replace(/[^0-9]/g, '');
  const address = document.getElementById("adminConnectorAddress").value.trim();

  if (phone.length !== 10) return alert("⚠️ Kripya valid 10-digit mobile number dalein!");
  if (adminFarmConnectorsRegistry.some(c => c.phone && c.phone.replace(/[^0-9]/g, '').slice(-10) === phone)) {
    return alert("⚠️ Yeh Phone Number pehle se registered hai!");
  }

  const payload = { id: "FC-" + Date.now().toString().slice(-4), name, phone, address, date_logged: new Date().toLocaleDateString('en-IN') };
  showPgfLoader("Saving Farm Connector...");
  const { error } = await _supabase.from('pgf_admin_farm_connectors').insert([payload]);
  hidePgfLoader();
  if (error) return alert("❌ Supabase Error: " + error.message);

  adminFarmConnectorsRegistry.unshift(payload);
  localStorage.setItem('pgf_admin_farm_connectors', JSON.stringify(adminFarmConnectorsRegistry));
  e.target.reset();
  renderAdminConnectorTable();
  alert("✅ Farm Connector saved!");
}

async function editAdminConnector(idx) {
  const item = adminFarmConnectorsRegistry[idx];
  if (!item) return;
  const newName = prompt("1. Connector Name:", item.name); if (newName === null) return;
  const newPhone = prompt("2. 10-Digit Mobile:", item.phone); if (newPhone === null) return;
  const cleanPhone = newPhone.replace(/[^0-9]/g, '').slice(-10);
  if (cleanPhone.length !== 10) return alert("⚠️ Mobile number 10 digits ka hona chahiye!");
  const newAddress = prompt("3. Address:", item.address || ""); if (newAddress === null) return;

  showPgfLoader("Updating Connector...");
  const { error } = await _supabase.from('pgf_admin_farm_connectors').update({ name: newName.trim(), phone: cleanPhone, address: newAddress.trim() }).eq('id', item.id);
  hidePgfLoader();
  if (error) return alert("❌ Error: " + error.message);

  Object.assign(item, { name: newName.trim(), phone: cleanPhone, address: newAddress.trim() });
  localStorage.setItem('pgf_admin_farm_connectors', JSON.stringify(adminFarmConnectorsRegistry));
  renderAdminConnectorTable();
  alert("✅ Farm Connector updated!");
}

async function deleteAdminConnector(idx) {
  const item = adminFarmConnectorsRegistry[idx];
  if (!item || !confirm(`Kya aap "${item.name}" ko delete karna chahte hain?`)) return;
  showPgfLoader("Deleting...");
  await _supabase.from('pgf_admin_farm_connectors').delete().eq('id', item.id);
  hidePgfLoader();
  adminFarmConnectorsRegistry.splice(idx, 1);
  localStorage.setItem('pgf_admin_farm_connectors', JSON.stringify(adminFarmConnectorsRegistry));
  renderAdminConnectorTable();
}

function checkDuplicateBuyerPhone(phoneInput) {
  const clean = phoneInput.value.replace(/[^0-9]/g, '');
  if (clean.length === 10 && adminBuyersRegistry.some(b => b.phone && b.phone.replace(/[^0-9]/g, '').slice(-10) === clean)) {
    alert("⚠️ Yeh Phone Number pehle se Buyer list me registered hai!");
    phoneInput.value = "";
    phoneInput.focus();
  }
}

async function saveBuyerAdmin(e) {
  e.preventDefault();
  const name = document.getElementById("adminBuyerName").value.trim();
  const company = document.getElementById("adminBuyerCompany").value.trim();
  const phone = document.getElementById("adminBuyerPhone").value.trim().replace(/[^0-9]/g, '');
  const address = document.getElementById("adminBuyerAddress").value.trim();
  const notes = document.getElementById("adminBuyerNotes") ? document.getElementById("adminBuyerNotes").value.trim() : "";

  if (phone.length !== 10) return alert("⚠️ Kripya valid 10-digit mobile number dalein!");
  if (adminBuyersRegistry.some(b => b.phone && b.phone.replace(/[^0-9]/g, '').slice(-10) === phone)) {
    return alert("⚠️ Yeh Phone Number pehle se Buyer database me registered hai!");
  }

  const payload = { id: "BUY-" + Date.now().toString().slice(-4), name, company, phone, address, notes, date_logged: new Date().toLocaleDateString('en-IN') };
  showPgfLoader("Saving Buyer to Supabase...");
  const { error } = await _supabase.from('pgf_admin_buyers').insert([payload]);
  hidePgfLoader();
  if (error) return alert("❌ Supabase Error: " + error.message);

  adminBuyersRegistry.unshift(payload);
  localStorage.setItem('pgf_admin_buyers', JSON.stringify(adminBuyersRegistry));
  e.target.reset();
  renderAdminBuyerTable();
  alert("✅ Buyer saved successfully!");
}

function filterAdminManagerTable(inputId, tbodyId, badgeId) {
  const query = (document.getElementById(inputId)?.value || "").toLowerCase().trim();
  const rows = document.querySelectorAll(`#${tbodyId} tr`);
  let visibleCount = 0;

  rows.forEach(row => {
    if (row.cells.length === 1 && row.cells[0].getAttribute("colspan")) return;
    const isVisible = row.textContent.toLowerCase().includes(query);
    row.style.display = isVisible ? "" : "none";
    if (isVisible) visibleCount++;
  });

  const badge = document.getElementById(badgeId);
  if (badge) {
    const label = badgeId.includes("Farmer") ? "Farmers" :
                  badgeId.includes("Connector") ? "Connectors" :
                  badgeId.includes("Account") ? "Accounts" :
                  badgeId.includes("RegBooking") ? "Registrations" : "Buyers";
    badge.textContent = `Total ${label}: ${visibleCount}`;
  }
}

let msgSentPhonesRegistry = JSON.parse(localStorage.getItem('pgf_msg_sent_phones') || '[]');

function markPhoneAsMessaged(phone) {
  const clean10 = String(phone || "").replace(/[^0-9]/g, '').slice(-10);
  if (clean10.length === 10 && !msgSentPhonesRegistry.includes(clean10)) {
    msgSentPhonesRegistry.push(clean10);
    localStorage.setItem('pgf_msg_sent_phones', JSON.stringify(msgSentPhonesRegistry));
  }
}

function isPhoneMessaged(phone) {
  const clean10 = String(phone || "").replace(/[^0-9]/g, '').slice(-10);
  return clean10.length === 10 && msgSentPhonesRegistry.includes(clean10);
}

// Helper: Check if today is strictly AFTER (next day or later) the training date
function isNextDayAfterTraining(trainingDateStr) {
  if (!trainingDateStr) return false;
  const clean = String(trainingDateStr).split(" ")[0].trim();
  let tMs = 0;

  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
    const [y, m, d] = clean.split("-").map(Number);
    tMs = new Date(y, m - 1, d).getTime();
  } else if (clean.includes("/")) {
    const parts = clean.split("/").map(Number);
    if (parts.length >= 3) {
      let [d, m, y] = parts;
      if (y < 100) y += 2000;
      tMs = new Date(y, m - 1, d).getTime();
    }
  }

  if (!tMs || isNaN(tMs)) return false;

  const now = new Date();
  const todayMidnightMs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  // Training date ke agle din (todayMidnight > trainingMidnight) true return karega
  return todayMidnightMs > tMs;
}

// Auto-Cleanup: Training date ke dusre din registered farmers ko Farmer Booking se delete karna
async function runAutoCleanupAfterTraining() {
  if (!Array.isArray(bookingsRegistry) || !bookingsRegistry.length) return;

  // 1. Farmer Booking list me se un farmers ko hatayein jinhone registration kiya tha aur training date ka agla din aa gaya hai
  if (Array.isArray(adminFarmerBookingsRegistry) && adminFarmerBookingsRegistry.length) {
    const toDeleteIds = [];

    adminFarmerBookingsRegistry = adminFarmerBookingsRegistry.filter(farmer => {
      const fPhone = String(farmer.phone || "").replace(/[^0-9]/g, '').slice(-10);
      if (!fPhone) return true;

      // Check karein kya is farmer ne website par registration kiya hai
      const matchedBooking = bookingsRegistry.find(b => {
        const bPhone = String(b.phone || "").replace(/[^0-9]/g, '').slice(-10);
        return bPhone === fPhone && !(b.status || "").startsWith("Rejected");
      });

      if (matchedBooking) {
        const trDate = matchedBooking.type === "Student" ? matchedBooking.end : matchedBooking.date;
        if (isNextDayAfterTraining(trDate)) {
          toDeleteIds.push(farmer.id);
          return false; // List se remove karein
        }
      }
      return true;
    });

    if (toDeleteIds.length > 0) {
      localStorage.setItem('pgf_admin_farmer_bookings', JSON.stringify(adminFarmerBookingsRegistry));
      for (const delId of toDeleteIds) {
        try {
          await _supabase.from('pgf_admin_farmer_bookings').delete().eq('id', delId);
        } catch (err) {
          console.warn("Auto-delete Supabase sync error:", err);
        }
      }
    }
  }
}

// Updated Sub-Tabs Switcher (1 to 5)
function switchAdminSubTab(subTabId, btnId) {
  document.querySelectorAll('.admin-sub-section').forEach(sec => sec.style.display = 'none');
  const targetSec = document.getElementById(subTabId);
  if (targetSec) targetSec.style.display = 'block';

  ['btnAdminTab1', 'btnAdminTab2', 'btnAdminTab3', 'btnAdminTab4', 'btnAdminTab5'].forEach(id => {
    const b = document.getElementById(id);
    if (b) b.style.background = 'var(--muted)';
  });

  const activeBtn = document.getElementById(btnId);
  if (activeBtn) activeBtn.style.background = 'var(--accent)';

  runAutoCleanupAfterTraining();

  if (subTabId === 'adminSubTabFarmerBooking') {
    renderAdminFarmerBookingTable();
  } else if (subTabId === 'adminSubTabConnector') {
    renderAdminConnectorTable();
  } else if (subTabId === 'adminSubTabAccount') {
    renderAdminAccountTable();
  } else if (subTabId === 'adminSubTabBuyer') {
    renderAdminBuyerTable();
  } else if (subTabId === 'adminSubTabRegBooking') {
    renderAdminRegBookingTable();
  }
}

// Updated WhatsApp Sender: Message bhejte hi ✅ Right Tick save aur render karega
function sendSingleWhatsApp(phone, msgId) {
  if (!phone) {
    alert("⚠️ Valid phone number not available!");
    return;
  }

  let cleanPhone = phone.replace(/[^0-9]/g, '');
  if (cleanPhone.length === 10) cleanPhone = "91" + cleanPhone;

  const baseText = document.getElementById(msgId)?.value.trim() || "Hello from Pure Grow Farm!";
  const activeAdminName = currentUser && currentUser.isAdmin ? currentUser.name : "Pure Grow Farm Admin";
  const messageText = `${baseText}\n\n---\n*Sent by:* ${activeAdminName}\n*Pure Grow Farm*`;

  // Mark as sent (✅) and refresh tables
  markPhoneAsMessaged(phone);
  renderAdminFarmerBookingTable();
  renderAdminConnectorTable();
  renderAdminAccountTable();
  renderAdminBuyerTable();
  renderAdminRegBookingTable();

  window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`, '_blank');
}

// 1) Farmer Booking Table Render (with ✅ Tick in Action)
function renderAdminFarmerBookingTable() {
  const tbody = document.getElementById("adminFarmerBookingTableBody");
  const countBadge = document.getElementById("totalFarmerCountBadge");
  if (countBadge) countBadge.textContent = `Total Farmers: ${adminFarmerBookingsRegistry.length}`;
  if (!tbody) return;

  if (!adminFarmerBookingsRegistry.length) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--muted); padding:15px;">No farmer bookings added yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = adminFarmerBookingsRegistry.map((item, idx) => {
    const sentTick = isPhoneMessaged(item.phone)
      ? `<span style="background:#dcfce7; color:#15803d; border:1px solid #86efac; padding:3px 7px; border-radius:6px; font-size:11px; font-weight:800;">✅ Sent</span>`
      : '';

    return `
      <tr>
        <td><strong>${item.name}</strong></td>
        <td>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <a href="tel:${item.phone}" class="call-link" style="font-weight:bold;">📞 ${item.phone}</a>
            <button type="button" class="btn" style="padding:4px 10px; font-size:11px; min-height:auto; background:#25d366; border-radius:999px; font-weight:bold;" onclick="sendSingleWhatsApp('${item.phone}', 'farmerCommonMsg')">💬 WhatsApp</button>
          </div>
        </td>
        <td><small>${item.address || 'N/A'}</small></td>
        <td><small style="color:#0f172a; font-weight:600;">${item.notes || '-'}</small></td>
        <td>
          <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
            ${sentTick}
            <button type="button" class="btn" style="padding:4px 8px; font-size:11px; background:#0284c7;" onclick="editAdminFarmerBooking(${idx})">✏️ Edit</button>
            <button type="button" class="btn" style="padding:4px 8px; font-size:11px; background:var(--danger);" onclick="deleteAdminFarmerBooking(${idx})">🗑️ Delete</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

// 2) Farm Connector Table Render (with ✅ Tick in Action)
function renderAdminConnectorTable() {
  const tbody = document.getElementById("adminConnectorTableBody");
  const countBadge = document.getElementById("totalConnectorCountBadge");
  if (countBadge) countBadge.textContent = `Total Connectors: ${adminFarmConnectorsRegistry.length}`;
  if (!tbody) return;

  if (!adminFarmConnectorsRegistry.length) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--muted); padding:15px;">No farm connectors added yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = adminFarmConnectorsRegistry.map((item, idx) => {
    const sentTick = isPhoneMessaged(item.phone)
      ? `<span style="background:#dcfce7; color:#15803d; border:1px solid #86efac; padding:3px 7px; border-radius:6px; font-size:11px; font-weight:800;">✅ Sent</span>`
      : '';

    return `
      <tr>
        <td><strong>${item.name}</strong></td>
        <td>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <a href="tel:${item.phone}" class="call-link" style="font-weight:bold;">📞 ${item.phone}</a>
            <button type="button" class="btn" style="padding:4px 10px; font-size:11px; min-height:auto; background:#25d366; border-radius:999px; font-weight:bold;" onclick="sendSingleWhatsApp('${item.phone}', 'connectorCommonMsg')">💬 WhatsApp</button>
          </div>
        </td>
        <td><small>${item.address || 'N/A'}</small></td>
        <td>
          <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
            ${sentTick}
            <button type="button" class="btn" style="padding:4px 8px; font-size:11px; background:#0284c7;" onclick="editAdminConnector(${idx})">✏️ Edit</button>
            <button type="button" class="btn" style="padding:4px 8px; font-size:11px; background:var(--danger);" onclick="deleteAdminConnector(${idx})">🗑️ Delete</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

// 3) Account Table Render (with ✅ Tick)
function renderAdminAccountTable() {
  const tbody = document.getElementById("adminAccountTableBody");
  const countBadge = document.getElementById("totalAccountCountBadge");
  if (countBadge) countBadge.textContent = `Total Accounts: ${usersDatabase.length}`;
  if (!tbody) return;

  if (!usersDatabase.length) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--muted); padding:15px;">No registered user accounts found.</td></tr>`;
    return;
  }

  tbody.innerHTML = usersDatabase.map((user) => {
    const sentTick = isPhoneMessaged(user.phone)
      ? `<span style="background:#dcfce7; color:#15803d; border:1px solid #86efac; padding:2px 6px; border-radius:6px; font-size:11px; font-weight:800;">✅</span>`
      : '';

    return `
      <tr>
        <td><strong>${user.name}</strong></td>
        <td>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <a href="tel:${user.phone || ''}" class="call-link" style="font-weight:bold;">📞 ${user.phone || 'No Phone'}</a>
            ${user.phone ? `<button type="button" class="btn" style="padding:4px 10px; font-size:11px; min-height:auto; background:#25d366; border-radius:999px; font-weight:bold;" onclick="sendSingleWhatsApp('${user.phone}', 'accountCommonMsg')">💬 WhatsApp</button>` : ''}
            ${sentTick}
          </div>
        </td>
        <td><code>${user.email}</code></td>
        <td><small>${user.registeredOn || 'N/A'}</small></td>
      </tr>
    `;
  }).join("");
}

// 4) Buyer Table Render (with ✅ Tick in Action)
function renderAdminBuyerTable() {
  const tbody = document.getElementById("adminBuyerTableBody");
  const countBadge = document.getElementById("totalBuyerCountBadge");
  if (countBadge) countBadge.textContent = `Total Buyers: ${adminBuyersRegistry.length}`;
  if (!tbody) return;

  if (!adminBuyersRegistry.length) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--muted); padding:15px;">No buyers added yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = adminBuyersRegistry.map((item, idx) => {
    const sentTick = isPhoneMessaged(item.phone)
      ? `<span style="background:#dcfce7; color:#15803d; border:1px solid #86efac; padding:3px 7px; border-radius:6px; font-size:11px; font-weight:800;">✅ Sent</span>`
      : '';

    return `
      <tr>
        <td>
          <strong>${item.name}</strong><br>
          <span style="color:var(--accent); font-weight:bold; font-size:12px;">🏢 ${item.company || 'N/A'}</span>
        </td>
        <td>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <a href="tel:${item.phone}" class="call-link" style="font-weight:bold;">📞 ${item.phone}</a>
            <button type="button" class="btn" style="padding:4px 10px; font-size:11px; min-height:auto; background:#25d366; border-radius:999px; font-weight:bold;" onclick="sendSingleWhatsApp('${item.phone}', 'buyerCommonMsg')">💬 WhatsApp</button>
          </div>
        </td>
        <td><small>${item.address || 'N/A'}</small></td>
        <td><small style="color:#0f172a; font-weight:600;">${item.notes || '-'}</small></td>
        <td>
          <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
            ${sentTick}
            <button type="button" class="btn" style="padding:4px 8px; font-size:11px; background:#0284c7;" onclick="editAdminBuyer(${idx})">✏️ Edit</button>
            <button type="button" class="btn" style="padding:4px 8px; font-size:11px; background:var(--danger);" onclick="deleteAdminBuyer(${idx})">🗑️ Delete</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

// 5) Registration Booking Table Render (Auto-shows website registrations & auto-hides next day after training)
function renderAdminRegBookingTable() {
  const tbody = document.getElementById("adminRegBookingTableBody");
  const countBadge = document.getElementById("totalRegBookingCountBadge");

  // Sirf active/upcoming registrations dikhayein (Training date ke agle din automatic hat jayenge)
  const activeRegistrations = (bookingsRegistry || []).filter(b => {
    if (!b || !b.name) return false;
    if ((b.status || "").startsWith("Rejected")) return false;
    const trDate = b.type === "Student" ? b.end : b.date;
    return !isNextDayAfterTraining(trDate);
  });

  if (countBadge) countBadge.textContent = `Total Registrations: ${activeRegistrations.length}`;
  if (!tbody) return;

  if (!activeRegistrations.length) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--muted); padding:15px;">No active training registrations found.</td></tr>`;
    return;
  }

  tbody.innerHTML = activeRegistrations.map(b => {
    const clean10 = String(b.phone || "").replace(/[^0-9]/g, '').slice(-10);
    // Agar Farmer Booking ya Order me address save hai toh wahan se fetch karein
    const matchedFarmer = adminFarmerBookingsRegistry.find(f => String(f.phone || "").replace(/[^0-9]/g, '').slice(-10) === clean10);
    const matchedOrder = orderRegistry.find(o => o && o.email === b.email && o.address);
    const displayAddress = matchedFarmer?.address || matchedOrder?.address || (b.type === "Student" ? `${b.college || 'Student'} (${b.course || ''})` : "Registered via Website");
    const trainingDate = b.type === "Student" ? `${b.start || ''} to ${b.end || ''}` : (b.date || 'N/A');

    const sentTick = isPhoneMessaged(b.phone)
      ? `<span style="background:#dcfce7; color:#15803d; border:1px solid #86efac; padding:3px 8px; border-radius:6px; font-size:11px; font-weight:800;">✅ Msg Sent</span>`
      : `<span class="badge badge-confirmed" style="font-size:11px;">${b.status || 'Registered'}</span>`;

    return `
      <tr>
        <td>
          <strong>${b.name}</strong><br>
          <span class="badge" style="background:${b.type === 'Student' ? '#e0f2fe; color:#0369a1;' : '#fef3c7; color:#92400e;'} font-size:10px;">${b.type}</span>
        </td>
        <td>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <a href="tel:${b.phone || ''}" class="call-link" style="font-weight:bold;">📞 ${b.phone || 'N/A'}</a>
            ${b.phone ? `<button type="button" class="btn" style="padding:4px 10px; font-size:11px; min-height:auto; background:#25d366; border-radius:999px; font-weight:bold;" onclick="sendSingleWhatsApp('${b.phone}', 'regBookingCommonMsg')">💬 WhatsApp</button>` : ''}
          </div>
        </td>
        <td><small>${displayAddress}</small></td>
        <td><strong style="color:#0284c7; font-size:12px;">${trainingDate}</strong></td>
        <td>${sentTick}</td>
      </tr>
    `;
  }).join("");
}


async function editAdminBuyer(idx) {
  const item = adminBuyersRegistry[idx];
  if (!item) return;

  const newName = prompt("1. Buyer Name edit karein:", item.name);
  if (newName === null) return;

  const newCompany = prompt("2. Company Name edit karein:", item.company || "");
  if (newCompany === null) return;

  const newPhone = prompt("3. 10-Digit Mobile Number:", item.phone);
  if (newPhone === null) return;
  const cleanPhone = newPhone.replace(/[^0-9]/g, '').slice(-10);
  if (cleanPhone.length !== 10) {
    alert("⚠️ Mobile number 10 digits ka hona chahiye!");
    return;
  }

  const newAddress = prompt("4. Address edit karein:", item.address || "");
  if (newAddress === null) return;

  const newNotes = prompt("5. Note edit karein:", item.notes || "");
  if (newNotes === null) return;

  showPgfLoader("Updating Buyer in Supabase...");
  const { error } = await _supabase
    .from('pgf_admin_buyers')
    .update({
      name: newName.trim(),
      company: newCompany.trim(),
      phone: cleanPhone,
      address: newAddress.trim(),
      notes: newNotes.trim()
    })
    .eq('id', item.id);
  hidePgfLoader();

  if (error) {
    alert("❌ Error: " + error.message);
    return;
  }

  item.name = newName.trim();
  item.company = newCompany.trim();
  item.phone = cleanPhone;
  item.address = newAddress.trim();
  item.notes = newNotes.trim();

  localStorage.setItem('pgf_admin_buyers', JSON.stringify(adminBuyersRegistry));
  renderAdminBuyerTable();
  alert("✅ Buyer record updated successfully!");
}

async function deleteAdminBuyer(idx) {
  const item = adminBuyersRegistry[idx];
  if (!item) return;
  if (confirm(`Kya aap "${item.name} (${item.company || ''})" ko delete karna chahte hain?`)) {
    showPgfLoader("Deleting from Supabase...");
    await _supabase.from('pgf_admin_buyers').delete().eq('id', item.id);
    hidePgfLoader();
    adminBuyersRegistry.splice(idx, 1);
    localStorage.setItem('pgf_admin_buyers', JSON.stringify(adminBuyersRegistry));
    renderAdminBuyerTable();
    alert("✅ Buyer record deleted successfully!");
  }
}



function showPgfLoader(message = "Processing, please wait...") {
  const loader = document.getElementById("globalPageLoader");
  const msgEl = document.getElementById("globalLoaderText");
  if (loader) {
    if (msgEl) msgEl.textContent = message;
    loader.classList.add("active-loader");
  }
}

function hidePgfLoader() {
  const loader = document.getElementById("globalPageLoader");
  if (loader) {
    loader.classList.remove("active-loader");
  }
}

// Website poori open hote hi loader automatically hide ho jayega
window.addEventListener('load', function() {
  setTimeout(() => {
    hidePgfLoader();
  }, 400);
});

// =========================================================
// GENERAL INQUIRY HANDLERS (WHATSAPP & EMAIL)
// =========================================================

function getInquiryFormData() {
  const name = document.getElementById("inqName")?.value.trim() || "";
  const phone = document.getElementById("inqPhone")?.value.trim() || "";
  const email = document.getElementById("inqEmail")?.value.trim() || "";
  const message = document.getElementById("inqMessage")?.value.trim() || "";

  if (!name || !phone || !email || !message) {
    alert("⚠️ Kripya form ke charo (Name, Phone, Email, Message) options bharein!");
    return null;
  }

  if (phone.length < 10) {
    alert("⚠️ Kripya valid 10-digit mobile number dalein!");
    return null;
  }

  return { name, phone, email, message };
}

// 1) Send inquiry directly to WhatsApp
function handleSendWhatsAppInquiry() {
  const data = getInquiryFormData();
  if (!data) return;

  const waText = 
`*NEW INQUIRY - PURE GROW FARM*
----------------------------------
👤 *Name:* ${data.name}
📞 *Phone:* ${data.phone}
✉️ *Email:* ${data.email}
📝 *Inquiry Details:*
${data.message}
----------------------------------
_Sent from Pure Grow Farm Website_`;

  const targetWaNumber = farmWhatsapp || "919067891039";
  window.open(`https://wa.me/${targetWaNumber}?text=${encodeURIComponent(waText)}`, '_blank');
}

// 2) Send inquiry directly via Email / Mailto
function handleSendEmailInquiry() {
  const data = getInquiryFormData();
  if (!data) return;

  const targetEmail = farmEmail || "puregrowfarm001@gmail.com";
  const subject = `Pure Grow Farm Inquiry from ${data.name}`;
  
  const emailBody = 
`Hello Pure Grow Farm Team,

I have an inquiry regarding your products/services:

Name: ${data.name}
Phone: ${data.phone}
Email: ${data.email}

Message:
${data.message}

Thank you!`;

  // Standard mailto link open karega jisse user ke phone/PC ka Gmail ya default mail composer open ho jayega
  window.location.href = `mailto:${targetEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(emailBody)}`;
}



// =========================================================
// REAL DATABASE-DRIVEN BATCH SCHEDULER & AUTO LOCK
// =========================================================

let allTrainingBatches = [];
let activeStudentBatch = null;
let activeFarmerBatch = null;

// 1. Supabase se batches fetch karein
// 1. Supabase se batches fetch karein (Latest Batch First)
async function loadTrainingBatchesFromCloud() {
  if (!_supabase) return;
  try {
    const { data, error } = await _supabase
      .from('pgf_training_batches')
      .select('*');

    if (!error && data) {
      // Helper: created_at ya reg_open se exact timestamp nikalna
      const getBatchSortTime = (b) => {
        if (b.created_at) {
          const str = String(b.created_at).replace(/,/g, '').trim();
          const parts = str.split(' ');
          if (parts[0] && parts[0].includes('/')) {
            const [d, m, y] = parts[0].split('/');
            const fullYear = y.length === 2 ? '20' + y : y;
            let timeStr = parts[1] || '00:00:00';
            if (parts[2]) {
              let [hr, min, sec] = timeStr.split(':').map(Number);
              if (parts[2].toLowerCase().includes('pm') && hr < 12) hr += 12;
              if (parts[2].toLowerCase().includes('am') && hr === 12) hr = 0;
              timeStr = `${String(hr).padStart(2, '0')}:${String(min || 0).padStart(2, '0')}:${String(sec || 0).padStart(2, '0')}`;
            }
            const parsed = new Date(`${fullYear}-${m.padStart(2, '0')}-${d.padStart(2, '0')}T${timeStr}`).getTime();
            if (!isNaN(parsed)) return parsed;
          }
        }
        const openMs = new Date(b.reg_open || 0).getTime();
        return isNaN(openMs) ? 0 : openMs;
      };

      // Sabse naya batch sabse upar sort karein
      allTrainingBatches = data.sort((a, b) => getBatchSortTime(b) - getBatchSortTime(a));

      const now = Date.now();
      const stuBatches = allTrainingBatches.filter(b => b.type === 'Student');
      const farBatches = allTrainingBatches.filter(b => b.type === 'Farmer');

      // Priority: Jo batch abhi Open ya Upcoming hai pehle wo dikhega, warna sabse latest batch
      activeStudentBatch =
        stuBatches.find(b => new Date(b.reg_close).getTime() >= now) ||
        stuBatches[0] ||
        null;

      activeFarmerBatch =
        farBatches.find(b => new Date(b.reg_close).getTime() >= now) ||
        farBatches[0] ||
        null;

      renderBatchHistoryTables();
      applyCurrentBatchToForms();
    }
  } catch (err) {
    console.error("Batch fetch error:", err);
  }
}
// 2. Admin se naya batch create aur save karna
async function saveNewBatchAdmin(e, batchType) {
  e.preventDefault();
  const now = new Date();
  const timestampStr = now.toLocaleDateString('en-IN') + " " + now.toLocaleTimeString('en-IN');

  let baseFee = 0, taxLogistics = 0, lateFee = 0;

  // Student aur Farmer ke alag-alag inputs ki value nikalna
  if (batchType === 'Student') {
    baseFee = Number(document.getElementById("admStuBaseFee").value) || 0;
    taxLogistics = Number(document.getElementById("admStuTax").value) || 0;
    lateFee = Number(document.getElementById("admStuLateFee").value) || 0;
  } else {
    baseFee = Number(document.getElementById("admFarBaseFee").value) || 0;
    taxLogistics = Number(document.getElementById("admFarTax").value) || 0;
    lateFee = Number(document.getElementById("admFarLateFee").value) || 0;
  }

  // Total Fee = Base + Taxes/Logistics + Late Fee
  const totalFee = baseFee + taxLogistics + lateFee;

  let payload = {
    id: (batchType === 'Student' ? "STU-BATCH-" : "FAR-BATCH-") + Date.now(), // 👈 .slice(-5) hata dein taaki full timestamp rahe
    type: batchType,
    created_at: timestampStr,
    base_fee: baseFee,
    tax_logistics: taxLogistics,
    late_fee: lateFee,
    fee: totalFee
  };

  if (batchType === 'Student') {
    payload.start_date = document.getElementById("admStuStartDate").value;
    payload.end_date = document.getElementById("admStuEndDate").value;
    payload.reg_open = document.getElementById("admStuRegOpen").value;
    payload.reg_close = document.getElementById("admStuRegClose").value;
  } else {
    payload.session_date = document.getElementById("admFarSessionDate").value;
    payload.reg_open = document.getElementById("admFarRegOpen").value;
    payload.reg_close = document.getElementById("admFarRegClose").value;
  }

  showPgfLoader("Saving new batch with fee breakdown to Supabase...");

  const { error } = await _supabase.from('pgf_training_batches').insert([payload]);
  hidePgfLoader();

  if (error) {
    alert("❌ Error saving batch: " + error.message);
    return;
  }

  alert(`✅ New ${batchType} Batch created!\nTotal: Rs ${totalFee} (Base: ${baseFee}, Tax/Logistics: ${taxLogistics}, Late Fee: ${lateFee})`);
  e.target.reset();
  await loadTrainingBatchesFromCloud();
}

// 3. Delete Batch from Cloud
async function deleteBatchAdmin(batchId) {
  if (!confirm("Are you sure you want to delete this batch record?")) return;
  showPgfLoader("Deleting batch...");
  const { error } = await _supabase.from('pgf_training_batches').delete().eq('id', batchId);
  hidePgfLoader();

  if (error) {
    alert("Delete error: " + error.message);
    return;
  }
  await loadTrainingBatchesFromCloud();
}

// Robust Batch History Tables Render with Bulletproof Date & Count Matching
function renderBatchHistoryTables() {
  const stuTbody = document.getElementById("studentBatchHistoryTableBody");
  const farTbody = document.getElementById("farmerBatchHistoryTableBody");

  const stuBatches = allTrainingBatches.filter(b => b.type === 'Student');
  const farBatches = allTrainingBatches.filter(b => b.type === 'Farmer');

  const nowTime = new Date().getTime();

  // Helper date-time format
  const fmt = (dt) => {
    try { 
      return new Date(dt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }); 
    } catch(e) { 
      return dt; 
    }
  };

  // 🛠️ Bulletproof Timestamp Parser (Handles DD/MM/YYYY, ISO, and AM/PM strings)
  const parseAnyDateToMs = (dateStr) => {
    if (!dateStr) return 0;
    try {
      // 1. Direct standard date check
      let parsed = new Date(dateStr).getTime();
      if (!isNaN(parsed) && parsed > 0) return parsed;

      // 2. Format: "DD/MM/YYYY, HH:MM:SS" or "DD/MM/YYYY HH:MM AM/PM"
      const str = String(dateStr).replace(/,/g, '').trim();
      const parts = str.split(' ');
      if (parts[0] && parts[0].includes('/')) {
        const dParts = parts[0].split('/');
        const day = dParts[0].padStart(2, '0');
        const month = dParts[1].padStart(2, '0');
        let year = dParts[2];
        if (year.length === 2) year = '20' + year;

        let timePart = '00:00:00';
        if (parts[1]) {
          let timeSub = parts[1].split(':');
          let hr = parseInt(timeSub[0], 10) || 0;
          let min = parseInt(timeSub[1], 10) || 0;
          let sec = parseInt(timeSub[2], 10) || 0;

          if (parts[2]) {
            const ampm = parts[2].toLowerCase();
            if (ampm.includes('pm') && hr < 12) hr += 12;
            if (ampm.includes('am') && hr === 12) hr = 0;
          }
          timePart = `${String(hr).padStart(2, '0')}:${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
        }

        const isoStr = `${year}-${month}-${day}T${timePart}`;
        parsed = new Date(isoStr).getTime();
        if (!isNaN(parsed) && parsed > 0) return parsed;
      }
    } catch (e) {
      console.warn("Date parse error for:", dateStr, e);
    }
    return 0;
  };

  // 1. Student Batches History Table
  if (stuTbody) {
    if (!stuBatches.length) {
      stuTbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:15px;" class="muted">No student batches launched yet.</td></tr>`;
    } else {
      stuTbody.innerHTML = stuBatches.map(b => {
        const openMs = parseAnyDateToMs(b.reg_open);
        const closeMs = parseAnyDateToMs(b.reg_close);

        let statusBadge = "";
        if (openMs > 0 && nowTime < openMs) {
          statusBadge = `<span class="badge" style="background:#fef3c7; color:#b45309;">Upcoming</span>`;
        } else if (closeMs > 0 && nowTime > closeMs) {
          statusBadge = `<span class="badge" style="background:#fee2e2; color:#dc2626;">Closed</span>`;
        } else {
          statusBadge = `<span class="badge" style="background:#dcfce7; color:#15803d;">🟢 Active Live</span>`;
        }

        // 🎯 Accurate Registrations Matcher
        const matchedBookings = bookingsRegistry.filter(book => {
          if (!book || book.type !== 'Student') return false;

          // Check 1: Agar booking ka start aur end date batch se exact match ho raha ho
          if (b.start_date && b.end_date && book.start === b.start_date && book.end === b.end_date) {
            return true;
          }

          // Check 2: Registration window (Open se Close date-time ke beech me)
          const bookTime = parseAnyDateToMs(book.rawIsoDate || book.dateLogged);
          if (bookTime > 0 && openMs > 0 && closeMs > 0) {
            // 5 minute grace margin taaki seconds ki vajah se miss na ho
            if (bookTime >= (openMs - 300000) && bookTime <= (closeMs + 300000)) {
              return true;
            }
          }

          // Check 3: Agar sirf Date (YYYY-MM-DD) match ho rahi ho
          const bookDateStr = String(book.dateLogged || book.rawIsoDate || "");
          if (b.reg_open && b.reg_close) {
            const bOpenDate = String(b.reg_open).split('T')[0];
            const bCloseDate = String(b.reg_close).split('T')[0];
            if (bookDateStr.includes(bOpenDate) || bookDateStr.includes(bCloseDate)) {
              return true;
            }
          }

          return false;
        });

        const filledCount = matchedBookings.length;
        const confirmedCount = matchedBookings.filter(book => book.status === 'Confirmed' || book.status === 'Approved').length;

        // Fees Breakdown
        const baseFee = Number(b.base_fee !== undefined ? b.base_fee : b.fee || 0);
        const taxFee = Number(b.tax_logistics || 0);
        const lateFee = Number(b.late_fee || 0);
        const grandTotal = Number(b.fee || (baseFee + taxFee + lateFee));

        const studentFeeDisplay = `
          <div style="line-height: 1.3; font-size: 12px; min-width: 140px;">
            <strong style="color:var(--accent); font-size: 13.5px; display: block; margin-bottom: 2px;">Total: Rs ${grandTotal}</strong>
            <div style="color: #475569;">Base: Rs ${baseFee}</div>
            <div style="color: #475569;">Tax/Cert: Rs ${taxFee}</div>
            ${lateFee > 0 ? `<div style="color: #dc2626; font-weight: bold;">Late Fee: +Rs ${lateFee}</div>` : ''}
          </div>
        `;

        return `
          <tr>
            <td><strong>${b.id}</strong></td>
            <td>${studentFeeDisplay}</td>
            <td>
              <span style="font-weight: 600; color: #0f172a;">${b.start_date || 'N/A'}</span> to <span style="font-weight: 600; color: #0f172a;">${b.end_date || 'N/A'}</span>
            </td>
            <td><small>${fmt(b.reg_open)}<br>to <strong>${fmt(b.reg_close)}</strong></small></td>
            <td>${statusBadge}</td>
            <td>
              <div style="line-height: 1.4;">
                <strong style="font-size:15px; color:#0284c7;">👥 Total: ${filledCount} Students</strong><br>
                <span style="font-size:11.5px; color:#16a34a; font-weight:bold;">✅ Confirmed: ${confirmedCount}</span>
                <div style="font-size:10px; color:#64748b;">(Batch Window Registered)</div>
              </div>
            </td>
            <td>
              <button class="btn" style="padding:4px 8px; font-size:11px; background:var(--danger); min-height:auto;" onclick="deleteBatchAdmin('${b.id}')">Delete</button>
            </td>
          </tr>
        `;
      }).join("");
    }
  }

  // 2. Farmer Batches History Table
  if (farTbody) {
    if (!farBatches.length) {
      farTbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:15px;" class="muted">No farmer batches launched yet.</td></tr>`;
    } else {
      farTbody.innerHTML = farBatches.map(b => {
        const openMs = parseAnyDateToMs(b.reg_open);
        const closeMs = parseAnyDateToMs(b.reg_close);

        let statusBadge = "";
        if (openMs > 0 && nowTime < openMs) {
          statusBadge = `<span class="badge" style="background:#fef3c7; color:#b45309;">Upcoming</span>`;
        } else if (closeMs > 0 && nowTime > closeMs) {
          statusBadge = `<span class="badge" style="background:#fee2e2; color:#dc2626;">Closed</span>`;
        } else {
          statusBadge = `<span class="badge" style="background:#dcfce7; color:#15803d;">🟢 Active Live</span>`;
        }

        // 🎯 Accurate Farmer Registrations Matcher
        const matchedBookings = bookingsRegistry.filter(book => {
          if (!book || book.type !== 'Farmer') return false;

          // Check 1: Session date match
          if (b.session_date && book.date === b.session_date) {
            return true;
          }

          // Check 2: Window time range match
          const bookTime = parseAnyDateToMs(book.rawIsoDate || book.dateLogged);
          if (bookTime > 0 && openMs > 0 && closeMs > 0) {
            if (bookTime >= (openMs - 300000) && bookTime <= (closeMs + 300000)) {
              return true;
            }
          }

          // Check 3: Date string match
          const bookDateStr = String(book.dateLogged || book.rawIsoDate || "");
          if (b.reg_open && b.reg_close) {
            const bOpenDate = String(b.reg_open).split('T')[0];
            const bCloseDate = String(b.reg_close).split('T')[0];
            if (bookDateStr.includes(bOpenDate) || bookDateStr.includes(bCloseDate)) {
              return true;
            }
          }

          return false;
        });

        const filledCount = matchedBookings.length;
        const confirmedCount = matchedBookings.filter(book => book.status === 'Confirmed' || book.status === 'Approved').length;

        // Fees Breakdown
        const baseFee = Number(b.base_fee !== undefined ? b.base_fee : b.fee || 0);
        const taxFee = Number(b.tax_logistics || 0);
        const lateFee = Number(b.late_fee || 0);
        const grandTotal = Number(b.fee || (baseFee + taxFee + lateFee));

        const farmerFeeDisplay = `
          <div style="line-height: 1.3; font-size: 12px; min-width: 140px;">
            <strong style="color:var(--accent); font-size: 13.5px; display: block; margin-bottom: 2px;">Total: Rs ${grandTotal}</strong>
            <div style="color: #475569;">Workshop: Rs ${baseFee}</div>
            <div style="color: #475569;">Kit/Cert: Rs ${taxFee}</div>
            ${lateFee > 0 ? `<div style="color: #dc2626; font-weight: bold;">Late Fee: +Rs ${lateFee}</div>` : ''}
          </div>
        `;

        return `
          <tr>
            <td><strong>${b.id}</strong></td>
            <td>${farmerFeeDisplay}</td>
            <td>
              <span style="font-weight: 600; color: #0f172a;">${b.session_date || 'N/A'}</span>
            </td>
            <td><small>${fmt(b.reg_open)}<br>to <strong>${fmt(b.reg_close)}</strong></small></td>
            <td>${statusBadge}</td>
            <td>
              <div style="line-height: 1.4;">
                <strong style="font-size:15px; color:#b45309;">👨‍🌾 Total: ${filledCount} Farmers</strong><br>
                <span style="font-size:11.5px; color:#16a34a; font-weight:bold;">✅ Confirmed: ${confirmedCount}</span>
                <div style="font-size:10px; color:#64748b;">(Batch Window Registered)</div>
              </div>
            </td>
            <td>
              <button class="btn" style="padding:4px 8px; font-size:11px; background:var(--danger); min-height:auto;" onclick="deleteBatchAdmin('${b.id}')">Delete</button>
            </td>
          </tr>
        `;
      }).join("");
    }
  }
}

// 5. User UI par batch data aur auto open/close countdown lagana
function applyCurrentBatchToForms() {
  const isStudent = document.getElementById("studentForm")?.classList.contains("active");
  const currentBatch = isStudent ? activeStudentBatch : activeFarmerBatch;

  const timerBanner = document.getElementById("bookingTimerAlertBox");
  const labelEl = document.getElementById("timerStatusLabel");
  const countEl = document.getElementById("liveCountdownDisplay");
  const rangeEl = document.getElementById("windowRangeText");
  const submitBtn = isStudent ? document.getElementById("studentSubmitBtn") : document.getElementById("farmerSubmitBtn");
  const currentForm = isStudent ? document.getElementById("studentForm") : document.getElementById("farmerForm");
  const actionCard = document.getElementById("bookingClosedActionCard");

  if (!currentForm) return;

  // 1. Agar Batch announce nahi hua hai (Screenshot jaisa exact message)
  if (!currentBatch) {
    if (timerBanner) { 
      timerBanner.style.background = "#fffbeb"; 
      timerBanner.style.borderColor = "#fde68a"; 
    }
    if (labelEl) { 
      labelEl.textContent = "⚠️ Batch Not Announced:"; 
      labelEl.style.color = "#b45309"; 
    }
    if (countEl) { 
      countEl.textContent = isStudent ? "Student batch not launched yet." : "Farmer batch not launched yet."; 
      countEl.style.color = "#92400e"; 
    }
    if (rangeEl) rangeEl.textContent = "Admin has not launched a batch yet.";
    if (actionCard) actionCard.style.display = "none";

    // Date aur Fees ko reset rakhein
    if (isStudent) {
      if (document.getElementById("sstart")) document.getElementById("sstart").value = "";
      if (document.getElementById("send")) document.getElementById("send").value = "";
      if (document.getElementById("dispStudentFee")) document.getElementById("dispStudentFee").textContent = "Rs 0";
      if (document.getElementById("dispStudentTax")) document.getElementById("dispStudentTax").textContent = "Rs 0";
      if (document.getElementById("dispStudentTotalFee")) document.getElementById("dispStudentTotalFee").textContent = "Rs 0";
    } else {
      if (document.getElementById("fdate")) document.getElementById("fdate").value = "";
      if (document.getElementById("dispFarmerFee")) document.getElementById("dispFarmerFee").textContent = "Rs 0";
      if (document.getElementById("dispFarmerTax")) document.getElementById("dispFarmerTax").textContent = "Rs 0";
      if (document.getElementById("dispFarmerTotalFee")) document.getElementById("dispFarmerTotalFee").textContent = "Rs 0";
    }

    disableFormRegistration(currentForm, submitBtn, "No batch available");
    return;
  }

  // 2. Fees aur Dates set karein
  const baseFee = Number(currentBatch.base_fee !== undefined ? currentBatch.base_fee : currentBatch.fee || 0);
  const taxLogistics = Number(currentBatch.tax_logistics || 0);
  const lateFee = Number(currentBatch.late_fee || 0);
  const grandTotal = baseFee + taxLogistics + lateFee;

  if (isStudent) {
    if (document.getElementById("sstart")) document.getElementById("sstart").value = currentBatch.start_date || "";
    if (document.getElementById("send")) document.getElementById("send").value = currentBatch.end_date || "";
    if (document.getElementById("dispStudentFee")) document.getElementById("dispStudentFee").textContent = `Rs ${baseFee}`;
    if (document.getElementById("dispStudentTax")) document.getElementById("dispStudentTax").textContent = `Rs ${taxLogistics}`;
    const lateRow = document.getElementById("rowStudentLateFee");
    if (lateRow) {
      lateRow.style.display = lateFee > 0 ? "flex" : "none";
      if (lateFee > 0) document.getElementById("dispStudentLateFee").textContent = `Rs ${lateFee}`;
    }
    if (document.getElementById("dispStudentTotalFee")) document.getElementById("dispStudentTotalFee").textContent = `Rs ${grandTotal}`;
  } else {
    if (document.getElementById("fdate")) document.getElementById("fdate").value = currentBatch.session_date || "";
    if (document.getElementById("dispFarmerFee")) document.getElementById("dispFarmerFee").textContent = `Rs ${baseFee}`;
    if (document.getElementById("dispFarmerTax")) document.getElementById("dispFarmerTax").textContent = `Rs ${taxLogistics}`;
    const lateRow = document.getElementById("rowFarmerLateFee");
    if (lateRow) {
      lateRow.style.display = lateFee > 0 ? "flex" : "none";
      if (lateFee > 0) document.getElementById("dispFarmerLateFee").textContent = `Rs ${lateFee}`;
    }
    if (document.getElementById("dispFarmerTotalFee")) document.getElementById("dispFarmerTotalFee").textContent = `Rs ${grandTotal}`;
  }

  // 3. Time Window Check (Open Time aur Close Time)
  const now = Date.now();
  const openTime = new Date(currentBatch.reg_open).getTime();
  const closeTime = new Date(currentBatch.reg_close).getTime();

  const fmt = (dt) => {
    try { return new Date(dt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }); } 
    catch(e) { return dt; }
  };

  if (rangeEl) {
    rangeEl.innerHTML = `Window: <strong>${fmt(currentBatch.reg_open)}</strong> till <strong>${fmt(currentBatch.reg_close)}</strong>`;
  }

  // Case A: Abhi open time shuru nahi hua hai
  if (now < openTime) {
    const diff = openTime - now;
    if (timerBanner) { timerBanner.style.background = "#fffbeb"; timerBanner.style.borderColor = "#fde68a"; }
    if (labelEl) { labelEl.textContent = "⏳ Registration Opens In:"; labelEl.style.color = "#b45309"; }
    if (countEl) { countEl.textContent = getDurationString(diff); countEl.style.color = "#b45309"; }
    if (actionCard) actionCard.style.display = "none";
    disableFormRegistration(currentForm, submitBtn, "Registration not started yet");
  } 
  // Case B: Time out ho chuka hai (Close time nikal gaya)
  else if (now > closeTime) {
    if (timerBanner) { timerBanner.style.background = "#fef2f2"; timerBanner.style.borderColor = "#fecaca"; }
    if (labelEl) { labelEl.textContent = "❌ Registration Window Closed:"; labelEl.style.color = "#dc2626"; }
    if (countEl) { countEl.textContent = "Time Out! Registration Closed"; countEl.style.color = "#dc2626"; }
    if (actionCard) actionCard.style.display = "block";
    disableFormRegistration(currentForm, submitBtn, "Registration Closed (Time Out)");
  } 
  // Case C: Abhi valid open time chal raha hai
  else {
    const diff = closeTime - now;
    if (timerBanner) { timerBanner.style.background = "#f0fdf4"; timerBanner.style.borderColor = "#bbf7d0"; }
    if (labelEl) { labelEl.textContent = "🟢 Registration Open! Closes In:"; labelEl.style.color = "#15803d"; }
    if (countEl) { countEl.textContent = getDurationString(diff); countEl.style.color = "#166534"; }
    if (actionCard) actionCard.style.display = "none";
    enableFormRegistration(currentForm);
  }
}

// =========================================================
// STRICT UPI ID VALIDATION WITH INSTANT POPUP ALERT
// =========================================================
function isValidUpiFormat(upi) {
  // Real UPI format: kam se kam 3 chars + '@' + bank handle (kam se kam 2 letters, no spaces/dots at end)
  const upiRegex = /^[a-zA-Z0-9._-]{3,}@[a-zA-Z]{2,}$/;
  return upiRegex.test(upi.trim());
}

function verifyUpiWithPopup(inputId, feedbackId) {
  const inputEl = document.getElementById(inputId);
  const feedbackEl = document.getElementById(feedbackId);
  if (!inputEl) return false;

  const val = inputEl.value.trim();

  if (val === "") {
    if (feedbackEl) feedbackEl.textContent = "";
    return false;
  }

  if (!isValidUpiFormat(val)) {
    if (feedbackEl) {
      feedbackEl.style.color = "#dc2626";
      feedbackEl.textContent = "❌ Invalid UPI ID! Example: name@okhdfcbank, number@ybl, name@paytm";
    }
    alert("⚠️ Galat UPI ID!\n\nKripya apni sahi UPI ID dalein (Jaise: name@okaxis, 9067891039@ybl, name@paytm).\nIske bina payment aage nahi badhegi.");
    inputEl.focus();
    return false;
  } else {
    if (feedbackEl) {
      feedbackEl.style.color = "#16a34a";
      feedbackEl.textContent = "✅ Valid UPI ID verified!";
    }
    return true;
  }
}

async function downloadPaymentQrImage(qrUrl, amount, mode = "UPI") {
  try {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.src = qrUrl;

    img.onload = function () {
      const canvas = document.createElement("canvas");
      const padding = 50;
      const headerHeight = 65;
      const footerHeight = 90;

      canvas.width = img.width + padding * 2;
      canvas.height = img.height + headerHeight + footerHeight;

      const ctx = canvas.getContext("2d");

      // Pure white background
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Top Farm Name
      ctx.fillStyle = "#15803d";
      ctx.font = "bold 30px Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("PURE GROW FARM", canvas.width / 2, 44);

      // Sharp HD QR Code
      ctx.drawImage(img, padding, headerHeight);

      // Bottom Amount & Single UPI ID
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 26px Arial, sans-serif";
      ctx.fillText(`Scan & Pay (${mode}): Rs ${amount}`, canvas.width / 2, headerHeight + img.height + 34);

      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 21px Arial, sans-serif";
      ctx.fillText(`UPI ID: ${farmUpiId}`, canvas.width / 2, headerHeight + img.height + 70);

      canvas.toBlob(function (blob) {
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = `PureGrowFarm_UPI_Rs_${amount}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
      }, "image/png", 1.0);
    };

    img.onerror = function () {
      window.open(qrUrl, "_blank");
    };
  } catch (err) {
    window.open(qrUrl, "_blank");
  }
}

function buildNoLimitPaymentBox(mode, amount) {
  const formattedAmount = Number(amount).toFixed(2);
  const txnRef = "PGF" + Date.now().toString().slice(-8);
  const upiData = `upi://pay?pa=${farmUpiId}&pn=${encodeURIComponent(farmName)}&am=${formattedAmount}&cu=INR&tr=${txnRef}`;
  
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=600x600&margin=2&ecc=M&data=${encodeURIComponent(upiData)}`;

  return `
    <div style="background:#ffffff; border:1.5px solid #16a34a; border-radius:10px; padding:14px; text-align:center; margin-top:6px;">
      <div style="font-size:13px; font-weight:800; color:#15803d; margin-bottom:6px;">
        📲 Scan or Download HD QR (${mode})
      </div>
      
      <img src="${qrImageUrl}" alt="Scan & Pay QR" style="width:190px; height:190px; border:1px solid #cbd5e1; border-radius:8px; padding:8px; background:#fff; margin:4px auto; display:block;">
      
      <div style="font-size:15px; font-weight:900; color:#0f172a; margin-top:8px;">
        Payable Amount: <span style="color:#16a34a;">₹${formattedAmount}</span>
      </div>

      <!-- Single UPI ID Box -->
      <div style="background:#f8fafc; border:1px dashed #94a3b8; border-radius:6px; padding:6px 10px; margin:8px auto; display:inline-block;">
        <span style="font-size:12px; font-weight:700; color:#334155;">Official UPI ID: </span>
        <code style="font-size:13px; font-weight:800; color:#0f172a;">${farmUpiId}</code>
      </div>

      <!-- Download QR & Copy UPI Buttons -->
      <div style="display:flex; justify-content:center; align-items:center; gap:8px; flex-wrap:wrap; margin:8px 0;">
        <button type="button" style="padding:7px 14px; min-height:auto; font-size:12px; background:#16a34a; font-weight:bold; border-radius:6px;" onclick="downloadPaymentQrImage('${qrImageUrl}', '${formattedAmount}', '${mode}')">
          📥 Download QR Image
        </button>
        <button type="button" style="padding:7px 14px; min-height:auto; font-size:12px; background:#0284c7; font-weight:bold; border-radius:6px;" onclick="copyToClipboard('${farmUpiId}')">
          📋 Copy UPI ID
        </button>
      </div>

      <div style="font-size:11px; color:#166534; margin-top:6px; font-weight:600; background:#f0fdf4; padding:6px; border-radius:6px;">
        💡 <strong>"Download QR Image"</strong> dabavo athva <strong>"Copy UPI ID"</strong> karine ${mode} thi payment karo ane niche 12-digit UTR nakho.
      </div>
    </div>
  `;
}

function buildNoLimitPaymentBox(mode, amount) {
  const formattedAmount = Number(amount).toFixed(2);
  const upiData = `upi://pay?pa=${farmUpiId}&pn=${encodeURIComponent(farmName)}&am=${formattedAmount}&cu=INR`;
  // High-resolution (300x300) QR taaki gallery se scan karne par clear read ho
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(upiData)}`;

  return `
    <div style="background:#ffffff; border:1.5px solid #16a34a; border-radius:10px; padding:12px; text-align:center; margin-top:6px;">
      <div style="font-size:13px; font-weight:800; color:#15803d; margin-bottom:6px;">
        📲 Scan or Download QR for ${mode} (No ₹2,000 Limit)
      </div>
      
      <img src="${qrImageUrl}" alt="Scan & Pay QR" style="width:175px; height:175px; border:1px solid #e2e8f0; border-radius:8px; padding:6px; background:#fff; margin:4px auto; display:block;">
      
      <div style="font-size:14px; font-weight:900; color:#0f172a; margin:6px 0;">
        Payable Amount: <span style="color:#16a34a;">₹${formattedAmount}</span>
      </div>

      <!-- Download QR & Copy UPI Buttons -->
      <div style="display:flex; justify-content:center; align-items:center; gap:8px; flex-wrap:wrap; margin:8px 0;">
        <button type="button" style="padding:6px 12px; min-height:auto; font-size:12px; background:#16a34a; font-weight:bold; border-radius:6px;" onclick="downloadPaymentQrImage('${qrImageUrl}', '${formattedAmount}')">
          📥 Download QR Image
        </button>
        <button type="button" style="padding:6px 12px; min-height:auto; font-size:12px; background:#0284c7; font-weight:bold; border-radius:6px;" onclick="copyToClipboard('${farmUpiId}')">
          📋 Copy UPI ID
        </button>
      </div>

      <div style="font-size:11.5px; color:#475569; margin-top:4px;">
        UPI ID: <code style="background:#f1f5f9; padding:2px 6px; border-radius:4px; font-weight:bold; color:#0f172a;">${farmUpiId}</code>
      </div>

      <div style="font-size:11px; color:#166534; margin-top:8px; font-weight:600; background:#f0fdf4; padding:6px; border-radius:6px;">
        💡 Same phone se pay karne ke liye <strong>"Download QR Image"</strong> dabayein, phir ${mode} mein jakar Gallery se QR scan karein aur neeche 12-digit UTR dalein.
      </div>
    </div>
  `;
}

function openProductPayment() {
  const mode = document.getElementById("paymentMode").value;
  const bill = getTotals();
  const helpEl = document.getElementById("productPaymentHelp");
  const txnInput = document.getElementById("paymentId");
  const confirmBtn = document.getElementById("confirmOrderBtn");

  if (!mode || !cart.size) {
    txnInput.value = "";
    txnInput.disabled = true;
    txnInput.classList.add("step-locked");
    confirmBtn.disabled = true;
    if (helpEl) helpEl.style.display = "none";
    validateOrderForm();
    return;
  }

  // UTR box ko turant unlock karein
  txnInput.disabled = false;
  txnInput.classList.remove("step-locked");

  // Screen par exact amount ka No-Limit QR Code dikhayein
  if (helpEl) {
    helpEl.style.display = "block";
    helpEl.style.background = "transparent";
    helpEl.style.padding = "0";
    helpEl.innerHTML = buildNoLimitPaymentBox(mode, bill.total);
  }

  validateOrderForm();
}

function openDynamicVisitPayment(type) {
  const isStudent = type === 'student';
  const currentBatch = isStudent ? activeStudentBatch : activeFarmerBatch;
  if (!currentBatch) {
    alert("⚠️ Batch is not active!");
    return;
  }

  const modeSelectId = isStudent ? "spaymentMode" : "fpaymentMode";
  const helpId = isStudent ? "studentPaymentHelp" : "farmerPaymentHelp";
  const txnInputId = isStudent ? "spayment" : "fpayment";
  const submitBtnId = isStudent ? "studentSubmitBtn" : "farmerSubmitBtn";

  const mode = document.getElementById(modeSelectId).value;
  const helpEl = document.getElementById(helpId);
  const txnInput = document.getElementById(txnInputId);
  const submitBtn = document.getElementById(submitBtnId);
  const amount = currentBatch.fee;

  if (!mode) {
    txnInput.value = "";
    txnInput.disabled = true;
    txnInput.classList.add("step-locked");
    submitBtn.disabled = true;
    if (helpEl) helpEl.style.display = "none";
    if (isStudent) validateStudentForm(); else validateFarmerForm();
    return;
  }

  // UTR box ko turant unlock karein
  txnInput.disabled = false;
  txnInput.classList.remove("step-locked");

  // Screen par exact fee ka No-Limit QR Code dikhayein
  if (helpEl) {
    helpEl.style.display = "block";
    helpEl.style.background = "transparent";
    helpEl.style.padding = "0";
    helpEl.innerHTML = buildNoLimitPaymentBox(mode, amount);
  }

  if (isStudent) validateStudentForm(); else validateFarmerForm();
}
// 7. Booking submissions me cloud fee map karein
// submitStudentVisit me:
// fee: activeStudentBatch ? activeStudentBatch.fee : 100
// submitFarmerVisit me:
// fee: activeFarmerBatch ? activeFarmerBatch.fee : 699

// 8. Start Load on Page Ready & Admin view
document.addEventListener("DOMContentLoaded", () => {
  loadTrainingBatchesFromCloud();
  setInterval(applyCurrentBatchToForms, 1000);
});

function enableFormRegistration(formEl) {
  if (!formEl) return;

  // Sare input fields unlock karein (locked date aur payment UTR ko chhodkar)
  const inputs = formEl.querySelectorAll("input, select");
  inputs.forEach(el => {
    // Readonly fields ko readonly hi rehne dein, baaki unlock karein
    if (el.id !== "sstart" && el.id !== "send" && el.id !== "fdate" && el.id !== "sname" && el.id !== "fname" && el.id !== "semail" && el.id !== "femail" && el.id !== "sphone" && el.id !== "fphone") {
      if (el.id !== "spayment" && el.id !== "fpayment") {
        el.disabled = false;
      }
    }
  });

  // Submit button ka text wapas original karein
  const isStudent = formEl.id === "studentForm";
  const submitBtn = isStudent ? document.getElementById("studentSubmitBtn") : document.getElementById("farmerSubmitBtn");
  
  if (submitBtn) {
    submitBtn.textContent = isStudent ? "Confirm Student Registration" : "Confirm Farmer Training Seat";
    if (isStudent) {
      if (typeof validateStudentForm === "function") validateStudentForm();
    } else {
      if (typeof validateFarmerForm === "function") validateFarmerForm();
    }
  }
}

// =========================================================
// MISSING HELPER FUNCTIONS FOR BATCH SCHEDULER & TIMER
// =========================================================

function getDurationString(ms) {
  if (isNaN(ms) || ms <= 0) return "0d : 00h : 00m : 00s";
  const totalSecs = Math.floor(ms / 1000);
  const days = Math.floor(totalSecs / (3600 * 24));
  const hours = Math.floor((totalSecs % (3600 * 24)) / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  const secs = totalSecs % 60;
  return `${days}d : ${String(hours).padStart(2, '0')}h : ${String(mins).padStart(2, '0')}m : ${String(secs).padStart(2, '0')}s`;
}

function disableFormRegistration(formEl, btnEl, reasonMsg) {
  if (!formEl) return;
  // Date fields aur user details ke saath baaki saare inputs aur dropdowns ko strictly lock karein
  const inputs = formEl.querySelectorAll("input, select");
  inputs.forEach(el => {
    el.disabled = true;
    if (!el.hasAttribute("readonly")) {
      el.classList.add("step-locked");
    }
  });
  if (btnEl) {
    btnEl.disabled = true;
    btnEl.style.background = "#98a2a8";
    btnEl.textContent = `🔒 ${reasonMsg}`;
  }
}

// =========================================================
// 1. PRODUCT ORDER: STEP PROGRESSION & MISSING FIELD CHECK
// =========================================================

function handleOrderStepProgress() {
  const addressEl = document.getElementById("address");
  const upiEl = document.getElementById("userUpiId");
  const modeEl = document.getElementById("paymentMode");
  const txnEl = document.getElementById("paymentId");
  const btn = document.getElementById("confirmOrderBtn");
  const feedbackEl = document.getElementById("orderUpiFeedback");

  const addressVal = addressEl ? addressEl.value.trim() : "";
  const upiVal = upiEl ? upiEl.value.trim() : "";
  const modeVal = modeEl ? modeEl.value : "";
  const txnVal = txnEl ? txnEl.value.trim() : "";

  if (addressVal.length >= 5) {
    upiEl.disabled = false;
    upiEl.classList.remove("step-locked");
  } else {
    upiEl.disabled = true; upiEl.classList.add("step-locked");
    modeEl.disabled = true; modeEl.classList.add("step-locked");
    txnEl.disabled = true; txnEl.classList.add("step-locked");
    if (btn) btn.disabled = true;
    return;
  }

  // Strict UPI Format Check
  if (isValidUpiFormat(upiVal)) {
    if (feedbackEl) {
      feedbackEl.style.color = "#16a34a";
      feedbackEl.textContent = "✅ Valid UPI ID";
    }
    modeEl.disabled = false;
    modeEl.classList.remove("step-locked");
  } else {
    if (feedbackEl && upiVal.length > 0) {
      feedbackEl.style.color = "#dc2626";
      feedbackEl.textContent = "❌ Sahi UPI ID dalein (e.g. name@ybl)";
    } else if (feedbackEl) {
      feedbackEl.textContent = "";
    }
    modeEl.disabled = true; modeEl.classList.add("step-locked");
    txnEl.disabled = true; txnEl.classList.add("step-locked");
    if (btn) btn.disabled = true;
    return;
  }

  if (modeVal && txnVal.length >= 6) {
    if (btn) btn.disabled = false;
  } else {
    if (btn) btn.disabled = true;
  }
}

// Order submit par agar koi field miss ho to exact message aayega
function getOrderMissingFieldMessage() {
  if (!cart.size) return "Aapka cart selection khali hai! Pehle product add karein.";
  
  const address = document.getElementById("address")?.value.trim() || "";
  if (address.length < 5) return "Step 1 baki hai: Kripya pura Shipping Address dalein (kam se kam 5 characters)!";

  const upi = document.getElementById("userUpiId")?.value.trim() || "";
  if (!upi || !upi.includes("@") || upi.length < 5) return "Step 2 baki hai: Kripya apna valid UPI ID (e.g. name@okhdfcbank) dalein!";

  const mode = document.getElementById("paymentMode")?.value || "";
  if (!mode) return "Step 3 baki hai: Kripya payment karne ke liye Payment App select karein!";

  const txn = document.getElementById("paymentId")?.value.trim() || "";
  if (!txn || txn.length < 6) return "Step 4 baki hai: Payment karne ke baad mila hua Transaction ID / UTR dalein!";

  return null;
}


// =========================================================
// 2. STUDENT INTERNSHIP: STEP PROGRESSION & MISSING FIELD CHECK
// =========================================================

function handleStudentStepProgress() {
  const enrollEl = document.getElementById("senroll");
  const collegeEl = document.getElementById("scollege");
  const courseEl = document.getElementById("scourse");
  const upiEl = document.getElementById("suserUpi");
  const modeEl = document.getElementById("spaymentMode");
  const txnEl = document.getElementById("spayment");
  const btn = document.getElementById("studentSubmitBtn");

  const enrollVal = enrollEl ? enrollEl.value.trim() : "";
  const collegeVal = collegeEl ? collegeEl.value.trim() : "";
  const courseVal = courseEl ? courseEl.value.trim() : "";
  const upiVal = upiEl ? upiEl.value.trim() : "";
  const modeVal = modeEl ? modeEl.value : "";
  const txnVal = txnEl ? txnEl.value.trim() : "";

  // Step 1 -> Step 2
  if (enrollVal.length >= 2) {
    collegeEl.disabled = false;
    collegeEl.classList.remove("step-locked");
  } else {
    [collegeEl, courseEl, upiEl, modeEl, txnEl].forEach(el => {
      if (el) { el.disabled = true; el.classList.add("step-locked"); }
    });
    if (btn) btn.disabled = true;
    return;
  }

  // Step 2 -> Step 3
  if (collegeVal.length >= 3) {
    courseEl.disabled = false;
    courseEl.classList.remove("step-locked");
  } else {
    [courseEl, upiEl, modeEl, txnEl].forEach(el => {
      if (el) { el.disabled = true; el.classList.add("step-locked"); }
    });
    if (btn) btn.disabled = true;
    return;
  }

  // Step 3 -> Step 4
  if (courseVal.length >= 2) {
    upiEl.disabled = false;
    upiEl.classList.remove("step-locked");
  } else {
    [upiEl, modeEl, txnEl].forEach(el => {
      if (el) { el.disabled = true; el.classList.add("step-locked"); }
    });
    if (btn) btn.disabled = true;
    return;
  }

  // Step 4 -> Step 5
  if (upiVal.length >= 5 && upiVal.includes("@")) {
    modeEl.disabled = false;
    modeEl.classList.remove("step-locked");
  } else {
    [modeEl, txnEl].forEach(el => {
      if (el) { el.disabled = true; el.classList.add("step-locked"); }
    });
    if (btn) btn.disabled = true;
    return;
  }

  // Step 6 & Confirm Button
  if (modeVal && txnVal.length >= 6) {
    if (btn) btn.disabled = false;
  } else {
    if (btn) btn.disabled = true;
  }
}

function getStudentMissingFieldMessage() {
  const enroll = document.getElementById("senroll")?.value.trim() || "";
  if (!enroll) return "Step 1 baki hai: Kripya Enrollment / Roll Number dalein!";

  const college = document.getElementById("scollege")?.value.trim() || "";
  if (!college) return "Step 2 baki hai: Kripya College / University ka naam dalein!";

  const course = document.getElementById("scourse")?.value.trim() || "";
  if (!course) return "Step 3 baki hai: Kripya Course / Degree ka naam dalein!";

  const upi = document.getElementById("suserUpi")?.value.trim() || "";
  if (!upi || !upi.includes("@") || upi.length < 5) return "Step 4 baki hai: Kripya valid UPI ID (e.g. name@okaxis) dalein!";

  const mode = document.getElementById("spaymentMode")?.value || "";
  if (!mode) return "Step 5 baki hai: Kripya Payment App select karein!";

  const txn = document.getElementById("spayment")?.value.trim() || "";
  if (!txn || txn.length < 6) return "Step 6 baki hai: Kripya payment ka Transaction ID (UTR) dalein!";

  return null;
}


// =========================================================
// 3. FARMER TRAINING: STEP PROGRESSION & MISSING FIELD CHECK
// =========================================================

function handleFarmerStepProgress() {
  const upiEl = document.getElementById("fuserUpi");
  const modeEl = document.getElementById("fpaymentMode");
  const txnEl = document.getElementById("fpayment");
  const btn = document.getElementById("farmerSubmitBtn");

  const upiVal = upiEl ? upiEl.value.trim() : "";
  const modeVal = modeEl ? modeEl.value : "";
  const txnVal = txnEl ? txnEl.value.trim() : "";

  // Step 1 -> Step 2
  if (upiVal.length >= 5 && upiVal.includes("@")) {
    modeEl.disabled = false;
    modeEl.classList.remove("step-locked");
  } else {
    modeEl.disabled = true;
    modeEl.classList.add("step-locked");
    txnEl.disabled = true;
    txnEl.classList.add("step-locked");
    if (btn) btn.disabled = true;
    return;
  }

  // Step 3 & Confirm Button
  if (modeVal && txnVal.length >= 6) {
    if (btn) btn.disabled = false;
  } else {
    if (btn) btn.disabled = true;
  }
}

function getFarmerMissingFieldMessage() {
  const upi = document.getElementById("fuserUpi")?.value.trim() || "";
  if (!upi || !upi.includes("@") || upi.length < 5) return "Step 1 baki hai: Kripya valid UPI ID (e.g. farmer@upi) dalein!";

  const mode = document.getElementById("fpaymentMode")?.value || "";
  if (!mode) return "Step 2 baki hai: Kripya Payment App select karein!";

  const txn = document.getElementById("fpayment")?.value.trim() || "";
  if (!txn || txn.length < 6) return "Step 3 baki hai: Kripya payment ka Transaction ID (UTR) dalein!";

  return null;
}

function handleDirectBookingWhatsApp() {
  const isStudent = document.getElementById("studentForm")?.classList.contains("active");
  const programType = isStudent ? "Student Internship Program" : "Farmer Workshop Training";
  const currentBatch = isStudent ? activeStudentBatch : activeFarmerBatch;
  const batchId = currentBatch ? currentBatch.id : "N/A";

  const userName = currentUser ? currentUser.name : (document.getElementById(isStudent ? "sname" : "fname")?.value.trim() || "Interested Candidate");
  const userPhone = currentUser ? (currentUser.phone || "N/A") : (document.getElementById(isStudent ? "sphone" : "fphone")?.value.trim() || "N/A");
  const userEmail = currentUser ? currentUser.email : (document.getElementById(isStudent ? "semail" : "femail")?.value.trim() || "N/A");

  const waText = 
`*NEW TRAINING BOOKING REQUEST - PURE GROW FARM*
----------------------------------------
👤 *Candidate Name:* ${userName}
📱 *Mobile Number:* ${userPhone}
✉️ *Email Address:* ${userEmail}
🎓 *Program Interest:* ${programType}
🆔 *Batch ID:* ${batchId}
----------------------------------------
*Hello Admin*, website par registration window closed dikh rahi hai. Mujhe is training program me join/booking karna hai. Kripya mujhe seat ya agle batch ke bare me batayein.`;

  const farmPhone = farmWhatsapp || "919067891039";
  window.open(`https://wa.me/${farmPhone}?text=${encodeURIComponent(waText)}`, '_blank');
}

// =========================================================
// 1. DYNAMIC PRODUCT PRICING & DELIVERY (SUPABASE CLOUD SYNC)
// =========================================================

async function fetchProductPricingFromCloud() {
  if (!_supabase) return;
  try {
    const { data: cloudPrices, error } = await _supabase
      .from('pgf_product_pricing')
      .select('*');

    if (!error && cloudPrices && cloudPrices.length) {
      products = products.map(p => {
        const cloudP = cloudPrices.find(cp => cp.id === p.id);
        if (cloudP) {
          return {
            ...p,
            price: Number(cloudP.price),
            delivery: Number(cloudP.delivery !== undefined ? cloudP.delivery : (p.delivery || 0))
          };
        }
        return p;
      });
      saveProductsToStorage();
      renderProducts();
      if (typeof renderCart === "function") {
        renderCart();
      }
    }
  } catch (err) {
    console.warn("Pricing cloud sync error:", err);
  }
}

// Admin Panel me Har Product ke card render karna
// Admin Panel me Har Product ke card render karna (Green & Bulk excluded)
function renderAdminProductPricingCards() {
  const container = document.getElementById("adminPricingCardsContainer");
  if (!container) return;

  // 🛑 Fresh Green (id: 1) aur Bulk (id: 6 ya bulk: true) ko filter karke hata diya gaya hai
  const editableProducts = products.filter(p => p.id !== 1 && p.id !== 7 && p.id !== 6 && !p.bulk && p.type !== 'green' && p.type !== 'pink_green');

  container.innerHTML = editableProducts.map(p => `
    <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:12px; padding:16px; box-shadow:0 2px 6px rgba(0,0,0,0.03);">
      <div style="display:flex; align-items:center; gap:12px; margin-bottom:12px;">
        <img src="${p.image}" alt="${p.name}" style="width:50px; height:50px; object-fit:cover; border-radius:8px; border:1px solid #e2e8f0;">
        <div>
          <strong style="font-size:14px; color:#0f172a;">${p.name}</strong><br>
          <small class="muted">Unit: <strong>${p.unit}</strong> | Type: ${p.type || 'standard'}</small>
        </div>
      </div>

      <form onsubmit="handleSaveProductPrice(event, ${p.id})" style="display:grid; gap:8px;">
        <label style="font-size:12px; font-weight:bold; color:#334155;">
          Product Unit Price (₹) [Old: ₹${p.price}]:
          <input type="number" id="admPriceInput_${p.id}" value="${p.price}" min="0" required style="padding:6px; font-weight:bold;">
        </label>

        <label style="font-size:12px; font-weight:bold; color:#334155;">
          Delivery Charge (₹) [0 for Free Delivery]:
          <input type="number" id="admDeliveryInput_${p.id}" value="${p.delivery || 0}" min="0" required style="padding:6px; font-weight:bold;">
        </label>

        <button type="submit" style="background:#15803d; font-size:12px; padding:8px; margin-top:4px;">
          💾 Save & Overwrite Price
        </button>
      </form>
    </div>
  `).join("");
}

// Price & Delivery Change (Old Data Delete / Overwrite to Supabase)
async function handleSaveProductPrice(e, prodId) {
  e.preventDefault();
  const priceVal = parseFloat(document.getElementById(`admPriceInput_${prodId}`).value);
  const deliveryVal = parseFloat(document.getElementById(`admDeliveryInput_${prodId}`).value) || 0;

  const targetProd = products.find(p => p.id === prodId);
  if (!targetProd) return;

  showPgfLoader("Overwriting product price in database...");

  // Supabase me Upsert (Delete old price by ID & store new values)
  const payload = {
    id: prodId,
    name: targetProd.name,
    type: targetProd.type || "",
    price: priceVal,
    delivery: deliveryVal,
    unit: targetProd.unit,
    updated_at: new Date().toISOString()
  };

  const { error } = await _supabase
    .from('pgf_product_pricing')
    .upsert([payload], { onConflict: 'id' });

  hidePgfLoader();

  if (error) {
    alert("❌ Error updating price: " + error.message);
    return;
  }

  targetProd.price = priceVal;
  targetProd.delivery = deliveryVal;
  saveProductsToStorage();
  renderProducts();
  renderAdminProductPricingCards();

  alert(`✅ Success: ${targetProd.name} ki nayi price ₹${priceVal} aur delivery charge ₹${deliveryVal} save ho chuki hai! Purana price delete/overwrite ho gaya.`);
}

// Detail page se direct add cart hook
document.addEventListener("DOMContentLoaded", function() {
  fetchProductPricingFromCloud();
  const pendingCart = JSON.parse(localStorage.getItem('pgf_pending_cart_add') || '[]');
  if (pendingCart.length) {
    pendingCart.forEach(item => {
      for (let i = 0; i < item.qty; i++) {
        addToCart(item.id);
      }
    });
    localStorage.removeItem('pgf_pending_cart_add');
  }
});

document.addEventListener("DOMContentLoaded", async function() {
  if (typeof fetchProductPricingFromCloud === "function") {
    await fetchProductPricingFromCloud();
  }
  
  const pendingCart = JSON.parse(localStorage.getItem('pgf_pending_cart_add') || '[]');
  if (pendingCart.length) {
    pendingCart.forEach(item => {
      for (let i = 0; i < item.qty; i++) {
        if (typeof addToCart === "function") {
          addToCart(item.id);
        }
      }
    });
    localStorage.removeItem('pgf_pending_cart_add');
  }

  // Direct buy hone par order form par scroll karein
  const isDirectCheckout = localStorage.getItem('pgf_direct_checkout_trigger');
  if (isDirectCheckout === 'true') {
    localStorage.removeItem('pgf_direct_checkout_trigger');
    setTimeout(() => {
      const target = document.getElementById("orderForm") || document.getElementById("cartBasketSidebar");
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        target.style.boxShadow = "0 0 20px rgba(2, 132, 199, 0.6)";
        setTimeout(() => { target.style.boxShadow = ""; }, 2000);
      }
    }, 400);
  }
});

// =========================================================
// DIRECT BASKET ISOLATION & EXIT HANDLERS
// =========================================================

function exitOnlyBasketMode() {
  localStorage.removeItem('pgf_only_basket_mode');
  
  // Back to normal layout
  const shopLayout = document.querySelector('.shop-layout');
  const productsListSec = document.getElementById("productsList");
  const cartBasket = document.getElementById("cartBasketSidebar");
  const backBar = document.getElementById("basketOnlyBackBar");

  if (backBar) backBar.remove();

  if (shopLayout) {
    shopLayout.style.display = "";
    shopLayout.style.maxWidth = "";
    shopLayout.style.margin = "";
  }
  if (productsListSec) productsListSec.style.display = "";
  if (cartBasket) cartBasket.style.width = "";

  // Saare main sections wapas show karein
  document.querySelectorAll(".hero, .about, .gallery, .visit-section, #inquirySection, footer").forEach(sec => {
    sec.style.display = "";
  });

  const prodHeading = document.querySelector("#products .section-row");
  if (prodHeading) prodHeading.style.display = "";

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function applyOnlyBasketView() {
  // 1. Hero, About, Gallery, Visit, Inquiry aur Footer sab hide karein
  document.querySelectorAll(".hero, .about, #gallery, .gallery, .visit-section, #inquirySection, footer").forEach(sec => {
    if (sec) sec.style.display = "none";
  });

  // 2. Products section ka title, search bar aur product cards hide karein
  const prodHeading = document.querySelector("#products .section-row");
  if (prodHeading) prodHeading.style.display = "none";

  const productsListSec = document.getElementById("productsList");
  if (productsListSec) productsListSec.style.display = "none";

  // 3. Shop layout ko center full width basket me convert karein
  const shopLayout = document.querySelector('.shop-layout');
  const cartBasket = document.getElementById("cartBasketSidebar");

  if (shopLayout) {
    shopLayout.style.display = "block";
    shopLayout.style.maxWidth = "680px";
    shopLayout.style.margin = "20px auto 50px auto";
  }

  if (cartBasket) {
    cartBasket.style.width = "100%";
    cartBasket.style.position = "static";
    cartBasket.style.boxShadow = "0 8px 30px rgba(0, 0, 0, 0.08)";
    cartBasket.style.border = "1.5px solid var(--accent)";
  }

  // 4. Exit/Back button bar add karein
  if (!document.getElementById("basketOnlyBackBar")) {
    const backBar = document.createElement("div");
    backBar.id = "basketOnlyBackBar";
    backBar.style.cssText = "display: flex; justify-content: space-between; align-items: center; background: #f0fdf4; border: 1px solid #bbf7d0; padding: 12px 18px; border-radius: 12px; margin-bottom: 16px;";
    backBar.innerHTML = `
      <div>
        <strong style="color: #166534; font-size: 15px;">🛒 Direct Checkout Mode</strong>
        <div style="font-size: 12px; color: #15803d;">Apna item review karein aur niche order complete karein.</div>
      </div>
      <button type="button" class="btn" style="background: #dc2626; font-size: 13px; padding: 8px 16px;" onclick="exitOnlyBasketMode()">
        🚪 Exit to Full Website
      </button>
    `;
    if (cartBasket) {
      cartBasket.parentNode.insertBefore(backBar, cartBasket);
    }
  }

  setTimeout(() => {
    if (cartBasket) {
      cartBasket.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, 200);
}

// Page Load Event: Cart items add + Basket-only view trigger
document.addEventListener("DOMContentLoaded", async function() {
  if (typeof fetchProductPricingFromCloud === "function") {
    await fetchProductPricingFromCloud();
  }
  
  // 1. Pending Product Cart me dalein
  const pendingCart = JSON.parse(localStorage.getItem('pgf_pending_cart_add') || '[]');
  if (pendingCart.length) {
    pendingCart.forEach(item => {
      for (let i = 0; i < item.qty; i++) {
        if (typeof addToCart === "function") {
          addToCart(item.id);
        }
      }
    });
    localStorage.removeItem('pgf_pending_cart_add');
  }

  // 2. Agar "Buy on Main Store" se aaya ho toh sirf Basket show karein
  const isOnlyBasket = localStorage.getItem('pgf_only_basket_mode');
  if (isOnlyBasket === 'true') {
    applyOnlyBasketView();
  }
});

// Product section par smooth scroll karne ke liye
window.addEventListener("DOMContentLoaded", () => {
  if (window.location.hash === "#products") {
    const prodSec = document.getElementById("products");
    if (prodSec) {
      setTimeout(() => {
        prodSec.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 300);
    }
  }
});

// =========================================================
// STRICT A4 LETTERPAD & SIGNATURE PLACEMENT LOGIC
// =========================================================

const MAX_A4_CHARS = 1700;

function initPdfLetterpad() {
  const dateInput = document.getElementById("pdfInputDate");
  if (dateInput && !dateInput.value) {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    dateInput.value = `${today.getFullYear()}-${month}-${day}`;
  }
  syncPdfText();
}

// Exact 24 Lines Calculation & Enforcement
function syncPdfText() {
  const dateVal = document.getElementById("pdfInputDate")?.value;
  const contentInput = document.getElementById("pdfInputContent");
  let contentVal = contentInput ? contentInput.value : "";

  const dispDate = document.getElementById("pdfLiveDate");
  const dispBody = document.getElementById("pdfLiveBody");
  const badge = document.getElementById("a4CapacityBadge");

  if (dispDate) {
    dispDate.textContent = dateVal ? `Date: ${new Date(dateVal).toLocaleDateString('en-IN')}` : "";
  }

  // Calculate actual lines (considering Enters and auto-wrapped long sentences)
  function calculateTotalLines(text) {
    if (!text) return 0;
    const rawParagraphs = text.split("\n");
    let totalLines = 0;
    const charsPerLine = 75; // Average characters in 1 printed A4 line
    
    rawParagraphs.forEach(p => {
      if (p.length === 0) {
        totalLines += 1; // Empty newline count
      } else {
        totalLines += Math.ceil(p.length / charsPerLine);
      }
    });
    return totalLines;
  }

  let totalLines = calculateTotalLines(contentVal);

  // If user exceeds 24 lines, prevent additional typing
  if (totalLines > 24) {
    alert("⚠️ Letter pad ma fakt 24 lines sudhi j lakhay chhe! 24 thi vadhare lines allow nathi.");
    
    // Trim text back until lines are <= 24
    while (calculateTotalLines(contentVal) > 24 && contentVal.length > 0) {
      contentVal = contentVal.slice(0, -1);
    }
    contentInput.value = contentVal;
    totalLines = calculateTotalLines(contentVal);
  }

  // Update capacity badge display
  if (badge) {
    badge.textContent = `Lines: ${totalLines} / 24 Lines`;
    if (totalLines >= 22) {
      badge.style.color = "#dc2626";
      badge.style.background = "#fef2f2";
      badge.style.borderColor = "#fca5a5";
    } else {
      badge.style.color = "#16a34a";
      badge.style.background = "#f0fdf4";
      badge.style.borderColor = "#bbf7d0";
    }
  }

  if (dispBody) {
    dispBody.textContent = contentVal.trim() !== "" ? contentVal : "Yahan apna text likhein...";
  }
}

function printDirectPdfLetter() {
  const basePath = window.location.origin + window.location.pathname.substring(0, window.location.pathname.lastIndexOf('/') + 1);
  const pdfFrame = document.getElementById("printablePdfDocument");
  if (!pdfFrame) return;

  const clone = pdfFrame.cloneNode(true);
  
  // Set absolute URLs for printing
  const bgImg = clone.querySelector("#letterpadBgImg");
  if (bgImg) bgImg.src = basePath + "mushroom/PGF latter pad.jpg";

  const sohamImg = clone.querySelector("#sohamSignImg");
  if (sohamImg) sohamImg.src = basePath + "mushroom/soham sign1.png";

  const jeetImg = clone.querySelector("#jeetSignImg");
  if (jeetImg) jeetImg.src = basePath + "mushroom/jeet sign1.png";

  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Pure Grow Farm - Official Letter</title>
      <style>
        @page { 
          size: A4 portrait; 
          margin: 0; 
        }
        html, body {
          width: 210mm;
          height: 297mm;
          margin: 0 !important;
          padding: 0 !important;
          overflow: hidden !important;
          background: #fff;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .interactive-pdf-page {
          position: relative !important;
          width: 210mm !important;
          height: 297mm !important;
          max-width: 210mm !important;
          max-height: 297mm !important;
          overflow: hidden !important;
          box-shadow: none !important;
          margin: 0 !important;
        }
        .pdf-bg-sheet {
          position: absolute !important;
          top: 0 !important;
          left: 0 !important;
          width: 210mm !important;
          height: 297mm !important;
          object-fit: fill !important;
          z-index: 1 !important;
        }
        .pdf-write-canvas {
          position: relative !important;
          z-index: 2 !important;
          width: 210mm !important;
          height: 297mm !important;
          padding: 52mm 16mm 48mm 16mm !important;
          box-sizing: border-box !important;
          display: flex !important;
          flex-direction: column !important;
          overflow: hidden !important;
        }
        .pdf-canvas-date {
          text-align: right !important;
          font-family: Arial, sans-serif !important;
          font-size: 13.5px !important;
          font-weight: bold !important;
          color: #111 !important;
          margin-bottom: 12px !important;
        }
        .pdf-canvas-text {
          font-family: Arial, Helvetica, sans-serif !important;
          font-size: 14.5px !important;
          line-height: 1.75 !important;
          color: #0f172a !important;
          white-space: pre-wrap !important;
          text-align: justify !important;
          overflow: hidden !important;
        }
        .pdf-signatures-overlay {
  position: absolute !important;
  bottom: 40.8mm !important;
  left: 0 !important;
  width: 210mm !important;
  display: flex !important;
  justify-content: space-between !important;
  padding: 0 13mm !important;
  box-sizing: border-box !important;
  z-index: 3 !important;
}
        .pdf-sign-box-left, .pdf-sign-box-right {
          width: 62mm !important;
          height: 20mm !important;
          display: flex !important;
          align-items: flex-end !important; /* center ki jagah flex-end */
          justify-content: center !important;
        }
        .pdf-sign-box-left img, .pdf-sign-box-right img {
          max-width: 52mm !important;
          max-height: 20mm !important;
          object-fit: contain !important;
          mix-blend-mode: multiply !important;
        }
      </style>
    </head>
    <body>
      ${clone.outerHTML}
      <script>
        window.onload = function() {
          setTimeout(function() { 
            window.print(); 
          }, 350);
        };
      <\/script>
    </body>
    </html>
  `);
  printWindow.document.close();
}

document.addEventListener("DOMContentLoaded", () => {
  initPdfLetterpad();
});

// Live Date & Time Clock for Admin Navigation Bar
// Live Day, Date & Time Clock for Admin Navigation Bar
function updateAdminLiveClock() {
  const clockEl = document.getElementById("adminLiveDateTimeDisplay");
  if (!clockEl) return;

  const now = new Date();
  const dayStr = now.toLocaleDateString('en-IN', {
    weekday: 'long' // Agar short me (e.g. Thu) chahiye toh 'short' likhein
  });
  const dateStr = now.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const timeStr = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  }).toUpperCase();

  clockEl.textContent = `📅 ${dayStr}, ${dateStr} | ⏰ ${timeStr}`;
}

// Page load hote hi clock start karein aur har 1 second me update karein
document.addEventListener("DOMContentLoaded", () => {
  updateAdminLiveClock();
  setInterval(updateAdminLiveClock, 1000);
});