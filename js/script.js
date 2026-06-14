// ========== ДАННЫЕ МЕНЮ ==========
const menuData = [
    { id: 1, name: "Стейк из мраморной говядины", description: "Нежнейший стейк с розмарином и трюфельным маслом", price: 2800, category: "main", image: "img/steak.png", popular: true },
    { id: 2, name: "Цезарь с креветками", description: "Классический соус, пармезан, тигровые креветки", price: 850, category: "appetizers", image: "img/cesar.jpg", popular: true },
    { id: 3, name: "Том Ям с морепродуктами", description: "Острый суп с креветками, кальмарами, мидиями", price: 650, category: "soups", image: "img/tomyam.jpg", popular: true },
    { id: 4, name: "Утиная грудка", description: "С карамелизированным апельсином и соусом демиглас", price: 1850, category: "main", image: "img/duck.jpg", popular: false },
    { id: 5, name: "Чизкейк Нью-Йорк", description: "Классический чизкейк с ягодным соусом", price: 450, category: "desserts", image: "img/cheesecake.jpg", popular: true },
    { id: 6, name: "Паста Карбонара", description: "С беконом, яйцом и пармезаном", price: 720, category: "main", image: "img/carbonara.jpg", popular: false },
    { id: 7, name: "Брускетта с томатами", description: "Хрустящий хлеб с чесноком, томатами и базиликом", price: 350, category: "appetizers", image: "img/bruschetta.jpg", popular: false },
    { id: 8, name: "Бургер с трюфелем", description: "Говяжья котлета, трюфельный соус, руккола", price: 950, category: "main", image: "img/burger.png", popular: true },
    { id: 9, name: "Лимончелло", description: "Итальянский лимонный ликер", price: 380, category: "drinks", image: "img/limoncello.png", popular: false }
];

// ========== КОРЗИНА (localStorage) ==========
let cart = JSON.parse(localStorage.getItem('restaurantCart')) || [];

function saveCart() {
    localStorage.setItem('restaurantCart', JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.querySelectorAll('.cart-count').forEach(el => el.textContent = totalItems);
}

function addToCart(productId) {
    const product = menuData.find(p => p.id === productId);
    if (!product) return;
    
    const existing = cart.find(item => item.id === productId);
    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }
    saveCart();
    showNotification(`"${product.name}" добавлено в корзину`);
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    renderCart();
}

function updateQuantity(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            renderCart();
        }
    }
}

function clearCart() {
    if (confirm('Очистить всю корзину?')) {
        cart = [];
        saveCart();
        renderCart();
        showNotification('Корзина очищена');
    }
}

function showNotification(msg) {
    const toast = document.createElement('div');
    toast.innerHTML = `<i class="fas fa-check-circle"></i> ${msg}`;
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: #4caf50;
        color: #fff;
        padding: 12px 24px;
        border-radius: 8px;
        z-index: 1000;
        animation: slideIn 0.3s ease;
        font-weight: 500;
        box-shadow: 0 3px 10px rgba(0,0,0,0.2);
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
}

// ========== ОТОБРАЖЕНИЕ МЕНЮ ==========
function renderMenu(dishes) {
    const grid = document.getElementById('menu-grid');
    if (!grid) return;
    
    if (dishes.length === 0) {
        grid.innerHTML = '<div style="text-align:center; grid-column:1/-1; padding: 3rem;">🍽 Блюда не найдены</div>';
        return;
    }
    
    grid.innerHTML = dishes.map(dish => `
        <div class="dish-card">
            <img src="${dish.image || 'img/placeholder.jpg'}" class="dish-card__image" alt="${dish.name}">
            <div class="dish-card__content">
                <h3 class="dish-card__title">${dish.name}</h3>
                <p class="dish-card__description">${dish.description}</p>
                <div class="dish-card__price">${dish.price.toLocaleString()} ₽</div>
                <button class="dish-card__btn" onclick="addToCart(${dish.id})">
                    <i class="fas fa-shopping-cart"></i> В корзину
                </button>
            </div>
        </div>
    `).join('');
}

function renderPopularDishes() {
    const container = document.getElementById('popular-dishes');
    if (!container) return;
    
    const popular = menuData.filter(dish => dish.popular).slice(0, 4);
    container.innerHTML = popular.map(dish => `
        <div class="dish-card">
            <img src="${dish.image}" class="dish-card__image" alt="${dish.name}">
            <div class="dish-card__content">
                <h3 class="dish-card__title">${dish.name}</h3>
                <div class="dish-card__price">${dish.price.toLocaleString()} ₽</div>
                <button class="dish-card__btn" onclick="addToCart(${dish.id})">
                    <i class="fas fa-shopping-cart"></i> Заказать
                </button>
            </div>
        </div>
    `).join('');
}

