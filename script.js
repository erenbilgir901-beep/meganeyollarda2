const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startBtn = document.getElementById("startBtn");
const carSelect = document.getElementById("carSelect");
const menu = document.getElementById("menu");

let carImg = new Image();
let roadImg = new Image();
let radioImg = new Image();
roadImg.src = "assets/yol.png";
radioImg.src = "assets/radyo.png";

const CAR_CONFIG = {
  width: 520,
  height: 270
};

let gameState = {
  keys: {},
  roadOffset: 0,
  gameRunning: false,
  paused: false,
  roadMoveSpeed: 0,
  displaySpeed: 0
};

const ROAD_WIDTH = 1920;
const ROAD_HEIGHT = 1080;

// 🔥 MOTOR SESLERİ
let carAudio1 = new Audio('sounds/car.mp3');   // 0-40 km/h
let carAudio2 = new Audio('sounds/car2.mp3');  // 40+ km/h
carAudio1.loop = true;
carAudio2.loop = true;
carAudio1.volume = 0.3;
carAudio2.volume = 0.3;

let currentCarAudio = null;

// 🔥 MÜZİK SESLERİ
let musicAudio1 = new Audio('music/şarkı1.mp3');
let musicAudio2 = new Audio('music/şarkı2.mp3');
musicAudio1.loop = true;
musicAudio2.loop = true;
musicAudio1.volume = 0.25;
musicAudio2.volume = 0.25;

let currentMusicAudio = null;
let isRadioPlaying = false;

// ARABA SESİ
function updateCarAudio() {
  const speed = gameState.displaySpeed;
  
  if (speed > 5) {
    if (speed > 40 && currentCarAudio !== carAudio2) {
      if (currentCarAudio) {
        currentCarAudio.pause();
        currentCarAudio.currentTime = 0;
      }
      currentCarAudio = carAudio2;
      carAudio2.play().catch(e => console.log("car2 hatası:", e));
    } else if (speed <= 40 && currentCarAudio !== carAudio1) {
      if (currentCarAudio) {
        currentCarAudio.pause();
        currentCarAudio.currentTime = 0;
      }
      currentCarAudio = carAudio1;
      carAudio1.play().catch(e => console.log("car1 hatası:", e));
    }
    
    if (currentCarAudio) {
      const pitch = 0.8 + (speed / 300) * 1.2;
      currentCarAudio.playbackRate = pitch;
    }
  } else {
    if (currentCarAudio) {
      currentCarAudio.pause();
      currentCarAudio.currentTime = 0;
    }
    currentCarAudio = null;
  }
}

// MÜZİK ÇAL / DURDUR
function playMusic(songNumber) {
  // Önceki müziği durdur
  if (currentMusicAudio) {
    currentMusicAudio.pause();
    currentMusicAudio.currentTime = 0;
  }
  
  // Yeni müzik seç
  currentMusicAudio = songNumber === 1 ? musicAudio1 : musicAudio2;
  currentMusicAudio.play().catch(e => console.log("Müzik hatası:", e));
  isRadioPlaying = true;
  console.log(`🎵 şarkı${songNumber}.mp3 çalıyor`);
}

function stopMusic() {
  if (currentMusicAudio) {
    currentMusicAudio.pause();
    currentMusicAudio.currentTime = 0;
    currentMusicAudio = null;
  }
  isRadioPlaying = false;
  console.log("⏹️ Müzik durduruldu");
}

// 🔥 BASİT ŞARKI SEÇME MODAL
let radioModal = null;

