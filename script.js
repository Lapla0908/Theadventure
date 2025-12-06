// Game state
let gameState = {
    currentRoom: 0,
    lives: 3,
    timer: 120,
    timerInterval: null,
    currentQuestion: 0,
    collectedHints: [],
    score: 0,
    wrongAnswers: 0,
    totalWrongAnswers: 0, // For room 2 - total mistakes across all questions
    questionTimer: 10, // For room 1 - 10 seconds per question
    questionTimerInterval: null, // Timer interval for each question
    totalWrongAnswersRoom1: 0, // For room 1 - total mistakes across all questions
    isProcessing: false // Prevent double submission
};

// Flashcard state
let flashcardState = {
    currentCard: 0,
    favorites: [],
    cardStatus: {}, // 'known', 'learning', 'difficult'
    isShuffled: false,
    originalOrder: []
};

// Progress tracking
let progressData = {
    wordsLearned: 0,
    totalAttempts: 0,
    correctAttempts: 0,
    gamesPlayed: 0,
    completionRate: 0
};

// ========== SOUND EFFECTS ==========
// Create Audio Context
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioContext = null;
let backgroundMusicGain = null;
let backgroundMusicOscillators = [];
let isBackgroundMusicPlaying = false;

// Initialize audio context (must be done after user interaction)
function initAudio() {
    if (!audioContext) {
        audioContext = new AudioContext();
    }
    // Resume audio context if suspended (browser autoplay policy)
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }
}

// Play success sound (correct answer)
function playCorrectSound() {
    initAudio();

    // Play ascending notes sequence
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    const noteDuration = 0.15;

    notes.forEach((frequency, index) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
        oscillator.type = 'sine';

        const startTime = audioContext.currentTime + (index * noteDuration);
        gainNode.gain.setValueAtTime(0.3, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + noteDuration);

        oscillator.start(startTime);
        oscillator.stop(startTime + noteDuration);
    });
}

// Play error sound (wrong answer)
function playWrongSound() {
    initAudio();

    // Play descending notes sequence
    const notes = [392.00, 349.23, 293.66]; // G4, F4, D4
    const noteDuration = 0.2;

    notes.forEach((frequency, index) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
        oscillator.type = 'triangle';

        const startTime = audioContext.currentTime + (index * noteDuration);
        gainNode.gain.setValueAtTime(0.3, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + noteDuration);

        oscillator.start(startTime);
        oscillator.stop(startTime + noteDuration);
    });
}

// Play celebration sound (room completed)
function playCelebrationSound() {
    initAudio();

    // Play multiple ascending notes for celebration
    const frequencies = [523.25, 587.33, 659.25, 783.99, 880.00]; // C5, D5, E5, G5, A5

    frequencies.forEach((freq, index) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.setValueAtTime(freq, audioContext.currentTime + index * 0.1);
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.2, audioContext.currentTime + index * 0.1);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + index * 0.1 + 0.3);

        oscillator.start(audioContext.currentTime + index * 0.1);
        oscillator.stop(audioContext.currentTime + index * 0.1 + 0.3);
    });
}

// ========== BACKGROUND MUSIC ==========
// Play ambient background music (mysterious/adventure theme)
function playBackgroundMusic() {
    if (isBackgroundMusicPlaying) return;

    initAudio();
    isBackgroundMusicPlaying = true;

    // Create master gain node for background music
    backgroundMusicGain = audioContext.createGain();
    backgroundMusicGain.gain.setValueAtTime(0.25, audioContext.currentTime); // Increased volume for better audibility
    backgroundMusicGain.connect(audioContext.destination);

    // Mysterious ambient chord progression
    const chordProgression = [
        [220.00, 261.63, 329.63], // Am chord (A3, C4, E4)
        [246.94, 293.66, 369.99], // Bm chord (B3, D4, F#4)
        [196.00, 246.94, 293.66], // G chord (G3, B3, D4)
        [174.61, 220.00, 261.63], // F chord (F3, A3, C4)
    ];

    let currentChord = 0;

    function playChord() {
        if (!isBackgroundMusicPlaying) return;

        // Stop previous oscillators
        backgroundMusicOscillators.forEach(osc => {
            try {
                osc.stop();
            } catch (e) { }
        });
        backgroundMusicOscillators = [];

        const chord = chordProgression[currentChord];
        const now = audioContext.currentTime;

        // Create oscillators for each note in the chord
        chord.forEach((freq, index) => {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(freq, now);

            // Fade in and out for smooth transition
            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(0.35, now + 0.5);
            gainNode.gain.linearRampToValueAtTime(0.35, now + 3.5);
            gainNode.gain.linearRampToValueAtTime(0, now + 4);

            oscillator.connect(gainNode);
            gainNode.connect(backgroundMusicGain);

            oscillator.start(now);
            oscillator.stop(now + 4);

            backgroundMusicOscillators.push(oscillator);
        });

        // Add subtle melody note on top
        const melodyNote = audioContext.createOscillator();
        const melodyGain = audioContext.createGain();

        melodyNote.type = 'triangle';
        melodyNote.frequency.setValueAtTime(chord[2] * 2, now); // Octave higher

        melodyGain.gain.setValueAtTime(0, now);
        melodyGain.gain.linearRampToValueAtTime(0.2, now + 0.8);
        melodyGain.gain.linearRampToValueAtTime(0, now + 2);

        melodyNote.connect(melodyGain);
        melodyGain.connect(backgroundMusicGain);

        melodyNote.start(now);
        melodyNote.stop(now + 2);

        backgroundMusicOscillators.push(melodyNote);

        // Move to next chord
        currentChord = (currentChord + 1) % chordProgression.length;

        // Schedule next chord
        if (isBackgroundMusicPlaying) {
            setTimeout(playChord, 4000); // Play every 4 seconds
        }
    }

    playChord();
}

// Stop background music
function stopBackgroundMusic() {
    isBackgroundMusicPlaying = false;

    backgroundMusicOscillators.forEach(osc => {
        try {
            osc.stop();
        } catch (e) { }
    });
    backgroundMusicOscillators = [];

    if (backgroundMusicGain) {
        backgroundMusicGain.disconnect();
        backgroundMusicGain = null;
    }
}

// Toggle background music
function toggleBackgroundMusic() {
    const musicBtn = document.getElementById('music-toggle-btn');

    if (isBackgroundMusicPlaying) {
        stopBackgroundMusic();
        if (musicBtn) {
            musicBtn.innerHTML = '<span class="music-icon">🔇</span><span class="music-text">Bật nhạc nền</span>';
            musicBtn.classList.remove('music-playing');
        }
    } else {
        playBackgroundMusic();
        if (musicBtn) {
            musicBtn.innerHTML = '<span class="music-icon">🔊</span><span class="music-text">Tắt nhạc nền</span>';
            musicBtn.classList.add('music-playing');
        }
    }
}

// Load progress from localStorage
function loadProgress() {
    const saved = localStorage.getItem('vocabularyProgress');
    if (saved) {
        progressData = JSON.parse(saved);
    }
}

// Save progress to localStorage
function saveProgress() {
    localStorage.setItem('vocabularyProgress', JSON.stringify(progressData));
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadProgress();

    // Hide loading screen after 1.5 seconds
    setTimeout(() => {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.classList.add('hidden');
        }
    }, 1500);

    showPage('home-page');
});

// Page navigation
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');

    // Stop background music when leaving home page
    if (pageId !== 'home-page' && isBackgroundMusicPlaying) {
        stopBackgroundMusic();
        const musicBtn = document.getElementById('music-toggle-btn');
        if (musicBtn) {
            musicBtn.innerHTML = '<span class="music-icon">🔇</span><span class="music-text">Bật nhạc nền</span>';
            musicBtn.classList.remove('music-playing');
        }
    }

    // Initialize specific pages
    if (pageId === 'flashcard-page') {
        initFlashcards();
    } else if (pageId === 'progress-page') {
        updateProgressPage();
    }
}

// ========== FLASHCARD FUNCTIONS ==========

function initFlashcards() {
    // Initialize audio when starting flashcards
    initAudio();

    flashcardState.currentCard = 0;
    loadCardStatus(); // Load saved card status and favorites
    updateFlashcard();

    // Add click event to flip card
    const flashcard = document.getElementById('flashcard');
    flashcard.onclick = () => {
        flashcard.classList.toggle('flipped');
    };
}

function updateProgressBar() {
    // Update progress bar - only count "known" cards as completed
    const knownCount = Object.values(flashcardState.cardStatus).filter(status => status === 'known').length;
    const totalCards = vocabularyData.length;
    const percentage = totalCards > 0 ? Math.round((knownCount / totalCards) * 100) : 0;

    const progressBar = document.getElementById('progress-bar');
    const progressPercentage = document.getElementById('progress-percentage');

    if (progressBar) {
        progressBar.style.width = percentage + '%';
    }
    if (progressPercentage) {
        progressPercentage.textContent = percentage + '%';
    }
}

function updateFlashcard() {
    const card = vocabularyData[flashcardState.currentCard];
    document.getElementById('word').textContent = card.word;
    document.querySelector('.word-image').textContent = card.image;
    document.querySelector('.phonetic').textContent = card.phonetic;
    document.getElementById('meaning').textContent = card.meaning;
    document.getElementById('synonym').textContent = card.synonym;

    // Update progress counter
    const currentNum = flashcardState.currentCard + 1;
    document.getElementById('current-card-num').textContent = currentNum;

    // Update progress bar
    updateProgressBar();

    // Update favorite button
    updateFavoriteButton();

    // Update action buttons state
    updateActionButtons();

    // Remove flip if present
    document.getElementById('flashcard').classList.remove('flipped');
}

function nextCard() {
    // Check if completed all cards
    if (flashcardState.currentCard === vocabularyData.length - 1) {
        // Show feedback page after viewing last card
        setTimeout(() => {
            showFeedbackPage();
        }, 500);
        return;
    }
    flashcardState.currentCard++;
    updateFlashcard();
}

function previousCard() {
    flashcardState.currentCard =
        (flashcardState.currentCard - 1 + vocabularyData.length) % vocabularyData.length;
    updateFlashcard();
}

// ========== GAME FUNCTIONS ==========

function startGame() {
    // Initialize audio on game start
    initAudio();

    // Reset game state
    gameState = {
        currentRoom: 0,
        lives: 3,
        timer: 120,
        timerInterval: null,
        currentQuestion: 0,
        collectedHints: [],
        score: 0,
        wrongAnswers: 0,
        isProcessing: false
    };

    showPage('game-page');
    startRoom(1);
}

