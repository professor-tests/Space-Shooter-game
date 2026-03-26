//
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
//
let gameState = {
    running: false,
    paused: false,
    score: 0,
    level: 1,
    lives: 3,
    kills: 0,
    highScore: parseInt(localStorage.getItem('spaceShooterHighScore')) || 0,
    difficulty: 'medium',
    animationId: null
};
//
const DIFFICULTY_SETTINGS = {
    easy: {
        enemySpeed: 1.5,
        enemySpawnRate: 90,
        playerSpeed: 7,
        bulletSpeed: 8,
        maxEnemies: 6,
        pointsMultiplier: 1
    },
    medium: {
        enemySpeed: 2.5,
        enemySpawnRate: 60,
        enemySpawnRate: 60,
        playerSpeed: 6,
        bulletSpeed: 9,
        maxEnemies: 10,
        pointsMultiplier: 1.5
    },
    hard: {
        enemySpeed: 4,
        enemySpawnRate: 35,
        playerSpeed: 5.5,
        bulletSpeed: 10,
        maxEnemies: 15,
        pointsMultiplier: 2
    }
};
let settings = DIFFICULTY_SETTINGS.medium;
// 
let player = {
    x: 0,
    y: 0,
    width: 40,
    height: 40,
    speed: 6,
    dx: 0,
    color: '#00d4ff',
    shooting: false,
    shootCooldown: 0,
    shootDelay: 12,
    invincible: false,
    invincibleTimer: 0,
    trail: []
};
// 
let bullets = [];
let enemies = [];
let particles = [];
let stars = [];
let powerUps = [];
// ta7
let keys = {};
let frameCount = 0;
let isMobile = false;
// 
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    document.getElementById(screenId).classList.remove('hidden');
}
function setDifficulty(level) {
    gameState.difficulty = level;
    settings = DIFFICULTY_SETTINGS[level];

    document.querySelectorAll('.diff-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.level === level) {
            btn.classList.add('active');
        }
    });
}
function quitToMenu() {
    cancelAnimationFrame(gameState.animationId);
    gameState.running = false;
    gameState.paused = false;
    showScreen('startScreen');
    if (isMobile) {
        document.getElementById('mobileControls').classList.add('hidden');
    }
}
// can
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
// mbl
function detectMobile() {
    isMobile = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.innerWidth < 768);
}
// njm
function createStars() {
    stars = [];
    for (let i = 0; i < 150; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 2.5 + 0.5,
            speed: Math.random() * 2 + 0.5,
            opacity: Math.random() * 0.8 + 0.2
        });
    }
}
// tah plyr
function initPlayer() {
    player.x = canvas.width / 2 - player.width / 2;
    player.y = canvas.height - 80;
    player.dx = 0;
    player.speed = settings.playerSpeed;
    player.shooting = false;
    player.shootCooldown = 0;
    player.invincible = false;
    player.invincibleTimer = 0;
    player.trail = [];
}
// strt
function startGame() {
    resizeCanvas();
    detectMobile();
    createStars();
// ret
    settings = DIFFICULTY_SETTINGS[gameState.difficulty];
    gameState.running = true;
    gameState.paused = false;
    gameState.score = 0;
   gameState.level = 1;
    gameState.lives = 3;
    gameState.kills = 0;

// empt
  bullets = [];
  enemies = [];
    particles = [];
   powerUps = [];
    frameCount = 0;
    initPlayer();
    showScreen('gameScreen');
    updateHUD();
    // mbl ctrl sw
    if (isMobile) {
        document.getElementById('mobileControls').classList.remove('hidden');
    }
    // bgn
    if (gameState.animationId) cancelAnimationFrame(gameState.animationId);
    gameLoop();
}
// main gm
function gameLoop() {
    if (!gameState.running) return;

    if (!gameState.paused) {
        frameCount++;
        update();
        draw();
    }

    gameState.animationId = requestAnimationFrame(gameLoop);
}

