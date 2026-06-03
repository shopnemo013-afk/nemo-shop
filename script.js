/* ========== دوال ومنطق NEMO SHOP ========== */

// ---------- الترجمة ----------
function updateTranslation() {
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (i18n[currentLang] && i18n[currentLang][key]) {
            el.innerHTML = i18n[currentLang][key];
        }
    });
    const chatInput = document.getElementById('pageChatInput');
    if (chatInput) chatInput.placeholder = i18n[currentLang].placeholderChat;
}

// ---------- إشعارات التوست المنبثقة ----------
function showToast(message, icon = 'fa-circle-check', duration = 4000) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast-item';
    toast.innerHTML = `
        <i class="fa-solid ${icon} toast-icon text-brandPurple"></i>
        <span class="flex-1">${message}</span>
        <i class="fa-solid fa-xmark toast-close" onclick="this.parentElement.classList.add('removing'); setTimeout(()=>this.parentElement.remove(),300)"></i>
    `;
    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// ---------- نظام الإشعارات المخزنة ----------
function addNotification(username, messageKey, type = 'order') {
    const db = JSON.parse(localStorage.getItem('NEMO_NOTIFICATIONS_DB'));
    if (!db[username]) db[username] = [];
    db[username].push({
        id: Date.now(),
        type: type,
        messageKey: messageKey,
        timestamp: new Date().toLocaleString('ar-EG'),
        read: false
    });
    localStorage.setItem('NEMO_NOTIFICATIONS_DB', JSON.stringify(db));
}

function getUnreadNotificationsCount(username) {
    if (!username) return 0;
    const db = JSON.parse(localStorage.getItem('NEMO_NOTIFICATIONS_DB'));
    if (!db[username]) return 0;
    return db[username].filter(n => !n.read).length;
}

function markAllNotificationsAsRead(username) {
    const db = JSON.parse(localStorage.getItem('NEMO_NOTIFICATIONS_DB'));
    if (db[username]) {
        db[username].forEach(n => n.read = true);
        localStorage.setItem('NEMO_NOTIFICATIONS_DB', JSON.stringify(db));
    }
}

function renderNotificationsDropdown() {
    if (!activeUser) return;
    const db = JSON.parse(localStorage.getItem('NEMO_NOTIFICATIONS_DB'));
    const userNotifs = (db[activeUser.username] || []).slice().reverse();
    const dropdown = document.getElementById('notificationsDropdown');
    if (!dropdown) return;
    const trans = i18n[currentLang];

    if (userNotifs.length === 0) {
        dropdown.innerHTML = `<div class="notif-empty">🔔 ${trans.noNotifications}</div>`;
    } else {
        dropdown.innerHTML = userNotifs.map(n => {
            const msg = trans[n.messageKey] || n.messageKey;
            return `<div class="notif-item ${n.read ? '' : 'unread'}" onclick="markAllNotificationsAsRead('${activeUser.username}'); updateNotificationsBadge(); this.parentElement.remove();">
                <span>${msg}</span>
                <div style="font-size:10px;color:#9ca3af;margin-top:2px;">${n.timestamp}</div>
            </div>`;
        }).join('');
    }
}

function updateNotificationsBadge() {
    const badge = document.getElementById('notifBadge');
    const count = activeUser ? getUnreadNotificationsCount(activeUser.username) : 0;
    if (!badge) return;
    if (count > 0) {
        badge.innerText = count > 99 ? '99+' : count;
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }
}

function toggleNotificationsDropdown() {
    const dropdown = document.getElementById('notificationsDropdown');
    if (!dropdown) return;
    dropdown.classList.toggle('hidden');
    if (!dropdown.classList.contains('hidden')) {
        renderNotificationsDropdown();
    }
}

document.addEventListener('click', function(e) {
    const dropdown = document.getElementById('notificationsDropdown');
    const bellBtn = document.getElementById('notifBellBtn');
    if (dropdown && !dropdown.classList.contains('hidden') && !dropdown.contains(e.target) && !bellBtn.contains(e.target)) {
        dropdown.classList.add('hidden');
    }
});

// ---------- التنبيهات العامة ----------
function showAppAlert(title, message, isSuccess = true) {
    document.getElementById('alertTitle').innerText = title;
    document.getElementById('alertMessage').innerHTML = message;
    document.getElementById('alertIcon').innerHTML = isSuccess
        ? '<i class="fa-solid fa-circle-check text-green-500"></i>'
        : '<i class="fa-solid fa-circle-exclamation text-red-500"></i>';
    document.getElementById('customAlert').classList.remove('hidden');
}
function closeCustomAlert() {
    document.getElementById('customAlert').classList.add('hidden');
}

function showConfirm(title, message, onConfirm) {
    _confirmCallback = onConfirm;
    const modal = document.getElementById('orderModal');
    const content = document.getElementById('modalContent');
    modal.classList.remove('hidden');
    content.innerHTML = `
        <div class="text-center space-y-3 text-xs">
            <div class="text-amber-500 text-3xl"><i class="fa-solid fa-circle-question"></i></div>
            <h4 class="font-black text-gray-900 dark:text-white text-sm">${title}</h4>
            <p class="text-gray-600 dark:text-gray-300">${message}</p>
            <div class="grid grid-cols-2 gap-2 pt-1">
                <button onclick="_confirmCallback && _confirmCallback(); closeOrderModal();" class="bg-red-600 text-white font-bold py-2.5 rounded-xl hover:bg-red-700 transition">نعم، تأكيد</button>
                <button onclick="closeOrderModal()" class="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-white font-bold py-2.5 rounded-xl transition">إلغاء</button>
            </div>
        </div>`;
}

function triggerAuthPopup(mode = 'login') {
    authMode = mode;
    document.getElementById('authPopup').classList.remove('hidden');
    updateAuthPopupUI();
}
function closeAuthPopup() { document.getElementById('authPopup').classList.add('hidden'); }
function closeOrderModal() { document.getElementById('orderModal').classList.add('hidden'); }
function switchAuthMode() {
    authMode = (authMode === 'login') ? 'register' : 'login';
    updateAuthPopupUI();
}

function updateAuthPopupUI() {
    const title = document.getElementById('authPopupTitle');
    const btn = document.getElementById('authMainSubmitBtn');
    const toggle = document.getElementById('toggleAuthModeBtn');
    if (authMode === 'login') {
        title.innerText = currentLang === 'ar' ? "تسجيل الدخول للمتجر" : "Login to Store";
        btn.innerText = currentLang === 'ar' ? "دخول وثيق" : "Secure Login";
        toggle.innerText = currentLang === 'ar' ? "ليس لديك حساب؟ إنشاء حساب جديد" : "Don't have an account? Create new account";
    } else {
        title.innerText = currentLang === 'ar' ? "إنشاء حساب جديد بالكامل" : "Create Brand New Account";
        btn.innerText = currentLang === 'ar' ? "تسجيل الحساب وتفعيله" : "Register & Activate Account";
        toggle.innerText = currentLang === 'ar' ? "تمتلك حساباً بالفعل؟ سجل دخولك" : "Already have an account? Login";
    }
}

// ---------- المصادقة وتسجيل الدخول ----------
function handleAuthSubmit() {
    const userInp = document.getElementById('authUsername').value.trim();
    const passInp = document.getElementById('authPassword').value;
    const trans = i18n[currentLang];

    if (!userInp || !passInp) {
        showAppAlert(
            currentLang === 'ar' ? "بيانات ناقصة" : "Missing Data",
            currentLang === 'ar' ? "يرجى تعبئة حقول اسم المستخدم وكلمة السر." : "Please fill username and password fields.",
            false
        );
        return;
    }

    if (userInp === 'nemox123' && passInp === 'Sasuke123@') {
        activeUser = { username: 'nemox123', name: 'المدير نيمو', isAdmin: true, balance: 0 };
        localStorage.setItem('NEMO_ACTIVE_SESSION', JSON.stringify(activeUser));
        closeAuthPopup();
        updateApplicationAuthUI();
        showAppAlert(
            currentLang === 'ar' ? "ترحيب برتبة الإدارة" : "Admin Welcome",
            currentLang === 'ar' ? "أهلاً بك يا آدمن نيمو، تم فتح لوحة التحكم بنجاح." : "Welcome Admin Nemo."
        );
        return;
    }

    const subAdmins = JSON.parse(localStorage.getItem('NEMO_SUB_ADMINS_DB')) || [];
    const matchedSubAdmin = subAdmins.find(sa => sa.username === userInp && sa.password === passInp);
    if (matchedSubAdmin) {
        activeUser = {
            username: matchedSubAdmin.username,
            name: 'أدمن فرعي: ' + matchedSubAdmin.username,
            isAdmin: false,
            isSubAdmin: true,
            perms: matchedSubAdmin.perms,
            balance: 0
        };
        localStorage.setItem('NEMO_ACTIVE_SESSION', JSON.stringify(activeUser));
        closeAuthPopup();
        updateApplicationAuthUI();
        showAppAlert("مرحباً", `تم تسجيل دخول الأدمن الفرعي [ ${matchedSubAdmin.username} ] بنجاح.`);
        return;
    }

    let usersDB = JSON.parse(localStorage.getItem('NEMO_USERS_DB'));

    if (authMode === 'register') {
        if (usersDB.some(u => u.username.toLowerCase() === userInp.toLowerCase()) || userInp === 'nemox123') {
            showAppAlert(
                currentLang === 'ar' ? "اسم مستخدم مكرر" : "Username Taken",
                currentLang === 'ar' ? "اسم المستخدم هذا مأخوذ من قبل مستخدم آخر." : "Username already taken.",
                false
            );
            return;
        }
        const newUser = {
            username: userInp,
            password: passInp,
            name: userInp.toUpperCase(),
            email: '',
            phone: '',
            balance: 0,
            theme: 'light',
            lang: currentLang
        };
        usersDB.push(newUser);
        localStorage.setItem('NEMO_USERS_DB', JSON.stringify(usersDB));
        activeUser = newUser;
        localStorage.setItem('NEMO_ACTIVE_SESSION', JSON.stringify(activeUser));
        closeAuthPopup();
        updateApplicationAuthUI();
        showAppAlert(
            currentLang === 'ar' ? "تم إنشاء الحساب" : "Account Created",
            currentLang === 'ar' ? "مبارك لك! تم إنشاء حسابك بنجاح." : "Account registered successfully."
        );
    } else {
        const foundUser = usersDB.find(
            u => u.username.toLowerCase() === userInp.toLowerCase() && u.password === passInp
        );
        if (!foundUser) {
            showAppAlert(
                currentLang === 'ar' ? "فشل التوثيق" : "Authentication Failed",
                currentLang === 'ar' ? "اسم المستخدم أو كلمة المرور غير صحيحة." : "Invalid details.",
                false
            );
            return;
        }
        activeUser = foundUser;
        localStorage.setItem('NEMO_ACTIVE_SESSION', JSON.stringify(activeUser));
        closeAuthPopup();
        updateApplicationAuthUI();
        applyUserPreferences();
        checkPendingNotifications();
        showAppAlert(
            currentLang === 'ar' ? "نجاح الدخول" : "Login Successful",
            `مرحباً بعودتك يا ${activeUser.name}.`
        );
    }
}

function checkPendingNotifications() {
    if (!activeUser) return;
    const db = JSON.parse(localStorage.getItem('NEMO_NOTIFICATIONS_DB'));
    const userNotifs = (db[activeUser.username] || []).filter(n => !n.read);
    const trans = i18n[currentLang];
    userNotifs.slice(0, 3).forEach(n => {
        const msg = trans[n.messageKey] || n.messageKey;
        showToast(msg, 'fa-bell', 5000);
    });
    if (userNotifs.length > 0) {
        markAllNotificationsAsRead(activeUser.username);
        updateNotificationsBadge();
    }
}