// ========== ФИЛЬТРАЦИЯ ==========
function filterMenu() {
    const search = document.getElementById('search-input')?.value.toLowerCase() || '';
    const activeCat = document.querySelector('.filter-btn.active')?.dataset.category || 'all';
    const sortVal = document.getElementById('sort-select')?.value || 'default';
    
    let filtered = menuData.filter(dish => {
        const matchSearch = !search || dish.name.toLowerCase().includes(search) || dish.description.toLowerCase().includes(search);
        const matchCat = activeCat === 'all' || dish.category === activeCat;
        return matchSearch && matchCat;
    });
    
    if (sortVal === 'price-asc') filtered.sort((a, b) => a.price - b.price);
    if (sortVal === 'price-desc') filtered.sort((a, b) => b.price - a.price);
    
    renderMenu(filtered);
}

// ========== КОРЗИНА (страница cart.html) ==========
function renderCart() {
    const container = document.getElementById('cart-items');
    if (!container) return;
    
    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-basket"></i>
                <p>Корзина пуста</p>
                <a href="menu.html" class="btn btn--primary">Перейти в меню</a>
            </div>
        `;
        return;
    }
    
    container.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
            <img src="${item.image || 'img/placeholder.jpg'}" alt="${item.name}" class="cart-item__image">
            <div class="cart-item__info">
                <div class="cart-item__title">${item.name}</div>
                <div class="cart-item__price">${item.price.toLocaleString()} ₽</div>
                <div class="cart-item__quantity">
                    <button onclick="updateQuantity(${item.id}, -1)">−</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
            <button class="cart-item__remove" onclick="removeFromCart(${item.id})" title="Удалить">
                <i class="fas fa-trash-alt"></i>
            </button>
        </div>
    `).join('');
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const delivery = subtotal > 1500 ? 0 : 200;
    const total = subtotal + delivery;
    
    document.getElementById('cart-total-items').textContent = cart.reduce((s, i) => s + i.quantity, 0);
    document.getElementById('cart-subtotal').textContent = subtotal.toLocaleString() + ' ₽';
    document.getElementById('cart-delivery').textContent = delivery === 0 ? 'Бесплатно' : delivery + ' ₽';
    document.getElementById('cart-total').textContent = total.toLocaleString() + ' ₽';
}

// ========== БРОНИРОВАНИЯ ==========
let bookings = JSON.parse(localStorage.getItem('restaurantBookings')) || [];

function initBookingForm() {
    const form = document.getElementById('booking-form');
    if (!form) return;
    
    if (document.getElementById('date') && typeof flatpickr !== 'undefined') {
        flatpickr('#date', {
            locale: 'ru',
            minDate: 'today',
            dateFormat: 'Y-m-d',
            altInput: true,
            altFormat: 'd.m.Y'
        });
    }
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const newBooking = {
            id: Date.now(),
            name: document.getElementById('name').value,
            phone: document.getElementById('phone').value,
            date: document.getElementById('date').value,
            time: document.getElementById('time').value,
            guests: document.getElementById('guests').value,
            comment: document.getElementById('comment')?.value || '',
            status: 'new'
        };
        
        bookings.push(newBooking);
        localStorage.setItem('restaurantBookings', JSON.stringify(bookings));
        showNotification('✓ Бронирование отправлено! Мы свяжемся с вами');
        form.reset();
    });
}

// ========== АВТОРИЗАЦИЯ ==========
let users = JSON.parse(localStorage.getItem('restaurantUsers')) || [];

if (!users.some(u => u.email === 'admin@restaurant.ru')) {
    users.push({
        id: 1,
        name: 'Администратор',
        email: 'admin@restaurant.ru',
        password: btoa('admin123'),
        role: 'admin'
    });
    localStorage.setItem('restaurantUsers', JSON.stringify(users));
}

function initAuth() {
    const tabs = document.querySelectorAll('.auth-tab');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    if (tabs.length) {
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const formType = tab.dataset.form;
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                
                if (formType === 'login') {
                    if (loginForm) loginForm.classList.add('active');
                    if (registerForm) registerForm.classList.remove('active');
                } else {
                    if (registerForm) registerForm.classList.add('active');
                    if (loginForm) loginForm.classList.remove('active');
                }
            });
        });
    }
    
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            const hashedPassword = btoa(password);
            
            const user = users.find(u => u.email === email && u.password === hashedPassword);
            
            if (user) {
                localStorage.setItem('currentUser', JSON.stringify(user));
                showNotification(`Добро пожаловать, ${user.name}!`);
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            } else {
                showNotification('❌ Неверный email или пароль');
            }
        });
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('reg-name').value;
            const email = document.getElementById('reg-email').value;
            const password = document.getElementById('reg-password').value;
            
            if (users.some(u => u.email === email)) {
                showNotification('❌ Пользователь с таким email уже существует');
                return;
            }
            
            const newUser = {
                id: Date.now(),
                name: name,
                email: email,
                password: btoa(password),
                role: 'user'
            };
            
            users.push(newUser);
            localStorage.setItem('restaurantUsers', JSON.stringify(users));
            showNotification('✓ Регистрация успешна! Теперь войдите');
            
            const loginTab = document.querySelector('.auth-tab[data-form="login"]');
            if (loginTab) loginTab.click();
            registerForm.reset();
        });
    }
}

