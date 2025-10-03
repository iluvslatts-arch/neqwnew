// Утилиты для работы с localStorage
export const Storage = {
    get: (key) => {
        try {
            return JSON.parse(localStorage.getItem(key));
        } catch {
            return null;
        }
    },
    
    set: (key, value) => {
        localStorage.setItem(key, JSON.stringify(value));
    },
    
    remove: (key) => {
        localStorage.removeItem(key);
    }
};

// Утилиты для валидации
export const Validators = {
    name: (value) => /^[а-яА-ЯёЁ\s-]+$/.test(value),
    login: (value) => /^[a-zA-Z0-9-]+$/.test(value),
    email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    password: (value) => value.length >= 6
};

// Утилиты для уведомлений
export const Notifications = {
    show: (message, type = 'success') => {
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 fade-in ${
            type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
        }`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('opacity-0', 'transition-opacity', 'duration-300');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
};

// Утилиты для форматирования
export const Formatters = {
    price: (price) => new Intl.NumberFormat('ru-RU').format(price) + ' руб.',
    date: (date) => new Date(date).toLocaleDateString('ru-RU')
};