function startRoom(roomNumber) {
    gameState.currentRoom = roomNumber;
    gameState.currentQuestion = 0;
    gameState.timer = 120;
    gameState.wrongAnswers = 0;
    gameState.lives = 3; // Reset lại 3 mạng mỗi khi bắt đầu phòng
    gameState.isProcessing = false; // Reset processing flag

    // Reset for room 1 (now Treasure Chest)
    if (roomNumber === 1) {
        gameState.keysCollected = 0;
        gameState.totalWrongAnswers = 0;
    }

    // Reset for room 2 (now Monster)
    if (roomNumber === 2) {
        gameState.totalWrongAnswersRoom1 = 0;
        gameState.questionTimer = 10;
        clearInterval(gameState.questionTimerInterval);
    }

    // Reset potion progress for room 3
    if (roomNumber === 3) {
        gameState.potionProgress = 0;
    }

    updateGameHeader();

    // Start timer - DISABLED
    // clearInterval(gameState.timerInterval);
    // gameState.timerInterval = setInterval(updateTimer, 1000);

    // Load room content (swapped: Room 1 = Treasure, Room 2 = Monster)
    switch (roomNumber) {
        case 1:
            loadRoom2(); // Room 1 is now Treasure Chest
            break;
        case 2:
            loadRoom1(); // Room 2 is now Monster
            break;
        case 3:
            loadRoom3();
            break;
    }
}

function updateGameHeader() {
    const roomNames = ['', 'Phòng 1: Rương kho báu 💎', 'Phòng 2: Quái Vật 👹', 'Phòng 3: Phù thủy 🧙‍♀️'];
    document.getElementById('room-title').textContent = roomNames[gameState.currentRoom];
    document.getElementById('timer').textContent = gameState.timer;
    document.getElementById('lives').textContent = gameState.lives;

    // Update question progress
    const totalQuestions = getCurrentRoomQuestions().length;
    const progressText = `${gameState.currentQuestion + 1}/${totalQuestions}`;
    document.getElementById('question-progress').textContent = progressText;

    // Update mini progress bar
    const progressPercentage = ((gameState.currentQuestion + 1) / totalQuestions) * 100;
    document.getElementById('mini-progress').style.width = progressPercentage + '%';

    // Update breadcrumb
    updateBreadcrumb();
}

function getCurrentRoomQuestions() {
    switch (gameState.currentRoom) {
        case 1: return room2Questions; // Room 1 is now Treasure (uses room2Questions)
        case 2: return room1Questions; // Room 2 is now Monster (uses room1Questions)
        case 3: return room3Questions;
        default: return [];
    }
}

function updateBreadcrumb() {
    // Reset all breadcrumb items
    document.querySelectorAll('.breadcrumb-item').forEach(item => {
        item.classList.remove('active', 'completed');
    });

    // Mark completed rooms
    for (let i = 1; i < gameState.currentRoom; i++) {
        document.getElementById(`room-${i}-badge`)?.classList.add('completed');
    }

    // Mark current room as active
    if (gameState.currentRoom > 0 && gameState.currentRoom <= 3) {
        document.getElementById(`room-${gameState.currentRoom}-badge`)?.classList.add('active');
    } else if (gameState.currentRoom === 0) {
        document.getElementById('final-badge')?.classList.add('active');
    }
}

function updateTimer() {
    gameState.timer--;
    document.getElementById('timer').textContent = gameState.timer;

    if (gameState.timer <= 0) {
        clearInterval(gameState.timerInterval);
        gameOver('Hết giờ! Bạn đã không hoàn thành kịp thời gian. 😢');
    }
}

// ========== ROOM 1: WORD FORMS ==========

function loadRoom1() {
    updateGameHeader(); // Update progress
    const gameArea = document.getElementById('game-area');
    const question = room1Questions[gameState.currentQuestion];

    // Reset question timer to 10 seconds
    gameState.questionTimer = 10;

    gameArea.innerHTML = `
        <div class="game-room-container">
            <div class="room-left-panel">
                <div class="character-showcase">
                    <div class="character-circle">
                        <div class="monster-new" id="monster-avatar">👹</div>
                    </div>
                    <h3 class="room-name">Phòng Quái Vật</h3>
                    <p class="room-desc">Trả lời câu hỏi!</p>

                    <!-- Question Timer Display - DISABLED -->
                    <div class="question-timer-display" style="display: none;">
                        <div class="timer-circle">
                            <svg viewBox="0 0 100 100" class="timer-svg">
                                <circle class="timer-bg" cx="50" cy="50" r="45"></circle>
                                <circle class="timer-progress" id="timer-progress" cx="50" cy="50" r="45"></circle>
                            </svg>
                            <div class="timer-number" id="question-timer">10</div>
                        </div>
                        <p class="timer-label">Seconds Left</p>
                    </div>

                    <!-- Mistakes Counter -->
                    <div class="mistakes-counter">
                        <p class="mistakes-text">❌ Sai: ${gameState.totalWrongAnswersRoom1}/3</p>
                    </div>
                </div>
            </div>

            <div class="room-right-panel">
                <div class="question-card-modern">
                    <div class="question-header">
                        <span class="question-badge">Thử thách ${gameState.currentQuestion + 1}/${room1Questions.length}</span>
                        <span class="question-type">Word Forms</span>
                    </div>

                    <div class="question-content">
                        <div class="word-display">
                            <div class="word-title">${question.word}</div>
                            <div class="word-meaning">${question.meaning}</div>
                        </div>
                        <p class="question-text">${question.question}</p>
                    </div>

                    <div class="answer-section">
                        <div class="input-wrapper">
                            <input type="text" id="answer-input" class="modern-input"
                                   placeholder="Type your answer here..." autocomplete="off">
                            <div class="input-underline"></div>
                        </div>

                        <button class="modern-submit-btn" onclick="checkRoom1Answer()">
                            <span class="btn-content">
                                <span class="btn-text">Submit Answer</span>
                                <span class="btn-arrow">→</span>
                            </span>
                        </button>
                    </div>

                    <div id="feedback" class="feedback-modern"></div>
                </div>
            </div>
        </div>
    `;

    // Add Enter key support
    document.getElementById('answer-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            checkRoom1Answer();
        }
    });

    // Focus input
    setTimeout(() => document.getElementById('answer-input').focus(), 100);

    // Start question timer - DISABLED
    // startQuestionTimer();
}

// Function to start 10-second timer for each question
function startQuestionTimer() {
    clearInterval(gameState.questionTimerInterval);
    gameState.questionTimer = 10;

    const timerElement = document.getElementById('question-timer');
    const timerProgress = document.getElementById('timer-progress');
    const circumference = 2 * Math.PI * 45; // radius = 45

    gameState.questionTimerInterval = setInterval(() => {
        gameState.questionTimer--;

        if (timerElement) {
            timerElement.textContent = gameState.questionTimer;
        }

        // Update circle progress
        if (timerProgress) {
            const progress = (gameState.questionTimer / 10) * circumference;
            timerProgress.style.strokeDashoffset = circumference - progress;

            // Change color based on time left
            if (gameState.questionTimer <= 3) {
                timerProgress.style.stroke = '#dc3545';
            } else if (gameState.questionTimer <= 5) {
                timerProgress.style.stroke = '#ffc107';
            }
        }

        if (gameState.questionTimer <= 0) {
            clearInterval(gameState.questionTimerInterval);
            handleTimeOut();
        }
    }, 1000);
}

// Handle timeout (same as wrong answer)
function handleTimeOut() {
    const feedback = document.getElementById('feedback');
    const input = document.getElementById('answer-input');

    if (input) {
        input.disabled = true;
    }

    gameState.totalWrongAnswersRoom1++;
    gameState.lives--;
    updateGameHeader();

    progressData.totalAttempts++;

    if (gameState.totalWrongAnswersRoom1 >= 3) {
        feedback.innerHTML = '<div class="feedback incorrect">⏰ Hết giờ! Đã sai 3 lần! Quái vật sẽ bắt bạn! 👹</div>';
        setTimeout(() => {
            showMonsterPunishment();
        }, 2000);
    } else {
        feedback.innerHTML = `<div class="feedback incorrect">⏰ Hết giờ! Thử lại nhé. (Còn ${3 - gameState.totalWrongAnswersRoom1} lần sai)</div>`;
        setTimeout(() => {
            loadRoom1();
        }, 2000);
    }

    saveProgress();
}

function checkRoom1Answer() {
    // Prevent double submission
    if (gameState.isProcessing) {
        return;
    }
    gameState.isProcessing = true;

    // Stop question timer
    clearInterval(gameState.questionTimerInterval);

    const input = document.getElementById('answer-input');
    const userAnswer = input.value.trim().toLowerCase();
    const question = room1Questions[gameState.currentQuestion];
    const feedback = document.getElementById('feedback');

    // Disable input
    input.disabled = true;

    progressData.totalAttempts++;

    // Check if answer is correct (case-insensitive)
    const correctAnswers = question.answer.map(ans => ans.toLowerCase());

    if (correctAnswers.includes(userAnswer)) {
        // Correct answer
        progressData.correctAttempts++;
        playCorrectSound(); // Play success sound
        feedback.innerHTML = '<div class="feedback correct">✅ Chính xác!</div>';

        setTimeout(() => {
            gameState.currentQuestion++;
            gameState.isProcessing = false; // Reset flag

            if (gameState.currentQuestion >= room1Questions.length) {
                // Room completed - Monster dances!
                showMonsterDance();
            } else {
                loadRoom1();
            }
        }, 1000);
    } else {
        // Wrong answer - retry same question
        gameState.totalWrongAnswersRoom1++;
        gameState.lives--;
        updateGameHeader();

        playWrongSound(); // Play error sound

        if (gameState.totalWrongAnswersRoom1 >= 3) {
            // Failed 3 times - show punishment
            const correctAnswer = question.answer[0];
            feedback.innerHTML = `<div class="feedback incorrect">❌ Sai rồi! Đáp án đúng: <strong>${correctAnswer}</strong></div>`;
            setTimeout(() => {
                feedback.innerHTML = '<div class="feedback incorrect">❌ Đã sai 3 lần! Quái vật sẽ bắt bạn! 👹</div>';
            }, 2500);
            setTimeout(() => {
                gameState.isProcessing = false; // Reset flag
                showMonsterPunishment();
            }, 4500);
        } else if (gameState.totalWrongAnswersRoom1 >= 2) {
            // Failed 2nd time - show correct answer
            const correctAnswer = question.answer[0];
            feedback.innerHTML = `<div class="feedback incorrect">❌ Sai rồi! Đáp án đúng: <strong>${correctAnswer}</strong></div>`;
            feedback.innerHTML += `<div class="feedback incorrect" style="margin-top: 10px;">⚠️ Còn ${3 - gameState.totalWrongAnswersRoom1} lần sai. Thử lại!</div>`;
            setTimeout(() => {
                gameState.isProcessing = false; // Reset flag
                // Reload same question with delay for user to see answer
                loadRoom1();
            }, 3000);
        } else {
            // Failed 1st time - don't show answer yet
            feedback.innerHTML = `<div class="feedback incorrect">❌ Sai rồi!</div>`;
            feedback.innerHTML += `<div class="feedback incorrect" style="margin-top: 10px;">Còn ${3 - gameState.totalWrongAnswersRoom1} lần sai. Thử lại!</div>`;
            setTimeout(() => {
                gameState.isProcessing = false; // Reset flag
                // Reload same question
                loadRoom1();
            }, 2000);
        }
    }

    saveProgress();
}

