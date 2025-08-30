// Функция для безопасного сохранения в localStorage
function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (e) {
        console.error('Ошибка сохранения в localStorage:', e);
        showNotification('Ошибка сохранения данных. Проверьте доступное место в хранилище.', 'error');
        return false;
    }
}

// Функция для безопасной загрузки из localStorage
function loadFromStorage(key) {
    try {
        return JSON.parse(localStorage.getItem(key));
    } catch (e) {
        console.error('Ошибка загрузки из localStorage:', e);
        showNotification('Ошибка загрузки данных.', 'error');
        return null;
    }
}

// Простая функция хеширования (для демонстрационных целей)
function simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = (hash << 5) - hash + char;
        hash |= 0; // Convert to 32bit integer
    }
    return hash.toString();
}