// ---------- التفضيلات ----------
function changeThemeOption(theme) {
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    if (activeUser && !activeUser.isAdmin) {
        activeUser.theme = theme;
        saveUserToDBAsync();
    }
}

function changeLanguageOption(lang) {
    currentLang = lang;
    if (lang === 'en') {
        document.documentElement.dir = 'ltr';
        document.documentElement.lang = 'en';
    } else {
        document.documentElement.dir = 'rtl';
        document.documentElement.lang = 'ar';
    }
    if (activeUser && !activeUser.isAdmin) {
        activeUser.lang = lang;
        saveUserToDBAsync();
    }
    updateTranslation();
    if (currentCategory) {
        switchCategory(currentCategory); // إعادة عرض المحتوى باللغة الجديدة
    }
}

function saveUserToDBAsync() {
    let usersDB = JSON.parse(localStorage.getItem('NEMO_USERS_DB'));
    let idx = usersDB.findIndex(u => u.username === activeUser.username);
    if (idx !== -1) {
        usersDB[idx] = activeUser;
        localStorage.setItem('NEMO_USERS_DB', JSON.stringify(usersDB));
    }
}

function applyUserPreferences() {
    if (activeUser) {
        if (activeUser.theme === 'dark') {
            document.documentElement.classList.add('dark');
            if (document.getElementById('settingsThemeSelect'))
                document.getElementById('settingsThemeSelect').value = 'dark';
        }
        if (activeUser.lang === 'en') {
            currentLang = 'en';
            document.documentElement.dir = 'ltr';
            if (document.getElementById('settingsLangSelect'))
                document.getElementById('settingsLangSelect').value = 'en';
        }
        if (document.getElementById('settingsEmail'))
            document.getElementById('settingsEmail').value = activeUser.email || '';
        if (document.getElementById('settingsPhone'))
            document.getElementById('settingsPhone').value = activeUser.phone || '';
        updateTranslation();
    }
}

function checkPasswordStrength(val) {
    const meter = document.getElementById('passStrengthMeter');
    if (!val) {
        meter.innerText = "قوة كلمة المرور: لم يتم الإدخال";
        meter.className = "mt-1.5 font-bold text-[10px] text-gray-400";
        return;
    }
    if (val.length < 6) {
        meter.innerText = "🔴 ضعيفة جداً";
        meter.className = "mt-1.5 font-bold text-[10px] text-red-500";
    } else {
        meter.innerText = "🟢 قوية وآمنة تماماً";
        meter.className = "mt-1.5 font-bold text-[10px] text-green-600";
    }
}

// ---------- تحديث الأسعار ----------
function updateGlobalPrices() {
    const prices = {
        auto_100: parseFloat(document.getElementById('price_auto_100').value) || 4400,
        auto_200: parseFloat(document.getElementById('price_auto_200').value) || 8800,
        auto_500: parseFloat(document.getElementById('price_auto_500').value) || 21000
    };
    localStorage.setItem('NEMO_PRICES', JSON.stringify(prices));
    showAppAlert("تحديث الأسعار", "تم تعديل الأسعار بنجاح.");
    if (currentCategory === 'auto' || currentCategory === 'manual') {
        renderMainProducts();
    }
}

// ---------- عرض المنتجات (للاستخدام الداخلي عند الحاجة) ----------
function renderMainProducts() {
    const prices = JSON.parse(localStorage.getItem('NEMO_PRICES'));
    const trans = i18n[currentLang];

    document.getElementById('sectionAuto').innerHTML = `
        <div class="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-2xl p-5 text-center flex flex-col justify-between items-center shadow-sm">
            <div class="w-12 h-12 bg-purple-50 dark:bg-gray-700 rounded-full flex items-center justify-center text-brandPurple text-xl mb-2"><i class="fa-solid fa-gem"></i></div>
            <h3 class="font-bold text-sm text-gray-900 dark:text-white">100 ${trans.gemUnit}</h3>
            <span class="text-base font-black text-brandPurple mb-4">${prices.auto_100.toLocaleString()} ${trans.currency}</span>
            <button onclick="openOrderModal('auto', 100, ${prices.auto_100})" class="w-full bg-brandPurple text-white font-bold py-2.5 rounded-xl text-xs hover:bg-brandPurpleHover transition">${trans.autoChargeBtn}</button>
        </div>
        <div class="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-2xl p-5 text-center flex flex-col justify-between items-center shadow-sm">
            <div class="w-12 h-12 bg-purple-50 dark:bg-gray-700 rounded-full flex items-center justify-center text-brandPurple text-xl mb-2"><i class="fa-solid fa-gem"></i></div>
            <h3 class="font-bold text-sm text-gray-900 dark:text-white">200 ${trans.gemUnit}</h3>
            <span class="text-base font-black text-brandPurple mb-4">${prices.auto_200.toLocaleString()} ${trans.currency}</span>
            <button onclick="openOrderModal('auto', 200, ${prices.auto_200})" class="w-full bg-brandPurple text-white font-bold py-2.5 rounded-xl text-xs hover:bg-brandPurpleHover transition">${trans.autoChargeBtn}</button>
        </div>
        <div class="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-2xl p-5 text-center flex flex-col justify-between items-center shadow-sm">
            <div class="w-12 h-12 bg-purple-50 dark:bg-gray-700 rounded-full flex items-center justify-center text-brandPurple text-xl mb-2"><i class="fa-solid fa-gem"></i></div>
            <h3 class="font-bold text-sm text-gray-900 dark:text-white">500 ${trans.gemUnit}</h3>
            <span class="text-base font-black text-brandPurple mb-4">${prices.auto_500.toLocaleString()} ${trans.currency}</span>
            <button onclick="openOrderModal('auto', 500, ${prices.auto_500})" class="w-full bg-brandPurple text-white font-bold py-2.5 rounded-xl text-xs hover:bg-brandPurpleHover transition">${trans.autoChargeBtn}</button>
        </div>
    `;

    document.getElementById('sectionManual').innerHTML = `
        <div class="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-2xl p-5 text-center flex flex-col justify-between items-center shadow-sm">
            <div class="w-12 h-12 bg-gray-50 dark:bg-gray-700 rounded-full flex items-center justify-center text-gray-700 dark:text-gray-200 text-xl mb-2"><i class="fa-solid fa-ticket"></i></div>
            <h3 class="font-bold text-sm text-gray-900 dark:text-white">${trans.codeUnit} 100 ${trans.gemUnit}</h3>
            <span class="text-base font-black text-brandPurple mb-4">${prices.auto_100.toLocaleString()} ${trans.currency}</span>
            <button onclick="openOrderModal('manual', 100, ${prices.auto_100})" class="w-full bg-brandPurple text-white font-bold py-2.5 rounded-xl text-xs hover:bg-brandPurpleHover transition">${trans.buyCodeBtn}</button>
        </div>
        <div class="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-2xl p-5 text-center flex flex-col justify-between items-center shadow-sm">
            <div class="w-12 h-12 bg-gray-50 dark:bg-gray-700 rounded-full flex items-center justify-center text-gray-700 dark:text-gray-200 text-xl mb-2"><i class="fa-solid fa-ticket"></i></div>
            <h3 class="font-bold text-sm text-gray-900 dark:text-white">${trans.codeUnit} 200 ${trans.gemUnit}</h3>
            <span class="text-base font-black text-brandPurple mb-4">${prices.auto_200.toLocaleString()} ${trans.currency}</span>
            <button onclick="openOrderModal('manual', 200, ${prices.auto_200})" class="w-full bg-brandPurple text-white font-bold py-2.5 rounded-xl text-xs hover:bg-brandPurpleHover transition">${trans.buyCodeBtn}</button>
        </div>
        <div class="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-2xl p-5 text-center flex flex-col justify-between items-center shadow-sm">
            <div class="w-12 h-12 bg-gray-50 dark:bg-gray-700 rounded-full flex items-center justify-center text-gray-700 dark:text-gray-200 text-xl mb-2"><i class="fa-solid fa-ticket"></i></div>
            <h3 class="font-bold text-sm text-gray-900 dark:text-white">${trans.codeUnit} 500 ${trans.gemUnit}</h3>
            <span class="text-base font-black text-brandPurple mb-4">${prices.auto_500.toLocaleString()} ${trans.currency}</span>
            <button onclick="openOrderModal('manual', 500, ${prices.auto_500})" class="w-full bg-brandPurple text-white font-bold py-2.5 rounded-xl text-xs hover:bg-brandPurpleHover transition">${trans.buyCodeBtn}</button>
        </div>
    `;
}

// ---------- فحص الإشعارات الحمراء للدعم ----------
function checkRedUpdateDotsVisibility() {
    if (!activeUser || activeUser.isAdmin) {
        document.getElementById('sidebarSupportDot').classList.add('hidden');
        document.getElementById('headerSupportDot').classList.add('hidden');
        return;
    }
    const ticketsDB = JSON.parse(localStorage.getItem('NEMO_TICKETS_DB'));
    const myTicket = ticketsDB[activeUser.username];
    if (myTicket && myTicket.messages && myTicket.messages.length > 0) {
        const lastMsg = myTicket.messages[myTicket.messages.length - 1];
        if (lastMsg.sender === 'admin') {
            document.getElementById('sidebarSupportDot').classList.remove('hidden');
            document.getElementById('headerSupportDot').classList.remove('hidden');
            return;
        }
    }
    document.getElementById('sidebarSupportDot').classList.add('hidden');
    document.getElementById('headerSupportDot').classList.add('hidden');
}

