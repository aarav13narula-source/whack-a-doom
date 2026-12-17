const startScreen= document.getElementByid('start-screen');
const gameScreen= document.getElementById('game-screen');
const gameOverScreen= document.getElementById('game-over-screen');
const grid= document.getElementById('grid');




const scoreEl= document.getElementById('score');
const comboEl= document.getElementById('combo');
const timeEl= document.getElementById('time');
const finalScoreEl= document.getElementById('final-score');
const newRecordEl= document.getElementById('final-score')



const startHighScoreEl= document.getElementById('start-high-score');
const gameHighScoreEl= document.getElementById('game-high-score');
const finalHighScoreEl= document.getElementByid('final-high-score');


const startBtn= document.getElementById('start-btn');
const restartBtn= document.getElementById('restart-btn');
const muteBtn= document.getElementById('mute-btn');

const TOTAL_HOLES= 9;
const GAME_DURATION= 30;
const HIGH_SCORE_KEY= 'whack_a_doom_best';

let score= 0;
let combo= 0;
let timeLeft= GAME_DURATION;
let timerInterbal= null;
let spawnTime= null;
let gameActive= false;
let lastHoleIndex= -1;
let soundEnabled= true;
let highScore= parseInt(localStorage.getItem(HIGH_SCORE_KEY) || '0', 10);


const TARGETS = [
    {type: 'doombot', img: 'assets/doombot.png', points: 10, wight: 0.62, speed:1.0},
    {type: 'boss', img: 'assets/doom-boss.gif', points: 30, wight: 0.16, speed:0.72},
    {type: 'doombot', img: 'assets/doombot.png', points: -20, wight: 0.22, speed:1.05}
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
    osc.frequency.exponentialRampTovalueAtTime(endFreq, audioCtx.currentTime + duration);
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);

}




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