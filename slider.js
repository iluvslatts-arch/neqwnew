export class Slider {
    constructor(containerId, products) {
        this.container = document.getElementById(containerId);
        this.products = products.slice(0, 3); // Показываем только 3 товара
        this.currentSlide = 0;
        this.autoPlayInterval = null;
        
        this.init();
    }
    
    init() {
        this.renderSlides();
        this.renderIndicators();
        this.startAutoPlay();
    }
    
    renderSlides() {
        this.container.innerHTML = this.products.map(product => `
            <div class="min-w-full flex-shrink-0">
                <div class="bg-white p-4 rounded-lg shadow-md hover-lift">
                    <img src="${product.image}" alt="${product.name}" class="w-full h-48 object-cover rounded-lg mb-4">
                    <h3 class="text-xl font-semibold text-gray-800 mb-2">${product.name}</h3>
                    <p class="text-gray-600 mb-4">${product.description}</p>
                    <div class="flex justify-between items-center">
                        <span class="text-2xl font-bold text-primary">${product.price.toLocaleString()} руб.</span>
                        <button class="view-product-btn btn-primary" data-id="${product.id}">
                            Подробнее
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }
    
    renderIndicators() {
        const indicatorsContainer = document.getElementById('slider-indicators');
        if (indicatorsContainer) {
            indicatorsContainer.innerHTML = this.products.map((_, index) => `
                <button class="slider-indicator w-3 h-3 rounded-full ${index === 0 ? 'bg-primary' : 'bg-gray-300'}" 
                        data-index="${index}"></button>
            `).join('');
            
            // Добавляем обработчики для индикаторов
            indicatorsContainer.querySelectorAll('.slider-indicator').forEach((indicator, index) => {
                indicator.addEventListener('click', () => {
                    this.goToSlide(index);
                });
            });
        }
    }
    
    goToSlide(index) {
        this.currentSlide = index;
        this.container.style.transform = `translateX(-${index * 100}%)`;
        
        // Обновить индикаторы
        document.querySelectorAll('.slider-indicator').forEach((indicator, i) => {
            indicator.classList.toggle('bg-primary', i === index);
            indicator.classList.toggle('bg-gray-300', i !== index);
        });
    }
    
    next() {
        this.goToSlide((this.currentSlide + 1) % this.products.length);
    }
    
    prev() {
        this.goToSlide((this.currentSlide - 1 + this.products.length) % this.products.length);
    }
    
    startAutoPlay() {
        this.autoPlayInterval = setInterval(() => {
            this.next();
        }, 5000);
    }
    
    stopAutoPlay() {
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
        }
    }
}