<template>
  <div class="game-ui">
    <div v-if="gameState === 'menu'" class="menu-overlay">
      <div class="menu-container">
        <h1 class="game-title">🏃 花式跳绳大师 🎵</h1>
        <p class="game-subtitle">Fancy Jump Rope Master</p>
        
        <div class="scene-selector">
          <h3>选择场景</h3>
          <div class="scene-buttons">
            <button
              class="scene-btn outdoor-btn"
              @click="$emit('change-scene', 'outdoor')"
            >
              🌳 户外公园
            </button>
            <button
              class="scene-btn gym-btn"
              @click="$emit('change-scene', 'gym')"
            >
              🏋️ 健身房
            </button>
          </div>
        </div>

        <div class="controls-info">
          <h3>操作说明</h3>
          <div class="control-items">
            <div class="control-item">
              <span class="key">J / 1</span>
              <span class="action">单摇跳</span>
            </div>
            <div class="control-item">
              <span class="key">K / 2</span>
              <span class="action">双摇跳</span>
            </div>
            <div class="control-item">
              <span class="key">L / 3</span>
              <span class="action">交叉跳</span>
            </div>
            <div class="control-item">
              <span class="key">空格</span>
              <span class="action">快速单摇</span>
            </div>
          </div>
        </div>

        <div class="music-toggle">
          <button class="music-btn" @click="$emit('toggle-music')">
            🔊 音乐: {{ isMusicOn ? '开' : '关' }}
          </button>
        </div>

        <button class="start-btn" @click="$emit('start-game')">
          开始游戏
        </button>
      </div>
    </div>

    <div v-if="gameState === 'playing' || gameState === 'paused'" class="game-hud">
      <div class="hud-top">
        <div class="score-panel">
          <div class="score-item">
            <span class="score-label">分数</span>
            <span class="score-value">{{ score }}</span>
          </div>
          <div class="score-item combo">
            <span class="score-label">连击</span>
            <span class="score-value">{{ combo }}x</span>
          </div>
          <div class="score-item">
            <span class="score-label">准确率</span>
            <span class="score-value">{{ accuracy }}%</span>
          </div>
        </div>

        <div class="pause-btn" @click="$emit('pause-game')">
          ⏸️
        </div>
      </div>

      <div class="hud-center">
        <div v-if="showFeedback" class="feedback-popup" :class="feedbackType">
          {{ feedbackText }}
        </div>
      </div>

      <div class="hud-routine">
        <div class="routine-title">当前套路: {{ currentRoutine?.name || '自由模式' }}</div>
        <div v-if="currentRoutine" class="routine-progress">
          <div class="progress-bar">
            <div 
              class="progress-fill" 
              :style="{ width: routineProgress + '%' }"
            ></div>
          </div>
          <div class="routine-steps">
            <span 
              v-for="(step, idx) in currentRoutine.steps" 
              :key="idx"
              class="step"
              :class="{ completed: idx < routineStepIndex, current: idx === routineStepIndex }"
            >
              {{ getStepLabel(step) }}
            </span>
          </div>
        </div>
      </div>

      <div class="hud-stats">
        <div class="stat-item">
          <span class="stat-icon">⭕</span>
          <span class="stat-label">单摇</span>
          <span class="stat-count">{{ jumpCounts.single }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-icon">⏩</span>
          <span class="stat-label">双摇</span>
          <span class="stat-count">{{ jumpCounts.double }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-icon">❌</span>
          <span class="stat-label">交叉</span>
          <span class="stat-count">{{ jumpCounts.cross }}</span>
        </div>
      </div>

      <div class="hud-controls">
        <button class="jump-btn single" @click="$emit('select-jump', 'single')">
          <span class="btn-icon">⭕</span>
          <span class="btn-label">单摇</span>
          <span class="btn-key">J</span>
        </button>
        <button class="jump-btn double" @click="$emit('select-jump', 'double')">
          <span class="btn-icon">⏩</span>
          <span class="btn-label">双摇</span>
          <span class="btn-key">K</span>
        </button>
        <button class="jump-btn cross" @click="$emit('select-jump', 'cross')">
          <span class="btn-icon">❌</span>
          <span class="btn-label">交叉</span>
          <span class="btn-key">L</span>
        </button>
      </div>
    </div>

    <div v-if="gameState === 'paused'" class="pause-overlay">
      <div class="pause-menu">
        <h2>⏸️ 游戏暂停</h2>
        <button class="pause-menu-btn" @click="$emit('resume-game')">
          ▶️ 继续游戏
        </button>
        <button class="pause-menu-btn" @click="$emit('restart-game')">
          🔄 重新开始
        </button>
      </div>
    </div>

    <div v-if="gameState === 'ended'" class="result-overlay">
      <div class="result-container">
        <h2>🎉 游戏结束!</h2>
        <div class="final-score">
          <span class="final-label">最终得分</span>
          <span class="final-value">{{ score }}</span>
        </div>
        <div class="final-stats">
          <div class="final-stat">
            <span class="fs-label">总跳跃次数</span>
            <span class="fs-value">{{ totalJumps }}</span>
          </div>
          <div class="final-stat">
            <span class="fs-label">最高连击</span>
            <span class="fs-value">{{ maxCombo }}x</span>
          </div>
          <div class="final-stat">
            <span class="fs-label">准确率</span>
            <span class="fs-value">{{ accuracy }}%</span>
          </div>
        </div>
        <div class="final-grade" :class="gradeClass">
          {{ grade }}
        </div>
        <button class="restart-btn" @click="$emit('restart-game')">
          🔄 再来一局
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  score: {
    type: Number,
    default: 0
  },
  combo: {
    type: Number,
    default: 0
  },
  accuracy: {
    type: Number,
    default: 0
  },
  currentRoutine: {
    type: Object,
    default: null
  },
  routineProgress: {
    type: Number,
    default: 0
  },
  jumpCounts: {
    type: Object,
    default: () => ({ single: 0, double: 0, cross: 0 })
  },
  gameState: {
    type: String,
    default: 'menu'
  },
  showFeedback: {
    type: Boolean,
    default: false
  },
  feedbackText: {
    type: String,
    default: ''
  },
  feedbackType: {
    type: String,
    default: 'good'
  },
  isMusicMuted: {
    type: Boolean,
    default: false
  }
})

