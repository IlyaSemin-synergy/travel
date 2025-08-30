// Данные приложения
let currentUser = null;
let trips = [];
let map, marker;
let mapInitialized = false;
let currentPage = 1;
const tripsPerPage = 6;

// Элементы DOM
const registerModal = document.getElementById('register-modal');
const loginModal = document.getElementById('login-modal');
const addTripModal = document.getElementById('add-trip-modal');
const viewTripModal = document.getElementById('view-trip-modal');
const tripsContainer = document.getElementById('trips-container');
const paginationContainer = document.getElementById('pagination-container');
const loginLink = document.getElementById('login-link');
const registerLink = document.getElementById('register-link');
const logoutLink = document.getElementById('logout-link');
const addTripLink = document.getElementById('add-trip-link');
const myTripsLink = document.getElementById('my-trips-link');
const homeLink = document.getElementById('home-link');
const heroCta = document.getElementById('hero-cta');
const notification = document.getElementById('notification');

// Функция для показа уведомлений
function showNotification(message, type = 'success') {
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Валидация email
function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Валидация пароля
function isValidPassword(password) {
    return password.length >= 6;
}

// Инициализация карты
function initMap() {
    if (mapInitialized) {
        map.invalidateSize();
        return;
    }
    
    map = L.map('map').setView([55.7558, 37.6173], 10);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    
    // Добавление маркера при клике на карту
    map.on('click', function(e) {
        if (marker) {
            map.removeLayer(marker);
        }
        marker = L.marker(e.latlng).addTo(map);
        document.getElementById('trip-location').value = `${e.latlng.lat.toFixed(4)}, ${e.latlng.lng.toFixed(4)}`;
    });
    
    mapInitialized = true;
}

// Показ модального окна
function showModal(modal) {
    modal.style.display = 'block';
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    
    // Фокус на первом инпуте в модальном окне
    const firstInput = modal.querySelector('input, textarea, button');
    if (firstInput) {
        firstInput.focus();
    }
}

// Скрытие модального окна
function hideModal(modal) {
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = 'auto';
    
    // Сброс форм при закрытии
    const forms = modal.querySelectorAll('form');
    forms.forEach(form => form.reset());
    
    // Скрытие сообщений об ошибках
    const errorElements = modal.querySelectorAll('.form-error');
    errorElements.forEach(error => error.style.display = 'none');
}

// Генерация HTML для карточки путешествия
function renderTripCard(trip) {
    return `
        <div class="trip-card" data-id="${trip.id}" role="listitem" tabindex="0">
            <div class="trip-image">
                <img src="${trip.images[0] || 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80'}" alt="${trip.title}">
            </div>
            <div class="trip-content">
                <h3 class="trip-title">${trip.title}</h3>
                <div class="trip-location">
                    <span>📍</span> ${trip.location}
                </div>
                <div class="trip-cost">Стоимость: ${trip.cost} руб.</div>
                <p class="trip-description">${trip.description.substring(0, 100)}...</p>
                <div class="trip-author">Автор: ${trip.author}</div>
            </div>
        </div>
    `;
}

// Отображение путешествий с пагинацией
function renderTrips(page = 1) {
    tripsContainer.innerHTML = '';
    currentPage = page;
    
    const startIndex = (page - 1) * tripsPerPage;
    const endIndex = startIndex + tripsPerPage;
    const tripsToRender = trips.slice(startIndex, endIndex);
    
    if (tripsToRender.length === 0) {
        tripsContainer.innerHTML = '<p class="no-trips">Пока нет ни одного путешествия. Будьте первым!</p>';
        paginationContainer.innerHTML = '';
        return;
    }
    
    tripsToRender.forEach(trip => {
        const tripElement = document.createElement('div');
        tripElement.innerHTML = renderTripCard(trip);
        tripElement.querySelector('.trip-card').addEventListener('click', () => {
            showTripDetails(trip);
        });
        // Добавляем обработчик для клавиатуры
        tripElement.querySelector('.trip-card').addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                showTripDetails(trip);
            }
        });
        tripsContainer.appendChild(tripElement);
    });
    
    renderPagination();
}

