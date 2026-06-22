import { ref, computed } from 'vue'

const ROUTINES = [
  {
    id: 'beginner',
    name: '入门套路',
    steps: ['single', 'single', 'single', 'single', 'single'],
    points: 500
  },
  {
    id: 'basic',
    name: '基础组合',
    steps: ['single', 'single', 'double', 'single', 'single'],
    points: 800
  },
  {
    id: 'cross-basic',
    name: '交叉入门',
    steps: ['single', 'cross', 'single', 'cross', 'single'],
    points: 1000
  },
  {
    id: 'intermediate',
    name: '进阶套路',
    steps: ['single', 'double', 'cross', 'double', 'single', 'cross'],
    points: 1500
  },
  {
    id: 'advanced',
    name: '高级组合',
    steps: ['double', 'cross', 'double', 'cross', 'double', 'single', 'cross'],
    points: 2500
  },
  {
    id: 'master',
    name: '大师套路',
    steps: ['double', 'double', 'cross', 'cross', 'double', 'cross', 'double', 'cross'],
    points: 4000
  }
]

const JUMP_CONFIG = {
  single: { points: 100, duration: 300, ropeRotations: 1 },
  double: { points: 250, duration: 450, ropeRotations: 2 },
  cross: { points: 200, duration: 350, ropeRotations: 1 }
}

const BEAT_INTERVAL = 500
const PERFECT_WINDOW = 80
const GREAT_WINDOW = 150
const GOOD_WINDOW = 250