// Function: Monster dances when room 1 is completed
function showMonsterDance() {
    clearInterval(gameState.questionTimerInterval);
    clearInterval(gameState.timerInterval);

    playCelebrationSound(); // Play celebration sound

    const gameArea = document.getElementById('game-area');

    gameArea.innerHTML = `
        <div style="text-align: center; padding: 50px;">
            <div class="monster-dance-animation">
                <div class="dancing-monster">👹</div>
                <div class="music-notes">
                    <span class="note note-1">🎵</span>
                    <span class="note note-2">🎶</span>
                    <span class="note note-3">🎵</span>
                </div>
            </div>

            <h2 style="color: #28a745; font-size: 3em; margin-top: 30px;">🎉 Hoàn thành phòng 2! 🎉</h2>
            <p style="font-size: 1.5em; margin: 20px 0; color: #333;">
                Quái vật vui mừng nhảy múa! Bạn đã trả lời đúng tất cả!
            </p>

            <p style="font-size: 1.3em; margin: 30px 0; color: #667eea; font-weight: 700;">📜 Gợi ý số 2:</p>
            <div class="hint-item" style="font-size: 1.4em; max-width: 600px; margin: 0 auto;
                 background: linear-gradient(135deg, #e6f7ff, #cce7ff); padding: 25px; border-radius: 15px;
                 border: 3px solid #667eea; box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);">
                ${hints[1]}
            </div>

            <button class="btn btn-primary" onclick="startRoom(3)"
                    style="margin-top: 40px; font-size: 1.3em;">
                Tiếp tục sang phòng 3 🚪
            </button>
        </div>
    `;

    // Complete room 2 (was room 1) logic
    gameState.collectedHints.push(hints[1]);
}

// Function: Monster punishment - grab and spin player
function showMonsterPunishment() {
    clearInterval(gameState.questionTimerInterval);

    playWrongSound(); // Play error sound for failure

    const gameArea = document.getElementById('game-area');

    gameArea.innerHTML = `
        <div style="text-align: center; padding: 50px;">
            <div class="monster-punishment-animation">
                <div class="angry-monster">👹</div>
                <div class="grabbed-player">😱</div>
                <div class="spin-effect">💫💫💫</div>
            </div>

            <h2 style="color: #dc3545; font-size: 2.8em; margin-top: 30px;">😱 Quái vật đã bắt bạn! 😱</h2>
            <p style="font-size: 1.4em; margin: 20px 0; color: #721c24;">
                Bạn đã sai quá 3 lần!
            </p>
            <p style="font-size: 1.2em; margin: 20px 0; color: #666;">
                Quái vật đang quay bạn vòng vòng...<br>
                Hãy thử lại phòng này!
            </p>

            <div style="margin: 30px 0; padding: 20px; background: #fff3cd; border-radius: 15px;
                        border-left: 5px solid #ffc107; max-width: 500px; margin: 30px auto;">
                <p style="font-size: 1.1em; color: #856404; margin: 0;">
                    💡 <strong>Mẹo:</strong> Chú ý dạng từ: Noun (danh từ), Verb (động từ), Adjective (tính từ), Adverb (trạng từ)
                </p>
            </div>

            <button class="btn btn-primary" onclick="startRoom(2)"
                    style="margin-top: 30px; font-size: 1.4em; padding: 18px 45px;
                           background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                           border: none; border-radius: 50px; color: white; font-weight: 700;
                           box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
                           transition: all 0.3s ease; cursor: pointer;
                           text-transform: uppercase; letter-spacing: 1px;"
                    onmouseover="this.style.transform='translateY(-3px)'; this.style.boxShadow='0 12px 35px rgba(102, 126, 234, 0.5)'"
                    onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 8px 25px rgba(102, 126, 234, 0.4)'">
                🔄 Thử lại phòng này
            </button>
            <button class="btn btn-back" onclick="showPage('home-page')"
                    style="margin-top: 20px; font-size: 1.2em; padding: 15px 35px;
                           background: #f8f9fa; border: 2px solid #dee2e6; border-radius: 50px;
                           color: #495057; font-weight: 600; cursor: pointer;
                           transition: all 0.3s ease;"
                    onmouseover="this.style.background='#e9ecef'; this.style.borderColor='#adb5bd'"
                    onmouseout="this.style.background='#f8f9fa'; this.style.borderColor='#dee2e6'">
                ← Về trang chủ
            </button>
        </div>
    `;
}

// ========== ROOM 2: SYNONYMS ==========

function loadRoom2() {
    updateGameHeader(); // Update progress
    const gameArea = document.getElementById('game-area');
    const question = room2Questions[gameState.currentQuestion];

    // Initialize keys collected if not exists
    if (!gameState.keysCollected) {
        gameState.keysCollected = 0;
    }

    const totalKeys = room2Questions.length;
    const energyPercentage = Math.round((gameState.keysCollected / totalKeys) * 100);

    // Create 12 small keys positioned in a circle around the big key
    const smallKeysHTML = Array(totalKeys).fill(0).map((_, idx) => {
        const isCollected = idx < gameState.keysCollected;
        const angle = (idx * 30) - 90; // 360/12 = 30 degrees each, start from top
        return `<div class="small-key ${isCollected ? 'powered' : ''}"
                     style="--angle: ${angle}deg; --index: ${idx};">
                    <span class="key-number">${idx + 1}</span>
                    <span class="key-icon">🔑</span>
                </div>`;
    }).join('');

    gameArea.innerHTML = `
        <div class="game-room-container">
            <div class="room-left-panel">
                <div class="character-showcase">
                    <div class="treasure-scene">
                        <!-- Treasure Chest -->
                        <div class="treasure-chest-display ${gameState.keysCollected >= totalKeys ? 'ready-to-open' : ''}">
                            <div class="chest-box">
                                <div class="chest-lid">📦</div>
                                <div class="chest-body">🎁</div>
                                <div class="chest-lock">🔒</div>
                            </div>
                        </div>

                        <!-- Big Key with Energy Circle -->
                        <div class="big-key-container">
                            <div class="energy-circle" style="--energy: ${energyPercentage}%">
                                <svg class="energy-ring" viewBox="0 0 100 100">
                                    <circle class="energy-bg" cx="50" cy="50" r="45"></circle>
                                    <circle class="energy-progress" cx="50" cy="50" r="45"
                                            style="stroke-dashoffset: ${283 - (283 * energyPercentage / 100)}"></circle>
                                </svg>
                                <div class="big-key ${gameState.keysCollected >= totalKeys ? 'fully-charged' : ''}">
                                    <span class="big-key-icon">🗝️</span>
                                    <div class="energy-particles"></div>
                                </div>
                            </div>

                            <!-- 12 Small Keys Around -->
                            <div class="small-keys-circle">
                                ${smallKeysHTML}
                            </div>
                        </div>

                        <!-- Energy Status -->
                        <div class="energy-status">
                            <p class="energy-text">Năng lượng: ${gameState.keysCollected}/${totalKeys}</p>
                            <div class="energy-bar">
                                <div class="energy-fill" style="width: ${energyPercentage}%"></div>
                            </div>
                            <p class="mistakes-text">❌ Sai: ${gameState.totalWrongAnswers}/3</p>
                        </div>
                    </div>
                </div>
            </div>

            <div class="room-right-panel">
                <div class="question-card-modern">
                    <div class="question-header">
                        <span class="question-badge">Thử thách ${gameState.currentQuestion + 1}/${room2Questions.length}</span>
                        <span class="question-type">Synonyms</span>
                    </div>

                    <div class="question-content">
                        <div class="question-icon-large">${question.image}</div>
                        <p class="question-text">${question.question}</p>
                    </div>

                    <div class="options-grid-modern">
                        ${question.options.map((opt, idx) =>
        `<button class="option-card" onclick="checkRoom2Answer('${opt}')">
                                <span class="option-letter">${String.fromCharCode(65 + idx)}</span>
                                <span class="option-text">${opt}</span>
                                <span class="option-check">✓</span>
                            </button>`
    ).join('')}
                    </div>

                    <div id="feedback" class="feedback-modern"></div>
                </div>
            </div>
        </div>
    `;
}

function checkRoom2Answer(selectedOption) {
    // Prevent double submission
    if (gameState.isProcessing) {
        return;
    }
    gameState.isProcessing = true;

    const question = room2Questions[gameState.currentQuestion];
    const feedback = document.getElementById('feedback');
    const buttons = document.querySelectorAll('.option-card');

    progressData.totalAttempts++;

    // Disable all buttons
    buttons.forEach(btn => btn.disabled = true);

    if (selectedOption === question.answer) {
        // Correct - Power up the small key!
        progressData.correctAttempts++;
        gameState.keysCollected++;

        playCorrectSound(); // Play success sound

        feedback.innerHTML = `<div class="feedback correct">✅ Chính xác! Chìa khóa ${gameState.currentQuestion + 1} đã được nạp năng lượng! ⚡</div>`;

        // Highlight correct answer
        buttons.forEach(btn => {
            if (btn.querySelector('.option-text').textContent === selectedOption) {
                btn.classList.add('correct');
            }
        });

        // Animate small key powering up
        const smallKeys = document.querySelectorAll('.small-key');
        if (smallKeys[gameState.currentQuestion]) {
            smallKeys[gameState.currentQuestion].classList.add('powered');
            // Add energy pulse effect
            smallKeys[gameState.currentQuestion].classList.add('energy-pulse');
        }

        setTimeout(() => {
            gameState.currentQuestion++;
            gameState.isProcessing = false; // Reset flag

            if (gameState.currentQuestion >= room2Questions.length) {
                // All keys powered! Big key is fully charged!
                showBigKeyCharged();
            } else {
                loadRoom2();
            }
        }, 1500);
    } else {
        // Wrong - Retry the same question
        gameState.totalWrongAnswers++;
        gameState.lives--;
        updateGameHeader();

        playWrongSound(); // Play error sound

        // Highlight wrong answer
        buttons.forEach(btn => {
            const btnText = btn.querySelector('.option-text').textContent;
            if (btnText === selectedOption) {
                btn.classList.add('incorrect');
            }
        });

        // Check if too many mistakes
        if (gameState.totalWrongAnswers >= 3) {
            // Failed 3 times - show correct answer and punishment
            buttons.forEach(btn => {
                if (btn.querySelector('.option-text').textContent === question.answer) {
                    btn.classList.add('correct');
                }
            });
            feedback.innerHTML = '<div class="feedback incorrect">❌ Sai quá 3 lần! Rương kho báu đã vỡ! 💥</div>';
            setTimeout(() => {
                gameState.isProcessing = false; // Reset flag
                showChestBroken();
            }, 2500);
        } else if (gameState.totalWrongAnswers >= 2) {
            // Failed 2nd time - show correct answer
            buttons.forEach(btn => {
                if (btn.querySelector('.option-text').textContent === question.answer) {
                    btn.classList.add('correct');
                }
            });
            feedback.innerHTML = `<div class="feedback incorrect">❌ Sai rồi! Đáp án đúng được đánh dấu màu xanh.</div>`;
            feedback.innerHTML += `<div class="feedback incorrect" style="margin-top: 10px;">⚠️ Còn ${3 - gameState.totalWrongAnswers} lần sai. Thử lại!</div>`;
            setTimeout(() => {
                gameState.isProcessing = false; // Reset flag
                // Reload same question with delay for user to see answer
                loadRoom2();
            }, 3000);
        } else {
            // Failed 1st time - don't show answer yet
            feedback.innerHTML = `<div class="feedback incorrect">❌ Sai rồi! Thử lại nhé. (Còn ${3 - gameState.totalWrongAnswers} lần sai)</div>`;
            setTimeout(() => {
                gameState.isProcessing = false; // Reset flag
                // Reload same question
                loadRoom2();
            }, 2000);
        }
    }

    saveProgress();
}