// ========== АДМИН-ПАНЕЛЬ ==========
function loadAdminPanel() {
    // Бронирования с действиями
    const bookingsList = document.getElementById('bookings-list');
    if (bookingsList) {
        if (bookings.length === 0) {
            bookingsList.innerHTML = '<tr><td colspan="7" style="text-align:center">Нет бронирований</td></tr>';
        } else {
            bookingsList.innerHTML = bookings.map(b => `
                <tr data-id="${b.id}">
                    <td>${b.date}</td>
                    <td>${b.time}</td>
                    <td>${b.name}</td>
                    <td>${b.phone}</td>
                    <td>${b.guests}</td>
                    <td><span class="status-badge status-${getBookingStatusClass(b.status)}">${getBookingStatusText(b.status)}</span></td>
                    <td class="action-buttons">
                        <button class="action-btn confirm" onclick="updateBookingStatus(${b.id}, 'confirmed')">✅ Подтвердить</button>
                        <button class="action-btn delete" onclick="deleteBooking(${b.id})">🗑 Удалить</button>
                    </td>
                </tr>
            `).join('');
        }
    }
    
    // Заказы с действиями
    const ordersList = document.getElementById('orders-list');
    const orders = JSON.parse(localStorage.getItem('restaurantOrders')) || [];
    if (ordersList) {
        if (orders.length === 0) {
            ordersList.innerHTML = '<tr><td colspan="5" style="text-align:center">Нет заказов</td></tr>';
        } else {
            ordersList.innerHTML = orders.map(o => `
                <tr data-id="${o.id}">
                    <td>#${o.id}</td>
                    <td>${o.customer || 'Гость'}</td>
                    <td>${o.total?.toLocaleString() || 0} ₽</td>
                    <td><span class="status-badge status-${getOrderStatusClass(o.status)}">${getOrderStatusText(o.status)}</span></td>
                    <td class="action-buttons">
                        <button class="action-btn cooking" onclick="updateOrderStatus(${o.id}, 'cooking')" ${o.status === 'cooking' ? 'disabled style="opacity:0.5;"' : ''}>🍳 Готовить</button>
                        <button class="action-btn delivering" onclick="updateOrderStatus(${o.id}, 'delivering')" ${o.status === 'delivering' ? 'disabled style="opacity:0.5;"' : ''}>🚚 Доставка</button>
                        <button class="action-btn complete" onclick="updateOrderStatus(${o.id}, 'completed')" ${o.status === 'completed' ? 'disabled style="opacity:0.5;"' : ''}>✅ Завершить</button>
                        <button class="action-btn delete" onclick="deleteOrder(${o.id})">🗑 Удалить</button>
                    </td>
                </tr>
            `).join('');
        }
    }
}

// Вспомогательные функции для статусов бронирований
function getBookingStatusClass(status) {
    switch(status) {
        case 'new': return 'new';
        case 'confirmed': return 'confirmed';
        case 'cancelled': return 'cancelled';
        default: return 'new';
    }
}

function getBookingStatusText(status) {
    switch(status) {
        case 'new': return '🟡 Новая';
        case 'confirmed': return '✅ Подтверждена';
        case 'cancelled': return '❌ Отменена';
        default: return 'Новая';
    }
}

// Вспомогательные функции для статусов заказов
function getOrderStatusClass(status) {
    switch(status) {
        case 'new': return 'new';
        case 'cooking': return 'cooking';
        case 'delivering': return 'delivering';
        case 'completed': return 'completed';
        default: return 'new';
    }
}

function getOrderStatusText(status) {
    switch(status) {
        case 'new': return '🟡 Новый';
        case 'cooking': return '🍳 Готовится';
        case 'delivering': return '🚚 Доставляется';
        case 'completed': return '✅ Завершён';
        default: return 'Новый';
    }
}