defineEmits([
  'start-game',
  'pause-game',
  'resume-game',
  'restart-game',
  'select-jump',
  'change-scene',
  'toggle-music'
])

const isMusicOn = computed(() => !props.isMusicMuted)
const maxCombo = ref(0)

watch(() => props.combo, (newVal) => {
  if (newVal > maxCombo.value) {
    maxCombo.value = newVal
  }
})

const routineStepIndex = computed(() => {
  if (!props.currentRoutine) return 0
  return Math.floor((props.routineProgress / 100) * props.currentRoutine.steps.length)
})

const totalJumps = computed(() => {
  return props.jumpCounts.single + props.jumpCounts.double * 2 + props.jumpCounts.cross
})

const grade = computed(() => {
  const s = props.score
  if (s >= 5000) return 'SSS 完美!'
  if (s >= 4000) return 'SS 极佳!'
  if (s >= 3000) return 'S 优秀!'
  if (s >= 2000) return 'A 很好!'
  if (s >= 1500) return 'B 不错!'
  if (s >= 1000) return 'C 及格'
  return 'D 加油!'
})

const gradeClass = computed(() => {
  const s = props.score
  if (s >= 4000) return 'grade-s'
  if (s >= 2500) return 'grade-a'
  if (s >= 1500) return 'grade-b'
  return 'grade-c'
})

const getStepLabel = (step) => {
  const labels = {
    single: '单',
    double: '双',
    cross: '交'
  }
  return labels[step] || step
}
</script>

<style scoped>
.game-ui {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 100;
}

.game-ui > * {
  pointer-events: auto;
}

.menu-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(5px);
}