// updt
function update() {
    updateStars();
    updatePlayer();
    updateBullets();
    updateEnemies();
    updateParticles();
    updatePowerUps();
    spawnEnemies();
    spawnPowerUps();
    checkCollisions();
    checkLevelUp();
    updateFallingNames();
}

// njm updt
function updateStars() {
    stars.forEach(star => {
        star.y += star.speed;
        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
    });
}

// plyr updt
function updatePlayer() {
    // mvmt
    if (keys['ArrowLeft'] || keys['a']) player.dx = -player.speed;
    else if (keys['ArrowRight'] || keys['d']) player.dx = player.speed;
    else if (!isMobile) player.dx = 0;

    player.x += player.dx;

    // scn ++
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;

    // mvmn
    if (Math.abs(player.dx) > 0) {
        player.trail.push({
            x: player.x + player.width / 2,
            y: player.y + player.height,
            opacity: 0.6,
            size: 3
        });
    }

    // udt gn
    player.trail = player.trail.filter(t => {
        t.opacity -= 0.03;
        t.y += 1;
        t.size *= 0.95;
        return t.opacity > 0;
    });

    // sht fr
    if (player.shootCooldown > 0) player.shootCooldown--;

    if ((keys[' '] || keys['ArrowUp'] || player.shooting) && player.shootCooldown <= 0) {
        shoot();
        player.shootCooldown = player.shootDelay;
    }

   
    if (player.invincible) {
        player.invincibleTimer--;
        if (player.invincibleTimer <= 0) {
            player.invincible = false;
        }
    }
}


function shoot() {
    bullets.push({
        x: player.x + player.width / 2 - 2,
        y: player.y - 5,
        width: 4,
        height: 15,
        speed: settings.bulletSpeed,
        color: '#00d4ff'
    });

    if (gameState.level >= 5) {
        bullets.push({
            x: player.x + 5,
            y: player.y,
            width: 3,
            height: 12,
            speed: settings.bulletSpeed,
            color: '#7b2ff7'
        });
        bullets.push({
            x: player.x + player.width - 8,
            y: player.y,
            width: 3,
            height: 12,
            speed: settings.bulletSpeed,
            color: '#7b2ff7'
        });
    }
}

// fir updt
function updateBullets() {
    bullets = bullets.filter(bullet => {
        bullet.y -= bullet.speed;
        return bullet.y + bullet.height > 0;
    });
}

// enm crt
function spawnEnemies() {
    let spawnRate = Math.max(20, settings.enemySpawnRate - gameState.level * 3);

    if (frameCount % spawnRate === 0 && enemies.length < settings.maxEnemies + gameState.level) {
        let type = Math.random();
        let enemy;

        if (type < 0.6) {
            
            enemy = {
                x: Math.random() * (canvas.width - 35),
                y: -40,
                width: 35,
                height: 35,
                speed: settings.enemySpeed + Math.random() * 1.5,
                health: 1,
                type: 'normal',
                color: '#ff4757',
                points: 10,
                wobble: Math.random() * Math.PI * 2,
                wobbleSpeed: 0.03 + Math.random() * 0.03
            };
        } else if (type < 0.85) {
           
            enemy = {
                x: Math.random() * (canvas.width - 25),
                y: -30,
                width: 25,
                height: 25,
                speed: settings.enemySpeed * 1.8,
                health: 1,
                type: 'fast',
                color: '#ffa502',
                points: 20,
                wobble: Math.random() * Math.PI * 2,
                wobbleSpeed: 0.06
            };
        } else {
 
            enemy = {
                x: Math.random() * (canvas.width - 50),
                y: -50,
                width: 50,
                height: 50,
                speed: settings.enemySpeed * 0.7,
                health: 3,
                maxHealth: 3,
                type: 'tank',
                color: '#ff6b81',
                points: 50,
                wobble: Math.random() * Math.PI * 2,
                wobbleSpeed: 0.02
            };
        }

        enemies.push(enemy);
    }
}