export function useGameLogic() {
  const playerState = ref('idle')
  const ropeAngle = ref(0)
  const currentJumpType = ref('single')
  const beatIndicator = ref(false)

  const score = ref(0)
  const combo = ref(0)
  const maxCombo = ref(0)
  const totalJumps = ref(0)
  const perfectJumps = ref(0)
  const greatJumps = ref(0)
  const goodJumps = ref(0)
  const missJumps = ref(0)

  const jumpCounts = ref({
    single: 0,
    double: 0,
    cross: 0
  })

  const currentRoutineIndex = ref(0)
  const routineStepIndex = ref(0)
  const currentRoutine = computed(() => ROUTINES[currentRoutineIndex.value])
  const routineProgress = computed(() => {
    if (!currentRoutine.value) return 0
    return (routineStepIndex.value / currentRoutine.value.steps.length) * 100
  })

  const showFeedback = ref(false)
  const feedbackText = ref('')
  const feedbackType = ref('good')

  let gameLoopId = null
  let beatLoopId = null
  let animationFrameId = null
  let lastBeatTime = 0
  let isJumping = false
  let isPaused = false
  let ropeAnimationStart = 0
  let ropeAnimationDuration = 0
  let ropeTargetRotations = 0

  const accuracy = computed(() => {
    const total = perfectJumps.value + greatJumps.value + goodJumps.value + missJumps.value
    if (total === 0) return 100
    const weighted = perfectJumps.value * 100 + greatJumps.value * 80 + goodJumps.value * 60
    return Math.round(weighted / total)
  })

  const resetGame = () => {
    playerState.value = 'idle'
    ropeAngle.value = 0
    currentJumpType.value = 'single'
    beatIndicator.value = false

    score.value = 0
    combo.value = 0
    maxCombo.value = 0
    totalJumps.value = 0
    perfectJumps.value = 0
    greatJumps.value = 0
    goodJumps.value = 0
    missJumps.value = 0

    jumpCounts.value = { single: 0, double: 0, cross: 0 }

    currentRoutineIndex.value = 0
    routineStepIndex.value = 0

    showFeedback.value = false
    feedbackText.value = ''
    feedbackType.value = ''

    isJumping = false
    isPaused = false
  }

  const showJumpFeedback = (type, text) => {
    feedbackType.value = type
    feedbackText.value = text
    showFeedback.value = true
    setTimeout(() => {
      showFeedback.value = false
    }, 500)
  }

  const calculateTimingScore = () => {
    const now = Date.now()
    const timeSinceLastBeat = now - lastBeatTime
    const timeToNextBeat = BEAT_INTERVAL - timeSinceLastBeat
    const diff = Math.min(timeSinceLastBeat, timeToNextBeat)

    if (diff <= PERFECT_WINDOW) return { quality: 'perfect', multiplier: 1.5 }
    if (diff <= GREAT_WINDOW) return { quality: 'great', multiplier: 1.2 }
    if (diff <= GOOD_WINDOW) return { quality: 'good', multiplier: 1.0 }
    return { quality: 'miss', multiplier: 0 }
  }

  const checkRoutineMatch = (jumpType) => {
    if (!currentRoutine.value) return false
    const expectedStep = currentRoutine.value.steps[routineStepIndex.value]
    return jumpType === expectedStep
  }

  const advanceRoutine = (success) => {
    if (!currentRoutine.value) return

    if (success) {
      routineStepIndex.value++
      if (routineStepIndex.value >= currentRoutine.value.steps.length) {
        score.value += currentRoutine.value.points
        showJumpFeedback('perfect', `🎉 套路完成! +${currentRoutine.value.points}`)
        routineStepIndex.value = 0
        currentRoutineIndex.value = (currentRoutineIndex.value + 1) % ROUTINES.length
      }
    } else {
      routineStepIndex.value = 0
    }
  }

  const performJump = (type) => {
    if (isJumping || isPaused) return

    const config = JUMP_CONFIG[type]
    if (!config) return

    isJumping = true
    currentJumpType.value = type
    playerState.value = 'jumping'

    const timing = calculateTimingScore()
    const routineMatch = checkRoutineMatch(type)

    totalJumps.value++
    jumpCounts.value[type]++

    if (timing.quality === 'miss') {
      missJumps.value++
      combo.value = 0
      showJumpFeedback('miss', 'MISS!')
      advanceRoutine(false)
    } else {
      if (timing.quality === 'perfect') perfectJumps.value++
      else if (timing.quality === 'great') greatJumps.value++
      else goodJumps.value++

      combo.value++
      if (combo.value > maxCombo.value) maxCombo.value = combo.value

      let points = Math.round(config.points * timing.multiplier)
      
      let comboMultiplier = 1.0
      if (combo.value >= 20) {
        comboMultiplier = 1.3
      } else if (combo.value >= 10) {
        comboMultiplier = 1.2
      } else if (combo.value >= 5) {
        comboMultiplier = 1.1
      }
      points = Math.round(points * comboMultiplier)

      if (routineMatch) {
        points = Math.round(points * 1.5)
        advanceRoutine(true)
      } else if (routineStepIndex.value > 0) {
        advanceRoutine(false)
      }

      score.value += points

      const feedbackMap = {
        perfect: 'PERFECT!',
        great: 'GREAT!',
        good: 'GOOD!'
      }
      showJumpFeedback(timing.quality, `${feedbackMap[timing.quality]} +${points}`)
    }

    ropeAnimationStart = Date.now()
    ropeAnimationDuration = config.duration
    ropeTargetRotations = config.ropeRotations * 360

    animateRope()

    setTimeout(() => {
      playerState.value = 'landing'
      setTimeout(() => {
        playerState.value = 'idle'
        isJumping = false
      }, 100)
    }, config.duration - 100)
  }

  const animateRope = () => {
    if (isPaused) {
      animationFrameId = requestAnimationFrame(animateRope)
      return
    }

    const elapsed = Date.now() - ropeAnimationStart
    const progress = Math.min(elapsed / ropeAnimationDuration, 1)
    
    const easeOutCubic = 1 - Math.pow(1 - progress, 3)
    ropeAngle.value = easeOutCubic * ropeTargetRotations

    if (progress < 1) {
      animationFrameId = requestAnimationFrame(animateRope)
    }
  }

  const startGameLoop = (onBeat) => {
    isPaused = false
    lastBeatTime = Date.now()
    
    beatLoopId = setInterval(() => {
      if (isPaused) return
      lastBeatTime = Date.now()
      if (onBeat) onBeat()
    }, BEAT_INTERVAL)

    gameLoopId = setInterval(() => {
      if (isPaused) return
      if (!isJumping) {
        ropeAngle.value = (ropeAngle.value + 6) % 360
      }
    }, 16)
  }

  const stopGameLoop = () => {
    if (gameLoopId) {
      clearInterval(gameLoopId)
      gameLoopId = null
    }
    if (beatLoopId) {
      clearInterval(beatLoopId)
      beatLoopId = null
    }
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId)
      animationFrameId = null
    }
    isJumping = false
    isPaused = false
  }

  const pauseGameLoop = () => {
    isPaused = true
  }

  const resumeGameLoop = () => {
    isPaused = false
    lastBeatTime = Date.now()
  }

  return {
    playerState,
    ropeAngle,
    currentJumpType,
    beatIndicator,
    score,
    combo,
    maxCombo,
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
  }
}
