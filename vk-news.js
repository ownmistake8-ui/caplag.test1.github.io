// Файл: vk-news.js
// Загружает новости из ВК группы

const VK_GROUP_ID = '-cyberkomi'; // ЗАМЕНИ НА СВОЙ ID ГРУППЫ!
const VK_GROUP_URL = 'https://vk.com/cyberkomi'; // ЗАМЕНИ НА СВОЮ ССЫЛКУ

// Прокси для обхода CORS (бесплатный вариант)
const CORS_PROXY = 'https://api.allorigins.win/raw?url=';

async function loadVKNews() {
    const newsGrid = document.getElementById('vk-news-grid');
    if (!newsGrid) return;
    
    try {
        // 1. Пробуем загрузить через RSS
        const rssUrl = `https://vk.com/rss.php?oid=${VK_GROUP_ID}`;
        const response = await fetch(CORS_PROXY + encodeURIComponent(rssUrl));
        const text = await response.text();
        
        // 2. Парсим RSS
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(text, 'text/xml');
        const items = xmlDoc.querySelectorAll('item');
        
        // 3. Если нет новостей, показываем заглушку
        if (items.length === 0) {
            showFallbackNews();
            return;
        }
        
        // 4. Формируем HTML для новостей
        let newsHTML = '';
        const maxNews = Math.min(items.length, 3); // Максимум 3 новости
        
        for (let i = 0; i < maxNews; i++) {
            const item = items[i];
            const title = item.querySelector('title')?.textContent || 'Новость ВК';
            const link = item.querySelector('link')?.textContent || VK_GROUP_URL;
            const description = item.querySelector('description')?.textContent || '';
            const pubDate = item.querySelector('pubDate')?.textContent || new Date().toISOString();
            
            // Извлекаем картинку из описания
            const imageMatch = description.match(/<img[^>]+src="([^">]+)"/);
            const imageUrl = imageMatch ? imageMatch[1] : getRandomNewsImage(i);
            
            // Форматируем дату
            const formattedDate = formatDate(pubDate);
            
            // Формируем HTML новости
            newsHTML += `
                <article class="news-item ${i === 0 ? 'news-main' : ''}">
                    <a href="${link}" target="_blank" rel="noopener noreferrer" class="news-link-wrapper">
                        <div class="news-img-placeholder" style="background: url('${imageUrl}') center/cover;">
                            <div class="news-overlay"></div>
                        </div>
                        <div class="news-content">
                            <time class="news-date" datetime="${pubDate}">${formattedDate}</time>
                            <h3 class="news-title">${truncateText(title, 70)}</h3>
                            <span class="news-read-more">Читать в ВК →</span>
                        </div>
                    </a>
                </article>
            `;
        }
        
        // 5. Вставляем новости в сетку
        newsGrid.innerHTML = newsHTML;
        
        // 6. Добавляем обработчики для красивого перехода
        setupNewsHover();
        
    } catch (error) {
        console.error('Ошибка загрузки новостей из ВК:', error);
        showFallbackNews();
    }
}

// Запасные картинки для новостей
function getRandomNewsImage(index) {
    const images = [
        'https://images.unsplash.com/photo-1511512578047-dfb367046420?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1542751371-adc38448a05e?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'
    ];
    return images[index] || images[0];
}

// Форматирование даты
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Сегодня';
    if (diffDays === 1) return 'Вчера';
    if (diffDays < 7) return `${diffDays} дня назад`;
    
    return date.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
}

// Обрезание текста
function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

// Запасные новости если ВК не работает
function showFallbackNews() {
    const newsGrid = document.getElementById('vk-news-grid');
    
    const fallbackNews = [
        {
            title: 'CapLag побеждает в чемпионате Республики Коми',
            date: '7 февраля 2026',
            image: 'Compet_win.png',
            link: 'https://vk.com/cyberkomi'
        },
        {
            title: 'Новый мерч CapLag уже в продаже',
            date: '21 января 2026',
            image: 'Hoodie 2.png',
            link: 'merch.html'
        },
        {
            title: 'Подписывайся на нашу группу ВК',
            date: 'Сейчас',
            image: 'CapLag_logo.jpg',
            link: 'https://vk.com/cyberkomi'
        }
    ];
    
    let html = '';
    fallbackNews.forEach((news, index) => {
        html += `
            <article class="news-item ${index === 0 ? 'news-main' : ''}">
                <a href="${news.link}" target="_blank" rel="noopener noreferrer" class="news-link-wrapper">
                    <div class="news-img-placeholder" style="background: url('${news.image}') center/cover;">
                        <div class="news-overlay"></div>
                    </div>
                    <div class="news-content">
                        <time class="news-date">${news.date}</time>
                        <h3 class="news-title">${news.title}</h3>
                        <span class="news-read-more">${index === 2 ? 'Перейти в ВК →' : 'Читать далее →'}</span>
                    </div>
                </a>
            </article>
        `;
    });
    
    newsGrid.innerHTML = html;
}

// Эффекты при наведении
function setupNewsHover() {
    document.querySelectorAll('.news-link-wrapper').forEach(link => {
        link.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
            this.style.transition = 'transform 0.3s ease';
        });
        
        link.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

// Добавляем CSS для новостных ссылок
function addNewsStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .news-link-wrapper {
            display: block;
            text-decoration: none;
            color: inherit;
            height: 100%;
            border-radius: 8px;
            overflow: hidden;
            transition: transform 0.3s ease;
        }
        
        .news-overlay {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: linear-gradient(to top, rgba(0,0,0,0.9) 0%, transparent 50%);
            transition: opacity 0.3s ease;
        }
        
        .news-read-more {
            color: var(--accent-primary);
            font-size: 0.8rem;
            font-weight: 700;
            text-transform: uppercase;
            opacity: 0;
            transform: translateY(10px);
            transition: all 0.3s ease;
            display: inline-block;
            margin-top: 10px;
        }
        
        .news-item:hover .news-read-more {
            opacity: 1;
            transform: translateY(0);
        }
        
        .news-item:hover .news-overlay {
            opacity: 0.8;
        }
        
        @media (max-width: 768px) {
            .news-read-more {
                opacity: 1;
                transform: translateY(0);
            }
        }
    `;
    document.head.appendChild(style);
}

// Загружаем новости при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    addNewsStyles();
    loadVKNews();
    
    // Обновляем новости каждые 5 минут
    setInterval(loadVKNews, 5 * 60 * 1000);
});