// ---------- تحديث واجهة المستخدم ----------
function updateApplicationAuthUI() {
    const topAuthBtn = document.getElementById('topAuthBtn');
    const adminBadge = document.getElementById('adminBadge');
    const adminPanelSection = document.getElementById('adminPanelSection');
    const sidebarUserInfo = document.getElementById('sidebarUserInfo');
    const logoutContainer = document.getElementById('sidebarLogoutContainer');
    const trans = i18n[currentLang];

    // تحديث رصيد المستخدم من قاعدة البيانات مباشرة
    if (activeUser && !activeUser.isAdmin && !activeUser.isSubAdmin) {
        let usersDB = JSON.parse(localStorage.getItem('NEMO_USERS_DB'));
        let currentInDB = usersDB.find(u => u.username === activeUser.username);
        if (currentInDB) activeUser = currentInDB;
    }

    document.getElementById('walletLiveBalanceText').innerText =
        (activeUser ? activeUser.balance.toLocaleString() : "0") + ` ${trans.currency}`;

    if (activeUser) {
        topAuthBtn.innerHTML = `
            <div class="bg-gray-50 dark:bg-gray-700 px-3 py-1.5 rounded-xl border dark:border-gray-600 flex items-center gap-1.5">
                <div class="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                <span class="text-xs font-black text-gray-800 dark:text-white">${activeUser.name}</span>
            </div>
        `;
        sidebarUserInfo.innerHTML = `
            <p class="font-bold text-gray-800 dark:text-white text-xs">${activeUser.name}</p>
            <span class="text-[9px] bg-green-50 text-green-600 font-bold px-2 py-0.5 rounded-full mt-1 inline-block">${trans.activeAccountBadge}</span>
        `;
        logoutContainer.classList.remove('hidden');
        if (document.getElementById('settingsName'))
            document.getElementById('settingsName').value = activeUser.name;

        if (activeUser.isAdmin) {
            adminBadge.classList.remove('hidden');
            adminPanelSection.classList.remove('hidden');
            const prices = JSON.parse(localStorage.getItem('NEMO_PRICES'));
            document.getElementById('price_auto_100').value = prices.auto_100;
            document.getElementById('price_auto_200').value = prices.auto_200;
            document.getElementById('price_auto_500').value = prices.auto_500;
            refreshAdminOrdersList();
            refreshAdminTicketsList();
            refreshAdminUsersControlList();
            renderSubAdminsPanel();
        } else if (activeUser.isSubAdmin) {
            adminBadge.classList.remove('hidden');
            adminBadge.innerHTML = '<i class="fa-solid fa-user-shield"></i> <span>أدمن فرعي</span>';
            adminPanelSection.classList.remove('hidden');
            if (activeUser.perms && activeUser.perms.manageOrders) refreshAdminOrdersList();
            else {
                const oc = document.getElementById('adminOrdersContainer');
                if (oc) oc.innerHTML = '<p class="text-gray-400 text-center text-[10px]">لا تملك صلاحية هذا القسم.</p>';
            }
            if (activeUser.perms && activeUser.perms.supportTickets) refreshAdminTicketsList();
            else {
                const tc = document.getElementById('adminTicketsContainer');
                if (tc) tc.innerHTML = '<p class="text-gray-400 text-center text-[10px]">لا تملك صلاحية هذا القسم.</p>';
            }
            const uc = document.getElementById('adminUsersControlContainer');
            if (uc) uc.innerHTML = '<p class="text-gray-400 text-center text-[10px]">هذا القسم للأدمن الرئيسي فقط.</p>';
        } else {
            adminBadge.classList.add('hidden');
            adminPanelSection.classList.add('hidden');
        }
    } else {
        topAuthBtn.innerHTML = `
            <button onclick="triggerAuthPopup('login')" class="bg-gray-100 text-gray-700 px-3 py-2 rounded-xl text-xs font-bold transition hover:bg-gray-200">${trans.loginHeaderBtn}</button>
            <button onclick="triggerAuthPopup('register')" class="bg-brandPurple text-white px-3 py-2 rounded-xl text-xs font-bold transition hover:bg-brandPurpleHover shadow-sm">${trans.registerHeaderBtn}</button>
        `;
        sidebarUserInfo.innerHTML = trans.guestNotice;
        logoutContainer.classList.add('hidden');
        adminBadge.classList.add('hidden');
        adminPanelSection.classList.add('hidden');
    }
    renderAccountsStore();
    renderUserTicketMessages();
    checkRedUpdateDotsVisibility();
    updateNotificationsBadge();
    
    // إظهار المحتوى المناسب للفئة الحالية (إن وجدت)
    if (currentCategory) {
        switchCategoryVisuals(currentCategory);
    }
}

// ---------- دوال إدارة المستخدمين من قبل الأدمن ----------
function refreshAdminUsersControlList() {
    const container = document.getElementById('adminUsersControlContainer');
    if (!container) return;
    const usersDB = JSON.parse(localStorage.getItem('NEMO_USERS_DB'));
    if (usersDB.length === 0) {
        container.innerHTML = `<p class="text-gray-400 text-center text-[11px]">لا يوجد مستخدمين مسجلين في قاعدة البيانات حالياً.</p>`;
        return;
    }
    container.innerHTML = usersDB.map(user => `
        <div class="bg-white dark:bg-gray-800 p-2 rounded-lg border flex justify-between items-center text-[11px]">
            <div>
                <span class="font-bold text-gray-900 dark:text-white">${user.name}</span> 
                <span class="text-gray-400 font-mono">(${user.username})</span>
                <div class="text-[10px] text-brandPurple font-bold">المحفظة: ${user.balance.toLocaleString()} ج.س</div>
            </div>
            <button onclick="adminDeleteUserAccount('${user.username}')" class="bg-red-600 hover:bg-red-700 text-white px-2.5 py-1 rounded font-bold transition">
                <i class="fa-solid fa-user-minus"></i> حذف الحساب
            </button>
        </div>
    `).join('');
}

function adminDeleteUserAccount(username) {
    showConfirm('حذف الحساب', `هل أنت متأكد من حذف حساب [ ${username} ] نهائياً؟`, () => {
        let usersDB = JSON.parse(localStorage.getItem('NEMO_USERS_DB'));
        usersDB = usersDB.filter(u => u.username !== username);
        localStorage.setItem('NEMO_USERS_DB', JSON.stringify(usersDB));
        let ticketsDB = JSON.parse(localStorage.getItem('NEMO_TICKETS_DB'));
        if (ticketsDB[username]) delete ticketsDB[username];
        localStorage.setItem('NEMO_TICKETS_DB', JSON.stringify(ticketsDB));
        showAppAlert("تم حذف العميل", `تم إزالة الحساب [ ${username} ] بنجاح.`);
        refreshAdminUsersControlList();
        updateApplicationAuthUI();
    });
}

function triggerLogout() {
    showConfirm('تسجيل الخروج', 'هل أنت متأكد من تسجيل الخروج من حسابك؟', () => {
        activeUser = null;
        cartItems = [];
        currentCategory = null;
        localStorage.removeItem('NEMO_ACTIVE_SESSION');
        document.getElementById('cartCountBadge').innerText = 0;
        updateApplicationAuthUI();
        navigateTo('home');
        showAppAlert("تسجيل الخروج", "تم تأمين جلستك وحفظ كل شيء.");
    });
}

function toggleSidebar() {
    document.getElementById('sidebarMenu').classList.toggle('translate-x-full');
    document.getElementById('sidebarOverlay').classList.toggle('hidden');
}