// enm updt
function updateEnemies() {
    enemies = enemies.filter(enemy => {
        enemy.y += enemy.speed;
        enemy.wobble += enemy.wobbleSpeed;
        enemy.x += Math.sin(enemy.wobble) * 1.5;

        // 
        if (enemy.y > canvas.height + 50) {
            return false;
        }
        return true;
    });
}

// bmmm
function createExplosion(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
        let angle = (Math.PI * 2 / count) * i + Math.random() * 0.5;
        let speed = Math.random() * 4 + 2;
        particles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: Math.random() * 4 + 2,
            color: color,
            opacity: 1,
            decay: 0.02 + Math.random() * 0.02
        });
    }
}

function updateParticles() {
    particles = particles.filter(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.98;
        p.vy *= 0.98;
        p.opacity -= p.decay;
        p.size *= 0.97;
        return p.opacity > 0;
    });
}

// prv-p
function spawnPowerUps() {
    if (frameCount % 600 === 0 && Math.random() < 0.5) {
        let types = ['health', 'rapid', 'shield'];
        let type = types[Math.floor(Math.random() * types.length)];

        powerUps.push({
            x: Math.random() * (canvas.width - 25),
            y: -30,
            width: 25,
            height: 25,
            speed: 2,
            type: type,
            glow: 0,
            glowDir: 1
        });
    }
}

function updatePowerUps() {
    powerUps = powerUps.filter(pu => {
        pu.y += pu.speed;
        pu.glow += 0.05 * pu.glowDir;
        if (pu.glow > 1 || pu.glow < 0) pu.glowDir *= -1;

              if (checkOverlap(player, pu)) {
            applyPowerUp(pu);
            createExplosion(pu.x + pu.width / 2, pu.y + pu.height / 2, '#ffd700', 8);
            return false;
        }

        return pu.y < canvas.height + 30;
    });
}

function applyPowerUp(pu) {
    switch (pu.type) {
        case 'health':
            if (gameState.lives < 5) gameState.lives++;
            break;
        case 'rapid':
            player.shootDelay = 5;
            setTimeout(() => { player.shootDelay = 12; }, 5000);
            break;
        case 'shield':
            player.invincible = true;
            player.invincibleTimer = 180;
            break;
    }
    updateHUD();
}

// fnd bmm
function checkOverlap(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
}

function checkCollisions() {
    // dnst enm
    bullets.forEach((bullet, bi) => {
        enemies.forEach((enemy, ei) => {
            if (checkOverlap(bullet, enemy)) {
                bullets.splice(bi, 1);
                enemy.health--;

                createExplosion(
                    bullet.x + bullet.width / 2,
                    bullet.y,
                    enemy.color,
                    6
                );

                if (enemy.health <= 0) {
                    let points = Math.round(enemy.points * settings.pointsMultiplier);
                    gameState.score += points;
                    gameState.kills++;

                    createExplosion(
                        enemy.x + enemy.width / 2,
                        enemy.y + enemy.height / 2,
                        enemy.color,
                        20
                    );
                    particles.push({
                        x: enemy.x + enemy.width / 2,
                        y: enemy.y,
                        vx: 0,
                        vy: -2,
                        size: 14,
                        color: '#ffd700',
                        opacity: 1,
                        decay: 0.015,
                        text: '+' + points
                    });

                    enemies.splice(ei, 1);
                    updateHUD();
                }
            }
        });
    });

   
    if (!player.invincible) {
        enemies.forEach((enemy, ei) => {
            if (checkOverlap(player, enemy)) {
                enemies.splice(ei, 1);
                gameState.lives--;
                createExplosion(player.x + player.width / 2, player.y, '#ff4757', 15);

                player.invincible = true;
                player.invincibleTimer = 90;

                updateHUD();

                if (gameState.lives <= 0) {
                    gameOver();
                }
            }
        });
    }
}

