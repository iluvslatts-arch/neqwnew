import { ProductManager } from './products.js';
import { AuthManager } from './auth.js';
import { CartManager } from './cart.js';
import { Slider } from './slider.js';
import { Notifications } from './utils.js';

class MusicStarApp {
    constructor() {
        this.productManager = new ProductManager();
        this.authManager = new AuthManager();
        this.cartManager = new CartManager();
        this.slider = null;
        
        this.currentPage = 'about';
        this.currentProductId = null;
        
        this.init();
    }
    
    init() {
        this.initSlider();
        this.renderProducts();
        this.setupEventListeners();
        this.updateUI();
    }
    
    initSlider() {
        this.slider = new Slider('slider-container', this.productManager.products);
        
        // Назначение обработчиков для слайдера
        document.getElementById('slider-prev').addEventListener('click', () => {
            this.slider.prev();
        });
        
        document.getElementById('slider-next').addEventListener('click', () => {
            this.slider.next();
        });
        
        // Обработчики для кнопок "Подробнее" в слайдере
        document.addEventListener('click', (e) => {
            if (e.target.closest('.view-product-btn')) {
                const productId = parseInt(e.target.closest('.view-product-btn').dataset.id);
                this.showProductPage(productId);
            }
        });
    }
    
    setupEventListeners() {
        // Навигация
        document.addEventListener('click', (e) => {
            if (e.target.matches('.nav-link')) {
                e.preventDefault();
                const targetId = e.target.getAttribute('href').substring(1);
                this.showPage(targetId);
            }
        });
        
        // Мобильное меню
        document.getElementById('mobile-menu-button').addEventListener('click', this.toggleMobileMenu.bind(this));
        
        // Авторизация
        document.getElementById('login-btn').addEventListener('click', () => this.showModal('login'));
        document.getElementById('register-btn').addEventListener('click', () => this.showModal('register'));
        
        // Корзина и заказы
        document.getElementById('cart-btn').addEventListener('click', () => this.showPage('cart'));
        document.getElementById('orders-btn').addEventListener('click', () => this.showPage('orders'));
        document.getElementById('logout-btn').addEventListener('click', () => this.logout());
        
        // Модальные окна
        document.getElementById('close-login-modal').addEventListener('click', () => this.hideModal('login'));
        document.getElementById('close-register-modal').addEventListener('click', () => this.hideModal('register'));
        document.getElementById('switch-to-register').addEventListener('click', () => {
            this.hideModal('login');
            this.showModal('register');
        });
        document.getElementById('switch-to-login').addEventListener('click', () => {
            this.hideModal('register');
            this.showModal('login');
        });
        
        // Формы
        document.getElementById('login-form').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('register-form').addEventListener('submit', (e) => this.handleRegister(e));
        
        // Каталог
        document.getElementById('back-to-catalog').addEventListener('click', () => this.showPage('catalog'));
        document.querySelectorAll('.category-filter').forEach(filter => {
            filter.addEventListener('click', (e) => {
                const category = e.target.getAttribute('data-category');
                this.filterProducts(category);
            });
        });
        document.getElementById('sort-select').addEventListener('change', (e) => {
            this.productManager.currentSort = e.target.value;
            this.renderProducts();
        });
        
        // Корзина
        document.getElementById('checkout-btn').addEventListener('click', () => this.handleCheckout());
    }
    
    showPage(pageId) {
        // Скрыть все страницы
        document.querySelectorAll('.page-section').forEach(section => {
            section.classList.add('hidden');
        });
        
        // Показать выбранную страницу
        document.getElementById(pageId).classList.remove('hidden');
        this.currentPage = pageId;
        
        // Специальная логика для страниц
        if (pageId === 'cart') {
            this.renderCart();
        } else if (pageId === 'orders') {
            this.renderOrders();
        }
        
        this.hideMobileMenu();
    }
    
    showProductPage(productId) {
        this.currentProductId = productId;
        this.showPage('product-page');
        this.renderProductDetails(productId);
    }
    
    toggleMobileMenu() {
        document.getElementById('mobile-menu').classList.toggle('hidden');
    }
    
    hideMobileMenu() {
        document.getElementById('mobile-menu').classList.add('hidden');
    }
    
    showModal(type) {
        if (type === 'login') {
            document.getElementById('login-modal').classList.remove('hidden');
        } else if (type === 'register') {
            document.getElementById('register-modal').classList.remove('hidden');
        }
    }
    
    hideModal(type) {
        if (type === 'login') {
            document.getElementById('login-modal').classList.add('hidden');
        } else if (type === 'register') {
            document.getElementById('register-modal').classList.add('hidden');
        }
    }
    
