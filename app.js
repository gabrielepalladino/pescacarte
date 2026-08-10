(() => {
    'use strict';

    // ---- State ----
    // deck: array of { id, src, name }
    let deck = [];
    let idCounter = 0;

    // ---- DOM refs ----
    const uploadZone = document.getElementById('upload-zone');
    const fileInput = document.getElementById('file-input');
    const cardGrid = document.getElementById('card-grid');
    const emptyMsg = document.getElementById('empty-msg');
    const deckNum = document.getElementById('deck-num');
    const drawBtn = document.getElementById('draw-btn');
    const resetBtn = document.getElementById('reset-btn');
    const revealOverlay = document.getElementById('reveal-overlay');
    const revealImg = document.getElementById('reveal-img');
    const toast = document.getElementById('toast');

    let toastTimer = null;

    // ---- Upload handling ----
    uploadZone.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', (e) => {
        handleFiles(e.target.files);
        fileInput.value = ''; // allow re-selecting same file
    });

    ['dragover', 'dragenter'].forEach(evt => {
        uploadZone.addEventListener(evt, (e) => {
            e.preventDefault();
            uploadZone.classList.add('dragover');
        });
    });

    ['dragleave', 'dragend'].forEach(evt => {
        uploadZone.addEventListener(evt, () => {
            uploadZone.classList.remove('dragover');
        });
    });

    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('dragover');
        if (e.dataTransfer && e.dataTransfer.files) {
            handleFiles(e.dataTransfer.files);
        }
    });

    function handleFiles(fileList) {
        const files = Array.from(fileList).filter(f => f.type.startsWith('image/'));
        if (files.length === 0) return;

        files.forEach(file => {
            const reader = new FileReader();
            reader.onload = (ev) => {
                const card = {
                    id: 'card-' + (idCounter++),
                    src: ev.target.result,
                    name: file.name
                };
                deck.push(card);
                renderGrid();
                updateControls();
            };
            reader.readAsDataURL(file);
        });
    }

    // ---- Render deck grid ----
    function renderGrid() {
        cardGrid.innerHTML = '';

        if (deck.length === 0) {
            const msg = document.createElement('p');
            msg.className = 'empty-msg';
            msg.id = 'empty-msg';
            msg.textContent = 'Il mazzo è vuoto — carica qualche immagine per iniziare';
            cardGrid.appendChild(msg);
            return;
        }

        deck.forEach((card, i) => {
            const el = document.createElement('div');
            el.className = 'card-back';
            el.style.animationDelay = (i * 0.02) + 's';
            el.dataset.id = card.id;
            el.innerHTML = `
        <div class="diamond"></div>
        <div class="remove-x" title="Rimuovi dal mazzo">&times;</div>
      `;
            el.querySelector('.remove-x').addEventListener('click', (e) => {
                e.stopPropagation();
                removeCard(card.id);
            });
            cardGrid.appendChild(el);
        });
    }

    function removeCard(id) {
        deck = deck.filter(c => c.id !== id);
        renderGrid();
        updateControls();
    }

    function updateControls() {
        deckNum.textContent = deck.length;
        drawBtn.disabled = deck.length === 0;
        resetBtn.disabled = deck.length === 0;
    }

    // ---- Reset ----
    resetBtn.addEventListener('click', () => {
        if (deck.length === 0) return;
        if (confirm('Vuoi svuotare il mazzo e ricominciare da capo?')) {
            deck = [];
            renderGrid();
            updateControls();
        }
    });

    // ---- Draw a card ----
    drawBtn.addEventListener('click', drawCard);

    function drawCard() {
        if (deck.length === 0) {
            showToast('Il mazzo è vuoto — carica altre carte');
            return;
        }

        const index = Math.floor(Math.random() * deck.length);
        const card = deck[index];
        deck.splice(index, 1);

        renderGrid();
        updateControls();
        showReveal(card);
    }

    function showReveal(card) {
        // Fade out l'immagine precedente
        revealImg.classList.add('loading');

        // Aspetta che la transizione finisca, poi cambia sorgente
        setTimeout(() => {
            revealImg.src = card.src;
            revealImg.alt = card.name || 'Carta pescata';

            // Aspetta il rendering, poi fade in
            requestAnimationFrame(() => {
                revealImg.classList.remove('loading');
            });
        }, 100);

        revealOverlay.classList.add('active');
    }

    function hideReveal() {
        revealOverlay.classList.remove('active');
    }

    revealOverlay.addEventListener('click', hideReveal);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && revealOverlay.classList.contains('active')) {
            hideReveal();
        }
    });

    function showToast(msg) {
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove('show');
        }, 2200);
    }

    // ---- Init ----
    updateControls();
})();