// New function: Big key fully charged, ready to open chest
function showBigKeyCharged() {
    playCelebrationSound(); // Play celebration sound

    const gameArea = document.getElementById('game-area');

    gameArea.innerHTML = `
        <div style="text-align: center; padding: 50px;">
            <div class="big-key-charged-animation">
                <div class="big-key-glow">
                    <span style="font-size: 120px;">🗝️</span>
                    <div class="glow-effect"></div>
                    <div class="sparkles">✨✨✨</div>
                </div>
            </div>

            <h2 style="color: #ffc857; font-size: 2.8em; margin-top: 30px; text-shadow: 0 0 20px gold;">
                ⚡ Chìa khóa đã được nạp đủ năng lượng! ⚡
            </h2>
            <p style="font-size: 1.4em; margin: 20px 0; color: #333;">
                Tất cả 12 chìa khóa nhỏ đã tiếp sức thành công!
            </p>
            <p style="font-size: 1.3em; margin: 20px 0; color: #666;">
                Nhấn nút để mở rương kho báu...
            </p>
            <button class="btn btn-primary" onclick="openTreasureChestWithKey()"
                    style="margin-top: 30px; font-size: 1.4em; background: linear-gradient(135deg, #ffc857, #ff8c42);
                           box-shadow: 0 10px 30px rgba(255, 200, 87, 0.5); animation: pulseGlow 2s infinite;">
                🗝️ Mở rương kho báu
            </button>
        </div>
    `;
}

// Function to open chest with the charged key
function openTreasureChestWithKey() {
    playCelebrationSound(); // Play celebration sound

    const gameArea = document.getElementById('game-area');

    gameArea.innerHTML = `
        <div style="text-align: center; padding: 50px;">
            <div class="treasure-chest-opening">
                <div class="chest-animation open">
                    <div class="chest-top">📦</div>
                    <div class="chest-bottom">🎁</div>
                    <div class="chest-treasure">💎✨🏆</div>
                    <div class="big-key-unlocking">🗝️</div>
                </div>
            </div>

            <h2 style="color: #28a745; font-size: 3em; margin-top: 30px;">🎉 Mở rương thành công! 🎉</h2>
            <p style="font-size: 1.5em; margin: 20px 0;">
                Bạn đã hoàn thành thử thách và nhận được phần thưởng!
            </p>
            <p style="font-size: 1.3em; margin: 30px 0; color: #667eea; font-weight: 700;">📜 Gợi ý số 1:</p>
            <div class="hint-item" style="font-size: 1.4em; max-width: 600px; margin: 0 auto;
                 background: linear-gradient(135deg, #fff5e6, #ffe6cc); padding: 25px; border-radius: 15px;
                 border: 3px solid #ffc857; box-shadow: 0 8px 20px rgba(255, 200, 87, 0.3);">
                ${hints[0]}
            </div>
            <button class="btn btn-primary" onclick="startRoom(2)"
                    style="margin-top: 40px; font-size: 1.3em;">
                Tiếp tục sang phòng 2 🚪
            </button>
        </div>
    `;

    // Complete room 1 (was room 2) logic
    clearInterval(gameState.timerInterval);
    gameState.collectedHints.push(hints[0]);
}

// New function: Chest broken due to too many mistakes
function showChestBroken() {
    playWrongSound(); // Play error sound for failure

    const gameArea = document.getElementById('game-area');

    gameArea.innerHTML = `
        <div style="text-align: center; padding: 50px;">
            <div class="chest-broken-animation">
                <div class="broken-chest">
                    <span style="font-size: 100px;">💥</span>
                    <div class="broken-pieces">
                        <span style="font-size: 50px; position: absolute; animation: explode1 1s;">📦</span>
                        <span style="font-size: 40px; position: absolute; animation: explode2 1s;">🔒</span>
                        <span style="font-size: 35px; position: absolute; animation: explode3 1s;">💔</span>
                    </div>
                </div>
            </div>

            <h2 style="color: #dc3545; font-size: 2.8em; margin-top: 30px;">💔 Rương kho báu đã vỡ! 💔</h2>
            <p style="font-size: 1.4em; margin: 20px 0; color: #721c24;">
                Bạn đã sai quá 3 lần!
            </p>
            <p style="font-size: 1.2em; margin: 20px 0; color: #666;">
                Năng lượng từ các chìa khóa đã tiêu tan...<br>
                Hãy thử lại phòng này!
            </p>

            <div style="margin: 30px 0; padding: 20px; background: #fff3cd; border-radius: 15px;
                        border-left: 5px solid #ffc107; max-width: 500px; margin: 30px auto;">
                <p style="font-size: 1.1em; color: #856404; margin: 0;">
                    💡 <strong>Mẹo:</strong> Đọc kỹ nghĩa của từ và chọn từ đồng nghĩa phù hợp nhất!
                </p>
            </div>

            <button class="btn btn-primary" onclick="startRoom(1)"
                    style="margin-top: 30px; font-size: 1.4em; padding: 18px 45px;
                           background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                           border: none; border-radius: 50px; color: white; font-weight: 700;
                           box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
                           transition: all 0.3s ease; cursor: pointer;
                           text-transform: uppercase; letter-spacing: 1px;"
                    onmouseover="this.style.transform='translateY(-3px)'; this.style.boxShadow='0 12px 35px rgba(102, 126, 234, 0.5)'"
                    onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 8px 25px rgba(102, 126, 234, 0.4)'">
                🔄 Thử lại phòng này
            </button>
            <button class="btn btn-back" onclick="showPage('home-page')"
                    style="margin-top: 20px; font-size: 1.2em; padding: 15px 35px;
                           background: #f8f9fa; border: 2px solid #dee2e6; border-radius: 50px;
                           color: #495057; font-weight: 600; cursor: pointer;
                           transition: all 0.3s ease;"
                    onmouseover="this.style.background='#e9ecef'; this.style.borderColor='#adb5bd'"
                    onmouseout="this.style.background='#f8f9fa'; this.style.borderColor='#dee2e6'">
                ← Về trang chủ
            </button>
        </div>
    `;
}

// ========== ROOM 3: FILL IN THE BLANK ==========

function loadRoom3() {
    updateGameHeader(); // Update progress
    const gameArea = document.getElementById('game-area');
    const question = room3Questions[gameState.currentQuestion];

    // Initialize potion progress
    if (!gameState.potionProgress) {
        gameState.potionProgress = 0;
    }

    const totalQuestions = room3Questions.length;
    const potionPercentage = Math.round((gameState.potionProgress / totalQuestions) * 100);

    gameArea.innerHTML = `
        <div class="game-room-container">
            <div class="room-left-panel">
                <div class="character-showcase">
                    <div class="witch-scene">
                        <!-- Witch Character -->
                        <div class="witch-character">
                            <div class="witch-avatar">🧙‍♀️</div>
                            <div class="witch-speech">Giúp ta nấu thuốc!</div>
                        </div>

                        <!-- Frog Player -->
                        <div class="frog-player">
                            <div class="frog-avatar">🐸</div>
                            <div class="frog-label">Bạn (bị biến thành ếch)</div>
                        </div>

                        <!-- Potion Cauldron -->
                        <div class="potion-cauldron">
                            <div class="cauldron-body">
                                <div class="cauldron-top">🌙</div>
                                <div class="cauldron-pot">
                                    <div class="potion-liquid" style="height: ${potionPercentage}%">
                                        <div class="potion-bubbles">
                                            <span class="bubble">○</span>
                                            <span class="bubble">○</span>
                                            <span class="bubble">○</span>
                                        </div>
                                    </div>
                                </div>
                                <div class="cauldron-fire">🔥</div>
                            </div>
                            <div class="potion-progress-text">
                                Thuốc giải: ${gameState.potionProgress}/${totalQuestions}
                            </div>
                        </div>
                    </div>

                    <h3 class="room-name">Phòng Phù Thủy</h3>
                    <p class="room-desc">Giúp nấu thuốc giải nguyền!</p>
                </div>
            </div>

            <div class="room-right-panel">
                <div class="question-card-modern">
                    <div class="question-header">
                        <span class="question-badge">Nguyên liệu ${gameState.currentQuestion + 1}/${room3Questions.length}</span>
                        <span class="question-type">Fill in the Blank</span>
                    </div>

                    <div class="fill-blank-container">
                        <div class="sentence-display">
                            <p class="sentence-text">${question.sentence}</p>
                        </div>

                        <div class="answer-input-wrapper">
                            <label class="input-label">✍️ Your Answer:</label>
                            <input
                                type="text"
                                id="user-answer-input"
                                class="answer-input"
                                placeholder="Type the missing word here..."
                                autocomplete="off"
                                spellcheck="false"
                            />
                        </div>
                    </div>

                    <div class="action-buttons">
                        <button class="reset-btn" onclick="clearAnswer()">
                            <span>🔄</span> Clear
                        </button>
                        <button class="modern-submit-btn" onclick="checkRoom3Answer()">
                            <span class="btn-content">
                                <span class="btn-text">Check Answer</span>
                                <span class="btn-arrow">→</span>
                            </span>
                        </button>
                    </div>

                    <div id="feedback" class="feedback-modern"></div>
                </div>
            </div>
        </div>
    `;

    // Focus on input field
    setTimeout(() => {
        const input = document.getElementById('user-answer-input');
        if (input) {
            input.focus();
            // Allow Enter key to submit
            input.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    checkRoom3Answer();
                }
            });
        }
    }, 100);
}

function clearAnswer() {
    const input = document.getElementById('user-answer-input');
    if (input) {
        input.value = '';
        input.focus();
    }
    const feedback = document.getElementById('feedback');
    if (feedback) {
        feedback.innerHTML = '';
    }
}

