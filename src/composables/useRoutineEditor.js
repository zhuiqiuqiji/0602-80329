import { ref, computed } from 'vue'
import { JUMP_TYPES } from './usePhysics.js'

const PRESET_ROUTINES = [
  {
    id: 'beginner',
    name: '入门套路',
    difficulty: 1,
    description: '适合新手的基础套路',
    steps: ['single', 'single', 'single', 'single', 'single'],
    bpm: 100,
    points: 500
  },
  {
    id: 'basic',
    name: '基础组合',
    difficulty: 2,
    description: '单摇双摇混合练习',
    steps: ['single', 'single', 'double', 'single', 'single'],
    bpm: 110,
    points: 800
  },
  {
    id: 'cross-basic',
    name: '交叉入门',
    difficulty: 2,
    description: '学习交叉跳的入门套路',
    steps: ['single', 'cross', 'single', 'cross', 'single'],
    bpm: 100,
    points: 1000
  },
  {
    id: 'side-swing',
    name: '侧摆舞步',
    difficulty: 2,
    description: '练习侧摆跳动作',
    steps: ['single', 'sideSwing', 'single', 'sideSwing', 'single'],
    bpm: 110,
    points: 900
  },
  {
    id: 'turn-around',
    name: '转身挑战',
    difficulty: 3,
    description: '加入转身动作的组合',
    steps: ['single', 'turnAround', 'single', 'turnAround', 'single'],
    bpm: 100,
    points: 1200
  },
  {
    id: 'intermediate',
    name: '进阶套路',
    difficulty: 3,
    description: '综合动作练习',
    steps: ['single', 'double', 'cross', 'double', 'single', 'cross'],
    bpm: 120,
    points: 1500
  },
  {
    id: 'advanced',
    name: '高级组合',
    difficulty: 4,
    description: '高难度动作组合',
    steps: ['double', 'cross', 'sideSwing', 'cross', 'double', 'turnAround', 'cross'],
    bpm: 125,
    points: 2500
  },
  {
    id: 'master',
    name: '大师套路',
    difficulty: 5,
    description: '顶级难度的专业套路',
    steps: ['double', 'doubleCross', 'triple', 'doubleCross', 'double', 'turnAround', 'doubleCross', 'triple'],
    bpm: 130,
    points: 5000
  }
]

export function useRoutineEditor() {
  const routines = ref([...PRESET_ROUTINES])
  const currentRoutine = ref(null)
  const editingRoutine = ref(null)
  const isEditing = ref(false)

  const routineDifficultyLabel = computed(() => {
    if (!currentRoutine.value) return ''
    const levels = ['', '⭐', '⭐⭐', '⭐⭐⭐', '⭐⭐⭐⭐', '⭐⭐⭐⭐⭐']
    return levels[currentRoutine.value.difficulty] || ''
  })

  const createNewRoutine = () => {
    editingRoutine.value = {
      id: 'custom_' + Date.now(),
      name: '我的套路',
      difficulty: 2,
      description: '自定义编排的套路',
      steps: [],
      bpm: 120,
      points: 1000,
      isCustom: true
    }
    isEditing.value = true
  }

  const editRoutine = (routine) => {
    editingRoutine.value = JSON.parse(JSON.stringify(routine))
    editingRoutine.value.isCustom = true
    isEditing.value = true
  }

  const saveRoutine = () => {
    if (!editingRoutine.value) return
    
    const existingIndex = routines.value.findIndex(r => r.id === editingRoutine.value.id)
    if (existingIndex >= 0) {
      routines.value[existingIndex] = { ...editingRoutine.value }
    } else {
      routines.value.push({ ...editingRoutine.value })
    }
    
    isEditing.value = false
    editingRoutine.value = null
  }

  const deleteRoutine = (routineId) => {
    const index = routines.value.findIndex(r => r.id === routineId)
    if (index >= 0 && routines.value[index].isCustom) {
      routines.value.splice(index, 1)
    }
  }

  const addStep = (jumpType) => {
    if (editingRoutine.value && editingRoutine.value.steps.length < 16) {
      editingRoutine.value.steps.push(jumpType)
      recalculateDifficulty()
    }
  }

  const removeStep = (index) => {
    if (editingRoutine.value && index >= 0 && index < editingRoutine.value.steps.length) {
      editingRoutine.value.steps.splice(index, 1)
      recalculateDifficulty()
    }
  }

  const moveStep = (fromIndex, toIndex) => {
    if (!editingRoutine.value) return
    if (fromIndex < 0 || fromIndex >= editingRoutine.value.steps.length) return
    if (toIndex < 0 || toIndex >= editingRoutine.value.steps.length) return
    
    const [removed] = editingRoutine.value.steps.splice(fromIndex, 1)
    editingRoutine.value.steps.splice(toIndex, 0, removed)
  }

  const insertStep = (index, jumpType) => {
    if (editingRoutine.value && editingRoutine.value.steps.length < 16) {
      editingRoutine.value.steps.splice(index, 0, jumpType)
      recalculateDifficulty()
    }
  }

  const recalculateDifficulty = () => {
    if (!editingRoutine.value) return
    const steps = editingRoutine.value.steps
    if (steps.length === 0) {
      editingRoutine.value.difficulty = 1
      return
    }
    
    let totalDifficulty = 0
    steps.forEach(step => {
      const type = JUMP_TYPES[step]
      if (type) {
        totalDifficulty += type.difficulty
      }
    })
    
    const avgDifficulty = totalDifficulty / steps.length
    editingRoutine.value.difficulty = Math.min(5, Math.max(1, Math.round(avgDifficulty)))
  }

  const calculateTotalPoints = (steps) => {
    let total = 0
    steps.forEach(step => {
      const type = JUMP_TYPES[step]
      if (type) {
        total += type.points
      }
    })
    return total
  }

  const setCurrentRoutine = (routine) => {
    currentRoutine.value = routine
  }

  const getNextStep = (currentIndex) => {
    if (!currentRoutine.value) return null
    const nextIndex = (currentIndex + 1) % currentRoutine.value.steps.length
    return currentRoutine.value.steps[nextIndex]
  }

  const validateRoutine = (routine) => {
    if (!routine.name || routine.name.trim() === '') return '请输入套路名称'
    if (!routine.steps || routine.steps.length === 0) return '请至少添加一个动作'
    if (routine.steps.length > 16) return '动作数量不能超过16个'
    if (routine.bpm < 60 || routine.bpm > 200) return 'BPM应在60-200之间'
    return null
  }

  const clearEditing = () => {
    isEditing.value = false
    editingRoutine.value = null
  }

  return {
    routines,
    currentRoutine,
    editingRoutine,
    isEditing,
    routineDifficultyLabel,
    createNewRoutine,
    editRoutine,
    saveRoutine,
    deleteRoutine,
    addStep,
    removeStep,
    moveStep,
    insertStep,
    setCurrentRoutine,
    getNextStep,
    validateRoutine,
    calculateTotalPoints,
    clearEditing,
    PRESET_ROUTINES
  }
}
