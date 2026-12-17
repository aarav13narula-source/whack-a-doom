const startScreen= document.getElementById('start-screen');
const gameScreen= document.getElementById('game-screen');
const gameOverScreen= document.getElementById('game-over-screen');
const grid= document.getElementById('grid');




const scoreEl= document.getElementById('score');
const comboEl= document.getElementById('combo');
const timeEl= document.getElementById('time');
const finalScoreEl= document.getElementById('final-score');
const newRecordEl= document.getElementById('new-record');



const startHighScoreEl= document.getElementById('start-high-score');
const gameHighScoreEl= document.getElementById('game-high-score');
const finalHighScoreEl= document.getElementById('final-high-score');


const startBtn= document.getElementById('start-btn');
const restartBtn= document.getElementById('restart-btn');
const muteBtn= document.getElementById('mute-btn');

const TOTAL_HOLES= 9;
const GAME_DURATION= 30;
const HIGH_SCORE_KEY= 'whack_a_doom_best';

let score= 0;
let combo= 0;
let timeLeft= GAME_DURATION;
let timerInterval= null;
let spawnTimeout= null;
let gameActive= false;
let lastHoleIndex= -1;
let soundEnabled= true;
let highScore= parseInt(localStorage.getItem(HIGH_SCORE_KEY) || '0', 10);


const TARGETS = [
    {type: 'doombot', img: 'assets/doombot.png', points: 10, weight: 0.62, speed:1.0},
    {type: 'boss', img: 'assets/doom-boss.gif', points: 30, weight: 0.16, speed:0.72},
    {type: 'trap', img: 'assets/trap.png', points: -20, weight: 0.22, speed:1.05}
];

const AudioCtx= window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function playTone(freq, endFreq, duration, type = 'square', volume= 0.08) {

    if (!soundEnabled) return;
    if (!audioCtx) audioCtx= new AudioCtx();
    const osc= audioCtx.createOscillator();
    const gain= audioCtx.createGain();
    osc.type= type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(endFreq, audioCtx.currentTime + duration);
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);

}


const doomVoice= new Audio('assets/doom-hit.mp3');
doomVoice.volume = 0.85;

function playSound(kind){
    if (!soundEnabled) return;

    if(kind=== 'doombot'){

        playTone(320, 620, 0.09, 'square', 0.06);

    } else if (kind=='boss') {
        doomVoice.currentTime=0;
        doomVoice.play().catch(() => {});

    } else if (kind === 'trap'){
        playTone(180, 55, 0.25, 'sawtooth', 0.11);
        
    }else if (kind=== 'end'){
        playTone(380, 220, 0.2, 'square', 0.07);
        setTimeout(() => playTone(260, 130, 0.3, 'square', 0.07), 160);
    }
}





function updateHighScoreUI(){
    startHighScoreEl.textContent= highScore;
    gameHighScoreEl.textContent= highScore;
    finalHighScoreEl.textContent= highScore;
}

updateHighScoreUI();

const holes= [];
for (let i = 0; i < TOTAL_HOLES; i++) {
    const hole= document.createElement('div');
    hole.classList.add('hole');
    const img= document.createElement('img');
    img.classList.add('character');
    hole.appendChild(img);

    hole.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        whack(hole);
    });

    grid.appendChild(hole);
    holes.push(hole);

}


function pickRandomTarget() {
    const r = Math.random();
    let sum= 0;
    for (const t of TARGETS) {
        sum += t.weight;
        if (r<= sum) return t;
    }
    return TARGETS[0];

}

function pickRandomHole() {
    let idx;
    do {
        idx = Math.floor(Math.random() * holes.length);

    } while (idx=== lastHoleIndex);
    lastHoleIndex = idx;
    return holes[idx];
}


function spawn(){
    if (!gameActive) return;

    const hole= pickRandomHole();
    const target= pickRandomTarget();
    const charImg= hole.querySelector('.character');


    charImg.src= target.img;
    hole.dataset.type = target.type;
    hole.dataset.points= target.points;
    hole.dataset.hit = 'false';
    hole.classList.add('up');


    const elapsed= GAME_DURATION - timeLeft;
    const baseVariable= Math.max(460, 980- elapsed * 15);
    const visibleTime= baseVariable * target.speed;


    spawnTimeout = setTimeout(() => {
        if (hole.classList.contains('up') && hole.dataset.hit === 'false' && hole.dataset.type !== 'trap'){
            combo = 0;
            comboEl.textContent = 'x1';

        }
        hole.classList.remove('up');
        if (gameActive){
            setTimeout(spawn, 120);
        }
    }, visibleTime);

}




function showFloatingText(hole, text, className){
    const tag= document.createElement('div');
    tag.className = `float-text ${className}`;
    tag.textContent = text;
    hole.appendChild(tag);
    setTimeout(() => tag.remove(), 600);

}

function whack(hole){

    if (!gameActive || !hole.classList.contains('up') || hole.dataset.hit === 'true'){
        return;
    }

    hole.dataset.hit = 'true';
    const type = hole.dataset.type;
    const basePoints = parseInt(hole.dataset.points, 10);

    if (type === 'trap'){

    combo= 0;
    comboEl.textContent= 'x1';
    score = Math.max(0, score+ basePoints);
    playSound('trap');
    hole.classList.add('hit-bad');
    showFloatingText(hole, `${basePoints}`, 'bad');
    gameScreen.classList.remove('shake');
    setTimeout(() => hole.classList.remove('hit-bad'), 180);

    } else {
    combo++;
    const multiplier = combo >= 6 ? 3 : combo >= 3 ? 2 : 1;
    const gained = basePoints * multiplier;
    score+= gained;
    comboEl.textContent = `x${multiplier}`;
    playSound(type)
    ;holeclassList.add('hit-good');
    showFloatingText(hole, `+${gained}`, type === 'boss' ? 'boss' : 'good');
    setTimeout(() => hole.classList.remove('hit-good'), 150);
    }

    scoreEl.textContent = score;
    hole.classList.remove('up');
}


function startGame(){
    if(audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();

    }

    score = 0;
    combo= 0;
    timeLeft= GAME_DURATION;
    gameActive = true;

    scoreEl.textContent = score; 
    comboEl.textContent= 'x1';
    timeEl.textContent= timeLeft;
    newRecordEl.classList.add('hidden');

    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');


    spawn();

    timerInterval = setInterval(() =>{
        timeLeft--;
        timeEl.textContent = timeLeft;
        if (timeLeft <= 0) {
            endGame();
        }
    }, 1000);

}


function endGame() {
    gameActive= false;
    clearInterval(timerInterval);
    clearTimeout(spawnTimeout);
    holes.forEach((h) => h.classList.remove('up'));
    playSound('end');


    if (score > highScore){
        highScore = score;
        localStorage.setItem(HIGH_SCORE_KEY, String (highScore));
        newRecordEl.classList.remove('hidden');
        updateHighScoreUI();
    }


    finalScoreEl.textContent = score;
    gameScreen.classList.add('hidden');
    gameOverScreen.classList.remove('hidden');

}


muteBtn.addEventListener('click', () =>{
    soundEnabled = !soundEnabled;
    muteBtn.textContent = soundEnabled ? 'Sound: On' : 'Sound: Off';

});

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);