// nw
function checkLevelUp() {
    let newLevel = Math.floor(gameState.score / 200) + 1;
    if (newLevel > gameState.level) {
        gameState.level = newLevel;
        updateHUD();

       
        for (let i = 0; i < 30; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                vx: (Math.random() - 0.5) * 3,
                vy: (Math.random() - 0.5) * 3,
                size: Math.random() * 5 + 2,
                color: '#7b2ff7',
                opacity: 1,
                decay: 0.01
            });
        }
    }
}

// hud updt
function updateHUD() {
    document.getElementById('scoreDisplay').textContent = gameState.score;
    document.getElementById('levelDisplay').textContent = gameState.level;
    document.getElementById('livesDisplay').textContent = '❤️'.repeat(Math.max(0, gameState.lives));
    document.getElementById('highScoreDisplay').textContent = Math.max(gameState.highScore, gameState.score);
}
// m - nm
let fallingNames = [];
let nameSpawnTimer = 0;
const NAME_SPAWN_INTERVAL = 240; 

function spawnFallingName() {
    fallingNames.push({
        x: Math.random() * (canvas.width - 120),
        y: -30,
        speed: Math.random() * 1.5 + 0.8,
        opacity: Math.random() * 0.4 + 0.15,
        size: Math.random() * 14 + 12,
        rotation: (Math.random() - 0.5) * 0.3,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.01 + Math.random() * 0.02,
        hue: Math.random() * 60 + 180 // clr
    });
}

function updateFallingNames() {
    nameSpawnTimer++;
    if (nameSpawnTimer >= NAME_SPAWN_INTERVAL) {
      spawnFallingName(); 
      spawnFallingName(); 
      spawnFallingName(); 
      nameSpawnTimer = 0;
  }
    fallingNames = fallingNames.filter(name => {
        name.y += name.speed;
        name.wobble += name.wobbleSpeed;
        name.x += Math.sin(name.wobble) * 0.5;
        name.opacity -= 0.0005; // spd ekhtifa2
        return name.y < canvas.height + 50 && name.opacity > 0;
    });
}
function drawFallingNames() {
    fallingNames.forEach(name => {
        ctx.save();
        ctx.globalAlpha = name.opacity;
        ctx.translate(name.x + 40, name.y);
        ctx.rotate(name.rotation);

        ctx.shadowColor = `hsl(${name.hue}, 100%, 60%)`;
        ctx.shadowBlur = 8;

        ctx.font = `bold ${name.size}px Orbitron, monospace`;
        ctx.fillStyle = `hsla(${name.hue}, 80%, 65%, ${name.opacity})`;
        ctx.textAlign = 'center';
        ctx.letterSpacing = '4px';
        ctx.fillText('SAMIR', 0, 0);

        ctx.shadowBlur = 0;
        ctx.restore();
    });
}
// dm end
function gameOver() {
    gameState.running = false;
    cancelAnimationFrame(gameState.animationId);

    let isNewRecord = gameState.score > gameState.highScore;
    if (isNewRecord) {
        gameState.highScore = gameState.score;
        localStorage.setItem('spaceShooterHighScore', gameState.highScore);
    }

    
    document.getElementById('finalScore').textContent = gameState.score;
    document.getElementById('finalLevel').textContent = gameState.level;
    document.getElementById('finalKills').textContent = gameState.kills;
    document.getElementById('finalHighScore').textContent = gameState.highScore;

    if (isNewRecord) {
        document.getElementById('newRecordBadge').classList.remove('hidden');
    } else {
        document.getElementById('newRecordBadge').classList.add('hidden');
    }

    if (isMobile) {
        document.getElementById('mobileControls').classList.add('hidden');
    }

    setTimeout(() => showScreen('gameOverScreen'), 500);
}

// tmrr stp
function togglePause() {
    gameState.paused = !gameState.paused;
    document.getElementById('pauseOverlay').classList.toggle('hidden', !gameState.paused);
    document.getElementById('pauseBtn').textContent = gameState.paused ? '▶' : '⏸';
}

