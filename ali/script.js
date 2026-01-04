// ===== نظام الرقابة الأبوية المتكامل =====
// نظام كامل يعمل على جميع الأجهزة

"use strict";

// ===== حالة التطبيق =====
const AppState = {
    // المستخدم
    isParent: true,
    roomCode: '',
    username: '',
    
    // الاتصال
    isConnected: false,
    childConnected: false,
    connectionStatus: 'disconnected', // disconnected, connecting, connected, error
    
    // المحادثة
    messages: [],
    chatHistory: [],
    
    // الشاشة
    screenStreaming: false,
    screenQuality: 'medium', // low, medium, high
    lastScreenUpdate: null,
    
    // التحكم
    controlMode: 'normal', // normal, mouse, keyboard
    mousePosition: { x: 50, y: 50 },
    keyboardBuffer: '',
    
    // النظام
    startTime: null,
    sessionTimer: null,
    screenInterval: null,
    reconnectAttempts: 0,
    maxReconnectAttempts: 5,
    
    // الإعدادات
    settings: {
        autoLock: true,
        screenRecording: true,
        keyLogger: true,
        dailyLimit: 120, // دقائق
        allowedHours: { start: '15:00', end: '21:00' },
        blockedSites: ['facebook.com', 'youtube.com', 'twitter.com']
    },
    
    // بيانات الطفل
    childData: {
        activeApp: 'غير معروف',
        usageTime: 0,
        lastActivity: null,
        batteryLevel: 100,
        isCharging: false,
        networkStatus: 'connected'
    },
    
    // الإشعارات
    notifications: [],
    urgentMessages: []
};

// ===== ثوابت النظام =====
const Constants = {
    VERSION: '1.0.0',
    WEBSOCKET_URL: 'wss://your-server.com/ws', // في حالة الاتصال الحقيقي
    SCREEN_UPDATE_INTERVAL: 3000, // كل 3 ثواني
    RECONNECT_DELAY: 3000, // 3 ثواني
    MAX_MESSAGES: 100,
    SESSION_TIMEOUT: 3600000 // ساعة واحدة
};

// ===== مساعدات DOM =====
const DOM = {
    // شاشات
    loadingScreen: document.getElementById('loading'),
    loginScreen: document.getElementById('loginScreen'),
    parentScreen: document.getElementById('parentScreen'),
    childScreen: document.getElementById('childScreen'),
    
    // عناصر الدخول
    roleCards: document.querySelectorAll('.role-card'),
    roomCodeInput: document.getElementById('roomCode'),
    loginBtn: document.getElementById('loginBtn'),
    
    // واجهة الأب
    parentStatusDot: document.getElementById('parentStatusDot'),
    parentStatusText: document.getElementById('parentStatusText'),
    parentRoomCode: document.getElementById('parentRoomCode'),
    parentTime: document.getElementById('parentTime'),
    
    // الشاشة
    screenPlaceholder: document.getElementById('screenPlaceholder'),
    screenCanvas: document.getElementById('screenCanvas'),
    connectionProgress: document.getElementById('connectionProgress'),
    lastUpdate: document.getElementById('lastUpdate'),
    qualityStatus: document.getElementById('qualityStatus'),
    mouseStatus: document.getElementById('mouseStatus'),
    
    // المحادثة
    parentChat: document.getElementById('parentChat'),
    parentMessageInput: document.getElementById('parentMessageInput'),
    
    // التحكم
    controlButtons: document.getElementById('controlButtons'),
    systemConnection: document.getElementById('systemConnection'),
    sessionDuration: document.getElementById('sessionDuration'),
    lastActivity: document.getElementById('lastActivity'),
    responseSpeed: document.getElementById('responseSpeed'),
    
    // واجهة الطفل
    childStatusDot: document.getElementById('childStatusDot'),
    childStatusText: document.getElementById('childStatusText'),
    childRoomCode: document.getElementById('childRoomCode'),
    childChat: document.getElementById('childChat'),
    childMessageInput: document.getElementById('childMessageInput'),
    childUsageTime: document.getElementById('childUsageTime'),
    activeApp: document.getElementById('activeApp'),
    monitoringStatus: document.getElementById('monitoringStatus'),
    parentOnlineStatus: document.getElementById('parentOnlineStatus'),
    childAlerts: document.getElementById('childAlerts'),
    timeRemaining: document.getElementById('timeRemaining'),
    childTime: document.getElementById('childTime'),
    
    // الأجهزة
    deviceType: document.getElementById('deviceType'),
    batteryInfo: document.getElementById('batteryInfo'),
    
    // نوافذ
    sidebar: document.getElementById('sidebar'),
    overlay: document.getElementById('overlay'),
    mouseControl: document.getElementById('mouseControl'),
    appsModal: document.getElementById('appsModal'),
    settingsModal: document.getElementById('settingsModal'),
    
    // إشعارات
    notification: document.getElementById('notification'),
    notificationIcon: document.getElementById('notificationIcon'),
    notificationTitle: document.getElementById('notificationTitle'),
    notificationMessage: document.getElementById('notificationMessage'),
    urgentMessage: document.getElementById('urgentMessage'),
    urgentMessageText: document.getElementById('urgentMessageText')
};

// ===== تهيئة النظام =====
function initSystem() {
    console.log('🚀 تهيئة نظام الرقابة الأبوية...');
    
    // تهيئة أحداث الواجهة
    initEvents();
    
    // تحديث حالة النظام
    updateSystemStatus();
    
    // محاكاة اتصال الطفل
    simulateConnection();
    
    // بدء مؤقت الجلسة
    startSessionTimer();
    
    // تحديث الوقت
    updateClock();
    setInterval(updateClock, 1000);
    
    // إضافة رسالة ترحيبية
    addSystemMessage('مرحباً بك في نظام الرقابة الأبوية المتكامل');
    
    console.log('✅ النظام جاهز للاستخدام');
}

