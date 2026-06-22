import { ref, computed } from 'vue'

export const JUMP_TYPES = {
  single: {
    id: 'single',
    name: '单摇',
    icon: '⭕',
    points: 100,
    ropeRotations: 1,
    jumpHeight: 1,
    duration: 300,
    difficulty: 1,
    energyCost: 5,
    description: '最基础的跳绳动作'
  },
  double: {
    id: 'double',
    name: '双摇',
    icon: '⏩',
    points: 250,
    ropeRotations: 2,
    jumpHeight: 1.5,
    duration: 450,
    difficulty: 3,
    energyCost: 15,
    description: '跳起一次，绳子绕两圈'
  },
  triple: {
    id: 'triple',
    name: '三摇',
    icon: '⏭️',
    points: 500,
    ropeRotations: 3,
    jumpHeight: 2,
    duration: 600,
    difficulty: 5,
    energyCost: 30,
    description: '高难度动作，跳起三次绕绳'
  },
  cross: {
    id: 'cross',
    name: '交叉',
    icon: '❌',
    points: 200,
    ropeRotations: 1,
    jumpHeight: 1,
    duration: 350,
    difficulty: 2,
    energyCost: 8,
    crossTiming: true,
    description: '手臂交叉跳绳'
  },
  sideSwing: {
    id: 'sideSwing',
    name: '侧摆',
    icon: '↔️',
    points: 150,
    ropeRotations: 1,
    jumpHeight: 0.8,
    duration: 300,
    difficulty: 2,
    energyCost: 6,
    sideSwing: true,
    description: '绳子从身体侧面摆过'
  },
  turnAround: {
    id: 'turnAround',
    name: '转身',
    icon: '🔄',
    points: 300,
    ropeRotations: 1,
    jumpHeight: 1.2,
    duration: 400,
    difficulty: 3,
    energyCost: 12,
    turnAround: true,
    description: '跳起时转身180度'
  },
  doubleCross: {
    id: 'doubleCross',
    name: '双交叉',
    icon: '🔀',
    points: 450,
    ropeRotations: 2,
    jumpHeight: 1.8,
    duration: 550,
    difficulty: 5,
    energyCost: 25,
    crossTiming: true,
    description: '双摇交叉，高难度组合'
  }
}

export function usePhysics() {
  const ropeSpeed = ref(1)
  const playerHeight = ref(170)
  const ropeLength = ref(280)
  const gravity = ref(9.8)
  const jumpPower = ref(1)
  const energy = ref(100)
  const maxEnergy = ref(100)
  const isTripped = ref(false)
  const tripReason = ref('')

  const ropeFrequency = computed(() => {
    return 2 + ropeSpeed.value * 1.5
  })

  const jumpVelocity = computed(() => {
    return Math.sqrt(2 * gravity.value * 0.3 * jumpPower.value)
  })

  const canJump = computed(() => {
    return energy.value > 10 && !isTripped.value
  })

  const adjustRopeSpeed = (delta) => {
    ropeSpeed.value = Math.max(0.5, Math.min(3, ropeSpeed.value + delta))
  }

  const consumeEnergy = (amount) => {
    energy.value = Math.max(0, energy.value - amount)
    if (energy.value <= 0) {
      return false
    }
    return true
  }

  const recoverEnergy = (amount) => {
    energy.value = Math.min(maxEnergy.value, energy.value + amount)
  }

  const checkTrip = (jumpType, timingOffset) => {
    const type = JUMP_TYPES[jumpType]
    if (!type) return false

    if (timingOffset > 200) {
      triggerTrip('timing')
      return true
    }

    if (type.crossTiming && timingOffset > 100) {
      triggerTrip('cross')
      return true
    }

    if (type.ropeRotations >= 2 && jumpPower.value < type.jumpHeight * 0.7) {
      triggerTrip('height')
      return true
    }

    if (energy.value < type.energyCost * 0.5) {
      triggerTrip('fatigue')
      return true
    }

    return false
  }

  const triggerTrip = (reason) => {
    isTripped.value = true
    tripReason.value = reason
    
    const reasons = {
      timing: '节奏不对！',
      cross: '交叉时机不对！',
      height: '跳得不够高！',
      fatigue: '体力不支！'
    }
    
    tripReason.value = reasons[reason] || '绊绳了！'
    
    setTimeout(() => {
      isTripped.value = false
      tripReason.value = ''
    }, 1500)
  }

  const calculatePerfectWindow = (difficulty) => {
    const baseWindow = 120
    return baseWindow - difficulty * 15
  }

  const calculateJumpDuration = (jumpType) => {
    const type = JUMP_TYPES[jumpType]
    if (!type) return 300
    return type.duration / ropeSpeed.value
  }

  const resetPhysics = () => {
    ropeSpeed.value = 1
    energy.value = 100
    maxEnergy.value = 100
    isTripped.value = false
    tripReason.value = ''
    jumpPower.value = 1
  }

  return {
    ropeSpeed,
    playerHeight,
    ropeLength,
    gravity,
    jumpPower,
    energy,
    maxEnergy,
    isTripped,
    tripReason,
    ropeFrequency,
    jumpVelocity,
    canJump,
    JUMP_TYPES,
    adjustRopeSpeed,
    consumeEnergy,
    recoverEnergy,
    checkTrip,
    triggerTrip,
    calculatePerfectWindow,
    calculateJumpDuration,
    resetPhysics
  }
}