function checkRoom3Answer() {
    // Prevent double submission
    if (gameState.isProcessing) {
        return;
    }
    gameState.isProcessing = true;

    const input = document.getElementById('user-answer-input');
    const userAnswer = input ? input.value.trim() : '';
    const question = room3Questions[gameState.currentQuestion];
    const feedback = document.getElementById('feedback');

    // Check if input is empty
    if (!userAnswer) {
        feedback.innerHTML = '<div class="feedback incorrect">⚠️ Vui lòng nhập câu trả lời!</div>';
        gameState.isProcessing = false;
        return;
    }

    progressData.totalAttempts++;

    // Normalize comparison - case insensitive
    const normalize = str => str.trim().toLowerCase();

    if (normalize(userAnswer) === normalize(question.answer)) {
        // Correct - Add ingredient to potion!
        progressData.correctAttempts++;
        gameState.potionProgress++;

        playCorrectSound(); // Play success sound

        feedback.innerHTML = '<div class="feedback correct">✅ Đúng rồi! Đã thêm nguyên liệu vào nồi thuốc! 🧪</div>';

        // Animate potion filling
        const potionLiquid = document.querySelector('.potion-liquid');
        if (potionLiquid) {
            potionLiquid.classList.add('filling');
        }

        setTimeout(() => {
            gameState.currentQuestion++;
            gameState.wrongAnswers = 0; // Reset wrong answers for next question
            gameState.isProcessing = false; // Reset flag

            if (gameState.currentQuestion >= room3Questions.length) {
                // Potion complete!
                showPotionComplete();
            } else {
                loadRoom3();
            }
        }, 1500);
    } else {
        // Wrong - Failed to brew potion
        gameState.wrongAnswers++;
        gameState.lives--;
        updateGameHeader();

        playWrongSound(); // Play error sound

        if (gameState.wrongAnswers >= 3) {
            // Failed 3 times - show correct answer and punishment
            feedback.innerHTML = `<div class="feedback incorrect">❌ Sai 3 lần! Đáp án đúng: <strong>${question.answer}</strong></div>`;
            setTimeout(() => {
                feedback.innerHTML = '<div class="feedback incorrect">❌ Thuốc nổ tung! Bạn sẽ mãi là ếch! 🐸💥</div>';
            }, 2500);
            setTimeout(() => {
                gameState.isProcessing = false; // Reset flag
                showFrogInflated();
            }, 4500);
        } else if (gameState.wrongAnswers >= 2) {
            // Failed 2nd time - show correct answer (user can retry without reload)
            gameState.isProcessing = false; // Reset flag immediately
            feedback.innerHTML = `<div class="feedback incorrect">❌ Chưa đúng! Đáp án đúng: <strong>${question.answer}</strong></div>`;
            feedback.innerHTML += `<div class="feedback incorrect" style="margin-top: 10px;">⚠️ Còn ${3 - gameState.wrongAnswers} lần thử. Hãy nhập lại!</div>`;
        } else {
            // Failed 1st time - don't show answer yet (user can retry without reload)
            gameState.isProcessing = false; // Reset flag immediately
            feedback.innerHTML = `<div class="feedback incorrect">❌ Chưa đúng! Còn ${3 - gameState.wrongAnswers} lần thử.</div>`;
        }
    }

    saveProgress();
}

// Function: Potion complete - Transform back to human
function showPotionComplete() {
    playCelebrationSound(); // Play celebration sound

    const gameArea = document.getElementById('game-area');

    gameArea.innerHTML = `
        <div style="text-align: center; padding: 50px;">
            <div class="potion-complete-animation">
                <div class="complete-potion">
                    <div class="cauldron-glow">🌟</div>
                    <div class="potion-done">🧪</div>
                    <div class="sparkles-effect">✨✨✨</div>
                </div>
                <div class="transformation">
                    <div class="frog-to-human">
                        <span class="transform-frog">🐸</span>
                        <span class="transform-arrow">→</span>
                        <span class="transform-human">🧑</span>
                    </div>
                </div>
            </div>

            <h2 style="color: #28a745; font-size: 3em; margin-top: 30px;">🎉 Thuốc giải hoàn thành! 🎉</h2>
            <p style="font-size: 1.5em; margin: 20px 0; color: #333;">
                Bạn uống thuốc và biến trở lại thành người!
            </p>

            <p style="font-size: 1.3em; margin: 30px 0; color: #667eea; font-weight: 700;">📜 Gợi ý số 3:</p>
            <div class="hint-item" style="font-size: 1.4em; max-width: 600px; margin: 0 auto;
                 background: linear-gradient(135deg, #f3e5f5, #e1bee7); padding: 25px; border-radius: 15px;
                 border: 3px solid #9c27b0; box-shadow: 0 8px 20px rgba(156, 39, 176, 0.3);">
                ${hints[2]}
            </div>

            <button class="btn btn-primary" onclick="showFinalPuzzle()"
                    style="margin-top: 40px; font-size: 1.3em;">
                Tiếp tục giải mật mã cuối cùng 🔐
            </button>
        </div>
    `;

    // Complete room 3 logic
    clearInterval(gameState.timerInterval);
    gameState.collectedHints.push(hints[2]);
}

// Function: Frog inflated - Failed punishment
function showFrogInflated() {
    playWrongSound(); // Play error sound for failure

    const gameArea = document.getElementById('game-area');

    gameArea.innerHTML = `
        <div style="text-align: center; padding: 50px;">
            <div class="frog-inflated-animation">
                <div class="angry-witch">🧙‍♀️</div>
                <div class="inflated-frog">🐸</div>
                <div class="explosion-effect">💥</div>
                <div class="floating-effects">
                    <span class="float-item">💨</span>
                    <span class="float-item">💨</span>
                    <span class="float-item">💨</span>
                </div>
            </div>

            <h2 style="color: #dc3545; font-size: 2.8em; margin-top: 30px;">😱 Thuốc nổ tung! 😱</h2>
            <p style="font-size: 1.4em; margin: 20px 0; color: #721c24;">
                Bạn đã sai quá 3 lần!
            </p>
            <p style="font-size: 1.2em; margin: 20px 0; color: #666;">
                Ếch bị thổi phồng và bay lơ lửng mãi mãi...<br>
                Hãy thử lại phòng này!
            </p>

            <div style="margin: 30px 0; padding: 20px; background: #fff3cd; border-radius: 15px;
                        border-left: 5px solid #ffc107; max-width: 500px; margin: 30px auto;">
                <p style="font-size: 1.1em; color: #856404; margin: 0;">
                    💡 <strong>Mẹo:</strong> Đọc kỹ câu tiếng Việt và sắp xếp từ theo đúng thứ tự ngữ pháp tiếng Anh!
                </p>
            </div>

            <button class="btn btn-primary" onclick="startRoom(3)"
                    style="margin-top: 30px; font-size: 1.4em; padding: 18px 45px;
                           background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                           border: none; border-radius: 50px; color: white; font-weight: 700;
                           box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
                           transition: all 0.3s ease; cursor: pointer;
                           text-transform: uppercase; letter-spacing: 1px;"
                    onmouseover="this.style.transform='translateY(-3px)'; this.style.boxShadow='0 12px 35px rgba(102, 126, 234, 0.5)'"
                    onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 8px 25px rgba(102, 126, 234, 0.4)'">
                🔄 Thử lại phòng này
            </button>
            <button class="btn btn-back" onclick="showPage('home-page')"
                    style="margin-top: 20px; font-size: 1.2em; padding: 15px 35px;
                           background: #f8f9fa; border: 2px solid #dee2e6; border-radius: 50px;
                           color: #495057; font-weight: 600; cursor: pointer;
                           transition: all 0.3s ease;"
                    onmouseover="this.style.background='#e9ecef'; this.style.borderColor='#adb5bd'"
                    onmouseout="this.style.background='#f8f9fa'; this.style.borderColor='#dee2e6'">
                ← Về trang chủ
            </button>
        </div>
    `;
}

// ========== ROOM COMPLETION ==========

function completeRoom(roomNumber) {
    clearInterval(gameState.timerInterval);
    gameState.collectedHints.push(hints[roomNumber - 1]);

    if (roomNumber < 3) {
        // Move to next room
        const gameArea = document.getElementById('game-area');
        gameArea.innerHTML = `
            <div style="text-align: center; padding: 50px;">
                <h2 style="color: #28a745; font-size: 3em;">🎉 Hoàn thành phòng ${roomNumber}!</h2>
                <p style="font-size: 1.5em; margin: 30px 0;">Bạn đã nhận được gợi ý:</p>
                <div class="hint-item" style="font-size: 1.3em; max-width: 600px; margin: 0 auto;">
                    ${hints[roomNumber - 1]}
                </div>
                <button class="btn btn-primary" onclick="startRoom(${roomNumber + 1})"
                        style="margin-top: 40px; font-size: 1.3em;">
                    Tiếp tục sang phòng ${roomNumber + 1} 🚪
                </button>
            </div>
        `;
    } else {
        // All rooms completed, show final puzzle
        showFinalPuzzle();
    }
}

