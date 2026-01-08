const state = {
    allBooks: [],
    displayedBooks: [],
    favourites: [],
    searchHistory: [],
    currentPage: 1,
    resultsPerPage: 10,
    total_returned: 0,
    count_user_search: 0,
    currentView: 'grid'
};

const elements = {
    searchInput: document.getElementById('searchInput'),
    searchBtn: document.getElementById('searchBtn'),
    reset_search: document.getElementById('reset_search'),
    randomnize_book: document.getElementById('randomnize_book'),
    reset: document.getElementById('reset'),
    maxResults: document.getElementById('maxResults'),
    resultsPerPage: document.getElementById('resultsPerPage'),
    nightmode: document.getElementById('nightmode'),
    gridlistnig: document.getElementById('gridlistnig'),
    loading: document.getElementById('loading'),
    resultsContainer: document.getElementById('resultsContainer'),
    booksGrid: document.getElementById('booksGrid'),
    pagination: document.getElementById('pagination'),
    emptyState: document.getElementById('emptyState'),
    resultsInfo: document.getElementById('resultsInfo'),
    count_user_search: document.getElementById('count_user_search'),
    count_user_favourite: document.getElementById('count_user_favourite'),
    total_returned: document.getElementById('total_returned'),
    total_returned_by_API: document.getElementById('total_returned_by_API'),
    favouritesSection: document.getElementById('favouritesSection'),
    favouritesGrid: document.getElementById('favouritesGrid'),
    clearFavourites: document.getElementById('clearFavourites'),
    bookModal: document.getElementById('bookModal'),
    closeModal: document.getElementById('closeModal'),
    modalBody: document.getElementById('modalBody'),
    modalTitle: document.getElementById('modalTitle')
};

function init() {
    loadFromLocalStorage();
    setupEventListeners();
    updateStats();
    renderFavourites();
    UI.showEmptyState(elements.emptyState);
    setupBackToTop();
    document.addEventListener('keydown', esc_key_shottcut);
}

function setupEventListeners() {
    elements.searchBtn.addEventListener('click', search_books);
    elements.searchInput.addEventListener('input', search_animation);
    elements.searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') search_books();
    });
    
    elements.reset_search.addEventListener('click', reset_search);
    elements.randomnize_book.addEventListener('click', randomnize_books);
    elements.reset.addEventListener('click', homepage);
    elements.resultsPerPage.addEventListener('change', total_per_page);
    elements.nightmode.addEventListener('change', togglenightmode);
    elements.gridlistnig.addEventListener('change', togglegridlistnig);
    elements.maxResults.addEventListener('change', total_result_returned);
    elements.clearFavourites.addEventListener('click', reset_favourties);
    elements.closeModal.addEventListener('click', () => elements.bookModal.close());

    const gotop = document.getElementById('gotop');
    if (gotop) {
        gotop.addEventListener('click', scrollToTop);
    }
    
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            state.currentView = e.target.dataset.view;
            elements.gridlistnig.checked = (state.currentView === 'grid');
            content_preference();
        });
    });

    if (localStorage.getItem('nightmode') === 'true') {
        elements.nightmode.checked = true;
        document.body.classList.add('night_mode');
    }
}

function esc_key_shottcut(e) {
    if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        elements.searchInput.focus();
    }
    if (e.key === 'Escape' && elements.bookModal.open) {
        elements.bookModal.close();
    }
}

let debounceTimer;
function search_animation(e) {
    const value = e.target.value;
    elements.reset_search.classList.toggle('show', value.length > 0);
    clearTimeout(debounceTimer);
}

function reset_search() {
    elements.searchInput.value = '';
    elements.reset_search.classList.remove('show');
    elements.searchInput.focus();
}

function homepage() {
    try {
        window.location.reload();
    } catch (e) {
        state.allBooks = [];
        state.displayedBooks = [];
        state.currentPage = 1;
        state.total_returned = 0;
        elements.resultsContainer.style.display = 'none';
        UI.showEmptyState(elements.emptyState);
        updateStats();
        UI.notif_bar('Back to home');
    }
}