.menu-container {
  background: linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(240,248,255,0.95) 100%);
  border-radius: 24px;
  padding: 40px 50px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0,0,0,0.3);
  max-width: 500px;
  width: 90%;
}

.game-title {
  font-size: 36px;
  font-weight: bold;
  background: linear-gradient(135deg, #FF6B6B 0%, #4ECDC4 50%, #45B7D1 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 8px;
}

.game-subtitle {
  font-size: 14px;
  color: #888;
  margin-bottom: 30px;
  letter-spacing: 2px;
}

.scene-selector {
  margin-bottom: 25px;
}

.scene-selector h3,
.controls-info h3 {
  font-size: 16px;
  color: #555;
  margin-bottom: 12px;
}

.scene-buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.scene-btn {
  padding: 12px 24px;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s ease;
}

.outdoor-btn {
  background: linear-gradient(135deg, #90EE90 0%, #228B22 100%);
  color: white;
}

.gym-btn {
  background: linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%);
  color: white;
}

.scene-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0,0,0,0.2);
}

.controls-info {
  background: rgba(100, 150, 200, 0.1);
  border-radius: 12px;
  padding: 15px 20px;
  margin-bottom: 20px;
}

.control-items {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.control-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.key {
  display: inline-block;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: bold;
  min-width: 50px;
}

.action {
  font-size: 13px;
  color: #555;
}

.music-toggle {
  margin-bottom: 20px;
}

.music-btn {
  padding: 8px 20px;
  border: 2px solid #4ECDC4;
  background: white;
  color: #4ECDC4;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.music-btn:hover {
  background: #4ECDC4;
  color: white;
}

.start-btn {
  width: 100%;
  padding: 16px;
  border: none;
  border-radius: 16px;
  font-size: 20px;
  font-weight: bold;
  color: white;
  background: linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%);
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 8px 20px rgba(255, 107, 107, 0.4);
}

.start-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 30px rgba(255, 107, 107, 0.5);
}

.game-hud {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 20px;
}

.hud-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.score-panel {
  display: flex;
  gap: 20px;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(10px);
  padding: 12px 24px;
  border-radius: 16px;
}

.score-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.score-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 4px;
}

.score-value {
  font-size: 24px;
  font-weight: bold;
  color: white;
}

.score-item.combo .score-value {
  color: #FFD700;
  text-shadow: 0 0 10px rgba(255, 215, 0, 0.5);
}

.pause-btn {
  width: 44px;
  height: 44px;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(10px);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: white;
  cursor: pointer;
  transition: all 0.2s ease;
}

.pause-btn:hover {
  background: rgba(0, 0, 0, 0.7);
  transform: scale(1.1);
}

