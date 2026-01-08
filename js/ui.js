const UI = {
    hd_img(imageLinks) {
        if (!imageLinks) return '';
        const imageUrl = imageLinks.large || 
                        imageLinks.medium || 
                        imageLinks.thumbnail || 
                        imageLinks.smallThumbnail || 
                        '';
        
        if (!imageUrl) return '';
        return imageUrl
            .replace('&edge=curl', '')
            .replace('zoom=1', 'zoom=3')
            .replace('zoom=0', 'zoom=3')
            .replace(/&?source=gbs_api/, '')
            + '&zoom=3';
    },

    getFallbackIcon(bookInfo) {
        const title = (bookInfo.title || '').toLowerCase();
        const categories = (bookInfo.categories || []).join(' ').toLowerCase();
        const description = (bookInfo.description || '').toLowerCase();
        const searchText = `${title} ${categories} ${description}`;

        if (searchText.match(/cook|recipe|food|kitchen/)) return '<i class="fas fa-utensils"></i>';
        if (searchText.match(/science|physics|chemistry|biology/)) return '<i class="fas fa-microscope"></i>';
        if (searchText.match(/computer|programming|code|software/)) return '<i class="fas fa-laptop-code"></i>';
        if (searchText.match(/art|paint|draw|design/)) return '<i class="fas fa-paint-brush"></i>';
        if (searchText.match(/music|song|instrument/)) return '<i class="fas fa-music"></i>';
        if (searchText.match(/space|astronaut|planet|galaxy/)) return '<i class="fas fa-rocket"></i>';
        if (searchText.match(/adventure|travel|journey/)) return '<i class="fas fa-map"></i>';
        if (searchText.match(/mystery|detective|crime/)) return '<i class="fas fa-search"></i>';
        if (searchText.match(/fantasy|magic|wizard/)) return '<i class="fas fa-hat-wizard"></i>';
        if (searchText.match(/romance|love/)) return '<i class="fas fa-heart"></i>';
        if (searchText.match(/horror|scary|ghost/)) return '<i class="fas fa-ghost"></i>';
        if (searchText.match(/history|historical/)) return '<i class="fas fa-scroll"></i>';
        if (searchText.match(/business|money|finance/)) return '<i class="fas fa-briefcase"></i>';
        if (searchText.match(/health|medical|doctor/)) return '<i class="fas fa-medkit"></i>';
        if (searchText.match(/child|kid|young/)) return '<i class="fas fa-child"></i>';
        if (searchText.match(/religion|spiritual|faith/)) return '<i class="fas fa-praying-hands"></i>';
        if (searchText.match(/sport|fitness|exercise/)) return '<i class="fas fa-futbol"></i>';
        if (searchText.match(/animal|pet|wildlife/)) return '<i class="fas fa-paw"></i>';
        if (searchText.match(/nature|environment|garden/)) return '<i class="fas fa-leaf"></i>';

        return '<i class="fas fa-book"></i>';
    },

    book_card(books, container, favourites = [], viewMode = 'grid') {
        container.innerHTML = books.map((book, index) => {
            const info = book.volumeInfo;
            const id = book.id;
            const isFavourite = favourites.some(fav => fav.id === id);
            
            const title = info.title || 'Unknown Title';
            const authors = info.authors ? info.authors.join(', ') : 'Unknown Author';
            const thumbnail = this.hd_img(info.imageLinks);
            const fallbackIcon = this.getFallbackIcon(info);
            const description = info.description || 'No description available.';
            const pageCount = info.pageCount || 'N/A';
            const publishedDate = info.publishedDate || 'Unknown';

            return `
                <article class="book-card ${viewMode === 'list' ? 'list-view' : ''}" 
                         data-book-id="${id}" 
                         style="animation-delay: ${index * 0.1}s">
                    <div class="book-image-wrapper">
                        ${thumbnail ? 
                            `<img src="${thumbnail}" 
                                  alt="${title}" 
                                  class="book-image" 
                                  loading="lazy"
                                  onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                             <div class="no-image" style="display:none;">${fallbackIcon}</div>` :
                            `<div class="no-image">${fallbackIcon}</div>`
                        }
                        <button class="add_to_favourite ${isFavourite ? 'favourited' : ''}" 
                                data-book-id="${id}" 
                                aria-label="${isFavourite ? 'Remove from favourites' : 'Add to favourites'}">
                            ${isFavourite ? '⭐' : '☆'}
                        </button>
                    </div>
                    <div class="book-content">
                        <h3 class="book-title">${title}</h3>
                        <p class="book-author">By ${authors}</p>
                        <p class="book-description">${description.substring(0, 150)}...</p>
                        <div class="book-meta">
                            ${pageCount !== 'N/A' ? `<span class="meta-tag">${pageCount} pages</span>` : ''}
                            <span class="meta-tag">${publishedDate.substring(0, 4)}</span>
                        </div>
                    </div>
                </article>
            `;
        }).join('');
    },

    list_pagination(currentPage, totalPages, container) {
        if (totalPages <= 1) {
            container.innerHTML = '';
            return { previous_btn: null, next_btn: null, pageButtons: [] };
        }

        let paginationHTML = `
            <button class="page-btn" id="prevPage" ${currentPage === 1 ? 'disabled' : ''}>
                ← Prev
            </button>
            <div class="page-numbers">
        `;

        const maxVisible = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
        let endPage = Math.min(totalPages, startPage + maxVisible - 1);

        if (endPage - startPage < maxVisible - 1) {
            startPage = Math.max(1, endPage - maxVisible + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            paginationHTML += `
                <button class="page-btn ${i === currentPage ? 'active' : ''}" 
                        data-page="${i}">
                    ${i}
                </button>
            `;
        }

        paginationHTML += `
            </div>
            <button class="page-btn" id="nextPage" ${currentPage === totalPages ? 'disabled' : ''}>
                Next →
            </button>
        `;

        container.innerHTML = paginationHTML;

        return {
            previous_btn: document.getElementById('prevPage'),
            next_btn: document.getElementById('nextPage'),
            pageButtons: container.querySelectorAll('[data-page]')
        };
    },

    book_full_display(book, isFavourite) {
        const info = book.volumeInfo;
        const image = this.hd_img(info.imageLinks);
        const fallbackIcon = this.getFallbackIcon(info);
        
        return `
            ${image ? 
                `<img src="${image}" 
                      alt="${info.title}" 
                      class="modal-image"
                      onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
                 <div style="text-align: center; font-size: 5rem; display:none;">${fallbackIcon}</div>` : 
                `<div style="text-align: center; font-size: 5rem;">${fallbackIcon}</div>`
            }
            
            <div class="modal-section">
                <h3>Author(s)</h3>
                <p>${info.authors ? info.authors.join(', ') : 'Unknown'}</p>
            </div>

            ${info.description ? `
            <div class="modal-section">
                <h3>Description</h3>
                <p>${info.description}</p>
            </div>
            ` : ''}

            <div class="modal-section">
                <h3>Details</h3>
                <ul style="list-style: none; padding: 0;">
                    ${info.publisher ? `<li><strong>Publisher:</strong> ${info.publisher}</li>` : ''}
                    ${info.publishedDate ? `<li><strong>Published:</strong> ${info.publishedDate}</li>` : ''}
                    ${info.pageCount ? `<li><strong>Pages:</strong> ${info.pageCount}</li>` : ''}
                    ${info.categories ? `<li><strong>Categories:</strong> ${info.categories.join(', ')}</li>` : ''}
                    ${info.language ? `<li><strong>Language:</strong> ${info.language.toUpperCase()}</li>` : ''}
                </ul>
                <h3>Sale Info</h3>
                <ul style="list-style: none; padding: 0;">
                    ${book.saleInfo?.country ? `<li><strong>Country :</strong> ${book.saleInfo.country}</li>` : ''}
                    ${book.saleInfo?.saleability ? ` <li><strong>Sale:</strong> ${book.saleInfo.saleability
                            .toLowerCase()
                            .replace(/_/g, ' ')
                            .replace(/\b\w/g, c => c.toUpperCase())
                        }</li>
                    ` : ''}
                    ${typeof book.saleInfo?.isEbook === 'boolean' ? 
                        `<li><strong>E-Book:</strong> ${book.saleInfo.isEbook ? 'Available' : 'Not Available'}</li>` : ''}
                    ${book.saleInfo?.listPrice ? 
                        `<li><strong>List Price:</strong> ${book.saleInfo.listPrice.amount} ${book.saleInfo.listPrice.currencyCode}</li>` : ''}
                </ul>
            </div>

            <div class="modal-actions">
                <button class="pixel-button btn-primary" data-action="addtoFav" data-book-id="${book.id}">
                    ${isFavourite ? 'X Remove Favourite' : 'Add Favourite'}
                </button>
                ${info.previewLink ? 
                    `<a href="${info.previewLink}" target="_blank" rel="noopener noreferrer" style="text-decoration: none;">
                        <button class="pixel-button btn-success">Preview</button>
                    </a>` : ''
                }
                ${info.infoLink ? 
                    `<a href="${info.infoLink}" target="_blank" rel="noopener noreferrer" style="text-decoration: none;">
                        <button class="pixel-button btn-secondary">More Info</button>
                    </a>` : ''
                }
            </div>
        `;
    },

    notif_bar(message, duration = 3000) {
        const existingToast = document.querySelector('.toast');
        if (existingToast) existingToast.remove();

        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('hide');
            setTimeout(() => toast.remove(), 300);
        }, duration);
    },

    loader(loadingEl) {
        loadingEl.classList.add('show');
    },

    hide_loader(loadingEl) {
        loadingEl.classList.remove('show');
    },

    showEmptyState(emptyStateEl) {
        emptyStateEl.classList.add('show');
    },

    hideEmptyState(emptyStateEl) {
        emptyStateEl.classList.remove('show');
    },

    updateStats(stats, elements) {
        elements.count_user_search.textContent = stats.count_user_search || 0;
        elements.count_user_favourite.textContent = stats.count_user_favourite || 0;
        elements.total_returned.textContent = stats.total_returned || 0;
        elements.total_returned_by_API.textContent = stats.total_returned_by_API || 0;
    },

    updateResultsInfo(start, end, total, element) {
        element.textContent = `showing ${start + 1}-${Math.min(end, total)} of ${total} results`;
    }
};

window.UI = UI;