// drw
function draw() {
    // dlt can
    ctx.fillStyle = '#000011';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawStars();
    drawFallingNames();
    drawTrail();
    drawBullets();
    drawEnemies();
    drawPlayer();
    drawPowerUps();
    drawParticles();
    drawLevelIndicator();
}

// njm drw
function drawStars() {
    stars.forEach(star => {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
        ctx.fill();
    });
}

// plyr -- at -- drw
function drawTrail() {
    player.trail.forEach(t => {
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 212, 255, ${t.opacity})`;
        ctx.fill();
    });
}

// plyr drw
function drawPlayer() {
    ctx.save();

 
    if (player.invincible && Math.floor(frameCount / 4) % 2 === 0) {
        ctx.globalAlpha = 0.4;
    }

    let px = player.x + player.width / 2;
    let py = player.y + player.height / 2;

   
    let gradient = ctx.createRadialGradient(px, py, 5, px, py, 40);
    gradient.addColorStop(0, 'rgba(0, 212, 255, 0.3)');
    gradient.addColorStop(1, 'rgba(0, 212, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(px - 40, py - 40, 80, 80);

    ctx.beginPath();
    ctx.moveTo(px, player.y - 5);
    ctx.lineTo(px - player.width / 2, player.y + player.height);
    ctx.lineTo(px - player.width / 4, player.y + player.height - 8);
    ctx.lineTo(px, player.y + player.height - 3);
    ctx.lineTo(px + player.width / 4, player.y + player.height - 8);
    ctx.lineTo(px + player.width / 2, player.y + player.height);
    ctx.closePath();

    let shipGradient = ctx.createLinearGradient(px, player.y - 5, px, player.y + player.height);
    shipGradient.addColorStop(0, '#00d4ff');
    shipGradient.addColorStop(1, '#7b2ff7');
    ctx.fillStyle = shipGradient;
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();

    if (frameCount % 3 < 2) {
        ctx.beginPath();
        ctx.moveTo(px - 6, player.y + player.height - 3);
        ctx.lineTo(px, player.y + player.height + 12 + Math.random() * 8);
        ctx.lineTo(px + 6, player.y + player.height - 3);
        ctx.fillStyle = `hsl(${30 + Math.random() * 20}, 100%, ${50 + Math.random() * 30}%)`;
        ctx.fill();
    }


    if (player.invincible) {
        ctx.beginPath();
        ctx.arc(px, py, 30, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 212, 255, ${0.3 + Math.sin(frameCount * 0.1) * 0.2})`;
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    ctx.restore();
}

// bm drw
function drawBullets() {
    bullets.forEach(bullet => {
     
        ctx.shadowColor = bullet.color;
        ctx.shadowBlur = 10;

        ctx.fillStyle = bullet.color;
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);

    
        ctx.fillStyle = '#fff';
        ctx.fillRect(bullet.x + 1, bullet.y + 2, bullet.width - 2, bullet.height - 4);

        ctx.shadowBlur = 0;
    });
}

