// 1. Configuração Inicial
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreDisplay = document.getElementById("scoreDisplay");
const livesDisplay = document.getElementById("livesDisplay");
const restartButton = document.getElementById("restartButton");

let score = 0;
let lives = 3;
let isGameOver = false;

// Configurações do Jogo
const roadLanes = 4; // Número de faixas
const laneHeight = canvas.height / (roadLanes + 1); // Calcula a altura de cada faixa

// --- Personagem (Ator) ---
let actor = {
    x: canvas.width / 2,
    y: canvas.height - 30, // Posição inicial (embaixo)
    size: 20,
    color: 'yellow',
    speed: 15 // Velocidade de movimento (pixels por passo)
};

// --- Caminhões/Carros (Obstáculos) ---
// Estrutura para representar um veículo
function Car(x, y, speed, width, color) {
    this.x = x;
    this.y = y;
    this.speed = speed;
    this.width = width;
    this.height = 30; // Altura fixa
    this.color = color;
}

// Array de todos os veículos
let cars = [];

// Posições Y iniciais para cada faixa (começa do topo)
const laneYs = [
    laneHeight * 1 - 25, // Faixa 1
    laneHeight * 2 - 25, // Faixa 2
    laneHeight * 3 - 25, // Faixa 3
    laneHeight * 4 - 25  // Faixa 4
];

function setupCars() {
    // Configura os carros em cada faixa
    cars = [
        // Faixa 1: Rápido (para a direita)
        new Car(0, laneYs[0], 2, 80, 'red'),
        new Car(250, laneYs[0], 2, 80, 'red'),
        
        // Faixa 2: Lento (para a esquerda)
        new Car(canvas.width - 50, laneYs[1], -1, 50, 'blue'),
        new Car(canvas.width - 300, laneYs[1], -1, 50, 'blue'),
        
        // Faixa 3: Mais rápido (para a direita, caminhão)
        new Car(100, laneYs[2], 3, 120, 'green'),
        
        // Faixa 4: Normal (para a esquerda)
        new Car(canvas.width - 150, laneYs[3], -1.5, 60, 'purple'),
        new Car(canvas.width - 450, laneYs[3], -1.5, 60, 'purple'),
    ];
}

// 2. Funções de Desenho
function drawBackground() {
    // Área de Grama (início e fim)
    ctx.fillStyle = '#4CAF50';
    ctx.fillRect(0, 0, canvas.width, laneHeight - 10); // Topo (chegada)
    ctx.fillRect(0, canvas.height - laneHeight + 10, canvas.width, laneHeight - 10); // Base (início)
    
    // Área da Estrada
    ctx.fillStyle = '#444444';
    ctx.fillRect(0, laneHeight - 10, canvas.width, canvas.height - 2 * laneHeight + 20);

    // Desenhar Faixas Tracejadas (Opcional, mas estético)
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    for (let i = 1; i < roadLanes; i++) {
        ctx.beginPath();
        ctx.setLineDash([15, 10]); // Padrão tracejado
        ctx.moveTo(0, laneHeight * (i + 1) - 10);
        ctx.lineTo(canvas.width, laneHeight * (i + 1) - 10);
        ctx.stroke();
    }
    ctx.setLineDash([]); // Volta ao normal
}

function drawActor() {
    ctx.fillStyle = actor.color;
    ctx.fillRect(actor.x - actor.size / 2, actor.y - actor.size / 2, actor.size, actor.size);
}

function drawCars() {
    cars.forEach(car => {
        ctx.fillStyle = car.color;
        // Desenha o corpo do carro
        ctx.fillRect(car.x, car.y, car.width, car.height);
        
        // Desenha "janelas" para parecer mais com caminhões (opcional)
        ctx.fillStyle = '#a8c2d9';
        ctx.fillRect(car.x + car.width * 0.75, car.y + 5, car.width * 0.2, car.height - 10);
    });
}

// 3. Lógica do Jogo
function moveActor(keyCode) {
    if (isGameOver) return;
    
    // Lógica de manipulação de eventos de teclado
    switch(keyCode) {
        case 37: // Seta Esquerda
            actor.x = Math.max(actor.x - actor.speed, actor.size / 2);
            break;
        case 39: // Seta Direita
            actor.x = Math.min(actor.x + actor.speed, canvas.width - actor.size / 2);
            break;
        case 38: // Seta Cima
            actor.y -= actor.speed;
            break;
        case 40: // Seta Baixo
            actor.y += actor.speed;
            break;
    }
}

function moveCars() {
    cars.forEach(car => {
        car.x += car.speed;

        // Reposiciona o carro quando ele sai da tela
        if (car.speed > 0 && car.x > canvas.width) {
            car.x = -car.width; // Volta no lado esquerdo
        } else if (car.speed < 0 && car.x < -car.width) {
            car.x = canvas.width; // Volta no lado direito
        }
    });
}

function checkCollision() {
    cars.forEach(car => {
        // Colisão entre dois retângulos (personagem e carro)
        // O ator é um quadrado, e o carro é um retângulo.
        if (
            actor.x < car.x + car.width &&         // Ator à esquerda do lado direito do carro
            actor.x + actor.size > car.x &&        // Ator à direita do lado esquerdo do carro
            actor.y < car.y + car.height &&        // Ator acima do lado inferior do carro
            actor.y + actor.size > car.y           // Ator abaixo do lado superior do carro
        ) {
            // COLISÃO DETECTADA!
            lives -= 1;
            livesDisplay.textContent = lives;
            resetActorPosition();

            if (lives <= 0) {
                isGameOver = true;
                alert(`Fim de Jogo! Pontuação Final: ${score}`);
            }
        }
    });
}

function checkGoal() {
    // Se o ator chegar no topo (área de grama)
    if (actor.y < laneHeight) {
        score += 1;
        scoreDisplay.textContent = score;
        resetActorPosition();
    }
}

function resetActorPosition() {
    actor.x = canvas.width / 2;
    actor.y = canvas.height - 30;
}

// 4. O Game Loop
function gameLoop() {
    if (isGameOver) return;

    // 1. Atualizar o estado do jogo
    moveCars();
    checkCollision();
    checkGoal();

    // 2. Limpar o canvas e redesenhar
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBackground();
    drawCars();
    drawActor();
    
    // 3. Chamar o próximo quadro de animação
    requestAnimationFrame(gameLoop);
}

// 5. Manipulação de Eventos
// Registra o evento de pressionar tecla
document.addEventListener('keydown', (e) => {
    moveActor(e.keyCode);
});

restartButton.addEventListener('click', () => {
    score = 0;
    lives = 3;
    isGameOver = false;
    scoreDisplay.textContent = score;
    livesDisplay.textContent = lives;
    resetActorPosition();
    setupCars();
    gameLoop();
});

// Inicializa o jogo
setupCars();
gameLoop();