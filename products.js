import { Storage, Formatters } from './utils.js';

export const products = [
    {
        id: 1,
        name: "Электрогитара Fender Stratocaster",
        price: 65990,
        category: "guitars",
        image: "./img/guitar1.jpg",
        description: "Легендарная электрогитара с тремя синглами",
        characteristics: {
            country: "США",
            year: 2023,
            model: "American Professional II",
            material: "Ольха",
            frets: "22"
        },
        stock: 3
    },
    {
        id: 2,
        name: "Акустическая гитара Yamaha FG800",
        price: 24990,
        category: "guitars",
        image: "./img/guitar2.jpg",
        description: "Качественная акустическая гитара для начинающих",
        characteristics: {
            country: "Китай",
            year: 2023,
            model: "FG800",
            material: "Ель/Нато",
            frets: "20"
        },
        stock: 8
    },
    {
        id: 3,
        name: "Цифровое пианино Yamaha P-125",
        price: 78990,
        category: "keyboards",
        image: "./img/piano1.jpg",
        description: "Компактное цифровое пианино с взвешенной клавиатурой",
        characteristics: {
            country: "Индонезия",
            year: 2023,
            model: "P-125",
            keys: "88",
            voices: "24"
        },
        stock: 4
    },
    {
        id: 4,
        name: "Синтезатор Korg Nautilus",
        price: 189990,
        category: "keyboards",
        image: "./img/synth1.jpg",
        description: "Профессиональный рабочая станция",
        characteristics: {
            country: "Япония",
            year: 2023,
            model: "Nautilus 61",
            keys: "61",
            voices: "256"
        },
        stock: 2
    },
    {
        id: 5,
        name: "Барабанная установка Pearl Export",
        price: 89990,
        category: "drums",
        image: "./img/drums1.jpg",
        description: "Полная барабанная установка для начинающих",
        characteristics: {
            country: "Тайвань",
            year: 2023,
            model: "Export EXX725SP/C",
            configuration: "5+1",
            material: "Тополь"
        },
        stock: 3
    },
    {
        id: 6,
        name: "Электронные барабаны Roland TD-07",
        price: 75990,
        category: "drums",
        image: "./img/edrums1.jpg",
        description: "Компактная электронная барабанная установка",
        characteristics: {
            country: "Япония",
            year: 2023,
            model: "TD-07KV",
            pads: "5",
            sounds: "300+"
        },
        stock: 5
    },
    {
        id: 7,
        name: "Скрипка Cremona SV-500",
        price: 45990,
        category: "strings",
        image: "./img/violin1.jpg",
        description: "Качественная студенческая скрипка",
        characteristics: {
            country: "Китай",
            year: 2023,
            model: "SV-500",
            size: "4/4",
            material: "Ель/Клен"
        },
        stock: 6
    },
    {
        id: 8,
        name: "Саксофон Yamaha YAS-280",
        price: 129990,
        category: "wind",
        image: "./img/sax1.jpg",
        description: "Альтовый саксофон для студентов",
        characteristics: {
            country: "Япония",
            year: 2023,
            model: "YAS-280",
            key: "Eb",
            material: "Латунь"
        },
        stock: 2
    }
];

export class ProductManager {
    constructor() {
        this.currentCategory = 'all';
        this.currentSort = 'newest';
    }
    
    filterByCategory(category) {
        this.currentCategory = category;
        return this.getFilteredProducts();
    }
    
    sortProducts(products, sortType) {
        const sorted = [...products];
        
        switch (sortType) {
            case 'newest':
                return sorted.sort((a, b) => b.id - a.id);
            case 'year':
                return sorted.sort((a, b) => b.characteristics.year - a.characteristics.year);
            case 'name':
                return sorted.sort((a, b) => a.name.localeCompare(b.name));
            case 'price':
                return sorted.sort((a, b) => a.price - b.price);
            default:
                return sorted;
        }
    }
    
    getFilteredProducts() {
        let filtered = products;
        
        if (this.currentCategory !== 'all') {
            filtered = products.filter(product => product.category === this.currentCategory);
        }
        
        return this.sortProducts(filtered, this.currentSort);
    }
    
    getProductById(id) {
        return products.find(product => product.id === parseInt(id));
    }
    
    renderProductCard(product) {
        return `
            <div class="product-card">
                <img src="${product.image}" alt="${product.name}" class="w-full h-48 object-cover">
                <div class="p-4">
                    <h3 class="text-lg font-semibold text-gray-800 mb-2">${product.name}</h3>
                    <p class="text-gray-600 text-sm mb-4">${product.description}</p>
                    <div class="flex justify-between items-center mb-4">
                        <span class="text-xl font-bold text-primary">${Formatters.price(product.price)}</span>
                        <span class="text-sm text-gray-500">В наличии: ${product.stock}</span>
                    </div>
                    <button class="add-to-cart-btn w-full btn-primary" data-id="${product.id}">
                        Добавить в корзину
                    </button>
                    <button class="view-product-btn w-full btn-secondary mt-2" data-id="${product.id}">
                        Подробнее
                    </button>
                </div>
            </div>
        `;
    }
    
    renderProductDetails(product) {
        // Создаем динамический список характеристик
        const characteristicsList = Object.entries(product.characteristics)
            .map(([key, value]) => {
                const label = this.getCharacteristicLabel(key);
                return `<li><span class="font-medium">${label}:</span> ${value}</li>`;
            })
            .join('');
        
        return `
            <div class="md:flex">
                <div class="md:w-1/2 p-6">
                    <img src="${product.image}" alt="${product.name}" class="w-full h-64 object-cover rounded-lg">
                </div>
                <div class="md:w-1/2 p-6">
                    <h2 class="text-3xl font-bold text-gray-800 mb-4">${product.name}</h2>
                    <p class="text-gray-600 mb-6">${product.description}</p>
                    <div class="mb-6">
                        <h3 class="text-xl font-semibold text-gray-800 mb-2">Характеристики:</h3>
                        <ul class="text-gray-600 space-y-2">
                            ${characteristicsList}
                        </ul>
                    </div>
                    <div class="flex items-center justify-between mb-6">
                        <span class="text-3xl font-bold text-primary">${Formatters.price(product.price)}</span>
                        <span class="text-gray-600">В наличии: ${product.stock} шт.</span>
                    </div>
                    <button class="add-to-cart-detail-btn w-full btn-primary mb-4" data-id="${product.id}">
                        Добавить в корзину
                    </button>
                    <button class="w-full btn-secondary" onclick="app.showPage('catalog')">
                        Вернуться к каталогу
                    </button>
                </div>
            </div>
        `;
    }
    
    getCharacteristicLabel(key) {
        const labels = {
            country: 'Страна производства',
            year: 'Год выпуска',
            model: 'Модель',
            material: 'Материал',
            frets: 'Количество ладов',
            keys: 'Количество клавиш',
            voices: 'Количество голосов',
            configuration: 'Конфигурация',
            pads: 'Количество пэдов',
            sounds: 'Количество звуков',
            size: 'Размер',
            key: 'Строй'
        };
        
        return labels[key] || key;
    }
}