function navigateTo(pageId) {
    if ((pageId === 'wallet' || pageId === 'support' || pageId === 'orders' || pageId === 'mycodes') && !activeUser) {
        triggerAuthPopup('login');
        return;
    }
    document.querySelectorAll('.page-view').forEach(page => page.classList.add('hidden'));
    const targetPage = document.getElementById(`page-${pageId}`);
    if (targetPage) {
        targetPage.classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (pageId === 'cart') renderCartPage();
    if (pageId === 'orders') renderUserOrdersLog();
    if (pageId === 'mycodes') renderMyCodesPage();
    if (pageId === 'support') {
        renderUserTicketMessages();
        document.getElementById('sidebarSupportDot').classList.add('hidden');
        document.getElementById('headerSupportDot').classList.add('hidden');
    }
}

function saveAdvancedSettings() {
    if (!activeUser) return;
    const newName = document.getElementById('settingsName').value.trim();
    const newEmail = document.getElementById('settingsEmail').value.trim();
    const newPhone = document.getElementById('settingsPhone').value.trim();
    const newPass = document.getElementById('settingsPass').value;

    if (activeUser.isAdmin) {
        if (newName) activeUser.name = newName;
        showAppAlert("تم التحديث", "تم تحديث اسم الآدمن.");
        updateApplicationAuthUI();
        return;
    }

    let usersDB = JSON.parse(localStorage.getItem('NEMO_USERS_DB'));
    let matchedIdx = usersDB.findIndex(u => u.username === activeUser.username);
    if (matchedIdx !== -1) {
        if (newName) { usersDB[matchedIdx].name = newName; activeUser.name = newName; }
        usersDB[matchedIdx].email = newEmail;
        usersDB[matchedIdx].phone = newPhone;
        if (newPass) usersDB[matchedIdx].password = newPass;
        localStorage.setItem('NEMO_USERS_DB', JSON.stringify(usersDB));
    }
    updateApplicationAuthUI();
    showAppAlert("قاعدة البيانات", "تم حفظ وتحديث التغييرات بنجاح.");
}

function submitWalletFillRequest() {
    const fileInput = document.getElementById('walletReceiptFile');
    if (!fileInput.files || !fileInput.files[0]) {
        showAppAlert('خطأ بالبيانات', 'يرجى اختيار صورة إشعار التحويل أولاً.', false);
        return;
    }
    const file = fileInput.files[0];
    const reader = new FileReader();
    reader.onload = function (e) {
        const now = new Date();
        let ordersDB = JSON.parse(localStorage.getItem('NEMO_ORDERS_DB'));
        ordersDB.push({
            id: Date.now(),
            type: 'شحن محفظة',
            count: 'طلب تعبئة رصيد مالي',
            user: activeUser.username,
            userPhone: activeUser.phone || 'غير مسجل',
            userEmail: activeUser.email || 'غير مسجل',
            receiptImage: e.target.result,
            timestamp: now.toLocaleString('ar-EG'),
            status: 'قيد الإنتظار'
        });
        localStorage.setItem('NEMO_ORDERS_DB', JSON.stringify(ordersDB));
        fileInput.value = '';
        showAppAlert('تم إرسال الطلب', 'تم رفع إشعار التحويل للإدارة بنجاح. سيتم مراجعته قريباً.');
        refreshAdminOrdersList();
    };
    reader.readAsDataURL(file);
}

// ---------- التبديل بين الأقسام (يُخفي الكل ثم يُظهر المطلوب) ----------
function switchCategory(cat) {
    currentCategory = cat;
    switchCategoryVisuals(cat);
}

function switchCategoryVisuals(cat) {
    const btnAuto = document.getElementById('catAutoBtn');
    const btnManual = document.getElementById('catManualBtn');
    const btnAcc = document.getElementById('catAccountsBtn');
    const secAuto = document.getElementById('sectionAuto');
    const secManual = document.getElementById('sectionManual');
    const secAcc = document.getElementById('sectionAccounts');

    // إخفاء الكل أولاً
    secAuto.classList.add('hidden');
    secManual.classList.add('hidden');
    secAcc.classList.add('hidden');
    
    btnAuto.className = "flex-1 py-2.5 rounded-xl transition-all text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700";
    btnManual.className = "flex-1 py-2.5 rounded-xl transition-all text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700";
    btnAcc.className = "flex-1 py-2.5 rounded-xl transition-all text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700";

    if (cat === 'auto') {
        btnAuto.className = "flex-1 py-2.5 rounded-xl transition-all bg-brandPurple text-white";
        renderMainProducts();
        secAuto.classList.remove('hidden');
    } else if (cat === 'manual') {
        btnManual.className = "flex-1 py-2.5 rounded-xl transition-all bg-brandPurple text-white";
        renderMainProducts();
        secManual.classList.remove('hidden');
    } else if (cat === 'accounts') {
        btnAcc.className = "flex-1 py-2.5 rounded-xl transition-all bg-brandPurple text-white";
        renderAccountsStore();
        secAcc.classList.remove('hidden');
    }
}

// ---------- عرض حسابات المتجر ----------
function renderAccountsStore() {
    const container = document.getElementById('sectionAccounts');
    let inventory = JSON.parse(localStorage.getItem('NEMO_INVENTORY_DB'));
    const trans = i18n[currentLang];
    if (inventory.length === 0) {
        container.innerHTML = `<div class="col-span-3 text-center py-12 text-gray-400 text-xs"><i class="fa-solid fa-store-slash text-4xl mb-3 block"></i>لا توجد حسابات منشورة في المتجر حالياً.</div>`;
        return;
    }
    container.innerHTML = inventory.map(acc => `
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 shadow-sm flex flex-col justify-between ${acc.isSold ? 'opacity-50' : ''}">
            <div>
                <div class="w-full h-32 bg-brandBlue dark:bg-gray-700 rounded-xl flex items-center justify-center text-brandPurple text-2xl mb-3 overflow-hidden border dark:border-gray-600">
                    ${acc.images && acc.images.length > 0 ? `<img src="${acc.images[0]}" loading="lazy" class="w-full h-full object-cover" onerror="this.style.display='none'">` : `<i class="fa-solid fa-gamepad"></i>`}
                </div>
                <h4 class="font-bold text-sm text-gray-900 dark:text-white">${acc.name}</h4>
                <p class="text-[11px] text-gray-400 mt-1 line-clamp-2">${acc.desc}</p>
                <p class="text-base font-black text-brandPurple mt-3">${acc.price.toLocaleString()} ${trans.currency}</p>
            </div>
            ${acc.isSold ? `
                <div class="mt-4 w-full bg-gray-100 dark:bg-gray-700 text-gray-400 py-2 rounded-xl text-xs font-bold text-center">${trans.soldOutText}</div>
            ` : `
                <button onclick="viewAccountDetailsPage(${acc.id})" class="mt-4 w-full bg-brandPurple text-white font-bold py-2 rounded-xl text-xs hover:bg-brandPurpleHover transition">${trans.viewDetailsBtn}</button>
            `}
            ${(activeUser && (activeUser.isAdmin || (activeUser.isSubAdmin && activeUser.perms && activeUser.perms.manageAccounts))) ? `
                <div class="flex gap-1.5 mt-2">
                    <button onclick="adminEditAccount(${acc.id})" class="flex-1 bg-amber-50 text-amber-700 font-bold py-1.5 rounded-lg text-[10px] hover:bg-amber-100 transition"><i class="fa-solid fa-pen"></i> تعديل</button>
                    <button onclick="adminDeleteAccount(${acc.id})" class="flex-1 bg-red-50 text-red-600 font-bold py-1.5 rounded-lg text-[10px] hover:bg-red-100 transition"><i class="fa-solid fa-trash"></i> حذف</button>
                </div>
            ` : ''}
        </div>
    `).join('');
}

function viewAccountDetailsPage(id) {
    let inventory = JSON.parse(localStorage.getItem('NEMO_INVENTORY_DB'));
    const acc = inventory.find(a => a.id === id);
    if (!acc) return;

    navigateTo('account-view');
    const container = document.getElementById('accountDetailsViewContainer');
    const trans = i18n[currentLang];

    let imagesHtml = '';
    if (acc.images && acc.images.length > 0) {
        imagesHtml = `<div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">` +
            acc.images.map(img => `<img src="${img}" class="rounded-xl w-full h-48 object-cover border dark:border-gray-600 shadow-sm">`).join('') +
            `</div>`;
    } else {
        imagesHtml = `<div class="w-full h-48 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center text-gray-400 mb-4"><i class="fa-solid fa-images text-4xl"></i></div>`;
    }

    container.innerHTML = `
        <h3 class="text-xl font-black text-gray-900 dark:text-white mb-2">${acc.name}</h3>
        <p class="text-brandPurple font-black text-lg mb-4">${currentLang === 'ar' ? 'السعر' : 'Price'}: ${acc.price.toLocaleString()} ${trans.currency}</p>
        <h4 class="font-bold text-sm text-gray-700 dark:text-gray-300 mb-2">${currentLang === 'ar' ? 'معرض صور الحساب المرفوعة:' : 'Account Mapped Gallery:'}</h4>
        ${imagesHtml}
        <h4 class="font-bold text-sm text-gray-700 dark:text-gray-300 mb-1">${currentLang === 'ar' ? 'وصف الحساب بالتفصيل:' : 'Account Details Description:'}</h4>
        <div class="p-4 bg-gray-50 dark:bg-gray-700 rounded-xl text-xs text-gray-600 dark:text-gray-200 border dark:border-gray-600 leading-relaxed mb-6">${acc.desc}</div>
        <div class="flex gap-3">
            <button onclick="addToCartItems(${acc.id})" class="flex-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white font-bold py-3 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition text-xs">إضافة إلى السلة</button>
            <button onclick="triggerAccountDirectPurchase(${acc.id})" class="flex-1 bg-brandPurple text-white font-bold py-3 rounded-xl hover:bg-brandPurpleHover transition text-xs">شراء فوري مباشر</button>
        </div>
    `;
}

function addToCartItems(id) {
    let inventory = JSON.parse(localStorage.getItem('NEMO_INVENTORY_DB'));
    const acc = inventory.find(a => a.id === id);
    if (cartItems.some(item => item.id === id)) { return; }
    cartItems.push(acc);
    document.getElementById('cartCountBadge').innerText = cartItems.length;
    showAppAlert("سلة المشتريات", "تم إضافة الحساب إلى السلة المشتريات.");
}

function renderCartPage() {
    const container = document.getElementById('cartPageContainer');
    const trans = i18n[currentLang];
    if (cartItems.length === 0) {
        container.innerHTML = `<div class="text-center py-8 text-gray-400 text-xs">سلة المشتريات فارغة.</div>`;
        return;
    }
    const total = cartItems.reduce((sum, i) => sum + i.price, 0);
    container.innerHTML = `
        <div class="space-y-3 text-xs">
            <div class="space-y-2 max-h-60 overflow-y-auto p-1">
                ${cartItems.map(item => `
                    <div class="p-3 border rounded-xl bg-gray-50 dark:bg-gray-700 dark:border-gray-600 flex justify-between items-center">
                        <div><p class="font-bold text-gray-800 dark:text-white">${item.name}</p><p class="text-brandPurple font-bold mt-0.5">${item.price.toLocaleString()} ${trans.currency}</p></div>
                        <button onclick="removeFromCart(${item.id})" class="text-red-500 hover:text-red-700 p-2"><i class="fa-solid fa-trash"></i></button>
                    </div>
                `).join('')}
            </div>
            <div class="bg-purple-50 dark:bg-gray-700 p-4 rounded-xl border dark:border-gray-600 text-center mt-4">
                <p class="text-gray-500 dark:text-gray-300 font-bold">إجمالي الحساب:</p>
                <p class="text-xl font-black text-brandPurple mt-1">${total.toLocaleString()} ${trans.currency}</p>
            </div>
            <button onclick="triggerCartCheckout()" class="w-full bg-brandPurple text-white py-3 rounded-xl font-bold hover:bg-brandPurpleHover transition text-sm">تأكيد الدفع</button>
        </div>
    `;
}

function removeFromCart(id) {
    cartItems = cartItems.filter(item => item.id !== id);
    document.getElementById('cartCountBadge').innerText = cartItems.length;
    renderCartPage();
}

function triggerCartCheckout() {
    if (!activeUser) { triggerAuthPopup('login'); return; }
    // شراء الحسابات يتم عبر تحويل بنكي، لا حاجة لفحص الرصيد
    const total = cartItems.reduce((sum, i) => sum + i.price, 0);
    const modal = document.getElementById('orderModal');
    const content = document.getElementById('modalContent');
    const trans = i18n[currentLang];
    modal.classList.remove('hidden');

    content.innerHTML = `
        <div class="space-y-3 text-xs">
            <h3 class="font-black text-gray-900 dark:text-white text-center text-sm">مستند إتمام الفاتورة</h3>
            <p class="text-gray-500 text-center">الرجاء تحويل مبلغ <strong>${total.toLocaleString()} ${trans.currency}</strong> لرقم الكاشي:</p>
            <div class="bg-gray-100 dark:bg-gray-700 p-3 rounded-xl text-center text-brandPurple font-black text-lg">402485343</div>
            <div>
                <label class="block font-bold text-gray-600 dark:text-gray-400 mb-1">ارفع لقطة الشاشة للتحويل المالي:</label>
                <input type="file" id="cartReceiptFileInput" class="w-full text-gray-500 text-[11px]">
            </div>
            <button onclick="submitCartReceiptToAdmin(${total})" class="w-full bg-brandPurple text-white font-bold py-2.5 rounded-xl hover:bg-brandPurpleHover transition">إرسال الفاتورة للمراجعة</button>
        </div>
    `;
}

function submitCartReceiptToAdmin(total) {
    const fileInput = document.getElementById('cartReceiptFileInput');
    if (!fileInput.files || !fileInput.files[0]) {
        showAppAlert("مستند مفقود", "يرجى اختيار ملف الإشعار أولاً.", false);
        return;
    }
    const file = fileInput.files[0];
    const reader = new FileReader();
    reader.onload = function (e) {
        const now = new Date();
        const timestamp = now.toLocaleString('ar-EG');
        let ordersDB = JSON.parse(localStorage.getItem('NEMO_ORDERS_DB'));
        ordersDB.push({
            id: Date.now(),
            type: 'شراء حسابات من السلة',
            count: total.toLocaleString() + " ج.س",
            user: activeUser.username,
            userPhone: activeUser.phone || 'غير مسجل',
            userEmail: activeUser.email || 'غير مسجل',
            itemsAttached: [...cartItems],
            receiptImage: e.target.result,
            timestamp: timestamp,
            status: 'قيد الإنتظار'
        });
        localStorage.setItem('NEMO_ORDERS_DB', JSON.stringify(ordersDB));
        cartItems = [];
        document.getElementById('cartCountBadge').innerText = 0;
        closeOrderModal();
        navigateTo('home');
        showAppAlert("تم استلام الفاتورة", "تم رفع مستندك بنجاح للآدمن.");
        if (activeUser && activeUser.isAdmin) refreshAdminOrdersList();
    };
    reader.readAsDataURL(file);
}

function triggerAccountDirectPurchase(id) {
    let inventory = JSON.parse(localStorage.getItem('NEMO_INVENTORY_DB'));
    const acc = inventory.find(a => a.id === id);
    cartItems = [acc];
    triggerCartCheckout();
}

// ---------- نافذة شراء الشحن التلقائي واليدوي (مع فحص الرصيد) ----------
function openOrderModal(type, count, price) {
    if (!activeUser) { triggerAuthPopup('login'); return; }
    
    // تحديث رصيد المستخدم من قاعدة البيانات
    let userBalance = 0;
    if (!activeUser.isAdmin && !activeUser.isSubAdmin) {
        let usersDB = JSON.parse(localStorage.getItem('NEMO_USERS_DB'));
        let u = usersDB.find(u => u.username === activeUser.username);
        if (u) {
            activeUser.balance = u.balance;
            userBalance = u.balance;
        }
    } else {
        userBalance = Infinity; // الأدمن لا يحتاج رصيد
    }
    
    const trans = i18n[currentLang];
    const hasEnough = activeUser.isAdmin || activeUser.isSubAdmin || userBalance >= price;

    const modal = document.getElementById('orderModal');
    const content = document.getElementById('modalContent');
    modal.classList.remove('hidden');

    if (!hasEnough) {
        content.innerHTML = `
            <div class="text-center space-y-3 text-xs">
                <div class="text-red-500 text-3xl"><i class="fa-solid fa-circle-exclamation"></i></div>
                <h3 class="font-black text-sm text-gray-900 dark:text-white">${trans.insufficientBalance}</h3>
                <p class="text-gray-500">رصيدك الحالي: <strong class="text-red-500">${userBalance.toLocaleString()} ${trans.currency}</strong></p>
                <p class="text-gray-500">المطلوب: <strong class="text-brandPurple">${price.toLocaleString()} ${trans.currency}</strong></p>
                <button onclick="closeOrderModal(); navigateTo('wallet');" class="w-full bg-green-600 text-white font-bold py-2.5 rounded-xl hover:bg-green-700 transition"><i class="fa-solid fa-wallet"></i> شحن المحفظة الآن</button>
            </div>`;
        return;
    }

    if (type === 'auto') {
        content.innerHTML = `
            <div class="text-center space-y-3 text-xs">
                <div class="text-brandPurple text-3xl"><i class="fa-solid fa-gem"></i></div>
                <h3 class="font-black text-sm text-gray-900 dark:text-white">تأكيد شراء ${count} ${trans.gemUnit}</h3>
                <div class="bg-gray-50 dark:bg-gray-700 p-3 rounded-xl border dark:border-gray-600 text-right space-y-1">
                    <p>التكلفة: <strong class="text-brandPurple">${price.toLocaleString()} ${trans.currency}</strong></p>
                    ${!activeUser.isAdmin ? `<p>رصيدك بعد الشراء: <strong class="text-green-600">${(userBalance - price).toLocaleString()} ${trans.currency}</strong></p>` : ''}
                </div>
                <p class="text-gray-400 text-[11px]">هل أنت متأكد أنك تريد شراء هذه الباقة؟</p>
                <div class="grid grid-cols-2 gap-2">
                    <button onclick="proceedAutoCharge(${count}, ${price})" class="bg-brandPurple text-white font-bold py-2.5 rounded-xl hover:bg-brandPurpleHover transition">نعم، تأكيد</button>
                    <button onclick="closeOrderModal()" class="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-white font-bold py-2.5 rounded-xl hover:bg-gray-200 transition">إلغاء</button>
                </div>
            </div>`;
    } else { // manual
        content.innerHTML = `
            <div class="text-center space-y-3 text-xs">
                <div class="text-gray-600 dark:text-gray-300 text-3xl"><i class="fa-solid fa-ticket"></i></div>
                <h3 class="font-black text-sm text-gray-900 dark:text-white">تأكيد شراء كود ${count} ${trans.gemUnit}</h3>
                <div class="bg-gray-50 dark:bg-gray-700 p-3 rounded-xl border dark:border-gray-600 text-right space-y-1">
                    <p>التكلفة: <strong class="text-brandPurple">${price.toLocaleString()} ${trans.currency}</strong></p>
                    ${!activeUser.isAdmin ? `<p>رصيدك بعد الشراء: <strong class="text-green-600">${(userBalance - price).toLocaleString()} ${trans.currency}</strong></p>` : ''}
                </div>
                <p class="text-gray-400 text-[11px]">سيتم خصم الرصيد وتسليم الكود فوراً. هل تريد المتابعة؟</p>
                <div class="grid grid-cols-2 gap-2">
                    <button onclick="processBotManualCodeDistribution(${count}, ${price})" class="bg-brandPurple text-white font-bold py-2.5 rounded-xl hover:bg-brandPurpleHover transition">نعم، اشترِ الآن</button>
                    <button onclick="closeOrderModal()" class="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-white font-bold py-2.5 rounded-xl hover:bg-gray-200 transition">إلغاء</button>
                </div>
            </div>`;
    }
}

function proceedAutoCharge(count, price) {
    if (!activeUser.isAdmin && !activeUser.isSubAdmin) {
        let usersDB = JSON.parse(localStorage.getItem('NEMO_USERS_DB'));
        let idx = usersDB.findIndex(u => u.username === activeUser.username);
        if (idx === -1) return;
        if (usersDB[idx].balance < price) {
            closeOrderModal();
            showAppAlert('رصيد غير كافٍ', 'رصيدك غير كافٍ.', false);
            return;
        }
        usersDB[idx].balance -= price;
        activeUser.balance = usersDB[idx].balance;
        localStorage.setItem('NEMO_USERS_DB', JSON.stringify(usersDB));
        updateApplicationAuthUI();
    }
    const trans = i18n[currentLang];
    const content = document.getElementById('modalContent');
    content.innerHTML = `
        <div class="space-y-3 text-xs">
            <div class="text-center">
                <div class="text-green-500 text-2xl mb-1"><i class="fa-solid fa-check-circle"></i></div>
                <h3 class="font-black text-sm text-gray-900 dark:text-white">تم خصم ${price.toLocaleString()} ${trans.currency}</h3>
                <p class="text-gray-400 text-[11px] mt-1">الآن أدخل بيانات حسابك لإتمام الشحن</p>
            </div>
            <input type="text" id="orderPlayerId" placeholder="Player ID الخاص بك" class="w-full p-2.5 border dark:bg-gray-700 rounded-xl outline-none focus:border-brandPurple">
            <input type="text" id="orderPlayerName" placeholder="اسمك في لعبة Free Fire" class="w-full p-2.5 border dark:bg-gray-700 rounded-xl outline-none focus:border-brandPurple">
            <button onclick="finalizeAutoCharge(${count}, ${price})" class="w-full bg-brandPurple text-white font-bold py-2.5 rounded-xl hover:bg-brandPurpleHover transition"><i class="fa-solid fa-paper-plane"></i> إرسال بيانات الشحن</button>
        </div>`;
}

function finalizeAutoCharge(count, price) {
    const pId = document.getElementById('orderPlayerId').value.trim();
    const pName = document.getElementById('orderPlayerName').value.trim();
    if (!pId || !pName) {
        showAppAlert('بيانات ناقصة', 'يرجى إدخال الـ Player ID والاسم.', false);
        return;
    }

    const now = new Date();
    let ordersDB = JSON.parse(localStorage.getItem('NEMO_ORDERS_DB'));
    ordersDB.push({
        id: Date.now(),
        type: 'شحن جواهر تلقائي',
        count: count + ' جوهرة',
        user: activeUser.username,
        userPhone: activeUser.phone || 'غير مسجل',
        userEmail: activeUser.email || 'غير مسجل',
        playerId: pId,
        playerName: pName,
        price: price,
        timestamp: now.toLocaleString('ar-EG'),
        status: 'قيد الإنتظار'
    });
    localStorage.setItem('NEMO_ORDERS_DB', JSON.stringify(ordersDB));
    closeOrderModal();
    showAppAlert('تم إرسال طلب الشحن', `تم خصم الرصيد وإرسال طلبك للإدارة. سيتم الشحن قريباً.`);
}

// ---------- شراء الكود اليدوي (معدل: لا كود افتراضي، حذف الكود بعد التسليم) ----------
function processBotManualCodeDistribution(count, price) {
    if (!activeUser) return;
    
    // إعادة فحص الرصيد من قاعدة البيانات
    if (!activeUser.isAdmin && !activeUser.isSubAdmin) {
        let usersDB = JSON.parse(localStorage.getItem('NEMO_USERS_DB'));
        let idx = usersDB.findIndex(u => u.username === activeUser.username);
        if (idx !== -1) {
            if (usersDB[idx].balance < price) {
                closeOrderModal();
                showAppAlert('رصيد غير كافٍ', i18n[currentLang].insufficientBalance, false);
                return;
            }
            // خصم الرصيد
            usersDB[idx].balance -= price;
            activeUser.balance = usersDB[idx].balance;
            localStorage.setItem('NEMO_USERS_DB', JSON.stringify(usersDB));
        }
    }

    // جلب الكود المناسب من المخزون
    let codesDB = JSON.parse(localStorage.getItem('NEMO_MANUAL_CODES_DB') || '[]');
    const codeIndex = codesDB.findIndex(c => c.gems == count && !c.usedBy);
    
    if (codeIndex === -1) {
        // لا توجد أكواد متاحة - يجب إعادة الرصيد إذا تم خصمه
        if (!activeUser.isAdmin && !activeUser.isSubAdmin) {
            let usersDB = JSON.parse(localStorage.getItem('NEMO_USERS_DB'));
            let idx = usersDB.findIndex(u => u.username === activeUser.username);
            if (idx !== -1) {
                usersDB[idx].balance += price; // استرجاع الرصيد
                activeUser.balance = usersDB[idx].balance;
                localStorage.setItem('NEMO_USERS_DB', JSON.stringify(usersDB));
                updateApplicationAuthUI();
            }
        }
        closeOrderModal();
        showAppAlert('غير متوفر', i18n[currentLang].noCodesAvailable, false);
        return;
    }

    const codeValue = codesDB[codeIndex].code;
    
    // حذف الكود من المخزون (بدلاً من تعليمه فقط)
    codesDB.splice(codeIndex, 1);
    localStorage.setItem('NEMO_MANUAL_CODES_DB', JSON.stringify(codesDB));

    const now = new Date();
    const orderId = Date.now();
    let ordersDB = JSON.parse(localStorage.getItem('NEMO_ORDERS_DB'));
    ordersDB.push({
        id: orderId,
        type: 'شراء كود يدوي',
        count: count + ' جوهرة',
        user: activeUser.username,
        price: price,
        code: codeValue,
        timestamp: now.toLocaleString('ar-EG'),
        status: 'تم التسليم'
    });
    localStorage.setItem('NEMO_ORDERS_DB', JSON.stringify(ordersDB));

    let myCodesDB = JSON.parse(localStorage.getItem('NEMO_MY_CODES_DB') || '{}');
    if (!myCodesDB[activeUser.username]) myCodesDB[activeUser.username] = [];
    myCodesDB[activeUser.username].push({
        id: orderId,
        gems: count,
        code: codeValue,
        timestamp: now.toLocaleString('ar-EG')
    });
    localStorage.setItem('NEMO_MY_CODES_DB', JSON.stringify(myCodesDB));

    updateApplicationAuthUI();
    closeOrderModal();

    showPurchasedCodePage(count, price, codeValue);
}

function showPurchasedCodePage(count, price, codeValue) {
    const trans = i18n[currentLang];
    navigateTo('mycodes');
    const modal = document.getElementById('orderModal');
    const content = document.getElementById('modalContent');
    modal.classList.remove('hidden');
    content.innerHTML = `
        <div class="text-center space-y-4 text-xs">
            <div class="text-green-500 text-4xl"><i class="fa-solid fa-circle-check"></i></div>
            <h3 class="font-black text-base text-gray-900 dark:text-white">تم الشراء بنجاح!</h3>
            <p class="text-gray-500">كود شحن ${count} ${trans.gemUnit}</p>
            <div class="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-gray-700 dark:to-gray-800 border-2 border-brandPurple p-4 rounded-xl">
                <p class="text-[10px] text-gray-400 mb-1">كود الشحن الخاص بك:</p>
                <div class="text-brandPurple font-black font-mono text-lg tracking-wider break-all">${codeValue}</div>
                <button onclick="navigator.clipboard.writeText('${codeValue}').then(()=>showAppAlert('تم النسخ','تم نسخ الكود بنجاح.'))" class="mt-2 text-[10px] text-brandPurple hover:underline"><i class="fa-solid fa-copy"></i> نسخ الكود</button>
            </div>
            <p class="text-[10px] text-gray-400">يمكنك العودة لرؤية الكود في أي وقت من قائمة <strong>"أكوادي المشتراة"</strong></p>
            <button onclick="closeOrderModal()" class="w-full bg-brandPurple text-white font-bold py-2.5 rounded-xl hover:bg-brandPurpleHover transition">حسناً، شكراً!</button>
        </div>`;
}

// ---------- عرض أكوادي المشتراة ----------
function renderMyCodesPage() {
    const container = document.getElementById('myCodesContainer');
    if (!activeUser) return;
    let myCodesDB = JSON.parse(localStorage.getItem('NEMO_MY_CODES_DB') || '{}');
    const myCodes = myCodesDB[activeUser.username] || [];
    if (myCodes.length === 0) {
        container.innerHTML = `<div class="text-center py-12 text-gray-400"><i class="fa-solid fa-ticket text-4xl mb-3 block opacity-30"></i><p>لا توجد أكواد مشتراة بعد.</p></div>`;
        return;
    }
    const trans = i18n[currentLang];
    container.innerHTML = [...myCodes].reverse().map(c => `
        <div class="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-gray-700 dark:to-gray-800 border border-brandPurple/30 p-4 rounded-2xl">
            <div class="flex justify-between items-start mb-2">
                <span class="text-[10px] text-gray-400">${c.timestamp}</span>
                <span class="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-[10px] font-bold">تم التسليم</span>
            </div>
            <p class="text-gray-600 dark:text-gray-300 mb-2">كود ${c.gems} ${trans.gemUnit}</p>
            <div class="bg-white dark:bg-gray-900 border-2 border-brandPurple p-3 rounded-xl text-center">
                <div class="text-brandPurple font-black font-mono text-base tracking-wider break-all">${c.code}</div>
            </div>
            <button onclick="navigator.clipboard.writeText('${c.code}').then(()=>showAppAlert('تم النسخ','تم نسخ الكود بنجاح.'))" class="mt-2 w-full bg-brandPurple/10 text-brandPurple font-bold py-1.5 rounded-xl text-[10px] hover:bg-brandPurple/20 transition"><i class="fa-solid fa-copy"></i> نسخ الكود</button>
        </div>
    `).join('');
}

// ---------- سجل الطلبات للمستخدم ----------
function renderUserOrdersLog() {
    const container = document.getElementById('userOrdersLogContainer');
    let ordersDB = JSON.parse(localStorage.getItem('NEMO_ORDERS_DB'));
    if (!activeUser || ordersDB.filter(o => o.user === activeUser.username).length === 0) {
        container.innerHTML = i18n[currentLang].noOrders;
        return;
    }
    const myOps = ordersDB.filter(o => o.user === activeUser.username);
    container.innerHTML = `<div class="space-y-2 text-right text-xs">` + myOps.map(o => {
        let badgeClass = o.status === 'تم التسليم' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700';
        return `
        <div class="p-3 border rounded-xl bg-gray-50 dark:bg-gray-700 dark:border-gray-600 flex justify-between items-center">
            <div><p class="font-bold text-gray-800 dark:text-white">${o.count}</p><p class="text-[10px] text-gray-400">رقم العملية: #${o.id}</p></div>
            <span class="${badgeClass} px-2 py-0.5 rounded font-bold text-[10px]">${o.status}</span>
        </div>
        `;
    }).join('') + `</div>`;
}

// ---------- نظام التذاكر والدعم الفني ----------
function renderUserTicketMessages() {
    if (!activeUser) return;
    const container = document.getElementById('pageChatContainer');
    const ticketsDB = JSON.parse(localStorage.getItem('NEMO_TICKETS_DB'));
    const userTicket = ticketsDB[activeUser.username] || { status: 'open', messages: [] };

    if (userTicket.status === 'closed') {
        document.getElementById('ticketInterfaceContainer').classList.add('hidden');
        document.getElementById('ticketClosedArea').classList.remove('hidden');
        return;
    }

    document.getElementById('ticketInterfaceContainer').classList.remove('hidden');
    document.getElementById('ticketClosedArea').classList.add('hidden');

    let welcomeHtml = `<div class="bg-purple-50 dark:bg-gray-800 text-brandPurple dark:text-purple-300 p-3 rounded-xl border max-w-[85%]">مرحباً بك في مركز الدعم الحركي المباشر لمتجر نيمو.</div>`;

    let messagesHtml = userTicket.messages.map(msg => {
        if (msg.sender === 'admin') {
            return `<div class="text-right flex justify-start"><p class="bg-purple-100 text-purple-900 p-2.5 rounded-xl inline-block max-w-[85%] border border-purple-200">${msg.text}</p></div>`;
        } else if (msg.sender === 'system_wait') {
            return `<div id="wait-msg" class="text-center my-1"><p class="bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300 px-3 py-1.5 rounded-lg inline-block text-[10px] font-bold border border-amber-200"><i class="fa-solid fa-spinner fa-spin"></i> ${msg.text}</p></div>`;
        } else {
            return `<div class="text-left flex justify-end"><p class="bg-brandBlue dark:bg-purple-600 text-gray-800 dark:text-white p-2.5 rounded-xl inline-block max-w-[85%] border dark:border-gray-600">${msg.text}</p></div>`;
        }
    }).join('');

    container.innerHTML = welcomeHtml + messagesHtml;
    container.scrollTop = container.scrollHeight;
}

function sendPageUserMessage() {
    const input = document.getElementById('pageChatInput');
    const text = input.value.trim();
    if (!text || !activeUser) return;

    let ticketsDB = JSON.parse(localStorage.getItem('NEMO_TICKETS_DB'));
    if (!ticketsDB[activeUser.username]) {
        ticketsDB[activeUser.username] = { status: 'open', messages: [] };
    }

    ticketsDB[activeUser.username].messages.push({ sender: 'user', text: text });
    ticketsDB[activeUser.username].messages.push({ sender: 'system_wait', text: "بانتظار الرد من الإدارة..." });

    localStorage.setItem('NEMO_TICKETS_DB', JSON.stringify(ticketsDB));
    input.value = '';
    renderUserTicketMessages();
    if (activeUser.isAdmin) refreshAdminTicketsList();
}

function createNewTicket() {
    if (!activeUser) return;
    let ticketsDB = JSON.parse(localStorage.getItem('NEMO_TICKETS_DB'));
    ticketsDB[activeUser.username] = { status: 'open', messages: [] };
    localStorage.setItem('NEMO_TICKETS_DB', JSON.stringify(ticketsDB));
    renderUserTicketMessages();
    checkRedUpdateDotsVisibility();
}

function refreshAdminTicketsList() {
    const container = document.getElementById('adminTicketsContainer');
    const ticketsDB = JSON.parse(localStorage.getItem('NEMO_TICKETS_DB'));
    const usernames = Object.keys(ticketsDB);
    const openTickets = usernames.filter(uname => ticketsDB[uname].status === 'open');

    if (openTickets.length === 0) {
        container.innerHTML = `<p class="text-gray-400 text-xs text-center py-2">لا توجد تذاكر دعم نشطة.</p>`;
        return;
    }

    container.innerHTML = openTickets.map(uname => {
        const ticket = ticketsDB[uname];
        return `
            <div class="bg-gray-50 dark:bg-gray-700 p-3 rounded-xl border dark:border-gray-600 space-y-2 text-right">
                <div class="flex justify-between items-center">
                    <span class="font-bold text-brandPurple dark:text-white">تذكرة العميل: ${uname}</span>
                    <button onclick="promptCloseTicket('${uname}')" class="bg-red-600 text-white px-2 py-1 rounded text-[10px] font-bold">إغلاق التذكرة</button>
                </div>
                <div class="bg-white dark:bg-gray-800 p-2 rounded border dark:border-gray-600 max-h-24 overflow-y-auto space-y-1">
                    ${ticket.messages.filter(m => m.sender !== 'system_wait').map(m => `<div><strong>${m.sender === 'user' ? 'العميل' : 'أنت'}:</strong> ${m.text}</div>`).join('')}
                </div>
                <div class="flex gap-2">
                    <input type="text" id="adminReplyInput_${uname}" placeholder="اكتب ردك هنا..." class="flex-grow p-1.5 border dark:bg-gray-800 text-xs">
                    <button onclick="sendAdminReply('${uname}')" class="bg-green-600 text-white px-3 rounded text-[11px] font-bold">إرسال الرد</button>
                </div>
            </div>
        `;
    }).join('');
}

function sendAdminReply(username) {
    const input = document.getElementById(`adminReplyInput_${username}`);
    const text = input.value.trim();
    if (!text) return;

    let ticketsDB = JSON.parse(localStorage.getItem('NEMO_TICKETS_DB'));
    if (ticketsDB[username]) {
        ticketsDB[username].messages = ticketsDB[username].messages.filter(msg => msg.sender !== 'system_wait');
        ticketsDB[username].messages.push({ sender: 'admin', text: text });
        localStorage.setItem('NEMO_TICKETS_DB', JSON.stringify(ticketsDB));
        input.value = '';
        refreshAdminTicketsList();
        checkRedUpdateDotsVisibility();
    }
}

function promptCloseTicket(username) {
    currentTicketIdToClose = username;
    document.getElementById('confirmModal').classList.remove('hidden');
}

function closeTicketAndProcess(shouldDelete) {
    document.getElementById('confirmModal').classList.add('hidden');
    if (!currentTicketIdToClose) return;

    let ticketsDB = JSON.parse(localStorage.getItem('NEMO_TICKETS_DB'));
    if (ticketsDB[currentTicketIdToClose]) {
        if (shouldDelete) delete ticketsDB[currentTicketIdToClose];
        else ticketsDB[currentTicketIdToClose].status = 'closed';
        localStorage.setItem('NEMO_TICKETS_DB', JSON.stringify(ticketsDB));
        showAppAlert("إغلاق التذكرة", "تم معالجة التذكرة الحالية بنجاح.");
        refreshAdminTicketsList();
        renderUserTicketMessages();
        checkRedUpdateDotsVisibility();
    }
    currentTicketIdToClose = null;
}

// ---------- إدارة الطلبات من قبل الأدمن ----------
function refreshAdminOrdersList() {
    const container = document.getElementById('adminOrdersContainer');
    let ordersDB = JSON.parse(localStorage.getItem('NEMO_ORDERS_DB'));
    const pendingOrders = ordersDB.filter(o => o.status === 'قيد الإنتظار');

    if (pendingOrders.length === 0) {
        container.innerHTML = `<p class="text-gray-400 text-center border p-4 rounded-xl">لا توجد طلبات معلقة حالياً.</p>`;
        return;
    }

    container.innerHTML = pendingOrders.map(order => `
        <div class="bg-white dark:bg-gray-800 border dark:border-gray-700 p-3 rounded-xl flex flex-col gap-3 text-[11px] text-right">
            <div>
                <p class="font-bold text-gray-800 dark:text-white">الصنف: <span class="text-brandPurple">${order.type}</span></p>
                <p class="text-gray-500">القيمة: ${order.count}</p>
                <p class="text-gray-400">العميل: <strong>${order.user}</strong></p>
                ${order.playerId ? `<p class="text-gray-400">Player ID: <span class="font-mono font-bold text-gray-700 dark:text-gray-200">${order.playerId}</span> — الاسم: ${order.playerName}</p>` : ''}
                ${order.userPhone && order.userPhone !== 'غير مسجل' ? `<p class="text-gray-400">📞 الهاتف: <span class="font-bold text-green-700 dark:text-green-400">${order.userPhone}</span></p>` : ''}
                ${order.userEmail && order.userEmail !== 'غير مسجل' ? `<p class="text-gray-400">📧 الإيميل: <span class="font-bold">${order.userEmail}</span></p>` : ''}
                ${order.timestamp ? `<p class="text-[10px] text-gray-300 dark:text-gray-500 mt-1">🕐 وقت الطلب: ${order.timestamp}</p>` : ''}
                ${order.receiptImage ? `<div class="mt-2"><p class="text-[10px] font-bold text-gray-500 mb-1">📎 إشعار التحويل:</p><img src="${order.receiptImage}" onclick="this.classList.toggle('max-h-40'); this.classList.toggle('max-h-screen');" class="w-full max-h-40 object-contain rounded-lg border dark:border-gray-600 bg-gray-50 dark:bg-gray-900 cursor-zoom-in transition-all duration-300" title="اضغط لتكبير/تصغير الصورة"><p class="text-[9px] text-gray-400 mt-0.5 text-center">اضغط على الصورة لتكبيرها</p></div>` : '<div class="mt-2 p-2 bg-red-50 dark:bg-red-950 rounded-lg border border-red-200 text-[10px] text-red-500 text-center"><i class="fa-solid fa-image-slash"></i> لم يتم رفع صورة إشعار</div>'}
            </div>
            <div class="flex flex-wrap gap-1.5">
                <button onclick="approveAdminOrder(${order.id})" class="bg-green-600 text-white font-bold px-3 py-1.5 rounded-lg text-[10px] flex-1">تأكيد وموافقة</button>
                <button onclick="rejectAdminOrder(${order.id})" class="bg-red-50 text-red-600 font-bold px-3 py-1.5 rounded-lg text-[10px] flex-1">رفض</button>
                <button onclick="adminContactClient('${order.user}')" class="bg-blue-50 text-blue-600 font-bold px-3 py-1.5 rounded-lg text-[10px] flex-1"><i class="fa-solid fa-comment-dots"></i> تواصل مع العميل</button>
            </div>
        </div>
    `).join('');
}

function approveAdminOrder(id) {
    showConfirm('تأكيد الطلب', 'هل تريد تأكيد هذا الطلب وتسليمه للعميل؟', () => {
        let ordersDB = JSON.parse(localStorage.getItem('NEMO_ORDERS_DB'));
        const order = ordersDB.find(o => o.id === id);
        if (order) {
            order.status = 'تم التسليم';
            const trans = i18n[currentLang];

            if (order.user) {
                if (order.type.includes('شحن جواهر تلقائي') || order.type.includes('Auto')) {
                    addNotification(order.user, 'orderCompletedMsg', 'order');
                } else if (order.type === 'شراء حسابات من السلة') {
                    addNotification(order.user, 'orderCompletedMsg', 'order');
                }

                if (activeUser && activeUser.username === order.user) {
                    showToast(trans.orderCompletedMsg, 'fa-circle-check', 6000);
                }
            }

            if (order.type === 'شراء حسابات من السلة') {
                let inventory = JSON.parse(localStorage.getItem('NEMO_INVENTORY_DB'));
                order.itemsAttached.forEach(item => {
                    const matched = inventory.find(a => a.id === item.id);
                    if (matched) matched.isSold = true;
                });
                localStorage.setItem('NEMO_INVENTORY_DB', JSON.stringify(inventory));
                renderAccountsStore();
                const deliveredInfo = order.itemsAttached
                    .map(item => `📦 الحساب: [${item.name}] <br> اليوزر: ${item.email} <br> الباسورد: ${item.pass}`)
                    .join('<br><br>');
                showAppAlert("بيانات التسليم", `<div class="text-right space-y-1">${deliveredInfo}</div>`);
            } else if (order.type === 'شحن محفظة') {
                let usersDB = JSON.parse(localStorage.getItem('NEMO_USERS_DB'));
                let matchedUser = usersDB.find(u => u.username === order.user);
                if (matchedUser) {
                    matchedUser.balance += order.amount || 50000;
                    localStorage.setItem('NEMO_USERS_DB', JSON.stringify(usersDB));
                }
            }
        }
        localStorage.setItem('NEMO_ORDERS_DB', JSON.stringify(ordersDB));
        refreshAdminOrdersList();
        updateApplicationAuthUI();
    });
}

function rejectAdminOrder(id) {
    showConfirm('رفض الطلب', 'هل أنت متأكد من رفض وحذف هذا الطلب؟', () => {
        let ordersDB = JSON.parse(localStorage.getItem('NEMO_ORDERS_DB'));
        ordersDB = ordersDB.filter(o => o.id !== id);
        localStorage.setItem('NEMO_ORDERS_DB', JSON.stringify(ordersDB));
        refreshAdminOrdersList();
    });
}

// ---------- إضافة حساب جديد (عدد غير محدود من الصور، أي صيغة) ----------
function adminAddNewAccount() {
    const name = document.getElementById('accInputName').value.trim();
    const price = document.getElementById('accInputPrice').value;
    const email = document.getElementById('accInputEmail').value.trim();
    const pass = document.getElementById('accInputPass').value.trim();
    const desc = document.getElementById('accInputDesc').value.trim() || "عرض حصري مضاف حديثاً بنظام التسليم التلقائي.";
    const fileInput = document.getElementById('accInputFileJpg');

    if (!name || !price || !email || !pass) {
        showAppAlert("خطأ", "يرجى تعبئة كافة الحقول لنشر الحساب.", false);
        return;
    }
    if (!fileInput.files || fileInput.files.length === 0) {
        showAppAlert("صورة مفقودة", "يجب رفع صورة واحدة على الأقل للحساب.", false);
        return;
    }

    const files = Array.from(fileInput.files);
    const readers = files.map(file => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = e => resolve(e.target.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    });

    Promise.all(readers).then(images => {
        let inventory = JSON.parse(localStorage.getItem('NEMO_INVENTORY_DB'));
        inventory.push({
            id: Date.now(),
            name,
            desc,
            price: parseFloat(price),
            email,
            pass,
            isSold: false,
            images: images
        });
        localStorage.setItem('NEMO_INVENTORY_DB', JSON.stringify(inventory));
        showAppAlert("تم النشر بنجاح", `تم إضافة الحساب مع ${images.length} صورة بنجاح.`);
        document.getElementById('accInputName').value = '';
        document.getElementById('accInputPrice').value = '';
        document.getElementById('accInputEmail').value = '';
        document.getElementById('accInputPass').value = '';
        document.getElementById('accInputDesc').value = '';
        fileInput.value = '';
        renderAccountsStore();
    }).catch(() => {
        showAppAlert("خطأ", "فشل في قراءة الصور. حاول مرة أخرى.", false);
    });
}

// ---------- دوال إدارة الحسابات في المتجر ----------
function adminDeleteAccount(id) {
    if (!activeUser || (!activeUser.isAdmin && !(activeUser.isSubAdmin && activeUser.perms && activeUser.perms.manageAccounts))) return;
    showConfirm('حذف الحساب', 'هل أنت متأكد من حذف هذا الحساب من المتجر؟', () => {
        let inventory = JSON.parse(localStorage.getItem('NEMO_INVENTORY_DB'));
        inventory = inventory.filter(a => a.id !== id);
        localStorage.setItem('NEMO_INVENTORY_DB', JSON.stringify(inventory));
        showAppAlert("تم الحذف", "تم حذف الحساب من المتجر بنجاح.");
        renderAccountsStore();
        renderAdminAccountsList();
    });
}

function adminEditAccount(id) {
    if (!activeUser || (!activeUser.isAdmin && !(activeUser.isSubAdmin && activeUser.perms && activeUser.perms.manageAccounts))) return;
    let inventory = JSON.parse(localStorage.getItem('NEMO_INVENTORY_DB'));
    const acc = inventory.find(a => a.id === id);
    if (!acc) return;
    const modal = document.getElementById('orderModal');
    const content = document.getElementById('modalContent');
    modal.classList.remove('hidden');
    content.innerHTML = `
        <div class="space-y-2 text-xs">
            <h3 class="font-black text-gray-900 dark:text-white text-sm mb-3"><i class="fa-solid fa-pen text-brandPurple"></i> تعديل الحساب</h3>
            <input type="text" id="editAccName" value="${acc.name}" placeholder="اسم الحساب" class="w-full p-2 border dark:bg-gray-700 rounded-lg outline-none">
            <input type="number" id="editAccPrice" value="${acc.price}" placeholder="السعر" class="w-full p-2 border dark:bg-gray-700 rounded-lg outline-none">
            <input type="text" id="editAccEmail" value="${acc.email}" placeholder="يوزر/إيميل" class="w-full p-2 border dark:bg-gray-700 rounded-lg outline-none">
            <input type="text" id="editAccPass" value="${acc.pass}" placeholder="كلمة السر" class="w-full p-2 border dark:bg-gray-700 rounded-lg outline-none">
            <textarea id="editAccDesc" class="w-full p-2 border dark:bg-gray-700 rounded-lg outline-none text-xs" rows="2">${acc.desc}</textarea>
            <div class="flex gap-2 pt-1">
                <button onclick="saveEditedAccount(${id})" class="flex-1 bg-brandPurple text-white font-bold py-2 rounded-xl hover:bg-brandPurpleHover transition">حفظ التعديلات</button>
                <button onclick="closeOrderModal()" class="flex-1 bg-gray-100 text-gray-700 font-bold py-2 rounded-xl hover:bg-gray-200 transition">إلغاء</button>
            </div>
        </div>
    `;
}

function saveEditedAccount(id) {
    let inventory = JSON.parse(localStorage.getItem('NEMO_INVENTORY_DB'));
    const idx = inventory.findIndex(a => a.id === id);
    if (idx === -1) return;
    const newName = document.getElementById('editAccName').value.trim();
    const newPrice = parseFloat(document.getElementById('editAccPrice').value);
    const newEmail = document.getElementById('editAccEmail').value.trim();
    const newPass = document.getElementById('editAccPass').value.trim();
    const newDesc = document.getElementById('editAccDesc').value.trim();
    if (!newName || !newPrice || !newEmail || !newPass) {
        showAppAlert("خطأ", "يرجى تعبئة جميع الحقول.", false);
        return;
    }
    inventory[idx] = { ...inventory[idx], name: newName, price: newPrice, email: newEmail, pass: newPass, desc: newDesc };
    localStorage.setItem('NEMO_INVENTORY_DB', JSON.stringify(inventory));
    closeOrderModal();
    showAppAlert("تم التعديل", "تم تحديث بيانات الحساب بنجاح.");
    renderAccountsStore();
}

// ---------- دالة تواصل الأدمن مع العميل مباشرة ----------
function adminContactClient(username) {
    const modal = document.getElementById('orderModal');
    const content = document.getElementById('modalContent');
    modal.classList.remove('hidden');
    let usersDB = JSON.parse(localStorage.getItem('NEMO_USERS_DB'));
    const user = usersDB.find(u => u.username === username);
    content.innerHTML = `
        <div class="space-y-3 text-xs">
            <h3 class="font-black text-gray-900 dark:text-white text-sm"><i class="fa-solid fa-user text-brandPurple"></i> بيانات التواصل مع العميل</h3>
            <div class="bg-gray-50 dark:bg-gray-700 p-3 rounded-xl border dark:border-gray-600 space-y-2 text-right">
                <p><strong>اسم المستخدم:</strong> ${username}</p>
                <p><strong>الاسم المعروض:</strong> ${user ? user.name : 'غير معروف'}</p>
                <p><strong>الهاتف:</strong> ${user && user.phone ? `<a href="tel:${user.phone}" class="text-green-600 font-bold">${user.phone}</a>` : '<span class="text-gray-400">لم يُسجَّل</span>'}</p>
                <p><strong>الإيميل:</strong> ${user && user.email ? `<a href="mailto:${user.email}" class="text-blue-600 font-bold">${user.email}</a>` : '<span class="text-gray-400">لم يُسجَّل</span>'}</p>
                <p><strong>الرصيد:</strong> ${user ? user.balance.toLocaleString() + ' ج.س' : 'غير معروف'}</p>
            </div>
            <button onclick="adminOpenTicketForUser('${username}')" class="w-full bg-brandPurple text-white font-bold py-2.5 rounded-xl hover:bg-brandPurpleHover transition"><i class="fa-solid fa-comment-dots"></i> إرسال رسالة عبر الدعم الفني</button>
            <button onclick="closeOrderModal()" class="w-full bg-gray-100 text-gray-700 font-bold py-2 rounded-xl hover:bg-gray-200 transition">إغلاق</button>
        </div>
    `;
}

function adminOpenTicketForUser(username) {
    closeOrderModal();
    let ticketsDB = JSON.parse(localStorage.getItem('NEMO_TICKETS_DB'));
    if (!ticketsDB[username]) ticketsDB[username] = { status: 'open', messages: [] };
    localStorage.setItem('NEMO_TICKETS_DB', JSON.stringify(ticketsDB));
    refreshAdminTicketsList();
    showAppAlert("جاهز", `يمكنك الآن إرسال رد مباشر للعميل ${username} من قسم تذاكر الدعم أدناه.`);
}

// ---------- إدارة الأدمن الفرعيين ----------
function renderSubAdminsPanel() {
    const container = document.getElementById('subAdminsContainer');
    if (!container) return;
    const subAdmins = JSON.parse(localStorage.getItem('NEMO_SUB_ADMINS_DB')) || [];
    if (subAdmins.length === 0) {
        container.innerHTML = `<p class="text-gray-400 text-center text-[11px]">لا يوجد أدمن فرعيين مضافين بعد.</p>`;
        return;
    }
    container.innerHTML = subAdmins.map(sa => `
        <div class="bg-white dark:bg-gray-800 p-2 rounded-lg border flex justify-between items-center text-[11px]">
            <div>
                <span class="font-bold text-orange-600">${sa.username}</span>
                <div class="text-[10px] text-gray-400 mt-0.5">
                    ${sa.perms.manageAccounts ? '✅ إدارة حسابات ' : ''}
                    ${sa.perms.manageOrders ? '✅ إدارة طلبات ' : ''}
                    ${sa.perms.supportTickets ? '✅ الدعم الفني ' : ''}
                </div>
            </div>
            <button onclick="removeSubAdmin('${sa.username}')" class="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded font-bold transition"><i class="fa-solid fa-user-minus"></i></button>
        </div>
    `).join('');
}

function addSubAdmin() {
    const username = document.getElementById('subAdminUsername').value.trim();
    const password = document.getElementById('subAdminPassword').value.trim();
    const permAccounts = document.getElementById('permAccounts').checked;
    const permOrders = document.getElementById('permOrders').checked;
    const permSupport = document.getElementById('permSupport').checked;
    if (!username || !password) {
        showAppAlert("خطأ", "يرجى إدخال اسم المستخدم وكلمة المرور للأدمن الفرعي.", false);
        return;
    }
    let subAdmins = JSON.parse(localStorage.getItem('NEMO_SUB_ADMINS_DB')) || [];
    if (subAdmins.some(sa => sa.username === username)) {
        showAppAlert("مكرر", "اسم المستخدم هذا مستخدم بالفعل.", false);
        return;
    }
    subAdmins.push({
        username,
        password,
        perms: {
            manageAccounts: permAccounts,
            manageOrders: permOrders,
            supportTickets: permSupport
        }
    });
    localStorage.setItem('NEMO_SUB_ADMINS_DB', JSON.stringify(subAdmins));
    document.getElementById('subAdminUsername').value = '';
    document.getElementById('subAdminPassword').value = '';
    showAppAlert("تم الإضافة", `تم إضافة الأدمن الفرعي [ ${username} ] بنجاح.`);
    renderSubAdminsPanel();
}

function removeSubAdmin(username) {
    showConfirm('إزالة الأدمن الفرعي', `هل أنت متأكد من إزالة [ ${username} ]؟`, () => {
        let subAdmins = JSON.parse(localStorage.getItem('NEMO_SUB_ADMINS_DB')) || [];
        subAdmins = subAdmins.filter(sa => sa.username !== username);
        localStorage.setItem('NEMO_SUB_ADMINS_DB', JSON.stringify(subAdmins));
        showAppAlert("تم الحذف", `تم إزالة الأدمن الفرعي [ ${username} ] بنجاح.`);
        renderSubAdminsPanel();
    });
}

// ---------- إدارة تبويبات لوحة التحكم ----------
function switchAdminTab(tab) {
    document.querySelectorAll('.admin-tab-btn').forEach(btn => {
        btn.className = btn.className.replace('border-brandPurple text-brandPurple bg-white dark:bg-gray-800', 'border-transparent text-gray-500 hover:text-brandPurple');
    });
    document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.add('hidden'));
    const activeBtn = document.getElementById(`adminTab-${tab}`);
    if (activeBtn) activeBtn.className = activeBtn.className.replace('border-transparent text-gray-500 hover:text-brandPurple', 'border-brandPurple text-brandPurple bg-white dark:bg-gray-800');
    const activeContent = document.getElementById(`adminTabContent-${tab}`);
    if (activeContent) activeContent.classList.remove('hidden');

    if (tab === 'codes') renderManualCodesAdmin();
    if (tab === 'accounts') renderAdminAccountsList();
}

