// Estado do Jogo
const TOTAL_ATTEMPTS = 5;
let currentAttempt = 1;
let goals = 0;
let saves = 0;
let isProcessingKick = false;

// Elementos do DOM
const scoreGoalsEl = document.getElementById('score-goals');
const scoreAttemptsEl = document.getElementById('score-attempts');
const scoreSavesEl = document.getElementById('score-saves');
const instructionTextEl = document.getElementById('instruction-text');
const feedbackBannerEl = document.getElementById('feedback-banner');

const goalkeeperEl = document.getElementById('goalkeeper');
const ballWrapperEl = document.getElementById('ball-wrapper');

const dirButtons = document.querySelectorAll('.btn-direction');
const btnRestart = document.getElementById('btn-restart');

// Modal Elements
const endgameModal = document.getElementById('endgame-modal');
const modalIcon = document.getElementById('modal-icon');
const modalTitle = document.getElementById('modal-title');
const modalMessage = document.getElementById('modal-message');
const modalSummary = document.getElementById('modal-summary');

// Direções possíveis
const DIRECTIONS = ['left', 'center', 'right'];

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  updateDisplay();
});

function setupEventListeners() {
  dirButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const direction = btn.getAttribute('data-dir');
      handleKick(direction);
    });
  });

  btnRestart.addEventListener('click', restartGame);
}

// Execução de uma cobrança
function handleKick(playerChoice) {
  if (isProcessingKick || currentAttempt > TOTAL_ATTEMPTS) return;

  isProcessingKick = true;
  disableButtons(true);

  // Escolha aleatória do goleiro
  const randomIndex = Math.floor(Math.random() * DIRECTIONS.length);
  const gkChoice = DIRECTIONS[randomIndex];

  const isGoal = playerChoice !== gkChoice;

  // 1. Animar Chute e Goleiro
  animateShot(playerChoice, gkChoice, isGoal);

  // 2. Feedback e atualização após o impacto (cerca de 500ms)
  setTimeout(() => {
    showFeedback(isGoal);
    updateAttemptIndicator(currentAttempt, isGoal);

    if (isGoal) {
      goals++;
    } else {
      saves++;
    }

    updateScoreboard();
  }, 500);

  // 3. Reset para a próxima cobrança ou término do jogo
  setTimeout(() => {
    hideFeedback();

    if (currentAttempt < TOTAL_ATTEMPTS) {
      currentAttempt++;
      resetPitchPositions();
      updateDisplay();
      disableButtons(false);
      isProcessingKick = false;
    } else {
      finishGame();
    }
  }, 2200);
}

// Animação visual do chute e do goleiro
function animateShot(playerChoice, gkChoice, isGoal) {
  // Animação do goleiro
  if (gkChoice === 'left') {
    goalkeeperEl.className = 'goalkeeper dive-left';
  } else if (gkChoice === 'right') {
    goalkeeperEl.className = 'goalkeeper dive-right';
  } else {
    goalkeeperEl.className = 'goalkeeper jump-center';
  }

  // Animação da bola
  ballWrapperEl.classList.add('kicked');

  if (isGoal) {
    ballWrapperEl.classList.add(`kick-${playerChoice}`);
  } else {
    // Bola defendida / bloqueada pelo goleiro
    ballWrapperEl.classList.add(`blocked-${playerChoice}`);
  }
}

// Exibir banner de Gol ou Defesa
function showFeedback(isGoal) {
  feedbackBannerEl.className = 'banner-feedback show ' + (isGoal ? 'goal' : 'saved');
  feedbackBannerEl.textContent = isGoal ? '⚽ GOL!' : '🧤 DEFENDEU!';
}

function hideFeedback() {
  feedbackBannerEl.className = 'banner-feedback';
}

// Indicador das bolinhas das cobranças
function updateAttemptIndicator(attemptIndex, isGoal) {
  const dot = document.getElementById(`dot-${attemptIndex}`);
  if (dot) {
    dot.classList.remove('current');
    dot.classList.add(isGoal ? 'goal' : 'miss');
    dot.textContent = isGoal ? '✓' : '✗';
  }
}

// Atualizar placar numérico
function updateScoreboard() {
  scoreGoalsEl.textContent = goals;
  scoreSavesEl.textContent = saves;
}

// Atualizar textos e estados gerais da tela
function updateDisplay() {
  scoreAttemptsEl.textContent = `${currentAttempt} / ${TOTAL_ATTEMPTS}`;
  instructionTextEl.textContent = `Cobrança ${currentAttempt} de ${TOTAL_ATTEMPTS}: Escolha onde chutar!`;

  // Destacar bolinha atual
  for (let i = 1; i <= TOTAL_ATTEMPTS; i++) {
    const dot = document.getElementById(`dot-${i}`);
    if (dot && i === currentAttempt && !dot.classList.contains('goal') && !dot.classList.contains('miss')) {
      dot.classList.add('current');
    }
  }
}

// Reposicionar bola e goleiro na marca do pênalti
function resetPitchPositions() {
  goalkeeperEl.className = 'goalkeeper';
  ballWrapperEl.className = 'ball-wrapper';
}

// Habilitar / Desabilitar botões
function disableButtons(disabled) {
  dirButtons.forEach(btn => {
    btn.disabled = disabled;
  });
}

// Fim de jogo e exibição do modal de resultado
function finishGame() {
  isProcessingKick = true;
  disableButtons(true);

  let title = '';
  let icon = '';
  let message = '';

  if (goals >= 4) {
    icon = '🏆';
    title = 'Vitória Espetacular!';
    message = 'Você é um artilheiro de elite! O goleiro não teve chances.';
  } else if (goals === 3) {
    icon = '🎉';
    title = 'Grande Vitória!';
    message = 'Excelente aproveitamento nas penalidades máximas!';
  } else if (goals === 2) {
    icon = '😐';
    title = 'Derrota Apertada!';
    message = 'Foi por pouco! O goleiro conseguiu levar a melhor.';
  } else {
    icon = '🧤';
    title = 'O Goleiro Fechou o Gol!';
    message = 'Você foi parado pela grande atuação do paredão adversário.';
  }

  modalIcon.textContent = icon;
  modalTitle.textContent = title;
  modalMessage.textContent = message;
  modalSummary.textContent = `Gols: ${goals} | Defesas: ${saves}`;

  endgameModal.classList.remove('hidden');
}

// Reiniciar o jogo para uma nova partida
function restartGame() {
  currentAttempt = 1;
  goals = 0;
  saves = 0;
  isProcessingKick = false;

  // Limpar bolinhas
  for (let i = 1; i <= TOTAL_ATTEMPTS; i++) {
    const dot = document.getElementById(`dot-${i}`);
    if (dot) {
      dot.className = 'dot';
      dot.textContent = i;
    }
  }

  // Fechar modal
  endgameModal.classList.add('hidden');

  // Restaurar campo e controles
  resetPitchPositions();
  updateScoreboard();
  updateDisplay();
  disableButtons(false);
}