async function search_books() {
    const query = elements.searchInput.value.trim();
    
    if (!query) {
        UI.notif_bar(' Please enter a search term!');
        return;
    }

    const maxResults = parseInt(elements.maxResults.value);
    if (!state.searchHistory.includes(query)) {
        state.searchHistory.unshift(query);
        state.searchHistory = state.searchHistory.slice(0, 10);
        localStorage.setItem('searchHistory', JSON.stringify(state.searchHistory));
    }

    state.count_user_search++;
    localStorage.setItem('count_user_search', state.count_user_search);
    updateStats();

    UI.loader(elements.loading);
    UI.hideEmptyState(elements.emptyState);
    elements.resultsContainer.style.display = 'none';

    try {
        let allItems = [];
        const apiLimit = 20;
        const numCalls = Math.ceil(maxResults / apiLimit);
        for (let i = 0; i < numCalls; i++) {
            const startIndex = i * apiLimit;
            const fetchCount = Math.min(apiLimit, maxResults - allItems.length);
            const data = await api.findbook(query, fetchCount, startIndex);
            
            if (data.items) {
                allItems = allItems.concat(data.items);
            }
            
            if (allItems.length >= maxResults) break;
        }
        
        if (allItems.length > 0) {
            state.allBooks = allItems;
            state.total_returned = allItems.length;
            state.currentPage = 1;
            list_results_returned();
            UI.notif_bar(`Found ${state.allBooks.length} books!`);
        } else {
            UI.hide_loader(elements.loading);
            showEmptyState('no_results');
        }
    } catch (error) {
        console.error('Search error:', error);
        UI.hide_loader(elements.loading);
        
        if (!navigator.onLine || error.message === 'Failed to fetch' || error.name === 'TypeError') {
            showEmptyState('no_internet');
            UI.notif_bar('No internet connection!');
        } else {
            showEmptyState('api_error');
            UI.notif_bar('Search failed. Try again!');
        }
    }
}

let isRandomizing = false;
async function randomnize_books() {
    if (isRandomizing) return;
    isRandomizing = true;

    try {
        const topics = ['adventure','mystery','science','fantasy','history','art','technology','philosophy','psychology','cooking','travel','music','sports','nature','space'];
        const randomTopic = topics[Math.floor(Math.random() * topics.length)];
        elements.searchInput.value = randomTopic;
        await search_books();
    } finally {
        isRandomizing = false;
    }
}

function list_results_returned() {
    UI.hide_loader(elements.loading);
    elements.resultsContainer.style.display = 'block';
    UI.hideEmptyState(elements.emptyState);
    
    const start = (state.currentPage - 1) * state.resultsPerPage;
    const end = start + state.resultsPerPage;
    state.displayedBooks = state.allBooks.slice(start, end);
    
    UI.book_card(state.displayedBooks, elements.booksGrid, state.favourites, state.currentView);
    Book_Listeners(elements.booksGrid);
    list_pagination();
    updateStats();
    UI.updateResultsInfo(start, end, state.allBooks.length, elements.resultsInfo);
    
    elements.resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function Book_Listeners(container) {
    container.querySelectorAll('.book-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.add_to_favourite')) {
                const book_id = card.dataset.bookId;
                full_book(book_id);
            }
        });
    });

    container.querySelectorAll('.add_to_favourite').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const book_id = btn.dataset.bookId;
            fav_notification(book_id);
        });
    });
}

function fav_notification(book_id) {
    const book = [...state.allBooks, ...state.favourites].find(b => b.id === book_id);
    if (!book) return;

    const existingIndex = state.favourites.findIndex(fav => fav.id === book_id);
    
    if (existingIndex > -1) {
        state.favourites.splice(existingIndex, 1);
        UI.notif_bar('Removed from favourites');
    } else {
        state.favourites.unshift(book);
        UI.notif_bar('Added to favourites!');
        if (state.favourites.length === 10) {
            setTimeout(() => {
                UI.notif_bar('10 FAVORITES! YOU\'RE A BOOK WORM!', 4000);
            }, 500);
        }
    }

    localStorage.setItem('favourites', JSON.stringify(state.favourites));
    updateStats();
    updateFavouriteButtonsOnly(book_id);
    renderFavourites();
}