    updateUI() {
        const isAuthenticated = this.authManager.isAuthenticated();
        const user = this.authManager.getCurrentUser();
        
        // Обновить навигацию
        document.getElementById('auth-buttons').classList.toggle('hidden', isAuthenticated);
        document.getElementById('user-menu').classList.toggle('hidden', !isAuthenticated);
        document.getElementById('mobile-auth-buttons').classList.toggle('hidden', isAuthenticated);
        document.getElementById('mobile-user-menu').classList.toggle('hidden', !isAuthenticated);
        
        if (isAuthenticated && user) {
            document.getElementById('user-name').textContent = user.name;
            document.getElementById('mobile-user-name').textContent = user.name;
        }
        
        // Обновить счетчик корзины
        this.updateCartCount();
    }
    
    updateCartCount() {
        const count = this.cartManager.getItemCount();
        const cartCount = document.getElementById('cart-count');
        const mobileCartCount = document.getElementById('mobile-cart-count');
        
        if (count > 0) {
            cartCount.textContent = count;
            cartCount.classList.remove('hidden');
            mobileCartCount.textContent = count;
            mobileCartCount.classList.remove('hidden');
        } else {
            cartCount.classList.add('hidden');
            mobileCartCount.classList.add('hidden');
        }
    }
    
    async handleLogin(e) {
        e.preventDefault();
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;
        
        if (this.authManager.login(username, password)) {
            this.updateUI();
            this.hideModal('login');
            Notifications.show('Вход выполнен успешно!');
            e.target.reset();
        } else {
            Notifications.show('Ошибка входа. Проверьте данные.', 'error');
        }
    }
    
    async handleRegister(e) {
        e.preventDefault();
        
        const formData = {
            name: document.getElementById('reg-name').value,
            surname: document.getElementById('reg-surname').value,
            patronymic: document.getElementById('reg-patronymic').value,
            login: document.getElementById('reg-login').value,
            email: document.getElementById('reg-email').value,
            password: document.getElementById('reg-password').value,
            passwordRepeat: document.getElementById('reg-password-repeat').value
        };
        
        const result = this.authManager.register(formData);
        
        if (result.success) {
            this.updateUI();
            this.hideModal('register');
            Notifications.show('Регистрация прошла успешно!');
            e.target.reset();
        } else {
            // Показать ошибки валидации
            Object.keys(result.errors).forEach(field => {
                const errorElement = document.getElementById(`${field}-error`);
                if (errorElement) {
                    errorElement.textContent = result.errors[field];
                    errorElement.classList.remove('hidden');
                }
            });
        }
    }
    
    logout() {
        this.authManager.logout();
        this.updateUI();
        this.showPage('about');
        Notifications.show('Вы вышли из системы');
    }
    
    filterProducts(category) {
        const filteredProducts = this.productManager.filterByCategory(category);
        this.renderProducts(filteredProducts);
        
        // Обновить активные кнопки фильтров
        document.querySelectorAll('.category-filter').forEach(btn => {
            if (btn.getAttribute('data-category') === category) {
                btn.classList.remove('bg-gray-200', 'text-gray-800');
                btn.classList.add('bg-primary', 'text-white');
            } else {
                btn.classList.remove('bg-primary', 'text-white');
                btn.classList.add('bg-gray-200', 'text-gray-800');
            }
        });
    }
    