// ---------- إدارة أكواد الشحن اليدوي (مع تعديل وحذف) ----------
function adminAddManualCode() {
    const pkg = document.getElementById('manualCodePackage').value;
    const codeVal = document.getElementById('manualCodeValue').value.trim();
    if (!codeVal) {
        showAppAlert('خطأ', 'يرجى إدخال الكود.', false);
        return;
    }
    let codesDB = JSON.parse(localStorage.getItem('NEMO_MANUAL_CODES_DB') || '[]');
    codesDB.push({
        id: Date.now(),
        gems: parseInt(pkg),
        code: codeVal,
        usedBy: null,
        addedAt: new Date().toLocaleString('ar-EG')
    });
    localStorage.setItem('NEMO_MANUAL_CODES_DB', JSON.stringify(codesDB));
    document.getElementById('manualCodeValue').value = '';
    showAppAlert('تم الإضافة', `تم إضافة الكود لباقة ${pkg} جوهرة بنجاح.`);
    renderManualCodesAdmin();
}

function renderManualCodesAdmin() {
    const container = document.getElementById('manualCodesListContainer');
    if (!container) return;
    let codesDB = JSON.parse(localStorage.getItem('NEMO_MANUAL_CODES_DB') || '[]');
    if (codesDB.length === 0) {
        container.innerHTML = `<p class="text-gray-400 text-center text-[11px] py-4">لا توجد أكواد مضافة بعد.</p>`;
        return;
    }
    container.innerHTML = codesDB.map(c => `
        <div class="bg-white dark:bg-gray-800 p-2.5 rounded-xl border dark:border-gray-600 flex justify-between items-center gap-2">
            <div class="flex-1 min-w-0">
                <span class="text-[10px] font-bold ${c.usedBy ? 'text-red-500' : 'text-green-600'}">${c.usedBy ? '🔴 مستخدم' : '🟢 متاح'}</span>
                <p class="font-mono text-[11px] text-gray-700 dark:text-gray-200 truncate">${c.code}</p>
                <p class="text-[10px] text-gray-400">${c.gems} جوهرة ${c.usedBy ? `— بواسطة: ${c.usedBy}` : ''}</p>
            </div>
            <div class="flex gap-1 flex-shrink-0">
                <button onclick="adminEditManualCode(${c.id})" class="bg-amber-50 text-amber-700 hover:bg-amber-100 p-1.5 rounded-lg transition"><i class="fa-solid fa-pen text-xs"></i></button>
                <button onclick="adminDeleteManualCode(${c.id})" class="bg-red-50 text-red-600 hover:bg-red-100 p-1.5 rounded-lg transition"><i class="fa-solid fa-trash text-xs"></i></button>
            </div>
        </div>
    `).join('');
}

