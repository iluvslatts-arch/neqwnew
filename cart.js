import { Storage, Formatters, Notifications } from './utils.js';

export class CartManager {
    constructor() {
        this.cart = Storage.get('cart') || [];
        this.orders = Storage.get('orders') || [];
    }
    
    addProduct(productId, products) {
        const product = products.find(p => p.id === productId);
        if (!product) return false;
        
        const existingItem = this.cart.find(item => item.productId === productId);
        
        if (existingItem) {
            if (existingItem.quantity < product.stock) {
                existingItem.quantity++;
            } else {
                Notifications.show('Нельзя добавить больше товара, чем есть в наличии', 'error');
                return false;
            }
        } else {
            if (product.stock > 0) {
                this.cart.push({
                    productId: productId,
                    quantity: 1,
                    price: product.price
                });
            } else {
                Notifications.show('Товара нет в наличии', 'error');
                return false;
            }
        }
        
        this.save();
        return true;
    }
    
    updateQuantity(productId, change) {
        const item = this.cart.find(item => item.productId === productId);
        if (!item) return false;
        
        const newQuantity = item.quantity + change;
        
        if (newQuantity < 1) {
            this.removeProduct(productId);
            return true;
        }
        
        item.quantity = newQuantity;
        this.save();
        return true;
    }
    
    removeProduct(productId) {
        this.cart = this.cart.filter(item => item.productId !== productId);
        this.save();
    }
    
    getTotal() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }
    
    getItemCount() {
        return this.cart.reduce((total, item) => total + item.quantity, 0);
    }
    
    createOrder(password) {
        // В реальном приложении здесь была бы проверка пароля
        if (!password) {
            return { success: false, error: 'Введите пароль' };
        }
        
        const order = {
            id: Date.now(),
            date: new Date().toLocaleDateString('ru-RU'),
            items: [...this.cart],
            total: this.getTotal()
        };
        
        this.orders.push(order);
        this.cart = [];
        
        this.save();
        
        return { success: true, order };
    }
    
    save() {
        Storage.set('cart', this.cart);
        Storage.set('orders', this.orders);
    }
    
    getCart() {
        return this.cart;
    }
    
    getOrders() {
        return this.orders;
    }
}