function showRadioModal() {
  if (radioModal) {
    radioModal.remove();
    radioModal = null;
    return;
  }

  radioModal = document.createElement('div');
  radioModal.style.cssText = `
    position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
    background: rgba(0,0,0,0.95); z-index: 1000;
    display: flex; justify-content: center; align-items: center;
    font-family: 'Segoe UI', Arial, sans-serif;
  `;

  radioModal.innerHTML = `
    <div style="
      background: linear-gradient(135deg, #1a1a1a, #2a2a2a);
      padding: 50px; border-radius: 25px; border: 3px solid #666;
      box-shadow: 0 25px 60px rgba(0,0,0,0.9); text-align: center;
      max-width: 400px; width: 85%; color: white;
    ">
      <h2 style="margin: 0 0 30px 0; font-size: 32px; color: #4CAF50;">🎵 RADYO</h2>
      
      <div style="display: flex; flex-direction: column; gap: 20px;">
        <button id="song1Btn" style="
          padding: 20px; background: linear-gradient(45deg, #4CAF50, #45a049);
          border: none
    <div style="
      background: linear-gradient(135deg, #1a1a1a, #2a2a2a);
      padding: 50px; border-radius: 25px; border: 3px solid #666;
      box-shadow: 0 25px 60px rgba(0,0,0,0.9); text-align: center;
      max-width: 400px; width: 85%; color: white;
    ">
      <h2 style="margin: 0 0 30px 0; font-size: 32px; color: #4CAF50;">RADYO</h2>
      
      <div style="display: flex; flex-direction: column; gap: 20px;">
        <button id="song1Btn" style="
          padding: 20px; background: linear-gradient(45deg, #4CAF50, #45a049);
          border: none; border-radius: 16px; color: white; font-size: 18px;
          font-weight: bold; cursor: pointer; transition: all 0.3s;
          box-shadow: 0 8px 20px rgba(76,175,80,0.4);
        " onmouseover="this.style.transform='translateY(-3px)'; this.style.boxShadow='0 12px 25px rgba(76,175,80,0.6)'"
            onmouseout="this.style.transform=''; this.style.boxShadow='0 8px 20px rgba(76,175,80,0.4)'">
          ŞARKI 1
        </button>
        
        <button id="song2Btn" style="
          padding: 20px; background: linear-gradient(45deg, #2196F3, #1976D2);
          border: none; border-radius: 16px; color: white; font-size: 18px;
          font-weight: bold; cursor: pointer; transition: all 0.3s;
          box-shadow: 0 8px 20px rgba(33,150,243,0.4);
        " onmouseover="this.style.transform='translateY(-3px)'; this.style.boxShadow='0 12px 25px rgba(33,150,243,0.6)'"
            onmouseout="this.style.transform=''; this.style.boxShadow='0 8px 20px rgba(33,150,243,0.4)'">
          ŞARKI 2
        </button>
      </div>

      <button id="stopRadio" style="
        margin-top: 25px; padding: 18px 35px;
        background: linear-gradient(45deg, #f44336, #da190b);
        border: none; border-radius: 16px; color: white; font-size: 17px;
        font-weight: bold; cursor: pointer; transition: all 0.3s;
        box-shadow: 0 8px 20px rgba(244,67,54,0.4);
      " onmouseover="this.style.transform='translateY(-3px)'; this.style.boxShadow='0 12px 25px rgba(244,67,54,0.6)'"
          onmouseout="this.style.transform=''; this.style.boxShadow='0 8px 20px rgba(244,67,54,0.4)'">
        DURDUR
      </button>
    </div>
  `;

  document.body.appendChild(radioModal);

  // ŞARKI 1
  document.getElementById('song1Btn').onclick = () => {
    playMusic(1);
    radioModal.remove();
    radioModal = null;
  };

  // ŞARKI 2
  document.getElementById('song2Btn').onclick = () => {
    playMusic(2);
    radioModal.remove();
    radioModal = null;
  };

  // DURDUR
  document.getElementById('stopRadio').onclick = () => {
    stopMusic();
    radioModal.remove();
    radioModal = null;
  };

  // ESC ile kapat
  const closeOnEsc = (e) => {
    if (e.key === 'Escape') {
      radioModal.remove();
      radioModal = null;
      document.removeEventListener('keydown', closeOnEsc);
    }
  };
  document.addEventListener('keydown', closeOnEsc);

  // Dış tıklama ile kapat
  radioModal.addEventListener('click', (e) => {
    if (e.target === radioModal) {
      radioModal.remove();
      radioModal = null;
    }
  });
}

// RADYO TIKLAMA
canvas.addEventListener('click', (e) => {
  if (!gameState.gameRunning || gameState.paused) return;
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  if (x > canvas.width - 170 && y < 160) {
    showRadioModal();
  }
});