function showFinalPuzzle() {
    const gameArea = document.getElementById('game-area');
    gameArea.innerHTML = `
        <div class="final-puzzle-container">
            <div class="final-puzzle-card">
                <div class="final-header">
                    <div class="final-icon">🔐</div>
                    <h2 class="final-title">Final Challenge</h2>
                    <p class="final-subtitle">Decode the secret word to complete your journey!</p>
                </div>

                <div class="hints-collection">
                    <h3 class="hints-title">📝 Your Collected Clues</h3>
                    <div class="hints-grid">
                        ${gameState.collectedHints.map((hint, idx) => `
                            <div class="hint-card">
                                <div class="hint-number">Clue ${idx + 1}</div>
                                <div class="hint-content">${hint}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="answer-section">
                    <label class="answer-label">🔑 Enter the Secret Code:</label>
                    <input
                        type="text"
                        id="final-answer"
                        class="final-answer-input"
                        placeholder="Type your answer here..."
                        autocomplete="off"
                        maxlength="20"
                    >
                    <button class="final-submit-btn" onclick="checkFinalAnswer()">
                        <span class="btn-icon">🔓</span>
                        <span class="btn-text">Unlock</span>
                    </button>
                </div>

                <div id="feedback" class="final-feedback"></div>
            </div>
        </div>
    `;

    // Add Enter key support and focus
    const input = document.getElementById('final-answer');
    input.focus();
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            checkFinalAnswer();
        }
    });
}

function checkFinalAnswer() {
    const input = document.getElementById('final-answer');
    const userAnswer = input.value.trim().toUpperCase();
    const feedback = document.getElementById('feedback');

    if (userAnswer === finalAnswer) {
        // Victory!
        progressData.gamesPlayed++;
        progressData.completionRate = Math.round((progressData.correctAttempts / progressData.totalAttempts) * 100);
        saveProgress();

        playCorrectSound(); // Play success sound

        feedback.innerHTML = '<div class="feedback correct">🎊 Chính xác! Bạn đã giải mã thành công!</div>';

        setTimeout(() => {
            gameVictory();
        }, 2000);
    } else {
        playWrongSound(); // Play error sound

        feedback.innerHTML = '<div class="feedback incorrect">❌ Sai rồi! Hãy đọc kỹ các gợi ý.</div>';
        input.value = '';
    }
}

function gameVictory() {
    clearInterval(gameState.timerInterval);
    playCelebrationSound(); // Play celebration sound for victory
    showPage('result-page');

    // Set victory icon
    document.getElementById('result-icon').textContent = '🎉';
    document.getElementById('result-title').textContent = 'Chúc mừng!';
    document.getElementById('result-message').textContent =
        `Bạn đã thoát khỏi ngôi nhà ma thành công! Mật mã chính là: ${finalAnswer}`;

    const accuracy = Math.round((progressData.correctAttempts / progressData.totalAttempts) * 100);

    document.getElementById('hints-collected').innerHTML = `
        <h3 style="color: #667eea; font-size: 2em; margin-bottom: 25px;">🏆 Thành tích của bạn</h3>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 20px; text-align: center;">
            <div style="background: white; padding: 20px; border-radius: 15px; box-shadow: 0 3px 10px rgba(0,0,0,0.1);">
                <div style="font-size: 2.5em;">⏱️</div>
                <div style="font-size: 1.8em; font-weight: 700; color: #667eea; margin: 10px 0;">${gameState.timer}s</div>
                <div style="font-size: 0.9em; color: #666;">Thời gian còn lại</div>
            </div>
            <div style="background: white; padding: 20px; border-radius: 15px; box-shadow: 0 3px 10px rgba(0,0,0,0.1);">
                <div style="font-size: 2.5em;">❤️</div>
                <div style="font-size: 1.8em; font-weight: 700; color: #28a745; margin: 10px 0;">${gameState.lives}</div>
                <div style="font-size: 0.9em; color: #666;">Mạng còn lại</div>
            </div>
            <div style="background: white; padding: 20px; border-radius: 15px; box-shadow: 0 3px 10px rgba(0,0,0,0.1);">
                <div style="font-size: 2.5em;">✅</div>
                <div style="font-size: 1.8em; font-weight: 700; color: #ffc107; margin: 10px 0;">${accuracy}%</div>
                <div style="font-size: 0.9em; color: #666;">Độ chính xác</div>
            </div>
        </div>
    `;
}

function gameOver(message) {
    clearInterval(gameState.timerInterval);
    progressData.gamesPlayed++;
    saveProgress();

    playWrongSound(); // Play error sound for game over

    showPage('result-page');

    // Set game over icon
    document.getElementById('result-icon').textContent = '😢';
    document.getElementById('result-title').textContent = 'Game Over';
    document.getElementById('result-message').textContent = message;
    document.getElementById('hints-collected').innerHTML = `
        <div style="padding: 30px; text-align: center;">
            <p style="font-size: 1.5em; color: #666; margin-bottom: 20px;">Đừng nản chí! 💪</p>
            <p style="font-size: 1.2em; color: #888;">Hãy học thêm từ vựng với Flashcards và thử lại nhé!</p>
        </div>
    `;
}

function quitGame() {
    if (confirm('Bạn có chắc muốn thoát game?')) {
        clearInterval(gameState.timerInterval);
        showPage('home-page');
    }
}

// ========== PROGRESS PAGE ==========

function updateProgressPage() {
    // Calculate words learned (only "known" status)
    const knownCount = Object.values(flashcardState.cardStatus)
        .filter(status => status === 'known').length;
    document.getElementById('words-learned').textContent = knownCount;

    document.getElementById('accuracy').textContent =
        progressData.totalAttempts > 0
            ? Math.round((progressData.correctAttempts / progressData.totalAttempts) * 100) + '%'
            : '0%';
    document.getElementById('games-played').textContent = progressData.gamesPlayed;
    document.getElementById('completion-rate').textContent = progressData.completionRate + '%';

    // Update total feedbacks count
    const feedbacks = JSON.parse(localStorage.getItem('flashcardFeedbacks')) || [];
    document.getElementById('total-feedbacks').textContent = feedbacks.length;

    // Update today's learning history with current known count
    updateTodayLearningHistory(6, knownCount);

    // Load unit history table
    loadUnitHistory();
}

// Toggle feedback list visibility
function toggleFeedbackList() {
    const feedbackSection = document.getElementById('feedback-list-section');
    if (feedbackSection.style.display === 'none') {
        feedbackSection.style.display = 'block';
        loadFeedbackList();
    } else {
        feedbackSection.style.display = 'none';
    }
}

// Load and display feedback list
function loadFeedbackList() {
    const feedbacks = JSON.parse(localStorage.getItem('flashcardFeedbacks')) || [];
    const wrapper = document.getElementById('feedback-items-wrapper');

    if (feedbacks.length === 0) {
        wrapper.innerHTML = '<div class="no-feedback-message">Chưa có đánh giá nào</div>';
        return;
    }

    // Sort by date (newest first)
    feedbacks.sort((a, b) => new Date(b.date) - new Date(a.date));

    let html = '';
    feedbacks.forEach((feedback, index) => {
        const date = new Date(feedback.date);
        const dateStr = date.toLocaleDateString('vi-VN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });

        const stars = '★'.repeat(feedback.rating) + '☆'.repeat(5 - feedback.rating);

        html += `
            <div class="feedback-item">
                <div class="feedback-item-header">
                    <div class="feedback-date">📅 ${dateStr}</div>
                    <div class="feedback-unit">Unit ${feedback.unit}</div>
                </div>
                <div class="feedback-rating">
                    <span class="feedback-stars">${stars}</span>
                    <span class="feedback-rating-text">${feedback.rating}/5</span>
                </div>
                <div class="feedback-stats-row">
                    <span class="feedback-time">⏱️ ${feedback.learningTime} phút</span>
                </div>
                ${feedback.comment ? `<div class="feedback-comment">${feedback.comment}</div>` : ''}
            </div>
        `;
    });

    wrapper.innerHTML = html;
}

// Clear all feedbacks
function clearFeedbacks() {
    if (confirm('Bạn có chắc muốn xóa tất cả đánh giá? Hành động này không thể hoàn tác.')) {
        localStorage.removeItem('flashcardFeedbacks');
        loadFeedbackList();
        document.getElementById('total-feedbacks').textContent = '0';
        alert('✓ Đã xóa tất cả đánh giá');
    }
}

// ========== ADVANCED FLASHCARD CONTROLS ==========

// Shuffle cards
function shuffleCards() {
    if (!flashcardState.isShuffled) {
        // Save original order
        flashcardState.originalOrder = [...vocabularyData];
        // Shuffle using Fisher-Yates algorithm
        for (let i = vocabularyData.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [vocabularyData[i], vocabularyData[j]] = [vocabularyData[j], vocabularyData[i]];
        }
        flashcardState.isShuffled = true;
        alert('🔀 Đã xáo trộn thẻ!');
    } else {
        // Restore original order
        vocabularyData.splice(0, vocabularyData.length, ...flashcardState.originalOrder);
        flashcardState.isShuffled = false;
        alert('📋 Đã khôi phục thứ tự ban đầu!');
    }
    flashcardState.currentCard = 0;
    updateFlashcard();
}

// Toggle favorite
function toggleFavorite() {
    const currentWord = vocabularyData[flashcardState.currentCard].word;
    const index = flashcardState.favorites.indexOf(currentWord);

    if (index === -1) {
        flashcardState.favorites.push(currentWord);
        alert('⭐ Đã thêm vào danh sách yêu thích!');
    } else {
        flashcardState.favorites.splice(index, 1);
        alert('Đã xóa khỏi danh sách yêu thích!');
    }

    updateFavoriteButton();
    localStorage.setItem('flashcardFavorites', JSON.stringify(flashcardState.favorites));
}

function updateFavoriteButton() {
    const favoriteBtn = document.getElementById('favorite-btn');
    if (favoriteBtn) {
        const currentWord = vocabularyData[flashcardState.currentCard].word;
        if (flashcardState.favorites.includes(currentWord)) {
            favoriteBtn.style.filter = 'grayscale(0) brightness(1.2)';
        } else {
            favoriteBtn.style.filter = 'grayscale(1) opacity(0.5)';
        }
    }
}

// Speak word (Text-to-Speech)
function speakWord() {
    const word = vocabularyData[flashcardState.currentCard].word;

    // Try Web Speech API with mobile-friendly settings
    if ('speechSynthesis' in window) {
        try {
            // Cancel any ongoing speech
            window.speechSynthesis.cancel();

            // Small delay to ensure cancellation completes (fix for mobile)
            setTimeout(() => {
                const utterance = new SpeechSynthesisUtterance(word);
                utterance.lang = 'en-US';
                utterance.rate = 0.8;
                utterance.volume = 1.0;
                utterance.pitch = 1.0;

                // Mobile Safari fix: get voices first
                const voices = window.speechSynthesis.getVoices();
                const enVoice = voices.find(voice => voice.lang.startsWith('en'));
                if (enVoice) {
                    utterance.voice = enVoice;
                }

                // Success handler
                utterance.onstart = () => {
                    console.log('Speech started');
                };

                // Error handler
                utterance.onerror = (event) => {
                    console.log('Speech error:', event.error);
                    if (event.error !== 'canceled' && event.error !== 'interrupted') {
                        playAudioFallback(word);
                    }
                };

                window.speechSynthesis.speak(utterance);
            }, 100);

        } catch (error) {
            console.log('Speech synthesis failed:', error);
            playAudioFallback(word);
        }
    } else {
        playAudioFallback(word);
    }
}

// Fallback: Use multiple TTS API options
function playAudioFallback(word) {
    // Try multiple audio sources
    const audioSources = [
        `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(word)}&type=1`,
        `https://ssl.gstatic.com/dictionary/static/sounds/oxford/${word.toLowerCase()}--_us_1.mp3`,
        `https://api.dictionaryapi.dev/media/pronunciations/en/${word.toLowerCase()}-us.mp3`
    ];

    let currentSource = 0;

    function tryNextSource() {
        if (currentSource >= audioSources.length) {
            // All sources failed, show friendly message
            alert('⚠️ Không thể phát âm.\nVui lòng bật âm thanh và thử lại!');
            return;
        }

        const audio = new Audio(audioSources[currentSource]);

        audio.onerror = () => {
            console.log(`Audio source ${currentSource} failed, trying next...`);
            currentSource++;
            tryNextSource();
        };

        audio.oncanplaythrough = () => {
            audio.play().catch(err => {
                console.log('Play failed:', err);
                currentSource++;
                tryNextSource();
            });
        };

        // Trigger loading
        audio.load();
    }

    tryNextSource();
}

// Mark card status
function markAsKnown() {
    const currentWord = vocabularyData[flashcardState.currentCard].word;
    const currentStatus = flashcardState.cardStatus[currentWord];

    // Block if card is marked as "learning" or "difficult"
    if (currentStatus === 'learning' || currentStatus === 'difficult') {
        // Show warning feedback
        const feedbackEl = document.createElement('div');
        feedbackEl.className = 'flash-warning';
        feedbackEl.textContent = '⚠️ Bỏ chọn "Learning" hoặc "Difficult" trước khi đánh dấu Known';
        feedbackEl.style.cssText = 'position: fixed; top: 20px; left: 50%; transform: translateX(-50%); background: #ff6b6b; color: white; padding: 15px 30px; border-radius: 10px; font-weight: bold; z-index: 9999; animation: shake 0.5s ease;';
        document.body.appendChild(feedbackEl);

        // Remove after 2 seconds
        setTimeout(() => {
            feedbackEl.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => feedbackEl.remove(), 300);
        }, 2000);

        return; // Block the action
    }

    // If not blocked, mark as known and auto-next
    flashcardState.cardStatus[currentWord] = 'known';
    updateProgressBar();
    updateActionButtons();
    saveCardStatus();
    setTimeout(nextCard, 500);
}