// ===== تهيئة الأحداث =====
function initEvents() {
    console.log('🎮 تهيئة أحداث النظام...');
    
    // أحداث اختيار الدور
    DOM.roleCards.forEach(card => {
        card.addEventListener('click', function() {
            selectRole(this.dataset.role);
        });
    });
    
    // حدث تسجيل الدخول
    DOM.loginBtn.addEventListener('click', login);
    
    // أحداث إدخال الرمز
    DOM.roomCodeInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') login();
    });
    
    // أحداث إرسال الرسائل
    if (DOM.parentMessageInput) {
        DOM.parentMessageInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') sendParentMessage();
        });
    }
    
    if (DOM.childMessageInput) {
        DOM.childMessageInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') sendChildMessage();
        });
    }
    
    // أحداث لوحة المفاتيح
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    // أحداث اللمس للجوال
    initTouchEvents();
    
    // مراقبة البطارية
    initBatteryMonitoring();
    
    // اكتشاف الجهاز
    detectDevice();
    
    console.log('✅ أحداث النظام جاهزة');
}

// ===== وظائف الدخول =====
function selectRole(role) {
    AppState.isParent = role === 'parent';
    
    DOM.roleCards.forEach(card => {
        card.classList.remove('active');
        if (card.dataset.role === role) {
            card.classList.add('active');
        }
    });
    
    showNotification(`تم اختيار دور ${AppState.isParent ? 'الأب' : 'الطفل'}`, 'success');
}

function generateRoomCode() {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    DOM.roomCodeInput.value = code;
    showNotification(`تم توليد الرمز: ${code}`, 'info');
    return code;
}

function login() {
    const roomCode = DOM.roomCodeInput.value.trim();
    
    if (roomCode.length !== 6 || !/^\d+$/.test(roomCode)) {
        showNotification('الرجاء إدخال رمز صحيح مكون من 6 أرقام', 'error');
        DOM.roomCodeInput.focus();
        return;
    }
    
    AppState.roomCode = roomCode;
    AppState.username = AppState.isParent ? 'الأب' : 'الطفل';
    
    // إخفاء شاشة الدخول
    DOM.loginScreen.classList.remove('active');
    
    if (AppState.isParent) {
        // عرض واجهة الأب
        DOM.parentScreen.style.display = 'block';
        DOM.parentRoomCode.textContent = roomCode;
        initParentInterface();
    } else {
        // عرض واجهة الطفل
        DOM.childScreen.style.display = 'block';
        DOM.childRoomCode.textContent = roomCode;
        initChildInterface();
    }
    
    showNotification(`تم الدخول للغرفة ${roomCode} ك${AppState.username}`, 'success');
    
    // إضافة رسالة نظام
    addSystemMessage(`مرحباً ${AppState.username}! تم الاتصال بنجاح.`);
    
    // محاكاة اتصال الطرف الآخر
    setTimeout(() => {
        if (AppState.isParent) {
            simulateChildConnection();
        } else {
            simulateParentConnection();
        }
    }, 2000);
}

// ===== واجهة الأب =====
function initParentInterface() {
    console.log('👨 تهيئة واجهة الأب...');
    
    // تحديث حالة الاتصال
    updateConnectionStatus();
    
    // توليد أزرار التحكم
    generateControlButtons();
    
    // محاكاة اتصال الطفل
    simulateChildConnection();
    
    // بدء عرض الشاشة
    startScreenSharing();
    
    // تحديث معلومات النظام
    updateSystemInfo();
    
    console.log('✅ واجهة الأب جاهزة');
}

function generateControlButtons() {
    const buttons = [
        { id: 'viewScreen', icon: 'fa-eye', text: 'عرض الشاشة', color: 'normal', action: 'view_screen' },
        { id: 'controlMouse', icon: 'fa-mouse-pointer', text: 'تحكم بالفأرة', color: 'normal', action: 'control_mouse' },
        { id: 'viewApps', icon: 'fa-window-restore', text: 'التطبيقات النشطة', color: 'normal', action: 'view_apps' },
        { id: 'lockPC', icon: 'fa-lock', text: 'قفل الجهاز', color: 'warning', action: 'lock_pc' },
        { id: 'shutdown', icon: 'fa-power-off', text: 'إيقاف التشغيل', color: 'danger', action: 'shutdown' },
        { id: 'blockNet', icon: 'fa-wifi-slash', text: 'قطع الإنترنت', color: 'normal', action: 'block_internet' },
        { id: 'viewFiles', icon: 'fa-folder', text: 'الملفات', color: 'normal', action: 'view_files' },
        { id: 'viewHistory', icon: 'fa-history', text: 'سجل التصفح', color: 'normal', action: 'view_history' },
        { id: 'takeScreenshot', icon: 'fa-camera', text: 'لقطة شاشة', color: 'success', action: 'take_screenshot' },
        { id: 'recordScreen', icon: 'fa-video', text: 'تسجيل شاشة', color: 'normal', action: 'record_screen' },
        { id: 'sendMessage', icon: 'fa-comment', text: 'رسالة عاجلة', color: 'warning', action: 'send_urgent' },
        { id: 'openSettings', icon: 'fa-cog', text: 'الإعدادات', color: 'normal', action: 'open_settings' }
    ];
    
    DOM.controlButtons.innerHTML = buttons.map(btn => `
        <button class="control-btn ${btn.color}" onclick="controlAction('${btn.action}')">
            <i class="fas ${btn.icon}"></i>
            <span>${btn.text}</span>
        </button>
    `).join('');
}