// Отображение пагинации
function renderPagination() {
    const totalPages = Math.ceil(trips.length / tripsPerPage);
    
    if (totalPages <= 1) {
        paginationContainer.innerHTML = '';
        return;
    }
    
    let paginationHTML = '';
    
    // Кнопка "Назад"
    paginationHTML += `<button class="pagination-btn" ${currentPage === 1 ? 'disabled' : ''} data-page="${currentPage - 1}">Назад</button>`;
    
    // Номера страниц
    for (let i = 1; i <= totalPages; i++) {
        paginationHTML += `<button class="pagination-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
    }
    
    // Кнопка "Вперед"
    paginationHTML += `<button class="pagination-btn" ${currentPage === totalPages ? 'disabled' : ''} data-page="${currentPage + 1}">Вперед</button>`;
    
    paginationContainer.innerHTML = paginationHTML;
    
    // Добавляем обработчики событий для кнопок пагинации
    const paginationButtons = paginationContainer.querySelectorAll('.pagination-btn');
    paginationButtons.forEach(button => {
        button.addEventListener('click', () => {
            const page = parseInt(button.getAttribute('data-page'));
            renderTrips(page);
        });
    });
}

// Показ деталей путешествия
function showTripDetails(trip) {
    const tripDetails = document.getElementById('trip-details');
    tripDetails.innerHTML = `
        <h2>${trip.title}</h2>
        <div class="trip-location">
            <span>📍</span> ${trip.location}
        </div>
        <div class="trip-cost">Стоимость: ${trip.cost} руб.</div>
        <div class="trip-images">
            ${trip.images.map(img => `<img src="${img}" alt="${trip.title}" style="max-width: 100%; margin: 10px 0;">`).join('')}
        </div>
        <p class="trip-description">${trip.description}</p>
        <div class="trip-author">Автор: ${trip.author}</div>
    `;
    showModal(viewTripModal);
}

// Регистрация пользователя
function registerUser(username, email, password) {
    const newUser = {
        id: Date.now().toString(),
        username,
        email,
        password: simpleHash(password) // Хешируем пароль
    };
    
    // Сохранение в localStorage
    const users = loadFromStorage('users') || [];
    
    // Проверяем, нет ли уже пользователя с таким email
    if (users.some(user => user.email === email)) {
        showNotification('Пользователь с таким email уже существует', 'error');
        return false;
    }
    
    users.push(newUser);
    
    if (saveToStorage('users', users)) {
        // Автоматический вход после регистрации
        loginUser(email, password);
        return true;
    }
    return false;
}

// Вход пользователя
function loginUser(email, password) {
    const users = loadFromStorage('users') || [];
    const user = users.find(u => u.email === email && u.password === simpleHash(password));
    
    if (user) {
        currentUser = user;
        saveToStorage('currentUser', user);
        updateUIAfterAuth();
        hideModal(loginModal);
        showNotification('Вы успешно вошли в систему');
        return true;
    }
    return false;
}

// Выход пользователя
function logoutUser() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateUIAfterAuth();
    showNotification('Вы вышли из системы');
}

// Обновление интерфейса после аутентификации
function updateUIAfterAuth() {
    if (currentUser) {
        loginLink.style.display = 'none';
        registerLink.style.display = 'none';
        logoutLink.style.display = 'block';
        addTripLink.style.display = 'block';
        myTripsLink.style.display = 'block';
    } else {
        loginLink.style.display = 'block';
        registerLink.style.display = 'block';
        logoutLink.style.display = 'none';
        addTripLink.style.display = 'none';
        myTripsLink.style.display = 'none';
    }
}

// Добавление нового путешествия
function addNewTrip(title, description, location, cost, images) {
    const newTrip = {
        id: Date.now().toString(),
        title,
        description,
        location,
        cost,
        images,
        author: currentUser.username,
        userId: currentUser.id
    };
    
    trips.push(newTrip);
    
    if (saveToStorage('trips', trips)) {
        renderTrips(1); // Переходим на первую страницу
        hideModal(addTripModal);
        showNotification('Путешествие успешно добавлено');
        return true;
    }
    return false;
}

// Загрузка изображений
function loadImages(files, callback) {
    const images = [];
    let loaded = 0;
    const totalFiles = files.length;
    
    if (totalFiles === 0) {
        callback(images);
        return;
    }
    
    // Показываем индикатор прогресса
    const progressContainer = document.getElementById('image-progress');
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    
    progressContainer.style.display = 'block';
    progressBar.style.width = '0%';
    progressText.textContent = '0%';
    
    for (let i = 0; i < totalFiles; i++) {
        // Проверка типа файла
        if (!files[i].type.startsWith('image/')) {
            showNotification('Пожалуйста, загружайте только изображения', 'error');
            continue;
        }
        
        // Проверка размера файла (не более 5MB)
        if (files[i].size > 5 * 1024 * 1024) {
            showNotification('Размер изображения не должен превышать 5MB', 'error');
            continue;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            images.push(e.target.result);
            loaded++;
            
            // Обновляем прогресс
            const progress = Math.round((loaded / totalFiles) * 100);
            progressBar.style.width = `${progress}%`;
            progressText.textContent = `${progress}%`;
            
            if (loaded === totalFiles) {
                // Скрываем индикатор прогресса после завершения
                setTimeout(() => {
                    progressContainer.style.display = 'none';
                }, 1000);
                callback(images);
            }
        };
        reader.readAsDataURL(files[i]);
    }
}

// Инициализация приложения
function initApp() {
    // Загрузка данных из localStorage
    trips = loadFromStorage('trips') || [];
    currentUser = loadFromStorage('currentUser');
    
    // Обновление интерфейса
    updateUIAfterAuth();
    renderTrips(1);
    
    // Обработчики событий для модальных окон
    document.querySelectorAll('.close-modal').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            hideModal(this.closest('.modal'));
        });
    });
    
    // Закрытие модального окна при клике вне его
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            hideModal(e.target);
        }
    });
    
    // Закрытие модальных окон по клавише Esc
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            const openModal = document.querySelector('.modal[style="display: block;"]');
            if (openModal) {
                hideModal(openModal);
            }
        }
    });
    
    // Навигация
    homeLink.addEventListener('click', function(e) {
        e.preventDefault();
        renderTrips(1);
    });
    
    registerLink.addEventListener('click', function(e) {
        e.preventDefault();
        showModal(registerModal);
    });
    
    loginLink.addEventListener('click', function(e) {
        e.preventDefault();
        showModal(loginModal);
    });
    
    logoutLink.addEventListener('click', function(e) {
        e.preventDefault();
        logoutUser();
    });
    
    addTripLink.addEventListener('click', function(e) {
        e.preventDefault();
        if (!currentUser) {
            showModal(loginModal);
            return;
        }
        initMap();
        showModal(addTripModal);
    });
    
    myTripsLink.addEventListener('click', function(e) {
        e.preventDefault();
        if (!currentUser) {
            showModal(loginModal);
            return;
        }
        // Фильтрация путешествий текущего пользователя
        const userTrips = trips.filter(trip => trip.userId === currentUser.id);
        tripsContainer.innerHTML = '';
        
        if (userTrips.length === 0) {
            tripsContainer.innerHTML = '<p class="no-trips">У вас пока нет путешествий.</p>';
            paginationContainer.innerHTML = '';
            return;
        }
        
        userTrips.forEach(trip => {
            const tripElement = document.createElement('div');
            tripElement.innerHTML = renderTripCard(trip);
            tripElement.querySelector('.trip-card').addEventListener('click', () => {
                showTripDetails(trip);
            });
            tripsContainer.appendChild(tripElement);
        });
        
        paginationContainer.innerHTML = '';
    });
    
    heroCta.addEventListener('click', function() {
        if (!currentUser) {
            showModal(registerModal);
        } else {
            initMap();
            showModal(addTripModal);
        }
    });
    
    // Форма регистрации
    document.getElementById('register-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('reg-username').value.trim();
        const email = document.getElementById('reg-email').value.trim();
        const password = document.getElementById('reg-password').value;
        
        // Валидация
        let isValid = true;
        
        if (username.length < 3) {
            document.getElementById('reg-username-error').textContent = 'Имя пользователя должно содержать не менее 3 символов';
            document.getElementById('reg-username-error').style.display = 'block';
            isValid = false;
        } else {
            document.getElementById('reg-username-error').style.display = 'none';
        }
        
        if (!isValidEmail(email)) {
            document.getElementById('reg-email-error').textContent = 'Пожалуйста, введите корректный email';
            document.getElementById('reg-email-error').style.display = 'block';
            isValid = false;
        } else {
            document.getElementById('reg-email-error').style.display = 'none';
        }
        
        if (!isValidPassword(password)) {
            document.getElementById('reg-password-error').textContent = 'Пароль должен содержать не менее 6 символов';
            document.getElementById('reg-password-error').style.display = 'block';
            isValid = false;
        } else {
            document.getElementById('reg-password-error').style.display = 'none';
        }
        
        if (isValid) {
            if (registerUser(username, email, password)) {
                showNotification('Регистрация прошла успешно');
            } else {
                showNotification('Ошибка регистрации', 'error');
            }
        }
    });
    
    // Форма входа
    document.getElementById('login-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;
        
        // Валидация
        let isValid = true;
        
        if (!isValidEmail(email)) {
            document.getElementById('login-email-error').textContent = 'Пожалуйста, введите корректный email';
            document.getElementById('login-email-error').style.display = 'block';
            isValid = false;
        } else {
            document.getElementById('login-email-error').style.display = 'none';
        }
        
        if (!isValidPassword(password)) {
            document.getElementById('login-password-error').textContent = 'Пароль должен содержать не менее 6 символов';
            document.getElementById('login-password-error').style.display = 'block';
            isValid = false;
        } else {
            document.getElementById('login-password-error').style.display = 'none';
        }
        
        if (isValid) {
            if (!loginUser(email, password)) {
                document.getElementById('login-password-error').textContent = 'Неверный email или пароль';
                document.getElementById('login-password-error').style.display = 'block';
            }
        }
    });
    
    // Форма добавления путешествия
    document.getElementById('add-trip-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const title = document.getElementById('trip-title').value.trim();
        const description = document.getElementById('trip-description').value.trim();
        const location = document.getElementById('trip-location').value.trim();
        const cost = document.getElementById('trip-cost').value;
        const imagesInput = document.getElementById('trip-images');
        
        // Валидация
        let isValid = true;
        
        if (title.length < 3) {
            document.getElementById('trip-title-error').textContent = 'Название должно содержать не менее 3 символов';
            document.getElementById('trip-title-error').style.display = 'block';
            isValid = false;
        } else {
            document.getElementById('trip-title-error').style.display = 'none';
        }
        
        if (description.length < 10) {
            document.getElementById('trip-description-error').textContent = 'Описание должно содержать не менее 10 символов';
            document.getElementById('trip-description-error').style.display = 'block';
            isValid = false;
        } else {
            document.getElementById('trip-description-error').style.display = 'none';
        }
        
        if (location.length === 0) {
            document.getElementById('trip-location-error').textContent = 'Пожалуйста, укажите местоположение';
            document.getElementById('trip-location-error').style.display = 'block';
            isValid = false;
        } else {
            document.getElementById('trip-location-error').style.display = 'none';
        }
        
        if (!cost || cost < 0) {
            document.getElementById('trip-cost-error').textContent = 'Пожалуйста, укажите корректную стоимость';
            document.getElementById('trip-cost-error').style.display = 'block';
            isValid = false;
        } else {
            document.getElementById('trip-cost-error').style.display = 'none';
        }
        
        if (imagesInput.files.length > 5) {
            document.getElementById('trip-images-error').textContent = 'Можно загрузить не более 5 изображений';
            document.getElementById('trip-images-error').style.display = 'block';
            isValid = false;
        } else {
            document.getElementById('trip-images-error').style.display = 'none';
        }
        
        if (isValid) {
            loadImages(imagesInput.files, function(images) {
                addNewTrip(title, description, location, cost, images);
            });
        }
    });
}

// Запуск приложения после загрузки DOM
document.addEventListener('DOMContentLoaded', initApp);