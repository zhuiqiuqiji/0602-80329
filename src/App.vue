<template>
  <div class="game-container">
    <GameScene
      :scene="currentScene"
      :playerState="playerState"
      :ropeAngle="ropeAngle"
      :jumpType="currentJumpType"
      :beatIndicator="beatIndicator"
    />
    <GameUI
      :score="score"
      :combo="combo"
      :accuracy="accuracy"
      :currentRoutine="currentRoutine"
      :routineProgress="routineProgress"
      :jumpCounts="jumpCounts"
      :gameState="gameState"
      :showFeedback="showFeedback"
      :feedbackText="feedbackText"
      :feedbackType="feedbackType"
      :isMusicMuted="isMuted"
      @start-game="startGame"
      @pause-game="pauseGame"
      @resume-game="resumeGame"
      @restart-game="restartGame"
      @select-jump="handleManualJump"
      @change-scene="changeScene"
      @toggle-music="toggleMusic"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import GameScene from './components/GameScene.vue'
import GameUI from './components/GameUI.vue'
import { useGameLogic } from './composables/useGameLogic.js'
import { useMusic } from './composables/useMusic.js'

const currentScene = ref('outdoor')
const gameState = ref('menu')

const {
  playerState,
  ropeAngle,
  currentJumpType,
  beatIndicator,
  score,
  combo,
  accuracy,
  jumpCounts,
  currentRoutine,
  routineProgress,
  showFeedback,
  feedbackText,
  feedbackType,
  performJump,
  resetGame,
  startGameLoop,
  stopGameLoop,
  pauseGameLoop,
  resumeGameLoop
} = useGameLogic()

const {
  isMuted,
  startMusic,
  stopMusic,
  toggleMusic: toggleMusicFn
} = useMusic()

const GAME_DURATION = 60000
let gameTimerId = null
let remainingTime = GAME_DURATION
let gameStartTime = 0
let pauseStartTime = 0

const handleBeat = () => {
  beatIndicator.value = true
  setTimeout(() => {
    beatIndicator.value = false
  }, 150)
}

const startGame = () => {
  gameState.value = 'playing'
  remainingTime = GAME_DURATION
  gameStartTime = Date.now()
  resetGame()
  startMusic()
  startGameLoop(handleBeat)
  
  gameTimerId = setTimeout(() => {
    gameState.value = 'ended'
    stopGameLoop()
    stopMusic()
  }, GAME_DURATION)
}

const pauseGame = () => {
  gameState.value = 'paused'
  pauseGameLoop()
  pauseStartTime = Date.now()
  const elapsedTime = pauseStartTime - gameStartTime
  remainingTime = GAME_DURATION - elapsedTime
  if (gameTimerId) {
    clearTimeout(gameTimerId)
    gameTimerId = null
  }
}

const resumeGame = () => {
  gameState.value = 'playing'
  resumeGameLoop()
  gameStartTime = Date.now()
  
  gameTimerId = setTimeout(() => {
    gameState.value = 'ended'
    stopGameLoop()
    stopMusic()
  }, remainingTime)
}

const restartGame = () => {
  stopGameLoop()
  stopMusic()
  if (gameTimerId) {
    clearTimeout(gameTimerId)
    gameTimerId = null
  }
  remainingTime = GAME_DURATION
  gameState.value = 'menu'
  resetGame()
}

const handleKeyDown = (e) => {
  if (gameState.value !== 'playing') return
  
  switch (e.key.toLowerCase()) {
    case 'j':
    case '1':
      performJump('single')
      break
    case 'k':
    case '2':
      performJump('double')
      break
    case 'l':
    case '3':
      performJump('cross')
      break
    case ' ':
      e.preventDefault()
      performJump('single')
      break
  }
}

const handleManualJump = (type) => {
  if (gameState.value === 'playing') {
    performJump(type)
  }
}

const changeScene = (scene) => {
  currentScene.value = scene
}

const toggleMusic = () => {
  toggleMusicFn()
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
  stopGameLoop()
  stopMusic()
})
</script>

<style scoped>
.game-container {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}
</style>