function controlAction(action) {
    if (!AppState.childConnected && action !== 'open_settings') {
        showNotification('الطفل غير متصل حالياً', 'error');
        return;
    }
    
    switch(action) {
        case 'view_screen':
            startScreenSharing();
            break;
        case 'control_mouse':
            openMouseControl();
            break;
        case 'view_apps':
            showAppsModal();
            break;
        case 'lock_pc':
            lockChildPC();
            break;
        case 'shutdown':
            shutdownChildPC();
            break;
        case 'block_internet':
            blockInternet();
            break;
        case 'view_files':
            showNotification('جاري تحميل الملفات...', 'warning');
            break;
        case 'view_history':
            showNotification('جاري تحميل سجل التصفح...', 'warning');
            break;
        case 'take_screenshot':
            captureScreen();
            break;
        case 'record_screen':
            toggleScreenRecording();
            break;
        case 'send_urgent':
            sendUrgentMessage();
            break;
        case 'open_settings':
            openSettings();
            break;
    }
}

// ===== واجهة الطفل =====
function initChildInterface() {
    console.log('👶 تهيئة واجهة الطفل...');
    
    // تحديث حالة الاتصال
    updateChildStatus();
    
    // تحديث معلومات الطفل
    updateChildInfo();
    
    // بدء مؤقت الاستخدام
    startUsageTimer();
    
    // إضافة إشعارات النظام
    addChildAlert('مرحباً! الأب يمكنه مراقبة نشاطك الآن.');
    addChildAlert('تذكر أن استخدام الكمبيوتر تحت إشراف الأب.');
    
    console.log('✅ واجهة الطفل جاهزة');
}

function updateChildInfo() {
    // محاكاة بيانات الطفل
    const apps = ['Google Chrome', 'Microsoft Word', 'YouTube', 'ألعاب', 'مستندات'];
    const randomApp = apps[Math.floor(Math.random() * apps.length)];
    
    DOM.activeApp.textContent = randomApp;
    DOM.monitoringStatus.textContent = 'نشطة';
    DOM.parentOnlineStatus.textContent = 'متصل';
    
    // تحديث الوقت المتبقي
    const remaining = AppState.settings.dailyLimit - Math.floor(AppState.childData.usageTime / 60);
    DOM.timeRemaining.textContent = `${remaining} دقيقة`;
    
    if (remaining < 30) {
        DOM.timeRemaining.parentElement.style.color = '#f44336';
        addChildAlert(`انتبه! الوقت المتبقي ${remaining} دقيقة فقط`);
    }
}

function addChildAlert(message) {
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert-item';
    alertDiv.textContent = `⚠️ ${message}`;
    DOM.childAlerts.appendChild(alertDiv);
    DOM.childAlerts.scrollTop = DOM.childAlerts.scrollHeight;
}

// ===== المحادثة =====
function sendParentMessage() {
    const message = DOM.parentMessageInput.value.trim();
    if (!message) return;
    
    addMessage({
        sender: 'الأب',
        content: message,
        time: new Date(),
        type: 'parent'
    }, DOM.parentChat);
    
    DOM.parentMessageInput.value = '';
    
    // محاكاة رد الطفل
    setTimeout(() => {
        const responses = [
            'نعم يا أبي',
            'حسناً سأفعل ذلك',
            'أنا أدرس الآن على الكمبيوتر',
            'هل يمكنني اللعب بعد الدراسة؟',
            'شكراً لك يا أبي',
            'لقد فهمت التعليمات'
        ];
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        
        addMessage({
            sender: 'الطفل',
            content: randomResponse,
            time: new Date(),
            type: 'child'
        }, DOM.parentChat);
    }, 1000 + Math.random() * 2000);
    
    showNotification('تم إرسال الرسالة للطفل', 'success');
}

function sendChildMessage() {
    const message = DOM.childMessageInput.value.trim();
    if (!message) return;
    
    addMessage({
        sender: 'الطفل',
        content: message,
        time: new Date(),
        type: 'child'
    }, DOM.childChat);
    
    DOM.childMessageInput.value = '';
    
    // محاكاة رد الأب
    setTimeout(() => {
        const responses = [
            'حسناً يا بني',
            'أفهم ما تقول',
            'استمر في عملك',
            'لا تستخدم الكمبيوتر لفترة طويلة',
            'رائع يا بني',
            'هل تحتاج مساعدة؟'
        ];
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        
        addMessage({
            sender: 'الأب',
            content: randomResponse,
            time: new Date(),
            type: 'parent'
        }, DOM.childChat);
    }, 1000 + Math.random() * 2000);
    
    showNotification('تم إرسال الرسالة للأب', 'success');
}