// Canvas resize
function resizeCanvas() {
  canvas.width = Math.min(window.innerWidth, 1920);
  canvas.height = Math.min(window.innerHeight, 1080);
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// TUŞLAR
document.addEventListener("keydown", (e) => {
  e.preventDefault();
  const key = e.key.toLowerCase();
  
  if (key === 'p' || key === ' ') {
    togglePause();
    return;
  }
  if (e.key === 'Escape' && gameState.gameRunning) {
    menu.style.display = 'block';
    canvas.style.display = 'none';
    gameState.gameRunning = false;
    carAudio1.pause();
    carAudio2.pause();
    stopMusic();
    if (radioModal) radioModal.remove();
    return;
  }
  
  gameState.keys[key] = true;
});

document.addEventListener("keyup", (e) => {
  e.preventDefault();
  const key = e.key.toLowerCase();
  gameState.keys[key] = false;
});

// OYUN BAŞLAT
startBtn.onclick = () => {
  carImg.src = "assets/" + carSelect.value;
  carImg.onload = () => {
    menu.style.display = "none";
    canvas.style.display = "block";
    
    gameState = {
      keys: {},
      roadOffset: 0,
      gameRunning: true,
      paused: false,
      roadMoveSpeed: 0,
      displaySpeed: 0
    };
    requestAnimationFrame(gameLoop);
  };
};

// PAUSE
function togglePause() {
  gameState.paused = !gameState.paused;
  
  if (gameState.paused) {
    carAudio1.pause();
    carAudio2.pause();
    if (currentMusicAudio) currentMusicAudio.pause();
  } else {
    updateCarAudio();
    if (currentMusicAudio && isRadioPlaying) currentMusicAudio.play();
  }
}

// HIZ SİSTEMİ
function updateGame() {
  if (gameState.paused || !gameState.gameRunning) return;

  let acceleration = 0;

  if (gameState.keys['d']) {
    acceleration = 0.015 + (gameState.displaySpeed / 20000) * 0.005;
  }
  else if (gameState.keys['a']) {
    acceleration = -0.08;
  }
  else {
    acceleration = -0.008;
  }

  gameState.roadMoveSpeed += acceleration;
  gameState.roadMoveSpeed = Math.min(37.5, Math.max(-10, gameState.roadMoveSpeed));
  gameState.roadOffset += gameState.roadMoveSpeed;

  const targetDisplay = Math.max(0, gameState.roadMoveSpeed * 8);
  gameState.displaySpeed += (targetDisplay - gameState.displaySpeed) * 0.08;

  updateCarAudio();
}

// HIZ GÖSTERGESİ
function drawSpeedometer() {
  const centerX = canvas.width - 300;
  const centerY = canvas.height - 300;
  const speed = Math.min(300, Math.round(gameState.displaySpeed));
  
  const intensity = speed / 300;
  const shakeX = (Math.random() - 0.5) * intensity * 8;
  const shakeY = (Math.random() - 0.5) * intensity * 8;
  const blur = intensity * 4;
  
  ctx.save();
  ctx.filter = `blur(${blur}px) brightness(${1 + intensity * 0.3})`;
  ctx.translate(centerX + shakeX, centerY + shakeY);

  const radius = 160;
  const startAngle = Math.PI * 0.75;
  const endAngle = Math.PI * 0.25;
  
  const gradient = ctx.createLinearGradient(0, -radius-20, 0, radius+20);
  gradient.addColorStop(0, `rgba(255, ${100 + intensity*155}, 0, ${intensity})`);
  gradient.addColorStop(0.5, `rgba(255, ${150 + intensity*100}, 50, ${intensity})`);
  gradient.addColorStop(1, `rgba(255, 100, 0, ${intensity * 0.7})`);
  
  ctx.shadowColor = '#ffaa00';
  ctx.shadowBlur = 30 + intensity * 50;
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.arc(0, 0, radius + 20, startAngle, endAngle);
  ctx.stroke();
  ctx.shadowBlur = 0;

  const progress = speed / 300;
  const needleAngle = startAngle + (endAngle - startAngle) * progress;
  
  ctx.save();
  ctx.rotate(needleAngle);
  ctx.strokeStyle = `hsl(${15 + intensity * 30}, 100%, 55%)`;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.shadowColor = ctx.strokeStyle;
  ctx.shadowBlur = 20 * intensity;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -radius + 25);
  ctx.stroke();
  ctx.restore();

  const centerGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 25);
  centerGradient.addColorStop(0, '#ffffff');
  centerGradient.addColorStop(0.7, '#ffaa00');
  centerGradient.addColorStop(1, '#cc8800');
  ctx.fillStyle = centerGradient;
  ctx.shadowColor = '#ffaa00';
  ctx.shadowBlur = 15 * intensity;
  ctx.beginPath();
  ctx.arc(0, 0, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.font = `bold ${90 + intensity * 40}px Impact, Arial`;
  ctx.fillStyle = `hsl(${20 + intensity * 40}, 100%, ${60 + intensity * 30}%)`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 15 * intensity;
  ctx.fillText(speed.toString(), 0, 25);

  ctx.font = 'bold 40px Arial';
  ctx.fillStyle = `rgba(255,255,255,${0.8 + intensity * 0.2})`;
  ctx.shadowBlur = 0;
  ctx.fillText('KM/H', 0, 95);

  ctx.restore();
}