function updateFavouriteButtonsOnly(book_id) {
    const isFavourite = state.favourites.some(fav => fav.id === book_id);
    
    document.querySelectorAll(`[data-book-id="${book_id}"]`).forEach(btn => {
        if (btn.classList.contains('add_to_favourite')) {
            btn.textContent = isFavourite ? '⭐' : '☆';
            btn.classList.toggle('favourited', isFavourite);
            btn.setAttribute('aria-label', isFavourite ? 'Remove from favourites' : 'Add to favourites');
        }
    });
}

function renderFavourites() {
    if (state.favourites.length === 0) {
        elements.favouritesSection.style.display = 'none';
        return;
    }

    elements.favouritesSection.style.display = 'block';
    UI.book_card(state.favourites, elements.favouritesGrid, state.favourites, state.currentView);
    Book_Listeners(elements.favouritesGrid);
}

async function reset_favourties() {
    const confirmed = await showConfirm(
        'Do you want to clear all favourites?',
        'Clear Favourites'
    );
    
    if (!confirmed) return;
    
    state.favourites = [];
    localStorage.setItem('favourites', JSON.stringify(state.favourites));
    updateStats();
    renderFavourites();
    UI.notif_bar('All favourites cleared!');
    
    if (state.displayedBooks.length > 0) {
        list_results_returned();
    }
}

function full_book(book_id) {
    const book = [...state.allBooks, ...state.favourites].find(b => b.id === book_id);
    if (!book) return;

    const isFavourite = state.favourites.some(fav => fav.id === book_id);
    
    elements.modalTitle.textContent = book.volumeInfo.title || 'Book Detakls';
    elements.modalBody.innerHTML = UI.book_full_display(book, isFavourite);
    
    const favouriteBtn = elements.modalBody.querySelector('[data-action="addtoFav"]');
    if (favouriteBtn) {
        favouriteBtn.addEventListener('click', () => {
            fav_notification(book_id);
            full_book(book_id);
        });
    }
    
    elements.bookModal.showModal();
}

function list_pagination() {
    const totalPages = Math.ceil(state.allBooks.length / state.resultsPerPage);
    const pagination = UI.list_pagination(state.currentPage, totalPages, elements.pagination);
    
    if (pagination.previous_btn) {
        pagination.previous_btn.addEventListener('click', () => change_page(state.currentPage - 1));
    }
    if (pagination.next_btn) {
        pagination.next_btn.addEventListener('click', () => change_page(state.currentPage + 1));
    }
    
    pagination.pageButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const page = parseInt(e.target.dataset.page);
            change_page(page);
        });
    });
}

function change_page(page) {
    state.currentPage = page;
    list_results_returned();
    go_top(); 
}