// Функции для управления бронированиями
function updateBookingStatus(id, status) {
    const booking = bookings.find(b => b.id === id);
    if (booking) {
        booking.status = status;
        localStorage.setItem('restaurantBookings', JSON.stringify(bookings));
        showNotification(`Статус бронирования изменён на "${getBookingStatusText(status)}"`);
        loadAdminPanel();
    }
}

function deleteBooking(id) {
    if (confirm('Удалить это бронирование?')) {
        bookings = bookings.filter(b => b.id !== id);
        localStorage.setItem('restaurantBookings', JSON.stringify(bookings));
        showNotification('Бронирование удалено');
        loadAdminPanel();
    }
}

// Функции для управления заказами
function updateOrderStatus(id, status) {
    const orders = JSON.parse(localStorage.getItem('restaurantOrders')) || [];
    const order = orders.find(o => o.id === id);
    if (order) {
        order.status = status;
        localStorage.setItem('restaurantOrders', JSON.stringify(orders));
        showNotification(`Статус заказа #${id} изменён на "${getOrderStatusText(status)}"`);
        loadAdminPanel();
    }
}

function deleteOrder(id) {
    if (confirm('Удалить этот заказ?')) {
        let orders = JSON.parse(localStorage.getItem('restaurantOrders')) || [];
        orders = orders.filter(o => o.id !== id);
        localStorage.setItem('restaurantOrders', JSON.stringify(orders));
        showNotification(`Заказ #${id} удалён`);
        loadAdminPanel();
    }
}

// ========== ПРОВЕРКА АДМИНА В ХЕДЕРЕ ==========
function updateHeaderForAdmin() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const headerActions = document.querySelector('.header__actions');
    
    if (!headerActions) return;
    
    let adminBtn = document.querySelector('.admin-icon');
    
    if (currentUser && currentUser.role === 'admin') {
        if (!adminBtn) {
            const adminLink = document.createElement('a');
            adminLink.href = 'admin.html';
            adminLink.className = 'admin-icon';
            adminLink.innerHTML = '<i class="fas fa-shield-alt"></i>';
            adminLink.title = 'Админ-панель';
            adminLink.style.cssText = 'color:#fff; margin-left: 0.5rem;';
            
            const cartIcon = document.querySelector('.cart-icon');
            if (cartIcon) {
                cartIcon.parentNode.insertBefore(adminLink, cartIcon);
            } else {
                headerActions.appendChild(adminLink);
            }
        }
    } else {
        if (adminBtn) adminBtn.remove();
    }
}

// ========== АДМИН-ВКЛАДКИ ==========
function initAdminTabs() {
    const tabs = document.querySelectorAll('.admin-tab');
    if (!tabs.length) return;
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const tabId = tab.dataset.tab;
            document.querySelectorAll('.admin-tab-content').forEach(content => {
                content.classList.remove('active');
            });
            document.getElementById(`${tabId}-tab`).classList.add('active');
        });
    });
}

// ========== КАРТА ==========
function initMap() {
    const mapContainer = document.getElementById('map');
    if (!mapContainer) return;
    
    mapContainer.innerHTML = `
        <iframe 
            src="https://yandex.ru/map-widget/v1/?ll=37.618423%2C55.751244&z=16&pt=37.618423,55.751244,pm2rdm"
            width="100%" 
            height="100%" 
            frameborder="0"
            style="border-radius: 15px;"
            allowfullscreen>
        </iframe>
    `;
}

// ========== ИНИЦИАЛИЗАЦИЯ ==========
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    renderPopularDishes();
    renderMenu(menuData);
    renderCart();
    initBookingForm();
    initAuth();
    initAdminTabs();
    initMap();
    loadAdminPanel();
    updateHeaderForAdmin();
    
    const searchInput = document.getElementById('search-input');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const sortSelect = document.getElementById('sort-select');
    
    if (searchInput) searchInput.addEventListener('input', filterMenu);
    if (sortSelect) sortSelect.addEventListener('change', filterMenu);
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            filterMenu();
        });
    });
    
    const clearBtn = document.getElementById('clear-cart');
    if (clearBtn) clearBtn.addEventListener('click', clearCart);
    
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                showNotification('Корзина пуста');
                return;
            }
            const name = prompt('Введите ваше имя для заказа');
            if (name) {
                const orders = JSON.parse(localStorage.getItem('restaurantOrders')) || [];
                orders.push({
                    id: Date.now(),
                    customer: name,
                    items: [...cart],
                    total: cart.reduce((s, i) => s + i.price * i.quantity, 0),
                    status: 'new'
                });
                localStorage.setItem('restaurantOrders', JSON.stringify(orders));
                cart = [];
                saveCart();
                renderCart();
                showNotification('✓ Заказ оформлен!');
            }
        });
    }
});

const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
`;
document.head.appendChild(style);