    renderProducts(products = null) {
        const productsToRender = products || this.productManager.getFilteredProducts();
        const container = document.getElementById('products-container');
        
        container.innerHTML = productsToRender.map(product => 
            this.productManager.renderProductCard(product)
        ).join('');
        
        // Назначить обработчики для кнопок
        container.querySelectorAll('.add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = parseInt(e.target.getAttribute('data-id'));
                this.addToCart(productId);
            });
        });
        
        container.querySelectorAll('.view-product-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = parseInt(e.target.getAttribute('data-id'));
                this.showProductPage(productId);
            });
        });
    }
    
    renderProductDetails(productId) {
        const product = this.productManager.getProductById(productId);
        const container = document.getElementById('product-details');
        
        if (product) {
            container.innerHTML = this.productManager.renderProductDetails(product);
            
            // Назначить обработчик для кнопки добавления в корзину
            container.querySelector('.add-to-cart-detail-btn').addEventListener('click', () => {
                this.addToCart(productId);
            });
        }
    }
    
    addToCart(productId) {
        if (!this.authManager.isAuthenticated()) {
            Notifications.show('Для добавления товаров в корзину необходимо авторизоваться', 'error');
            this.showModal('login');
            return;
        }
        
        if (this.cartManager.addProduct(productId, this.productManager.products)) {
            this.updateCartCount();
            Notifications.show('Товар добавлен в корзину!');
        }
    }
    
    renderCart() {
        const cart = this.cartManager.getCart();
        const container = document.getElementById('cart-items');
        const emptyMessage = document.getElementById('empty-cart-message');
        const summary = document.getElementById('cart-summary');
        
        if (cart.length === 0) {
            container.innerHTML = '';
            container.appendChild(emptyMessage.cloneNode(true));
            summary.classList.add('hidden');
            return;
        }
        
        emptyMessage.classList.add('hidden');
        container.innerHTML = '';
        
        let total = 0;
        
        cart.forEach(item => {
            const product = this.productManager.getProductById(item.productId);
            if (!product) return;
            
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            
            const cartItem = document.createElement('div');
            cartItem.className = 'flex items-center border-b border-gray-200 py-4';
            cartItem.innerHTML = `
                <img src="${product.image}" alt="${product.name}" class="w-16 h-16 object-cover rounded-lg">
                <div class="ml-4 flex-grow">
                    <h3 class="text-lg font-semibold text-gray-800">${product.name}</h3>
                    <p class="text-gray-600">${product.price.toLocaleString()} руб. x ${item.quantity}</p>
                </div>
                <div class="flex items-center">
                    <button class="decrease-quantity text-gray-500 hover:text-primary p-1" data-id="${product.id}">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span class="mx-2 text-gray-700">${item.quantity}</span>
                    <button class="increase-quantity text-gray-500 hover:text-primary p-1" data-id="${product.id}">
                        <i class="fas fa-plus"></i>
                    </button>
                    <span class="ml-4 text-xl font-semibold text-primary">${itemTotal.toLocaleString()} руб.</span>
                    <button class="remove-from-cart text-red-500 hover:text-red-700 ml-4 p-1" data-id="${product.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            container.appendChild(cartItem);
        });
        
        document.getElementById('cart-total').textContent = `${total.toLocaleString()} руб.`;
        summary.classList.remove('hidden');
        
        // Назначить обработчики для кнопок корзины
        this.setupCartEventListeners();
    }
    
    setupCartEventListeners() {
        document.querySelectorAll('.increase-quantity').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = parseInt(e.target.closest('button').getAttribute('data-id'));
                this.cartManager.updateQuantity(productId, 1);
                this.renderCart();
                this.updateCartCount();
            });
        });
        
        document.querySelectorAll('.decrease-quantity').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = parseInt(e.target.closest('button').getAttribute('data-id'));
                this.cartManager.updateQuantity(productId, -1);
                this.renderCart();
                this.updateCartCount();
            });
        });
        
        document.querySelectorAll('.remove-from-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = parseInt(e.target.closest('button').getAttribute('data-id'));
                this.cartManager.removeProduct(productId);
                this.renderCart();
                this.updateCartCount();
                Notifications.show('Товар удален из корзины');
            });
        });
    }
    
    async handleCheckout() {
        const password = document.getElementById('password-confirm').value;
        const result = this.cartManager.createOrder(password);
        
        if (result.success) {
            document.getElementById('order-number').textContent = `#${result.order.id}`;
            document.getElementById('order-success-modal').classList.remove('hidden');
            document.getElementById('password-confirm').value = '';
            this.updateCartCount();
            Notifications.show('Заказ успешно оформлен!');
        } else {
            document.getElementById('password-error').textContent = result.error;
            document.getElementById('password-error').classList.remove('hidden');
        }
    }
    
    renderOrders() {
        const orders = this.cartManager.getOrders();
        const container = document.getElementById('orders-list');
        const emptyMessage = document.getElementById('empty-orders-message');
        
        if (orders.length === 0) {
            container.innerHTML = '';
            container.appendChild(emptyMessage.cloneNode(true));
            return;
        }
        
        emptyMessage.classList.add('hidden');
        container.innerHTML = orders.map(order => `
            <div class="border-b border-gray-200 py-4">
                <div class="flex justify-between items-center mb-2">
                    <h3 class="text-lg font-semibold text-gray-800">Заказ #${order.id}</h3>
                    <span class="text-gray-600">${order.date}</span>
                </div>
                <div class="mb-2">
                    <p class="text-gray-700">Товаров: ${order.items.reduce((sum, item) => sum + item.quantity, 0)}</p>
                    <p class="text-gray-700">Сумма: ${order.total.toLocaleString()} руб.</p>
                </div>
                <div class="text-sm text-gray-500">
                    Статус: <span class="text-green-600 font-medium">Выполнен</span>
                </div>
            </div>
        `).join('');
    }
}

// Инициализация приложения
const app = new MusicStarApp();
window.app = app;