function addMessage(message, container) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${message.type}`;
    
    const timeStr = message.time.toLocaleTimeString('ar-EG', {
        hour: '2-digit',
        minute: '2-digit'
    });
    
    messageDiv.innerHTML = `
        <div class="message-header">
            <span class="message-sender">${message.sender}</span>
            <span class="message-time">${timeStr}</span>
        </div>
        <div class="message-content">${message.content}</div>
    `;
    
    container.appendChild(messageDiv);
    container.scrollTop = container.scrollHeight;
    
    // حفظ في السجل
    AppState.messages.push(message);
    if (AppState.messages.length > Constants.MAX_MESSAGES) {
        AppState.messages.shift();
    }
}

function addSystemMessage(message) {
    const targetChat = AppState.isParent ? DOM.parentChat : DOM.childChat;
    addMessage({
        sender: 'النظام',
        content: message,
        time: new Date(),
        type: 'system'
    }, targetChat);
}

// ===== الشاشة والتحكم =====
function startScreenSharing() {
    if (!AppState.isParent) return;
    
    AppState.screenStreaming = true;
    DOM.screenPlaceholder.style.display = 'none';
    DOM.screenCanvas.style.display = 'block';
    
    // محاكاة شاشة الطفل
    simulateScreenStreaming();
    
    showNotification('جاري عرض شاشة الطفل', 'success');
}

function simulateScreenStreaming() {
    if (!AppState.screenStreaming) return;
    
    const canvas = DOM.screenCanvas;
    const ctx = canvas.getContext('2d');
    
    // تحديث الشاشة كل 3 ثواني
    AppState.screenInterval = setInterval(() => {
        drawMockScreen(canvas, ctx);
        AppState.lastScreenUpdate = new Date();
        DOM.lastUpdate.textContent = AppState.lastScreenUpdate.toLocaleTimeString('ar-EG');
    }, Constants.SCREEN_UPDATE_INTERVAL);
    
    // الرسم الأولي
    drawMockScreen(canvas, ctx);
}

function drawMockScreen(canvas, ctx) {
    const width = 800;
    const height = 600;
    
    canvas.width = width;
    canvas.height = height;
    
    // خلفية سوداء
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, width, height);
    
    // خلفية سطح المكتب
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(20, 20, width - 40, height - 40);
    
    // شريط المهام
    ctx.fillStyle = '#2d2d2d';
    ctx.fillRect(20, 20, width - 40, 40);
    
    // أيقونات النوافذ
    ['#ff5f56', '#ffbd2e', '#27ca3f'].forEach((color, i) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(40 + i * 30, 40, 6, 0, Math.PI * 2);
        ctx.fill();
    });
    
    // ساعة النظام
    const now = new Date();
    const timeStr = now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    ctx.fillStyle = '#fff';
    ctx.font = '14px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(timeStr, width - 100, 45);
    
    // نوافذ التطبيقات
    const windows = [
        { title: 'Google Chrome', color: '#4285f4', x: 50, y: 80, active: true },
        { title: 'Microsoft Word', color: '#2b579a', x: 300, y: 80, active: false },
        { title: 'YouTube', color: '#ff0000', x: 50, y: 250, active: false },
        { title: 'ألعاب', color: '#00a859', x: 300, y: 250, active: false }
    ];
    
    windows.forEach(win => {
        // نافذة
        ctx.fillStyle = win.color;
        ctx.fillRect(win.x, win.y, 200, 150);
        
        // شريط العنوان
        ctx.fillStyle = win.active ? '#fff' : '#e0e0e0';
        ctx.fillRect(win.x, win.y, 200, 30);
        
        // عنوان النافذة
        ctx.fillStyle = win.active ? win.color : '#666';
        ctx.font = '12px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(win.title, win.x + 10, win.y + 20);
        
        // محتوى النافذة
        ctx.fillStyle = '#fff';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(win.active ? 'نشط الآن' : 'خلفية', win.x + 100, win.y + 90);
    });
    
    // معلومات النظام
    ctx.fillStyle = '#666';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`شاشة محاكاة - تحديث: ${new Date().toLocaleTimeString('ar-EG')}`, width / 2, height - 20);
}

function captureScreen() {
    if (!AppState.screenStreaming) {
        showNotification('لا توجد شاشة نشطة للتقاط', 'error');
        return;
    }
    
    const canvas = DOM.screenCanvas;
    const link = document.createElement('a');
    link.download = `لقطة-شاشة-${AppState.roomCode}-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    
    showNotification('تم حفظ لقطة الشاشة', 'success');
    addSystemMessage('تم التقاط لقطة شاشة من جهاز الطفل');
}