function adminEditManualCode(id) {
    let codesDB = JSON.parse(localStorage.getItem('NEMO_MANUAL_CODES_DB') || '[]');
    const codeObj = codesDB.find(c => c.id === id);
    if (!codeObj) return;
    const modal = document.getElementById('orderModal');
    const content = document.getElementById('modalContent');
    modal.classList.remove('hidden');
    content.innerHTML = `
        <div class="space-y-2 text-xs">
            <h3 class="font-black text-gray-900 dark:text-white text-sm">تعديل الكود</h3>
            <div>
                <label class="block mb-1 font-bold">الباقة (عدد الجواهر):</label>
                <select id="editCodeGems" class="w-full p-2 border dark:bg-gray-700 rounded-lg outline-none">
                    <option value="100" ${codeObj.gems == 100 ? 'selected' : ''}>100 جوهرة</option>
                    <option value="200" ${codeObj.gems == 200 ? 'selected' : ''}>200 جوهرة</option>
                    <option value="500" ${codeObj.gems == 500 ? 'selected' : ''}>500 جوهرة</option>
                </select>
            </div>
            <div>
                <label class="block mb-1 font-bold">الكود:</label>
                <input type="text" id="editCodeValue" value="${codeObj.code}" class="w-full p-2 border dark:bg-gray-700 rounded-lg outline-none font-mono">
            </div>
            <div class="flex gap-2 pt-1">
                <button onclick="saveEditedManualCode(${id})" class="flex-1 bg-brandPurple text-white font-bold py-2 rounded-xl">حفظ</button>
                <button onclick="closeOrderModal()" class="flex-1 bg-gray-100 text-gray-700 font-bold py-2 rounded-xl">إلغاء</button>
            </div>
        </div>
    `;
}