function go_top() {
    const main = document.getElementById('main-content');
    if (!main) return;
    main.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function total_per_page() {
    state.resultsPerPage = parseInt(elements.resultsPerPage.value);
    state.currentPage = 1;
    if (state.allBooks.length > 0) {
        list_results_returned();
    }
}

function togglenightmode() {
    document.body.classList.toggle('night_mode');
    localStorage.setItem('nightmode', elements.nightmode.checked);
}

function togglegridlistnig() {
    state.currentView = elements.gridlistnig.checked ? 'grid' : 'list';
    
    document.querySelectorAll('.view-btn').forEach(btn => {
        if (btn.dataset.view === state.currentView) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    content_preference();
}

function content_preference() {
    const viewClass = state.currentView === 'grid' ? 'books-grid' : 'books-grid list-view';
    elements.booksGrid.className = viewClass;
    elements.favouritesGrid.className = viewClass;
}

function updateStats() {
    const displayedCount = state.displayedBooks.length;
    
    UI.updateStats({
        count_user_search: state.count_user_search,
        count_user_favourite: state.favourites.length,
        total_returned: state.total_returned,
        total_returned_by_API: displayedCount
    }, {
        count_user_search: elements.count_user_search,
        count_user_favourite: elements.count_user_favourite,
        total_returned: elements.total_returned,
        total_returned_by_API: elements.total_returned_by_API
    });
}

function loadFromLocalStorage() {
    state.favourites = JSON.parse(localStorage.getItem('favourites')) || [];
    state.searchHistory = JSON.parse(localStorage.getItem('searchHistory')) || [];
    state.count_user_search = parseInt(localStorage.getItem('count_user_search')) || 0;
}

async function initializeApp() {
    try {
        const maxResults = elements.maxResults ? parseInt(elements.maxResults.value) : 40;
        showEmptyState('loading');
        elements.resultsContainer.style.display = 'none';
        
        let allItems = [];
        const apiLimit = 20;
        const numCalls = Math.ceil(maxResults / apiLimit);
        
        for (let i = 0; i < numCalls; i++) {
            const startIndex = i * apiLimit;
            const fetchCount = Math.min(apiLimit, maxResults - allItems.length);
            const data = await api.findbook('book', fetchCount, startIndex);
            
            if (data.items) {
                allItems = allItems.concat(data.items);
            }
            if (allItems.length >= maxResults) break;
        }
        
        if (allItems.length > 0) {
            state.allBooks = allItems;
            state.total_returned = allItems.length;
            state.currentPage = 1;
            list_results_returned();
        } else {
            UI.hideEmptyState(elements.emptyState);
            showEmptyState('no_results');
        }
    } catch (error) {
        console.error('Initialization error:', error);
        UI.hideEmptyState(elements.emptyState);
        
        if (!navigator.onLine || error.message === 'Failed to fetch' || error.name === 'TypeError') {
            showEmptyState('no_internet');
            UI.notif_bar('No internet connection!');
        } else {
            showEmptyState('api_error');
            UI.notif_bar('Failed to load books. Try refreshing!');
        }
    }
}

async function total_result_returned() {
    const currentQuery = elements.searchInput.value.trim();
    if (currentQuery) {
        await search_books();
    } else {
        await initializeApp();
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', async () => {
        init();
        await initializeApp();
    });
} else {
    init();
    initializeApp();
}

function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

function setupBackToTop() {
    const gotop = document.querySelector('.back-to-top');
    if (!gotop) return;
    
    gotop.style.display = 'none';
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            gotop.style.display = 'flex';
        } else {
            gotop.style.display = 'none';
        }
    });
    
    gotop.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

function showConfirm(message, title = 'Confirm Action') {
    return new Promise((resolve) => {
        const dialog = document.getElementById('confirmDialog');
        const titleEl = document.getElementById('confirmTitle');
        const messageEl = document.getElementById('confirm_action');
        const okBtn = document.getElementById('confirm_btn');
        const cancelBtn = document.getElementById('cancel_btn');
        
        titleEl.textContent = title;
        messageEl.textContent = message;
        
        const handleOk = () => {
            dialog.close();
            cleanup();
            resolve(true);
        };
        
        const handleCancel = () => {
            dialog.close();
            cleanup();
            resolve(false);
        };
        
        const cleanup = () => {
            okBtn.removeEventListener('click', handleOk);
            cancelBtn.removeEventListener('click', handleCancel);
        };
        
        okBtn.addEventListener('click', handleOk);
        cancelBtn.addEventListener('click', handleCancel);
        
        dialog.showModal();
    });
}

function showEmptyState(type = 'default') {
    const text = document.getElementById('emptyText');
    const subtext = document.getElementById('emptySubtext');
    
    const states = {
        loading: {
            text: 'Loading Books...',
            subtext: 'Please wait while we prepare your books!'
        },
        no_internet: {
            text: 'No Internet Connection!',
            subtext: 'Check your connection and try again.'
        },
        api_error: {
            text: 'Oops! Something Went Wrong!',
            subtext: 'Unable to fetch books. Please try again later.'
        },
        no_results: {
            text: 'Your Princess is in Another Castle!',
            subtext: 'No books found. Try a different search!'
        },
        default: {
            text: 'Your Princess is in Another Castle!',
            subtext: 'Start searching for books above!'
        }
    };

    const state = states[type] || states.default;
    
    text.textContent = state.text;
    subtext.textContent = state.subtext;
    
    elements.emptyState.classList.add('show');
}