function toggleFullScreen() {
    const container = document.querySelector('.screen-container');
    
    if (!document.fullscreenElement) {
        if (container.requestFullscreen) {
            container.requestFullscreen();
        }
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
}

function refreshScreen() {
    if (AppState.screenStreaming) {
        const canvas = DOM.screenCanvas;
        const ctx = canvas.getContext('2d');
        drawMockScreen(canvas, ctx);
        showNotification('تم تحديث الشاشة', 'success');
    }
}

// ===== التحكم بالفأرة =====
function openMouseControl() {
    DOM.mouseControl.classList.add('active');
    DOM.overlay.classList.add('active');
    
    // إعداد لوحة الفأرة
    const mousePad = document.getElementById('mousePad');
    const cursor = document.getElementById('mouseCursor');
    
    let isDragging = false;
    
    mousePad.addEventListener('mousedown', startDrag);
    mousePad.addEventListener('touchstart', startDragTouch);
    
    function startDrag(e) {
        e.preventDefault();
        isDragging = true;
        updateCursor(e.clientX, e.clientY);
    }
    
    function startDragTouch(e) {
        e.preventDefault();
        isDragging = true;
        const touch = e.touches[0];
        updateCursor(touch.clientX, touch.clientY);
    }
    
    function drag(e) {
        if (!isDragging) return;
        updateCursor(e.clientX, e.clientY);
    }
    
    function dragTouch(e) {
        if (!isDragging) return;
        const touch = e.touches[0];
        updateCursor(touch.clientX, touch.clientY);
    }
    
    function stopDrag() {
        isDragging = false;
    }
    
    function updateCursor(clientX, clientY) {
        const rect = mousePad.getBoundingClientRect();
        let x = clientX - rect.left;
        let y = clientY - rect.top;
        
        // الحدود
        x = Math.max(0, Math.min(x, rect.width));
        y = Math.max(0, Math.min(y, rect.height));
        
        cursor.style.left = `${x}px`;
        cursor.style.top = `${y}px`;
        
        // حفظ الموقع
        AppState.mousePosition.x = Math.round((x / rect.width) * 100);
        AppState.mousePosition.y = Math.round((y / rect.height) * 100);
        
        // تحديث حالة الفأرة
        DOM.mouseStatus.textContent = `نشطة (${AppState.mousePosition.x}%, ${AppState.mousePosition.y}%)`;
    }
    
    mousePad.addEventListener('mousemove', drag);
    mousePad.addEventListener('touchmove', dragTouch);
    
    mousePad.addEventListener('mouseup', stopDrag);
    mousePad.addEventListener('touchend', stopDrag);
    mousePad.addEventListener('mouseleave', stopDrag);
}

function sendMouseClick(button) {
    const pos = AppState.mousePosition;
    showNotification(`تم النقر بالزر ${button} عند (${pos.x}%, ${pos.y}%)`, 'success');
    
    addSystemMessage(`تم التحكم بفأرة الطفل: نقر ${button} عند (${pos.x}%, ${pos.y}%)`);
}

function sendKeyboardText() {
    const input = document.getElementById('keyboardInput');
    const text = input.value.trim();
    
    if (text) {
        showNotification(`تم إرسال النص: ${text}`, 'success');
        addSystemMessage(`تم إرسال نص للطفل: ${text}`);
        input.value = '';
    }
}

// ===== نوافذ النظام =====
function showAppsModal() {
    DOM.appsModal.classList.add('active');
    DOM.overlay.classList.add('active');
    
    // توليد قائمة تطبيقات محاكاة
    const appsList = document.getElementById('appsList');
    const apps = [
        { name: 'Google Chrome', status: 'active', cpu: '45%', memory: '850MB' },
        { name: 'Microsoft Word', status: 'active', cpu: '25%', memory: '420MB' },
        { name: 'YouTube', status: 'active', cpu: '30%', memory: '650MB' },
        { name: 'ألعاب', status: 'active', cpu: '60%', memory: '1.2GB' },
        { name: 'مستكشف الملفات', status: 'background', cpu: '5%', memory: '120MB' },
        { name: 'برنامج مكافحة الفيروسات', status: 'background', cpu: '10%', memory: '300MB' }
    ];
    
    appsList.innerHTML = apps.map(app => `
        <div class="app-item">
            <div class="app-info">
                <h4>${app.name}</h4>
                <div class="app-details">
                    <span>استخدام المعالج: ${app.cpu}</span>
                    <span>الذاكرة: ${app.memory}</span>
                    <span class="app-status ${app.status}">${app.status === 'active' ? 'نشط' : 'خلفية'}</span>
                </div>
            </div>
            <div class="app-actions">
                <button class="apps-btn" onclick="closeApp('${app.name}')">
                    <i class="fas fa-times"></i>
                    <span>إغلاق</span>
                </button>
            </div>
        </div>
    `).join('');
}

function closeApp(appName) {
    showNotification(`جاري إغلاق ${appName}...`, 'warning');
    
    setTimeout(() => {
        showNotification(`تم إغلاق ${appName}`, 'success');
        addSystemMessage(`تم إغلاق التطبيق: ${appName}`);
        showAppsModal(); // تحديث القائمة
    }, 1000);
}

function closeAllApps() {
    if (confirm('هل تريد إغلاق جميع التطبيقات على جهاز الطفل؟')) {
        showNotification('جاري إغلاق جميع التطبيقات...', 'warning');
        
        setTimeout(() => {
            showNotification('تم إغلاق جميع التطبيقات', 'success');
            addSystemMessage('تم إغلاق جميع التطبيقات على جهاز الطفل');
            closeModal('appsModal');
        }, 2000);
    }
}

function refreshApps() {
    showNotification('جاري تحديث قائمة التطبيقات...', 'info');
    setTimeout(showAppsModal, 500);
}

function openSettings() {
    DOM.settingsModal.classList.add('active');
    DOM.overlay.classList.add('active');
    
    // تحميل الإعدادات الحالية
    document.getElementById('autoLock').checked = AppState.settings.autoLock;
    document.getElementById('screenRecording').checked = AppState.settings.screenRecording;
    document.getElementById('keyLogger').checked = AppState.settings.keyLogger;
    document.getElementById('dailyLimit').value = AppState.settings.dailyLimit;
    document.getElementById('startTime').value = AppState.settings.allowedHours.start;
    document.getElementById('endTime').value = AppState.settings.allowedHours.end;
    
    // تحديث قائمة المواقع المحظورة
    updateBlockedSitesList();
}

function updateBlockedSitesList() {
    const sitesList = document.getElementById('blockedSitesList');
    sitesList.innerHTML = AppState.settings.blockedSites.map(site => `
        <div class="site-item">
            <span>${site}</span>
            <button onclick="removeBlockedSite('${site}')">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `).join('');
}

function addBlockedSite() {
    const input = document.getElementById('newSite');
    const site = input.value.trim().toLowerCase();
    
    if (site && !AppState.settings.blockedSites.includes(site)) {
        AppState.settings.blockedSites.push(site);
        updateBlockedSitesList();
        input.value = '';
        showNotification(`تم حظر الموقع: ${site}`, 'success');
    }
}

function removeBlockedSite(site) {
    AppState.settings.blockedSites = AppState.settings.blockedSites.filter(s => s !== site);
    updateBlockedSitesList();
    showNotification(`تم إلغاء حظر الموقع: ${site}`, 'success');
}

function saveSettings() {
    // حفظ الإعدادات
    AppState.settings.autoLock = document.getElementById('autoLock').checked;
    AppState.settings.screenRecording = document.getElementById('screenRecording').checked;
    AppState.settings.keyLogger = document.getElementById('keyLogger').checked;
    AppState.settings.dailyLimit = parseInt(document.getElementById('dailyLimit').value);
    AppState.settings.allowedHours = {
        start: document.getElementById('startTime').value,
        end: document.getElementById('endTime').value
    };
    
    showNotification('تم حفظ الإعدادات بنجاح', 'success');
    closeModal('settingsModal');
    addSystemMessage('تم تحديث إعدادات النظام');
}

function resetSettings() {
    if (confirm('هل تريد استعادة الإعدادات الافتراضية؟')) {
        AppState.settings = {
            autoLock: true,
            screenRecording: true,
            keyLogger: true,
            dailyLimit: 120,
            allowedHours: { start: '15:00', end: '21:00' },
            blockedSites: ['facebook.com', 'youtube.com', 'twitter.com']
        };
        
        openSettings(); // إعادة فتح النافذة مع الإعدادات الجديدة
        showNotification('تم استعادة الإعدادات الافتراضية', 'success');
    }
}

// ===== وظائف التحكم =====
function lockChildPC() {
    if (confirm('هل تريد قفل جهاز الطفل فوراً؟')) {
        showNotification('جاري قفل جهاز الطفل...', 'warning');
        
        setTimeout(() => {
            showNotification('تم قفل جهاز الطفل بنجاح', 'success');
            addSystemMessage('تم قفل جهاز الطفل');
            
            // إضافة رسالة للطفل
            if (!AppState.isParent) {
                addChildAlert('⚠️ تم قفل الكمبيوتر من قبل الأب');
            }
        }, 1500);
    }
}

function shutdownChildPC() {
    if (confirm('هل تريد إيقاف تشغيل جهاز الطفل؟')) {
        showNotification('جاري إيقاف تشغيل جهاز الطفل...', 'warning');
        
        setTimeout(() => {
            showNotification('تم إيقاف تشغيل جهاز الطفل', 'success');
            addSystemMessage('تم إيقاف تشغيل جهاز الطفل');
            
            // إضافة رسالة للطفل
            if (!AppState.isParent) {
                addChildAlert('⚠️ سيتم إيقاف التشغيل خلال 30 ثانية');
            }
        }, 1500);
    }
}

function blockInternet() {
    if (confirm('هل تريد قطع الإنترنت عن جهاز الطفل مؤقتاً؟')) {
        showNotification('جاري قطع الإنترنت...', 'warning');
        
        setTimeout(() => {
            showNotification('تم قطع الإنترنت عن جهاز الطفل', 'success');
            addSystemMessage('تم قطع الإنترنت عن جهاز الطفل');
            
            // إضافة رسالة للطفل
            if (!AppState.isParent) {
                addChildAlert('⚠️ تم قطع الإنترنت من قبل الأب');
            }
        }, 1500);
    }
}

function toggleScreenRecording() {
    if (AppState.settings.screenRecording) {
        AppState.settings.screenRecording = false;
        showNotification('تم إيقاف تسجيل الشاشة', 'info');
    } else {
        AppState.settings.screenRecording = true;
        showNotification('تم تفعيل تسجيل الشاشة', 'success');
    }
}

function sendUrgentMessage() {
    const message = prompt('أدخل الرسالة العاجلة للطفل:');
    if (message) {
        showNotification('تم إرسال الرسالة العاجلة', 'success');
        addSystemMessage(`تم إرسال رسالة عاجلة: ${message}`);
        
        // محاكاة عرض الرسالة العاجلة للطفل
        if (!AppState.isParent) {
            showUrgentMessage(message);
        }
    }
}

// ===== المحاكاة =====
function simulateConnection() {
    console.log('📡 محاكاة اتصال النظام...');
    
    setTimeout(() => {
        AppState.isConnected = true;
        AppState.connectionStatus = 'connected';
        updateConnectionStatus();
        showNotification('تم الاتصال بالنظام بنجاح', 'success');
    }, 2000);
}

function simulateChildConnection() {
    if (!AppState.isParent) return;
    
    setTimeout(() => {
        AppState.childConnected = true;
        updateConnectionStatus();
        showNotification('تم اتصال الطفل بالنظام', 'success');
        addSystemMessage('تم اتصال الطفل. يمكنك الآن التحكم بجهازه.');
        
        // تحديث شريط التقدم
        if (DOM.connectionProgress) {
            DOM.connectionProgress.style.width = '100%';
        }
    }, 3000);
}

function simulateParentConnection() {
    if (AppState.isParent) return;
    
    setTimeout(() => {
        showNotification('تم الاتصال بالأب بنجاح', 'success');
        addSystemMessage('تم الاتصال بالأب. يمكنك الآن التحدث معه.');
    }, 2000);
}

// ===== إشعارات النظام =====
function showNotification(message, type = 'success') {
    const notification = DOM.notification;
    const icon = DOM.notificationIcon;
    const title = DOM.notificationTitle;
    const msg = DOM.notificationMessage;
    
    // تعيين النص
    title.textContent = type === 'success' ? 'تم بنجاح' :
                       type === 'error' ? 'خطأ' :
                       type === 'warning' ? 'تحذير' : 'معلومات';
    msg.textContent = message;
    
    // تعيين الأيقونة
    icon.className = type === 'success' ? 'fas fa-check-circle' :
                    type === 'error' ? 'fas fa-exclamation-circle' :
                    type === 'warning' ? 'fas fa-exclamation-triangle' : 'fas fa-info-circle';
    
    // تعيين اللون
    notification.className = `notification ${type}`;
    
    // إظهار الإشعار
    notification.classList.add('active');
    
    // إخفاء الإشعار بعد 3 ثواني
    setTimeout(() => {
        notification.classList.remove('active');
    }, 3000);
    
    // حفظ في السجل
    AppState.notifications.push({
        type: type,
        message: message,
        time: new Date()
    });
}

function showUrgentMessage(message) {
    DOM.urgentMessageText.textContent = message;
    DOM.urgentMessage.classList.add('active');
    
    // صوت تنبيه
    playNotificationSound();
}

function acknowledgeUrgent() {
    DOM.urgentMessage.classList.remove('active');
    showNotification('تم الاستلام', 'success');
}

function closeNotification() {
    DOM.notification.classList.remove('active');
}

function playNotificationSound() {
    try {
        const audio = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA==');
        audio.volume = 0.3;
        audio.play().catch(() => {});
    } catch (e) {
        console.log('لا يمكن تشغيل الصوت');
    }
}

// ===== مساعدات النظام =====
function updateConnectionStatus() {
    if (!AppState.isParent) return;
    
    if (AppState.childConnected) {
        DOM.parentStatusDot.className = 'status-dot connected';
        DOM.parentStatusText.textContent = 'متصل بالطفل';
        DOM.parentStatusText.style.color = 'var(--success-color)';
        DOM.systemConnection.textContent = 'متصل';
    } else if (AppState.isConnected) {
        DOM.parentStatusDot.className = 'status-dot';
        DOM.parentStatusText.textContent = 'في انتظار الطفل';
        DOM.parentStatusText.style.color = 'var(--warning-color)';
        DOM.systemConnection.textContent = 'في الانتظار';
    } else {
        DOM.parentStatusDot.className = 'status-dot';
        DOM.parentStatusText.textContent = 'غير متصل';
        DOM.parentStatusText.style.color = 'var(--danger-color)';
        DOM.systemConnection.textContent = 'غير متصل';
    }
}

function updateChildStatus() {
    if (AppState.isParent) return;
    
    DOM.childStatusDot.className = 'status-dot connected';
    DOM.childStatusText.textContent = 'متصل بالأب';
}

function updateSystemStatus() {
    // تحديث حالة النظام كل 5 ثواني
    setInterval(() => {
        if (AppState.isParent && DOM.responseSpeed) {
            const speed = Math.floor(Math.random() * 50) + 50; // 50-100ms
            DOM.responseSpeed.textContent = `${speed}ms`;
        }
    }, 5000);
}

function updateSystemInfo() {
    setInterval(() => {
        if (AppState.isParent) {
            const now = new Date();
            DOM.lastActivity.textContent = now.toLocaleTimeString('ar-EG', {
                hour: '2-digit',
                minute: '2-digit'
            });
        }
    }, 60000); // كل دقيقة
}

function startSessionTimer() {
    AppState.startTime = new Date();
    
    AppState.sessionTimer = setInterval(() => {
        if (AppState.startTime) {
            const now = new Date();
            const diff = Math.floor((now - AppState.startTime) / 1000);
            const hours = Math.floor(diff / 3600);
            const minutes = Math.floor((diff % 3600) / 60);
            const seconds = diff % 60;
            
            // تحديث وقت الجلسة
            if (DOM.sessionDuration) {
                DOM.sessionDuration.textContent = 
                    `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
            }
            
            // تحديث وقت الطفل
            if (!AppState.isParent) {
                AppState.childData.usageTime = diff;
                const usageHours = Math.floor(diff / 3600);
                const usageMinutes = Math.floor((diff % 3600) / 60);
                DOM.childUsageTime.textContent = 
                    `${usageHours.toString().padStart(2, '0')}:${usageMinutes.toString().padStart(2, '0')}`;
            }
        }
    }, 1000);
}

function startUsageTimer() {
    if (AppState.isParent) return;
    
    setInterval(() => {
        AppState.childData.usageTime++;
        
        // تحقق من الحد اليومي
        if (AppState.childData.usageTime >= AppState.settings.dailyLimit * 60) {
            addChildAlert('⚠️ لقد وصلت للحد اليومي لاستخدام الكمبيوتر!');
            showNotification('تم الوصول للحد اليومي', 'warning');
        }
        
        // تحديث كل دقيقة
        if (AppState.childData.usageTime % 60 === 0) {
            updateChildInfo();
        }
    }, 1000);
}

function updateClock() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('ar-EG', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    
    if (DOM.parentTime) {
        DOM.parentTime.textContent = timeStr;
    }
    
    if (DOM.childTime) {
        DOM.childTime.textContent = timeStr;
    }
}

// ===== اكتشاف الجهاز =====
function detectDevice() {
    const ua = navigator.userAgent;
    let device = 'جهاز كمبيوتر';
    
    if (/android/i.test(ua)) {
        device = 'هاتف Android';
    } else if (/iPad|iPhone|iPod/.test(ua)) {
        device = 'جهاز iOS';
    } else if (/Windows/.test(ua)) {
        device = 'كمبيوتر Windows';
    } else if (/Mac/.test(ua)) {
        device = 'كمبيوتر Mac';
    } else if (/Linux/.test(ua)) {
        device = 'كمبيوتر Linux';
    }
    
    if (DOM.deviceType) {
        DOM.deviceType.textContent = device;
    }
    
    return device;
}

function initBatteryMonitoring() {
    if ('getBattery' in navigator) {
        navigator.getBattery().then(battery => {
            updateBatteryStatus(battery);
            
            battery.addEventListener('levelchange', () => {
                updateBatteryStatus(battery);
            });
            
            battery.addEventListener('chargingchange', () => {
                updateBatteryStatus(battery);
            });
        });
    }
}

function updateBatteryStatus(battery) {
    const level = Math.round(battery.level * 100);
    let icon = 'fa-battery-empty';
    
    if (level > 80) icon = 'fa-battery-full';
    else if (level > 60) icon = 'fa-battery-three-quarters';
    else if (level > 40) icon = 'fa-battery-half';
    else if (level > 20) icon = 'fa-battery-quarter';
    
    const status = battery.charging ? 'يشحن' : '';
    
    if (DOM.batteryInfo) {
        DOM.batteryInfo.innerHTML = `
            <i class="fas ${icon}"></i>
            <span>${level}% ${status}</span>
        `;
    }
}

// ===== أحداث اللمس =====
function initTouchEvents() {
    // تحسين تجربة اللمس للجوال
    document.addEventListener('touchstart', function() {}, {passive: true});
    
    // منع تكبير الصفحة باللمس المزدوج
    let lastTouchEnd = 0;
    document.addEventListener('touchend', function(event) {
        const now = Date.now();
        if (now - lastTouchEnd <= 300) {
            event.preventDefault();
        }
        lastTouchEnd = now;
    }, false);
}

// ===== اختصارات لوحة المفاتيح =====
function handleKeyboardShortcuts(e) {
    // Ctrl + Enter: إرسال رسالة
    if (e.ctrlKey && e.key === 'Enter') {
        if (AppState.isParent && DOM.parentMessageInput) {
            sendParentMessage();
        } else if (!AppState.isParent && DOM.childMessageInput) {
            sendChildMessage();
        }
        e.preventDefault();
    }
    
    // Ctrl + S: لقطة شاشة
    if (e.ctrlKey && e.key === 's') {
        captureScreen();
        e.preventDefault();
    }
    
    // Ctrl + M: التحكم بالفأرة
    if (e.ctrlKey && e.key === 'm') {
        openMouseControl();
        e.preventDefault();
    }
    
    // Ctrl + L: قفل الجهاز
    if (e.ctrlKey && e.key === 'l') {
        lockChildPC();
        e.preventDefault();
    }
    
    // Ctrl + Q: تسجيل الخروج
    if (e.ctrlKey && e.key === 'q') {
        logout();
        e.preventDefault();
    }
    
    // Esc: إغلاق النوافذ
    if (e.key === 'Escape') {
        closeAllModals();
    }
}

// ===== وظائف الواجهة =====
function toggleSidebar() {
    DOM.sidebar.classList.toggle('active');
    DOM.overlay.classList.toggle('active');
}

function toggleChat() {
    const chatSection = document.querySelector('.chat-section');
    chatSection.classList.toggle('active');
}

function showSection(section) {
    console.log(`عرض قسم: ${section}`);
    showNotification(`تم فتح قسم ${section}`, 'info');
}

function showHelp() {
    alert(`
🔍 مساعدة نظام الرقابة الأبوية:

📱 للاستخدام على الجوال:
- افتح الرابط في Chrome
- اضغط على القائمة (النقاط الثلاث)
- اختر "إضافة إلى الشاشة الرئيسية"

👨 للأب:
1. اختر دور "الأب"
2. أدخل رقم المحادثة
3. انتظر اتصال الطفل
4. استخدم أدوات التحكم للتحكم بجهازه

👶 للطفل:
1. اختر دور "الطفل"
2. أدخل نفس رقم المحادثة
3. ابدأ المحادثة مع الأب
4. اتبع تعليمات الأب

🎮 اختصارات لوحة المفاتيح:
- Ctrl + Enter: إرسال رسالة
- Ctrl + S: لقطة شاشة
- Ctrl + M: التحكم بالفأرة
- Ctrl + L: قفل الجهاز
- Esc: إغلاق النوافذ

🛡️ ملاحظات أمنية:
- النظام لأغراض المراقبة الأبوية المشروعة فقط
- أخبر الطفل بأنه تحت المراقبة
- احترم خصوصية الطفل
- استخدم النظام بشكل أخلاقي
    `);
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        DOM.overlay.classList.remove('active');
    }
}

function closeAllModals() {
    document.querySelectorAll('.modal.active').forEach(modal => {
        modal.classList.remove('active');
    });
    DOM.overlay.classList.remove('active');
}

function logout() {
    if (confirm('هل تريد تسجيل الخروج من النظام؟')) {
        // تنظيف المؤقتات
        if (AppState.sessionTimer) clearInterval(AppState.sessionTimer);
        if (AppState.screenInterval) clearInterval(AppState.screenInterval);
        
        // إخفاء جميع الشاشات
        document.querySelectorAll('.screen').forEach(screen => {
            screen.style.display = 'none';
        });
        
        // إظهار شاشة الدخول
        DOM.loginScreen.classList.add('active');
        
        // إعادة تعيين الحالة
        AppState.isConnected = false;
        AppState.childConnected = false;
        AppState.screenStreaming = false;
        AppState.messages = [];
        
        showNotification('تم تسجيل الخروج بنجاح', 'success');
    }
}

// ===== بدء النظام =====
// تشغيل النظام عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    console.log('📄 الصفحة تم تحميلها');
    
    // إخفاء شاشة التحميل
    setTimeout(() => {
        if (DOM.loadingScreen) {
            DOM.loadingScreen.style.display = 'none';
        }
        
        // عرض شاشة الدخول
        DOM.loginScreen.classList.add('active');
        
        // تهيئة النظام
        initSystem();
    }, 2000);
});

// التأكد من تحميل الصفحة بالكامل
window.addEventListener('load', function() {
    console.log('✅ النظام جاهز تماماً');
    
    // تشغيل تهيئة إضافية
    if (typeof initSystem === 'function') {
        initSystem();
    }
});

// ===== وظائف لاستكشاف الأخطاء =====
function debugSystem() {
    console.log('🐛 استكشاف أخطاء النظام:');
    console.log('- حالة التطبيق:', AppState);
    console.log('- عناصر DOM:', {
        loadingScreen: !!DOM.loadingScreen,
        loginScreen: !!DOM.loginScreen,
        parentScreen: !!DOM.parentScreen,
        childScreen: !!DOM.childScreen
    });
    console.log('- حجم الشاشة:', window.innerWidth, 'x', window.innerHeight);
    console.log('- المتصفح:', navigator.userAgent);
}

// جعل وظائف التصحيح متاحة عالمياً
window.debugSystem = debugSystem;
window.AppState = AppState;