function saveEditedManualCode(id) {
    const newGems = parseInt(document.getElementById('editCodeGems').value);
    const newCode = document.getElementById('editCodeValue').value.trim();
    if (!newCode) {
        showAppAlert('خطأ', 'لا يمكن ترك حقل الكود فارغاً.', false);
        return;
    }
    let codesDB = JSON.parse(localStorage.getItem('NEMO_MANUAL_CODES_DB') || '[]');
    const idx = codesDB.findIndex(c => c.id === id);
    if (idx !== -1) {
        codesDB[idx].gems = newGems;
        codesDB[idx].code = newCode;
        localStorage.setItem('NEMO_MANUAL_CODES_DB', JSON.stringify(codesDB));
        showAppAlert('تم التعديل', 'تم تحديث الكود بنجاح.');
        renderManualCodesAdmin();
    }
    closeOrderModal();
}

function adminDeleteManualCode(id) {
    let codesDB = JSON.parse(localStorage.getItem('NEMO_MANUAL_CODES_DB') || '[]');
    codesDB = codesDB.filter(c => c.id !== id);
    localStorage.setItem('NEMO_MANUAL_CODES_DB', JSON.stringify(codesDB));
    renderManualCodesAdmin();
}

function renderAdminAccountsList() {
    const container = document.getElementById('adminAccountsListContainer');
    if (!container) return;
    let inventory = JSON.parse(localStorage.getItem('NEMO_INVENTORY_DB'));
    if (inventory.length === 0) {
        container.innerHTML = `<p class="text-gray-400 text-center text-[11px] py-4">لا توجد حسابات منشورة.</p>`;
        return;
    }
    container.innerHTML = inventory.map(acc => `
        <div class="bg-white dark:bg-gray-800 p-2.5 rounded-xl border dark:border-gray-600 flex justify-between items-center gap-2">
            <div class="flex items-center gap-2 flex-1 min-w-0">
                ${acc.images && acc.images.length > 0 ? `<img src="${acc.images[0]}" class="w-10 h-10 rounded-lg object-cover flex-shrink-0 border">` : `<div class="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center text-brandPurple flex-shrink-0"><i class="fa-solid fa-gamepad"></i></div>`}
                <div class="min-w-0">
                    <p class="font-bold text-[11px] text-gray-800 dark:text-white truncate">${acc.name}</p>
                    <p class="text-[10px] text-brandPurple font-bold">${acc.price.toLocaleString()} ج.س</p>
                    <span class="text-[10px] ${acc.isSold ? 'text-red-500' : 'text-green-600'} font-bold">${acc.isSold ? 'مُباع' : 'متاح'}</span>
                </div>
            </div>
            <div class="flex gap-1 flex-shrink-0">
                <button onclick="adminEditAccount(${acc.id})" class="bg-amber-50 text-amber-700 p-1.5 rounded-lg hover:bg-amber-100 transition"><i class="fa-solid fa-pen text-xs"></i></button>
                <button onclick="adminDeleteAccount(${acc.id})" class="bg-red-50 text-red-600 p-1.5 rounded-lg hover:bg-red-100 transition"><i class="fa-solid fa-trash text-xs"></i></button>
            </div>
        </div>
    `).join('');
}

// ---------- فحص الجلسة السابقة ----------
function checkAutoLoginSession() {
    const savedSession = localStorage.getItem('NEMO_ACTIVE_SESSION');
    if (savedSession) {
        const parsed = JSON.parse(savedSession);
        if (parsed.isAdmin) {
            activeUser = parsed;
        } else {
            let usersDB = JSON.parse(localStorage.getItem('NEMO_USERS_DB'));
            let found = usersDB.find(u => u.username === parsed.username);
            if (found) activeUser = found;
        }
        applyUserPreferences();
    }
}

// ---------- تهيئة الصفحة عند التحميل ----------
checkAutoLoginSession();
updateTranslation();
// لا نقوم بعرض أي فئة تلقائياً، نترك الأقسام مخفية
renderMainProducts(); // تجهيز المحتوى فقط
updateApplicationAuthUI();