.hud-center {
  position: absolute;
  top: 35%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.feedback-popup {
  font-size: 36px;
  font-weight: bold;
  text-shadow: 2px 2px 10px rgba(0,0,0,0.5);
  animation: feedbackPop 0.5s ease-out;
}

.feedback-popup.good {
  color: #4ECDC4;
}

.feedback-popup.perfect {
  color: #FFD700;
}

.feedback-popup.great {
  color: #FF8E53;
}

.feedback-popup.miss {
  color: #FF6B6B;
}

@keyframes feedbackPop {
  0% {
    transform: scale(0.5);
    opacity: 0;
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.hud-routine {
  position: absolute;
  top: 100px;
  left: 50%;
  transform: translateX(-50%);
  text-align: center;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(10px);
  padding: 12px 20px;
  border-radius: 12px;
  min-width: 300px;
}

.routine-title {
  font-size: 14px;
  color: white;
  margin-bottom: 8px;
}

.progress-bar {
  width: 100%;
  height: 6px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4ECDC4 0%, #44A08D 100%);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.routine-steps {
  display: flex;
  gap: 6px;
  justify-content: center;
}

.step {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
  transition: all 0.2s ease;
}

.step.completed {
  background: #4ECDC4;
  color: white;
}

.step.current {
  background: #FFD700;
  color: #333;
  transform: scale(1.2);
  box-shadow: 0 0 15px rgba(255, 215, 0, 0.6);
}

.hud-stats {
  position: absolute;
  left: 20px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.stat-item {
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(10px);
  padding: 10px 16px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.stat-icon {
  font-size: 16px;
}

.stat-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
}

.stat-count {
  font-size: 18px;
  font-weight: bold;
  color: white;
  margin-left: auto;
}

.hud-controls {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding-bottom: 20px;
}

.jump-btn {
  width: 100px;
  padding: 14px 10px;
  border: none;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  transition: all 0.15s ease;
  color: white;
  font-weight: bold;
  box-shadow: 0 4px 15px rgba(0,0,0,0.2);
}

.jump-btn:active {
  transform: scale(0.95);
}

.jump-btn.single {
  background: linear-gradient(135deg, #4ECDC4 0%, #44A08D 100%);
}

.jump-btn.double {
  background: linear-gradient(135deg, #FF8E53 0%, #FF6B6B 100%);
}

.jump-btn.cross {
  background: linear-gradient(135deg, #A855F7 0%, #7C3AED 100%);
}

.btn-icon {
  font-size: 24px;
}

.btn-label {
  font-size: 14px;
}

.btn-key {
  font-size: 11px;
  background: rgba(255,255,255,0.2);
  padding: 2px 8px;
  border-radius: 6px;
}

.pause-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
}

.pause-menu {
  background: white;
  border-radius: 20px;
  padding: 30px 40px;
  text-align: center;
}

.pause-menu h2 {
  font-size: 24px;
  margin-bottom: 24px;
  color: #333;
}

.pause-menu-btn {
  display: block;
  width: 100%;
  padding: 14px 30px;
  margin-bottom: 12px;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s ease;
}

.pause-menu-btn:first-of-type {
  background: linear-gradient(135deg, #4ECDC4 0%, #44A08D 100%);
  color: white;
}

.pause-menu-btn:last-of-type {
  background: rgba(200, 200, 200, 0.3);
  color: #555;
  margin-bottom: 0;
}

.pause-menu-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0,0,0,0.15);
}

.result-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
}

.result-container {
  background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%);
  border-radius: 24px;
  padding: 40px 50px;
  text-align: center;
  box-shadow: 0 25px 60px rgba(0,0,0,0.3);
  max-width: 450px;
  width: 90%;
}

.result-container h2 {
  font-size: 28px;
  margin-bottom: 20px;
  color: #333;
}

.final-score {
  margin-bottom: 24px;
}

.final-label {
  display: block;
  font-size: 14px;
  color: #888;
  margin-bottom: 6px;
}

.final-value {
  font-size: 56px;
  font-weight: bold;
  background: linear-gradient(135deg, #FF6B6B 0%, #FFD700 50%, #4ECDC4 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.final-stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 24px;
  padding: 16px;
  background: rgba(100, 150, 200, 0.1);
  border-radius: 12px;
}

.final-stat {
  display: flex;
  flex-direction: column;
}

.fs-label {
  font-size: 12px;
  color: #888;
  margin-bottom: 4px;
}

.fs-value {
  font-size: 20px;
  font-weight: bold;
  color: #333;
}

.final-grade {
  font-size: 36px;
  font-weight: bold;
  margin-bottom: 24px;
  padding: 12px 24px;
  border-radius: 16px;
  display: inline-block;
}

.final-grade.grade-s {
  background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  color: white;
  text-shadow: 0 2px 10px rgba(0,0,0,0.2);
}

.final-grade.grade-a {
  background: linear-gradient(135deg, #4ECDC4 0%, #44A08D 100%);
  color: white;
}

.final-grade.grade-b {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.final-grade.grade-c {
  background: linear-gradient(135deg, #888 0%, #666 100%);
  color: white;
}

.restart-btn {
  width: 100%;
  padding: 16px;
  border: none;
  border-radius: 14px;
  font-size: 18px;
  font-weight: bold;
  color: white;
  background: linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%);
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 8px 20px rgba(255, 107, 107, 0.4);
}

.restart-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 30px rgba(255, 107, 107, 0.5);
}
</style>
