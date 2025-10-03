import { Storage, Validators, Notifications } from './utils.js';

export class AuthManager {
    constructor() {
        this.currentUser = Storage.get('currentUser');
    }
    
    validateRegistration(formData) {
        const errors = {};
        
        if (!Validators.name(formData.name)) {
            errors.name = 'Разрешены только кириллица, пробел и тире';
        }
        
        if (!Validators.name(formData.surname)) {
            errors.surname = 'Разрешены только кириллица, пробел и тире';
        }
        
        if (formData.patronymic && !Validators.name(formData.patronymic)) {
            errors.patronymic = 'Разрешены только кириллица, пробел и тире';
        }
        
        if (!Validators.login(formData.login)) {
            errors.login = 'Логин должен содержать только латиницу, цифры и тире';
        }
        
        if (!Validators.email(formData.email)) {
            errors.email = 'Введите корректный email';
        }
        
        if (!Validators.password(formData.password)) {
            errors.password = 'Пароль должен содержать не менее 6 символов';
        }
        
        if (formData.password !== formData.passwordRepeat) {
            errors.passwordRepeat = 'Пароли не совпадают';
        }
        
        return errors;
    }
    
    register(formData) {
        const errors = this.validateRegistration(formData);
        
        if (Object.keys(errors).length > 0) {
            return { success: false, errors };
        }
        
        this.currentUser = {
            id: Date.now(),
            name: `${formData.surname} ${formData.name} ${formData.patronymic || ''}`.trim(),
            login: formData.login,
            email: formData.email
        };
        
        Storage.set('currentUser', this.currentUser);
        
        return { success: true };
    }
    
    login(login, password) {
        // В реальном приложении здесь был бы запрос к серверу
        if (login && password) {
            this.currentUser = {
                id: 1,
                name: login,
                login: login
            };
            
            Storage.set('currentUser', this.currentUser);
            return true;
        }
        
        return false;
    }
    
    logout() {
        this.currentUser = null;
        Storage.remove('currentUser');
    }
    
    isAuthenticated() {
        return this.currentUser !== null;
    }
    
    getCurrentUser() {
        return this.currentUser;
    }
}