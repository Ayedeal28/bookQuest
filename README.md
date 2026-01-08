api url: https://www.googleapis.com/books/v1/volumes

Theme : 8-bit Style, why? Nostalgic, inspired by Super Mario, Contra, Mega Men, and other classic games.

Features
1. Randomize books
2. Favourite add/remove
3. Night mode
4. Grid and List control
5. Animations
6. Interactive/Responsive
7. Handlers

Limitation :
1. API returns {"totalItems": 1000000} but the maximum list it can return are 40s, have to do double queries to return total of 40 lists
2. Single call maximum count is 20 eveb maximum is 40
    reference :
    fetch('https://www.googleapis.com/books/v1/volumes?q=book&maxResults=40')
    .then(r => r.json())
    .then(data => console.log('Items returned:', data.items.length))
    Items returned: 20
3. No backend(frontend only) for more smooth error handling
4. Some images are not available and are in low resolution

No caching method used only localstorage

Duration spent :-
1. JS = 1 day
2. HTML + CSS = 2 days

Code Enhancement tools :-
1. chatGPT
2. Neumorphism.io
3. flexboxlabs.netlify.app
4. cssgridgenerator.io

Frontend Stack
HTML5 + CSS3 + Vanilla JavaScript

API content list control :
1. maxResults
2. Pagination

NOTE
This theme is purely 8-bit and does not imply any official affiliation with the games or brands mentioned.