// enm drw
function drawEnemies() {
    enemies.forEach(enemy => {
        ctx.save();
        let ex = enemy.x + enemy.width / 2;
        let ey = enemy.y + enemy.height / 2;

        ctx.shadowColor = enemy.color;
        ctx.shadowBlur = 15;

        if (enemy.type === 'normal') {
         
            ctx.beginPath();
            ctx.moveTo(ex, enemy.y);
            ctx.lineTo(enemy.x + enemy.width, ey);
            ctx.lineTo(ex, enemy.y + enemy.height);
            ctx.lineTo(enemy.x, ey);
            ctx.closePath();
            ctx.fillStyle = enemy.color;
            ctx.fill();

            ctx.fillStyle = '#fff';
            ctx.fillRect(ex - 6, ey - 3, 4, 4);
            ctx.fillRect(ex + 2, ey - 3, 4, 4);

        } else if (enemy.type === 'fast') {
            
            ctx.beginPath();
            ctx.moveTo(ex - enemy.width / 2, enemy.y);
            ctx.lineTo(ex + enemy.width / 2, enemy.y);
            ctx.lineTo(ex, enemy.y + enemy.height);
            ctx.closePath();
            ctx.fillStyle = enemy.color;
            ctx.fill();

        } else if (enemy.type === 'tank') {
            ctx.fillStyle = enemy.color;
            ctx.beginPath();
            ctx.arc(ex, ey, enemy.width / 2, 0, Math.PI * 2);
            ctx.fill();

    
            ctx.fillStyle = '#fff';
            ctx.fillRect(ex - 10, ey - 6, 6, 6);
            ctx.fillRect(ex + 4, ey - 6, 6, 6);
            ctx.fillRect(ex - 8, ey + 4, 16, 3);

      
            let hpWidth = (enemy.health / enemy.maxHealth) * enemy.width;
            ctx.fillStyle = 'rgba(0,0,0,0.5)';
            ctx.fillRect(enemy.x, enemy.y - 8, enemy.width, 4);
            ctx.fillStyle = enemy.health > 1 ? '#2ed573' : '#ff4757';
            ctx.fillRect(enemy.x, enemy.y - 8, hpWidth, 4);
        }

        ctx.shadowBlur = 0;
        ctx.restore();
    });
}

// jsm s drw
function drawParticles() {
    particles.forEach(p => {
        ctx.save();
        ctx.globalAlpha = p.opacity;

        if (p.text) {
            ctx.font = `bold ${p.size}px Orbitron, monospace`;
            ctx.fillStyle = p.color;
            ctx.textAlign = 'center';
            ctx.fillText(p.text, p.x, p.y);
        } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.fill();
        }

        ctx.restore();
    });
}

// pwr pv drw
function drawPowerUps() {
    powerUps.forEach(pu => {
        ctx.save();
        let px = pu.x + pu.width / 2;
        let py = pu.y + pu.height / 2;

        ctx.shadowColor = '#ffd700';
        ctx.shadowBlur = 15 + pu.glow * 10;

        ctx.beginPath();
        ctx.arc(px, py, pu.width / 2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
        ctx.fill();

        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (pu.type === 'health') ctx.fillText('❤️', px, py);
        else if (pu.type === 'rapid') ctx.fillText('⚡', px, py);
        else if (pu.type === 'shield') ctx.fillText('🛡️', px, py);//HIMAYA

        ctx.shadowBlur = 0;
        ctx.restore();
    });
}

// lvl po+
function drawLevelIndicator() {
    if (frameCount % 200 < 120 && frameCount < gameState.level * 200 + 120) {
        let alpha = Math.min(1, (120 - (frameCount % 200)) / 30);
        if (frameCount % 200 < 30) alpha = (frameCount % 200) / 30;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = 'bold 28px Orbitron, monospace';
        ctx.fillStyle = '#7b2ff7';
        ctx.textAlign = 'center';
        ctx.fillText(`NIVEAU ${gameState.level}`, canvas.width / 2, canvas.height / 2);
        ctx.restore();
    }
}

// kbrd evn
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (e.key === ' ') e.preventDefault();
    if (e.key === 'Escape' && gameState.running) togglePause();
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// mbl cnts
function mobileMove(direction) {
    if (direction === 'left') player.dx = -player.speed;
    else if (direction === 'right') player.dx = player.speed;
}

function mobileStop() {
    player.dx = 0;
}

function mobileShoot() {
    player.shooting = true;
    setTimeout(() => { player.shooting = false; }, 200);
}

// ttx mbl
document.addEventListener('touchstart', (e) => {
    if (!gameState.running || gameState.paused) return;
}, { passive: true });

// frst +yy
document.getElementById('highScoreDisplay').textContent = gameState.highScore;
resizeCanvas();
detectMobile();

// hd in frst
document.getElementById('mobileControls').classList.add('hidden');

console.log('🚀 Space Shooter prjt - by:EL HAZMIOUI SAMIR 8');