// HIZ ÇİZGİLERİ
function drawSpeedLines() {
  const speed = Math.min(300, gameState.displaySpeed);
  const intensity = speed / 300;
  const lineCount = Math.floor(8 + intensity * 20);
  
  ctx.save();
  ctx.strokeStyle = `rgba(255, 255, 255, ${0.1 + intensity * 0.4})`;
  ctx.lineWidth = 3 + intensity * 4;
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(255,255,255,0.5)';
  ctx.shadowBlur = 10 * intensity;
  
  for (let i = 0; i < lineCount; i++) {
    const progress = (Date.now() * 0.03 + i * 300) % 1000 / 1000;
    const x = progress * (canvas.width + 200) - 200;
    const width = 20 + intensity * 40;
    
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + width, canvas.height);
    ctx.stroke();
  }
  ctx.restore();
}

// RADYO GÖSTERGE
function drawRadio() {
  if (!radioImg.complete) return;
  
  const radioX = canvas.width - 160;
  const radioY = 20;
  const radioSize = 140;
  
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 15;
  ctx.shadowOffsetY = 5;
  ctx.drawImage(radioImg, radioX, radioY, radioSize, radioSize);
  ctx.restore();
  
  ctx.fillStyle = isRadioPlaying ? '#00ff00' : '#ff4444';
  ctx.beginPath();
  ctx.arc(radioX + radioSize - 20, radioY + 25, 12, 0, Math.PI * 2);
  ctx.fill();
  
  if (isRadioPlaying) {
    const pulse = 0.5 + 0.5 * Math.sin(Date.now() * 0.005);
    ctx.shadowColor = '#00ff00';
    ctx.shadowBlur = 20 * pulse;
    ctx.beginPath();
    ctx.arc(radioX + radioSize - 20, radioY + 25, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(isRadioPlaying ? 'ON' : 'OFF', radioX + radioSize - 20, radioY + 25);
}

// YOL
function drawRoad() {
  const x1 = (gameState.roadOffset % ROAD_WIDTH + ROAD_WIDTH) % ROAD_WIDTH;
  const x2 = x1 - ROAD_WIDTH;

  if (roadImg.complete) {
    ctx.drawImage(roadImg, x1, 0, ROAD_WIDTH, ROAD_HEIGHT, 0, 0, canvas.width, canvas.height);
    ctx.drawImage(roadImg, x2, 0, ROAD_WIDTH, ROAD_HEIGHT, 0, 0, canvas.width, canvas.height);
  } else {
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}

// ARABA
function drawCar() {
  if (!carImg.complete) return;
  const speed = gameState.displaySpeed;
  const shake = Math.min(speed / 300, 1) * 3;
  const carX = (canvas.width - CAR_CONFIG.width) / 2 - 50 + (Math.random() - 0.5) * shake;
  const carY = canvas.height - CAR_CONFIG.height - 80 + (Math.random() - 0.5) * shake;
  ctx.drawImage(carImg, carX, carY, CAR_CONFIG.width, CAR_CONFIG.height);
}

// OYUN DÖNGÜSÜ
function gameLoop() {
  if (!gameState.gameRunning) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  drawRoad();
  drawSpeedLines();
  updateGame();
  drawCar();
  drawSpeedometer();
  drawRadio();

  requestAnimationFrame(gameLoop);
}