function markAsLearning() {
    const currentWord = vocabularyData[flashcardState.currentCard].word;
    const currentStatus = flashcardState.cardStatus[currentWord];

    // Toggle: if already "learning", remove the status and allow next
    if (currentStatus === 'learning') {
        delete flashcardState.cardStatus[currentWord];
        updateProgressBar();
        updateActionButtons();
        saveCardStatus();
        setTimeout(nextCard, 500);
    } else {
        // Mark as learning and auto-next
        flashcardState.cardStatus[currentWord] = 'learning';
        updateProgressBar();
        updateActionButtons();
        saveCardStatus();
        setTimeout(nextCard, 500);
    }
}

function markAsDifficult() {
    const currentWord = vocabularyData[flashcardState.currentCard].word;
    const currentStatus = flashcardState.cardStatus[currentWord];

    // Toggle: if already "difficult", remove the status and allow next
    if (currentStatus === 'difficult') {
        delete flashcardState.cardStatus[currentWord];
        updateProgressBar();
        updateActionButtons();
        saveCardStatus();
        setTimeout(nextCard, 500);
    } else {
        // Mark as difficult and auto-next
        flashcardState.cardStatus[currentWord] = 'difficult';
        updateProgressBar();
        updateActionButtons();
        saveCardStatus();
        setTimeout(nextCard, 500);
    }
}

function updateActionButtons() {
    const currentWord = vocabularyData[flashcardState.currentCard].word;
    const status = flashcardState.cardStatus[currentWord];

    // Remove all active classes and reset disabled state
    document.querySelectorAll('.action-btn-enhanced').forEach(btn => {
        btn.classList.remove('active');
    });

    const knownBtn = document.querySelector('.action-know');
    const learningBtn = document.querySelector('.action-learning');
    const difficultBtn = document.querySelector('.action-difficult');

    // Add active class to current status
    if (status === 'known') {
        knownBtn?.classList.add('active');
    } else if (status === 'learning') {
        learningBtn?.classList.add('active');
        // Disable "Known" button when "Learning" is active
        if (knownBtn) {
            knownBtn.style.opacity = '0.5';
            knownBtn.style.cursor = 'not-allowed';
            knownBtn.title = '⚠️ Bỏ chọn "Learning" trước';
        }
    } else if (status === 'difficult') {
        difficultBtn?.classList.add('active');
        // Disable "Known" button when "Difficult" is active
        if (knownBtn) {
            knownBtn.style.opacity = '0.5';
            knownBtn.style.cursor = 'not-allowed';
            knownBtn.title = '⚠️ Bỏ chọn "Difficult" trước';
        }
    }

    // Enable "Known" button when no blocking status
    if (status !== 'learning' && status !== 'difficult' && knownBtn) {
        knownBtn.style.opacity = '1';
        knownBtn.style.cursor = 'pointer';
        knownBtn.title = 'Mark as known';
    }
}

function saveCardStatus() {
    localStorage.setItem('flashcardStatus', JSON.stringify(flashcardState.cardStatus));
}

function loadCardStatus() {
    const saved = localStorage.getItem('flashcardStatus');
    if (saved) {
        flashcardState.cardStatus = JSON.parse(saved);
    }
    const savedFavorites = localStorage.getItem('flashcardFavorites');
    if (savedFavorites) {
        flashcardState.favorites = JSON.parse(savedFavorites);
    }
}

function resetFlashcardProgress() {
    if (confirm('⚠️ Bạn có chắc muốn reset tất cả tiến độ học tập? Hành động này không thể hoàn tác.')) {
        // Clear all card status
        flashcardState.cardStatus = {};
        flashcardState.favorites = [];
        flashcardState.currentCard = 0;

        // Clear localStorage
        localStorage.removeItem('flashcardStatus');
        localStorage.removeItem('flashcardFavorites');

        // Update UI
        updateFlashcard();
        updateProgressBar();
        updateActionButtons();

        // Show success message
        alert('✅ Đã reset tiến độ học tập thành công!');
    }
}

// ========== GAME HINT SYSTEM ==========

function showHint() {
    const currentQuestion = gameState.currentQuestion;
    const room = gameState.currentRoom;

    let hintText = '';

    if (room === 1) {
        const question = room1Questions[currentQuestion];
        hintText = `💡 Gợi ý: Từ gốc là "${question.word}". Hãy nghĩ về dạng từ được yêu cầu!`;
    } else if (room === 2) {
        hintText = '💡 Gợi ý: Đọc kỹ nghĩa của từ và chọn từ có nghĩa tương đồng!';
    } else if (room === 3) {
        hintText = '💡 Gợi ý: Chú ý thứ tự từ trong câu tiếng Anh: Chủ ngữ + Động từ + Tân ngữ/Bổ ngữ';
    }

    if (hintText) {
        alert(hintText);
    }
}

// ========== SHARE RESULT SYSTEM ==========

function shareResult(platform) {
    const accuracy = progressData.totalAttempts > 0
        ? Math.round((progressData.correctAttempts / progressData.totalAttempts) * 100)
        : 0;

    const shareText = `🎉 Tôi vừa hoàn thành game "The Adventure" với ${accuracy}% độ chính xác! Bạn cũng thử sức nhé! 🎮`;
    const shareUrl = window.location.href;

    if (platform === 'facebook') {
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`, '_blank');
    } else if (platform === 'twitter') {
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`, '_blank');
    } else if (platform === 'copy') {
        const textToCopy = `${shareText}\n${shareUrl}`;

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(textToCopy).then(() => {
                alert('✅ Đã copy link chia sẻ vào clipboard!');
            }).catch(() => {
                fallbackCopyToClipboard(textToCopy);
            });
        } else {
            fallbackCopyToClipboard(textToCopy);
        }
    }
}

function fallbackCopyToClipboard(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
        document.execCommand('copy');
        alert('✅ Đã copy link chia sẻ vào clipboard!');
    } catch (err) {
        alert('⚠️ Không thể copy. Vui lòng copy thủ công: ' + text);
    }

    document.body.removeChild(textArea);
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    const activePage = document.querySelector('.page.active');

    if (activePage && activePage.id === 'flashcard-page') {
        if (e.key === 'ArrowRight') {
            nextCard();
        } else if (e.key === 'ArrowLeft') {
            previousCard();
        } else if (e.key === ' ') {
            e.preventDefault();
            document.getElementById('flashcard').classList.toggle('flipped');
        }
    }
});

// ========== MOBILE ENHANCEMENTS ==========

// Prevent double-click/tap
let isProcessing = false;

function preventDoubleAction(callback, delay = 500) {
    return function(...args) {
        if (isProcessing) return;
        isProcessing = true;

        callback.apply(this, args);

        setTimeout(() => {
            isProcessing = false;
        }, delay);
    };
}

// Add loading state to buttons
function addLoadingState(button) {
    if (button) {
        button.disabled = true;
        button.classList.add('loading');
        const originalText = button.innerHTML;
        button.setAttribute('data-original-text', originalText);

        // Add spinner or loading text
        if (button.querySelector('.btn-text')) {
            button.querySelector('.btn-text').textContent = 'Loading...';
        }
    }
}

function removeLoadingState(button) {
    if (button) {
        button.disabled = false;
        button.classList.remove('loading');
        const originalText = button.getAttribute('data-original-text');
        if (originalText) {
            button.innerHTML = originalText;
        }
    }
}

// Smooth scroll to top when changing pages
function smoothScrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Enhanced page navigation with scroll
const originalShowPage = showPage;
showPage = function(pageId) {
    originalShowPage(pageId);
    smoothScrollToTop();
};

// Vibration feedback for mobile (if supported)
function vibrateOnAction(pattern = [10]) {
    if ('vibrate' in navigator) {
        navigator.vibrate(pattern);
    }
}

// Add haptic feedback to buttons
document.addEventListener('DOMContentLoaded', () => {
    // Add vibration to all buttons
    document.body.addEventListener('click', (e) => {
        if (e.target.tagName === 'BUTTON' || e.target.closest('button')) {
            vibrateOnAction([5]);
        }
    });

    // Prevent accidental zoom on double-tap
    let lastTouchEnd = 0;
    document.addEventListener('touchend', (e) => {
        const now = Date.now();
        if (now - lastTouchEnd <= 300) {
            e.preventDefault();
        }
        lastTouchEnd = now;
    }, { passive: false });

    // Improve touch scrolling
    document.addEventListener('touchmove', (e) => {
        // Allow scrolling
    }, { passive: true });

    // Add swipe gestures for flashcards on mobile
    if (window.innerWidth <= 768) {
        let touchStartX = 0;
        let touchEndX = 0;

        const flashcard = document.getElementById('flashcard');
        if (flashcard) {
            flashcard.addEventListener('touchstart', (e) => {
                touchStartX = e.changedTouches[0].screenX;
            }, { passive: true });

            flashcard.addEventListener('touchend', (e) => {
                touchEndX = e.changedTouches[0].screenX;
                handleSwipe();
            }, { passive: true });

            function handleSwipe() {
                const swipeThreshold = 50;
                const diff = touchStartX - touchEndX;

                if (Math.abs(diff) > swipeThreshold) {
                    if (diff > 0) {
                        // Swipe left - next card
                        nextCard();
                        vibrateOnAction([10]);
                    } else {
                        // Swipe right - previous card
                        previousCard();
                        vibrateOnAction([10]);
                    }
                }
            }
        }
    }
});

// Auto-hide breadcrumb scroll hint
if (window.innerWidth <= 768) {
    const breadcrumb = document.querySelector('.room-breadcrumb');
    if (breadcrumb) {
        // Add scroll hint
        const scrollHint = document.createElement('div');
        scrollHint.className = 'scroll-hint';
        scrollHint.textContent = '← Scroll →';
        scrollHint.style.cssText = `
            position: absolute;
            top: 50%;
            right: 10px;
            transform: translateY(-50%);
            background: rgba(102, 126, 234, 0.9);
            color: white;
            padding: 5px 12px;
            border-radius: 20px;
            font-size: 0.8em;
            font-weight: 600;
            pointer-events: none;
            opacity: 1;
            transition: opacity 0.3s ease;
            z-index: 10;
        `;
        breadcrumb.style.position = 'relative';
        breadcrumb.appendChild(scrollHint);

        // Hide hint after first scroll
        breadcrumb.addEventListener('scroll', () => {
            scrollHint.style.opacity = '0';
            setTimeout(() => scrollHint.remove(), 300);
        }, { once: true, passive: true });

        // Auto-hide after 3 seconds
        setTimeout(() => {
            scrollHint.style.opacity = '0';
            setTimeout(() => scrollHint.remove(), 300);
        }, 3000);
    }
}

// Improve form submission with Enter key
document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
        const submitBtn = e.target.closest('.question-card-modern')?.querySelector('.modern-submit-btn');
        if (submitBtn && !submitBtn.disabled) {
            submitBtn.click();
            vibrateOnAction([10]);
        }
    }
});

// Show network status
window.addEventListener('online', () => {
    console.log('✅ Back online');
});

window.addEventListener('offline', () => {
    console.log('⚠️ No internet connection');
    alert('⚠️ Mất kết nối mạng. Một số tính năng có thể không hoạt động.');
});

