document.addEventListener('DOMContentLoaded', () => {

    // === BAZA MIŁOSNYCH TEKSTÓW ===
    const loveReasons = [
        "Jesteś najpiękniejszą osobą, jaką kiedykolwiek poznałem. 😍",
        "Twój uśmiech potrafi rozjaśnić mój nawet najgorszy dzień! ☀️",
        "Uwielbiam Twój głos i to, jak się przy Tobie czuję. 🧸",
        "Kocham Cię za to, że jesteś dokładnie taka, jaka jesteś. ❤️",
        "Dziękuję Ci za każdy moment, który spędzamy razem. 👩‍❤️‍👨",
        "Masz najwspanialsze serduszko na świecie. ✨",
        "Moje życie jest o wiele piękniejsze, odkąd w nim jesteś, Maju! 🌹",
        "Uwielbiam Twoje przytulaski, są najlepszym lekiem na wszystko. 🫂",
        "Kochać Ciebie to najprostsza i najpiękniejsza rzecz na świecie. 🔒"
    ];

    let lastIndex = -1;

    // Elementy DOM ogólne i wyznań
    const reasonDisplay = document.getElementById('love-reason');
    const btnNextReason = document.getElementById('btn-next-reason');
    const btnExplosion = document.getElementById('btn-heart-explosion');
    const heartColors = ['#ff65a3', '#ff3385', '#ff99c2', '#ff3333', '#ff80df'];
    const heartStyles = ['❤️', '💖', '💗', '💕', '🥰', '🌸'];

    // Elementy systemu zakładek
    const tabLove = document.getElementById('tab-love');
    const tabGame = document.getElementById('tab-game');
    const panelLove = document.getElementById('panel-love');
    const panelGame = document.getElementById('panel-game');

    // Elementy minigry
    const gameArena = document.getElementById('game-arena');
    const gameBasket = document.getElementById('game-basket');
    const gameScoreDisplay = document.getElementById('game-score');
    const gameStatus = document.getElementById('game-status');
    const btnStartGame = document.getElementById('btn-start-game');
    const btnLeft = document.getElementById('btn-move-left');
    const btnRight = document.getElementById('btn-move-right');

    // Stan Minigry
    let score = 0;
    let gameActive = false;
    let basketLeft = 45; // Wartość procentowa pozycji koszyka
    let gameLoopInterval = null;
    let spawnInterval = null;

    // === ZAKŁADKI SYSTEM ===
    tabLove.addEventListener('click', () => {
        tabLove.classList.add('active');
        tabGame.classList.remove('active');
        panelLove.classList.add('active');
        panelGame.classList.remove('active');
        stopGame();
    });

    tabGame.addEventListener('click', () => {
        tabGame.classList.add('active');
        tabLove.classList.remove('active');
        panelGame.classList.add('active');
        panelLove.classList.remove('active');
    });

    // === GENERATOR POWODÓW ===
    function showNewReason() {
        let randomIndex = Math.floor(Math.random() * loveReasons.length);
        while (randomIndex === lastIndex) {
            randomIndex = Math.floor(Math.random() * loveReasons.length);
        }
        lastIndex = randomIndex;

        reasonDisplay.classList.remove('anim-pop');
        void reasonDisplay.offsetWidth; 
        reasonDisplay.classList.add('anim-pop');
        reasonDisplay.innerText = loveReasons[randomIndex];
    }

    // === SYSTEM EFEKTÓW CZĄSTECZKOWYCH SERC ===
    function createHeart(x, y) {
        const heart = document.createElement('div');
        heart.className = 'floating-heart';
        
        const randomIcon = heartStyles[Math.floor(Math.random() * heartStyles.length)];
        const randomColor = heartColors[Math.floor(Math.random() * heartColors.length)];
        const size = (Math.random() * 20 + 15) + 'px';
        const duration = (Math.random() * 2 + 2) + 's';
        const drift = (Math.random() * 200 - 100) + 'px';
        const rotation = (Math.random() * 360 - 180) + 'deg';

        heart.innerText = randomIcon;
        heart.style.setProperty('--color', randomColor);
        heart.style.setProperty('--size', size);
        heart.style.setProperty('--duration', duration);
        heart.style.setProperty('--drift', drift);
        heart.style.setProperty('--rotation', rotation);

        heart.style.left = (x - 15) + 'px';
        heart.style.top = (y - 15) + 'px';

        document.body.appendChild(heart);
        setTimeout(() => heart.remove(), parseFloat(duration) * 1000);
    }

    function triggerExplosion() {
        const rect = btnExplosion.getBoundingClientRect();
        const startX = rect.left + (rect.width / 2);
        const startY = rect.top;

        for (let i = 0; i < 25; i++) {
            setTimeout(() => {
                const offsetX = startX + (Math.random() * 100 - 50);
                createHeart(offsetX, startY);
            }, i * 20);
        }
    }

    // === LOGIKA MINIGRY: ŁAPACZ SERC ===
    function startGame() {
        if (gameActive) return;
        score = 0;
        gameActive = true;
        gameScoreDisplay.innerText = score;
        gameStatus.innerText = "Łap spadające serduszka! ❤️";
        btnStartGame.innerText = "RESET 🔄";
        
        // Wyczyszczenie starej areny z ewentualnych pozostałości serduszek
        const activeItems = gameArena.querySelectorAll('.falling-item');
        activeItems.forEach(item => item.remove());

        // Interwał odpowiedzialny za generowanie spadających obiektów
        spawnInterval = setInterval(spawnFallingHeart, 800);
        
        // Główna pętla gry sprawdzająca kolizje
        gameLoopInterval = setInterval(checkCollisions, 50);
    }

    function stopGame() {
        gameActive = false;
        btnStartGame.innerText = "START 🚀";
        clearInterval(spawnInterval);
        clearInterval(gameLoopInterval);
        const activeItems = gameArena.querySelectorAll('.falling-item');
        activeItems.forEach(item => item.remove());
    }

    function moveBasket(direction) {
        if (!gameActive) return;
        if (direction === 'left' && basketLeft > 5) {
            basketLeft -= 10;
        } else if (direction === 'right' && basketLeft < 85) {
            basketLeft += 10;
        }
        gameBasket.style.left = basketLeft + '%';
    }

    function spawnFallingHeart() {
        if (!gameActive) return;
        const item = document.createElement('div');
        item.className = 'falling-item';
        
        // Losowanie ikonki gry (serduszka lub kwiatuszki)
        const icons = ['❤️', '💖', '🌸', '✨', '💝'];
        item.innerText = icons[Math.floor(Math.random() * icons.length)];
        
        // Losowa pozycja X na arenie
        const randomX = Math.random() * (gameArena.clientWidth - 30);
        item.style.left = randomX + 'px';
        item.style.top = '-30px';
        
        // Losowa prędkość spadania wpisywana do CSS
        const speed = (Math.random() * 1 + 1.8) + 's';
        item.style.setProperty('--speed', speed);

        gameArena.appendChild(item);

        // Usuń serduszko z pamięci HTML, jak spadnie na dno i nie zostanie złapane
        setTimeout(() => {
            if (item && item.parentNode) {
                item.remove();
            }
        }, parseFloat(speed) * 1000);
    }

    function checkCollisions() {
        const items = gameArena.querySelectorAll('.falling-item');
        const basketRect = gameBasket.getBoundingClientRect();

        items.forEach(item => {
            const itemRect = item.getBoundingClientRect();

            // Sprawdzenie nachodzenia na siebie prostokątów (koszyka i serca)
            const isColliding = !(
                itemRect.right < basketRect.left ||
                itemRect.left > basketRect.right ||
                itemRect.bottom < basketRect.top ||
                itemRect.top > basketRect.bottom
            );

            if (isColliding) {
                item.remove();
                score++;
                gameScoreDisplay.innerText = score;

                // Mini efekt rozbłysku serduszek na ekranie przy złapaniu
                createHeart(itemRect.left, itemRect.top);

                // Sprawdzenie warunku wygranej
                if (score >= 10) {
                    gameStatus.innerHTML = "<strong>WYGRAŁAŚ! Wygrasz moje serce na zawsze! 👑❤️</strong>";
                    stopGame();
                    // Wielka eksplozja nagrody na całym ekranie
                    for(let i=0; i<30; i++) {
                        setTimeout(() => {
                            createHeart(window.innerWidth/2 + (Math.random()*200-100), window.innerHeight/2 + (Math.random()*200-100));
                        }, i*40);
                    }
                }
            }
        });
    }

    // Obsługa sterowania klawiaturą (strzałki A/D lub Lewo/Prawo)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') moveBasket('left');
        if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') moveBasket('right');
    });

    // Sterowanie myszką/dotykiem bezpośrednio na arenie gry
    gameArena.addEventListener('mousemove', (e) => {
        if (!gameActive) return;
        const arenaRect = gameArena.getBoundingClientRect();
        const relativeX = e.clientX - arenaRect.left;
        let percentX = (relativeX / gameArena.clientWidth) * 100;
        
        // Ograniczenia marginesów
        if (percentX < 5) percentX = 5;
        if (percentX > 85) percentX = 85;
        
        basketLeft = percentX;
        gameBasket.style.left = basketLeft + '%';
    });

    // Eventy dla przycisków na ekranie
    btnLeft.addEventListener('click', () => moveBasket('left'));
    btnRight.addEventListener('click', () => moveBasket('right'));
    btnStartGame.addEventListener('click', startGame);

    btnNextReason.addEventListener('click', () => {
        showNewReason();
        const rect = btnNextReason.getBoundingClientRect();
        for(let i=0; i<3; i++) {
            createHeart(rect.left + (rect.width/2) + (Math.random()*40-20), rect.top);
        }
    });

    btnExplosion.addEventListener('click', triggerExplosion);

    window.addEventListener('click', (e) => {
        if (e.target.tagName === 'BUTTON' || e.target.closest('.game-arena')) return;
        createHeart(e.clientX, e.clientY);
    });

    // Spokojny generator unoszących się serc w tle strony co 700ms
    setInterval(() => {
        const randomX = Math.random() * window.innerWidth;
        const startY = window.innerHeight + 50;
        createHeart(randomX, startY);
    }, 700);
});