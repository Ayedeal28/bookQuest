const api = {
    baseURL: 'https://www.googleapis.com/books/v1/volumes',
    
    async findbook(query, maxResults = 10, startIndex = 0) {
        try {
            const url = `${this.baseURL}?q=${encodeURIComponent(query)}&maxResults=${maxResults}&startIndex=${startIndex}`;
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`api error: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            return data;

        } catch (error) {
            if (!navigator.onLine) {
                alert('No internet connection. Please check your network.');
            } else {
                console.error('Search error:', error);
            }
            throw error;
        }
    }
};

window.api = api;