// Performance optimization: Lazy load images/animations
if ('IntersectionObserver' in window) {
    const observerOptions = {
        root: null,
        rootMargin: '50px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe elements when they're added
    const observeNewElements = () => {
        document.querySelectorAll('.card-animate, .menu-card').forEach(el => {
            observer.observe(el);
        });
    };

    // Initial observation
    setTimeout(observeNewElements, 100);
}

// Console easter egg
console.log('%c🎮 The Adventure - English Vocabulary Game', 'font-size: 20px; font-weight: bold; color: #667eea;');
console.log('%c✨ Made with ❤️ by Claude Code', 'font-size: 14px; color: #764ba2;');
console.log('%c🐛 Found a bug? Let us know!', 'font-size: 12px; color: #ffc857;');

// Accessibility: Add ARIA labels dynamically
setTimeout(() => {
    document.querySelectorAll('button:not([aria-label])').forEach(btn => {
        if (btn.textContent.trim()) {
            btn.setAttribute('aria-label', btn.textContent.trim());
        }
    });
}, 1000);

// ========== LEARNING HISTORY TRACKING ==========
// Initialize learning history data structure
let learningHistory = JSON.parse(localStorage.getItem('learningHistory')) || {
    unit1: [],
    unit2: [],
    unit3: [],
    unit4: [],
    unit5: [],
    unit6: [],
    unit7: [],
    unit8: []
};

// Save learning progress for current session
function saveLearningSession(unitNumber, wordsLearned) {
    const today = new Date();
    const dateString = `${today.getDate()} thg ${today.getMonth() + 1}, ${today.getFullYear()}`;

    const unitKey = `unit${unitNumber}`;

    // Check if today already exists
    const existingEntry = learningHistory[unitKey].find(entry => entry.date === dateString);

    if (existingEntry) {
        // Update existing entry (max 12 words per day)
        existingEntry.words = Math.min(existingEntry.words + wordsLearned, 12);
    } else {
        // Add new entry (max 12 words)
        learningHistory[unitKey].push({
            date: dateString,
            words: Math.min(wordsLearned, 12),
            timestamp: today.getTime()
        });
    }

    // Sort by timestamp descending (newest first)
    learningHistory[unitKey].sort((a, b) => b.timestamp - a.timestamp);

    // Keep only last 30 days
    learningHistory[unitKey] = learningHistory[unitKey].slice(0, 30);

    // Save to localStorage
    localStorage.setItem('learningHistory', JSON.stringify(learningHistory));
}

// Update today's learning history with current known count
function updateTodayLearningHistory(unitNumber, knownCount) {
    const today = new Date();
    const dateString = `${today.getDate()} thg ${today.getMonth() + 1}, ${today.getFullYear()}`;

    const unitKey = `unit${unitNumber}`;

    // Initialize array if not exists
    if (!learningHistory[unitKey]) {
        learningHistory[unitKey] = [];
    }

    // Check if today already exists
    const existingEntry = learningHistory[unitKey].find(entry => entry.date === dateString);

    if (existingEntry) {
        // Update existing entry with current known count
        existingEntry.words = knownCount;
    } else {
        // Add new entry
        learningHistory[unitKey].push({
            date: dateString,
            words: knownCount,
            timestamp: today.getTime()
        });
    }

    // Sort by timestamp descending (newest first)
    learningHistory[unitKey].sort((a, b) => b.timestamp - a.timestamp);

    // Keep only last 30 days
    learningHistory[unitKey] = learningHistory[unitKey].slice(0, 30);

    // Save to localStorage
    localStorage.setItem('learningHistory', JSON.stringify(learningHistory));
}

// Load and display history for selected unit
function loadUnitHistory() {
    const selectedUnit = document.getElementById('unit-selector').value;
    const unitKey = `unit${selectedUnit}`;
    const tableBody = document.getElementById('history-table-body');

    const historyData = learningHistory[unitKey] || [];

    if (historyData.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="2" class="no-data">Chưa có dữ liệu học tập cho Unit này</td></tr>';
        return;
    }

    // Generate table rows
    let html = '';
    historyData.forEach((entry, index) => {
        const rowClass = index === 0 ? 'latest-entry' : '';
        html += `
            <tr class="${rowClass}">
                <td class="date-cell">${entry.date}</td>
                <td class="words-cell">
                    <span class="words-badge">${entry.words}</span>
                </td>
            </tr>
        `;
    });

    tableBody.innerHTML = html;
}

// Export history to CSV
function exportHistory() {
    const selectedUnit = document.getElementById('unit-selector').value;
    const unitKey = `unit${selectedUnit}`;
    const historyData = learningHistory[unitKey] || [];

    if (historyData.length === 0) {
        alert('Không có dữ liệu để export!');
        return;
    }

    // Create CSV content
    let csv = 'Ngày,Số từ đã học\n';
    historyData.forEach(entry => {
        csv += `${entry.date},${entry.words}\n`;
    });

    // Download CSV file
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `Unit${selectedUnit}_Learning_History.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Clear history for selected unit
function clearHistory() {
    const selectedUnit = document.getElementById('unit-selector').value;
    const unitKey = `unit${selectedUnit}`;

    if (confirm(`Bạn có chắc muốn xóa lịch sử học tập Unit ${selectedUnit}?`)) {
        learningHistory[unitKey] = [];
        localStorage.setItem('learningHistory', JSON.stringify(learningHistory));
        loadUnitHistory();
        alert('Đã xóa lịch sử học tập!');
    }
}

// Track learning when completing flashcard or game
function trackLearning(unitNumber, wordsCount) {
    saveLearningSession(unitNumber, wordsCount);
}

// Auto-track when completing flashcard session
const originalNextCard = nextCard;
if (typeof nextCard === 'function') {
    nextCard = function() {
        originalNextCard();
        // Track one word learned
        trackLearning(6, 1); // Unit 6 by default
    };
}

// Load history when progress page is shown
const originalShowPageProgress = showPage;
showPage = function(pageId) {
    originalShowPageProgress(pageId);
    if (pageId === 'progress-page') {
        setTimeout(() => {
            loadUnitHistory();
        }, 100);
    }
};

// Generate demo data for testing (only run once)
function generateDemoData() {
    if (localStorage.getItem('demoDataGenerated')) {
        return; // Already generated
    }

    const today = new Date();
    const demoData = {
        unit1: [],
        unit2: [],
        unit3: [],
        unit4: [],
        unit5: [],
        unit6: [],
        unit7: [],
        unit8: []
    };

    // Generate data for Unit 6 (main unit)
    for (let i = 0; i < 6; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateString = `${date.getDate()} thg ${date.getMonth() + 1}, ${date.getFullYear()}`;

        demoData.unit6.push({
            date: dateString,
            words: Math.floor(Math.random() * 8) + 5, // 5-12 words
            timestamp: date.getTime()
        });
    }

    // Generate some data for other units
    [1, 2, 3, 4, 5, 7, 8].forEach(unitNum => {
        const numEntries = Math.floor(Math.random() * 4) + 2; // 2-5 entries
        for (let i = 0; i < numEntries; i++) {
            const date = new Date(today);
            date.setDate(date.getDate() - Math.floor(Math.random() * 10));
            const dateString = `${date.getDate()} thg ${date.getMonth() + 1}, ${date.getFullYear()}`;

            demoData[`unit${unitNum}`].push({
                date: dateString,
                words: Math.floor(Math.random() * 8) + 5,
                timestamp: date.getTime()
            });
        }
        // Sort by timestamp
        demoData[`unit${unitNum}`].sort((a, b) => b.timestamp - a.timestamp);
    });

    // Save demo data
    localStorage.setItem('learningHistory', JSON.stringify(demoData));
    localStorage.setItem('demoDataGenerated', 'true');

    // Update global variable
    learningHistory = demoData;
}

// Generate demo data on first load (optional - comment out if not needed)
// generateDemoData();

// ========== FEEDBACK PAGE FUNCTIONS ==========
let flashcardStartTime = null;
let selectedRating = 0;

// Track flashcard start time
const originalUpdateFlashcard = updateFlashcard;
updateFlashcard = function() {
    if (!flashcardStartTime) {
        flashcardStartTime = Date.now();
    }
    originalUpdateFlashcard();
};

// Show feedback page
function showFeedbackPage() {
    // Calculate learning time
    const learningTime = flashcardStartTime
        ? Math.round((Date.now() - flashcardStartTime) / 60000) || 1
        : 1;

    document.getElementById('learning-time').textContent = learningTime;

    // Calculate words learned (only "known" status)
    const knownCount = Object.values(flashcardState.cardStatus)
        .filter(status => status === 'known').length;
    document.getElementById('words-learned').textContent = knownCount;

    // Reset feedback form
    selectedRating = 0;
    document.getElementById('feedback-comment').value = '';
    document.getElementById('char-count').textContent = '0';
    updateStarDisplay();

    // Show page
    showPage('feedback-page');

    // Update today's learning history with current known count
    updateTodayLearningHistory(6, knownCount); // Unit 6, known words count
}

// Set star rating
function setRating(rating) {
    selectedRating = rating;
    updateStarDisplay();

    // Update rating text
    const ratingTexts = {
        1: '😞 Cần cải thiện',
        2: '😐 Tạm được',
        3: '🙂 Tốt',
        4: '😊 Rất tốt',
        5: '🤩 Xuất sắc!'
    };
    document.getElementById('rating-text').textContent = ratingTexts[rating];
}

// Update star display
function updateStarDisplay() {
    const stars = document.querySelectorAll('.star');
    stars.forEach((star, index) => {
        if (index < selectedRating) {
            star.classList.add('selected');
        } else {
            star.classList.remove('selected');
        }
    });
}

// Submit feedback
function submitFeedback() {
    const comment = document.getElementById('feedback-comment').value.trim();

    if (selectedRating === 0) {
        alert('Vui lòng chọn số sao đánh giá!');
        return;
    }

    // Save feedback to localStorage
    const feedback = {
        rating: selectedRating,
        comment: comment,
        unit: 6,
        date: new Date().toISOString(),
        learningTime: document.getElementById('learning-time').textContent
    };

    // Get existing feedbacks
    let feedbacks = JSON.parse(localStorage.getItem('flashcardFeedbacks')) || [];
    feedbacks.push(feedback);

    // Keep only last 50 feedbacks
    if (feedbacks.length > 50) {
        feedbacks = feedbacks.slice(-50);
    }

    localStorage.setItem('flashcardFeedbacks', JSON.stringify(feedbacks));

    // Show thank you message
    alert('🎉 Cảm ơn bạn đã đánh giá! Phản hồi của bạn giúp chúng tôi cải thiện trải nghiệm học tập.');

    // Reset flashcard and go home
    resetAndGoHome();
}

// Skip feedback
function skipFeedback() {
    if (confirm('Bạn có chắc muốn bỏ qua đánh giá?')) {
        resetAndGoHome();
    }
}

// Reset flashcard state and go home
function resetAndGoHome() {
    flashcardState.currentCard = 0;
    flashcardStartTime = null;
    selectedRating = 0;
    updateFlashcard();
    showPage('home-page');
}

// Character counter for comment textarea
document.addEventListener('DOMContentLoaded', () => {
    const textarea = document.getElementById('feedback-comment');
    if (textarea) {
        textarea.addEventListener('input', function() {
            const count = this.value.length;
            document.getElementById('char-count').textContent = count;
        });
    }
});
