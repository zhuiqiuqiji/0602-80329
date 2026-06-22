import { ref, computed } from 'vue'
import { JUMP_TYPES } from './usePhysics.js'

const COACH_LEVELS = {
  beginner: {
    id: 'beginner',
    name: '初级教练',
    avatar: '👩‍🏫',
    personality: '耐心温和',
    description: '适合完全新手，从基础动作开始教学'
  },
  intermediate: {
    id: 'intermediate',
    name: '中级教练',
    avatar: '🧑‍🏫',
    personality: '认真负责',
    description: '适合有基础的学员，学习进阶动作'
  },
  advanced: {
    id: 'advanced',
    name: '高级教练',
    avatar: '👨‍🏫',
    personality: '严格专业',
    description: '适合进阶选手，专攻高难度动作'
  },
  champion: {
    id: 'champion',
    name: '世界冠军',
    avatar: '🏆',
    personality: '追求完美',
    description: '冠军级教练，挑战极限动作'
  }
}

const TEACHING_STEPS = {
  single: [
    { step: 1, instruction: '准备姿势：双脚并拢，双手握住绳柄', tip: '保持身体直立，放松肩膀' },
    { step: 2, instruction: '摆动绳子：用手腕带动绳子做圆周运动', tip: '手臂不要张太开，贴近身体' },
    { step: 3, instruction: '小跳练习：跟着节奏轻轻跳起', tip: '用脚尖着地，膝盖微弯' },
    { step: 4, instruction: '完整动作：绳子过脚时跳起', tip: '节奏要稳，不要着急' }
  ],
  double: [
    { step: 1, instruction: '先练习单摇，确保基础扎实', tip: '单摇连续50个不失误' },
    { step: 2, instruction: '练习爆发力跳：跳得更高一些', tip: '用小腿发力，不是大腿' },
    { step: 3, instruction: '加快摇绳速度：手腕快速转动', tip: '想象手腕画小圈' },
    { step: 4, instruction: '尝试双摇：一次跳跃绳子绕两圈', tip: '跳起时稍收腹，帮助收腿' }
  ],
  cross: [
    { step: 1, instruction: '先练习单摇，找到节奏', tip: '稳定节奏是基础' },
    { step: 2, instruction: '练习手臂交叉：跳过时双手在身前交叉', tip: '交叉时手肘不要下垂' },
    { step: 3, instruction: '慢动作练习：分解动作慢慢做', tip: '可以先不拿绳子练习' },
    { step: 4, instruction: '完整交叉跳：节奏中加入交叉', tip: '交叉时机很重要，绳子过头顶时交叉' }
  ],
  sideSwing: [
    { step: 1, instruction: '练习单侧摆绳：绳子从身体侧面摆过', tip: '身体保持正直' },
    { step: 2, instruction: '左右交替：左右各摆一次', tip: '用手腕控制方向' },
    { step: 3, instruction: '配合跳跃：侧摆后立即跳起', tip: '动作要连贯' }
  ],
  turnAround: [
    { step: 1, instruction: '先练习原地转身跳', tip: '保持平衡很重要' },
    { step: 2, instruction: '练习半转身：跳一下转90度', tip: '用腰腹发力控制旋转' },
    { step: 3, instruction: '完整转身：一次跳跃转180度', tip: '视线固定一点帮助保持平衡' }
  ],
  triple: [
    { step: 1, instruction: '确保双摇已经非常熟练', tip: '连续双摇30个以上' },
    { step: 2, instruction: '练习高跳双摇：跳得更高', tip: '爆发力是关键' },
    { step: 3, instruction: '加快摇速：手腕极速转动', tip: '手指也要配合发力' },
    { step: 4, instruction: '挑战三摇：一次跳跃三圈绳', tip: '收腿+收腹+快摇' }
  ]
}

export function useAICoach() {
  const coachLevel = ref('beginner')
  const isCoaching = ref(false)
  const currentLesson = ref(null)
  const currentStepIndex = ref(0)
  const coachMessage = ref('')
  const showTip = ref(false)
  const studentStats = ref({
    totalJumps: 0,
    perfectCount: 0,
    missCount: 0,
    averageAccuracy: 0,
    masteredMoves: ['single']
  })

  const currentCoach = computed(() => COACH_LEVELS[coachLevel.value])
  const currentStep = computed(() => {
    if (!currentLesson.value) return null
    const steps = TEACHING_STEPS[currentLesson.value]
    if (!steps) return null
    return steps[currentStepIndex.value]
  })
  const isLessonComplete = computed(() => {
    if (!currentLesson.value) return false
    const steps = TEACHING_STEPS[currentLesson.value]
    if (!steps) return false
    return currentStepIndex.value >= steps.length
  })

  const encouragementPhrases = {
    beginner: [
      '做得很好！继续保持~',
      '慢慢来，不着急',
      '你已经很棒了！',
      '再试一次，你可以的',
      '基础打牢了才能进阶哦'
    ],
    intermediate: [
      '不错，继续加油！',
      '有进步，保持这个状态',
      '动作再标准一点就更好了',
      '集中注意力',
      '节奏很稳'
    ],
    advanced: [
      '还不够，继续！',
      '标准还可以更高',
      '专注，不要松懈',
      '这个动作还需要练习',
      '专业选手的要求会更严格'
    ],
    champion: [
      '还差得远呢！',
      '这就是你的极限？',
      '冠军不会轻易满足',
      '再来，直到完美',
      '每一个动作都要精益求精'
    ]
  }

  const startLesson = (moveType) => {
    if (!TEACHING_STEPS[moveType]) return false
    
    currentLesson.value = moveType
    currentStepIndex.value = 0
    isCoaching.value = true
    showTip.value = false
    
    const type = JUMP_TYPES[moveType]
    const coach = currentCoach.value
    coachMessage.value = `${coach.avatar} 你好！今天我们来学习${type.name}。准备好了吗？`
    
    return true
  }

  const nextStep = () => {
    if (!currentLesson.value) return
    const steps = TEACHING_STEPS[currentLesson.value]
    if (!steps) return
    
    if (currentStepIndex.value < steps.length - 1) {
      currentStepIndex.value++
      showTip.value = false
      const step = steps[currentStepIndex.value]
      coachMessage.value = `第${step.step}步：${step.instruction}`
    } else {
      const type = JUMP_TYPES[currentLesson.value]
      coachMessage.value = `🎉 恭喜你完成了${type.name}的学习！现在去实战中练习吧！`
      if (!studentStats.value.masteredMoves.includes(currentLesson.value)) {
        studentStats.value.masteredMoves.push(currentLesson.value)
      }
    }
  }

  const prevStep = () => {
    if (currentStepIndex.value > 0) {
      currentStepIndex.value--
      showTip.value = false
      const steps = TEACHING_STEPS[currentLesson.value]
      const step = steps[currentStepIndex.value]
      coachMessage.value = `第${step.step}步：${step.instruction}`
    }
  }

  const toggleTip = () => {
    showTip.value = !showTip.value
    if (showTip.value && currentStep.value) {
      coachMessage.value = `💡 小提示：${currentStep.value.tip}`
    } else if (currentStep.value) {
      coachMessage.value = `第${currentStep.value.step}步：${currentStep.value.instruction}`
    }
  }

  const giveFeedback = (performance) => {
    const phrases = encouragementPhrases[coachLevel.value]
    const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)]
    
    if (performance === 'perfect') {
      coachMessage.value = `🌟 太棒了！${randomPhrase}`
      studentStats.value.perfectCount++
    } else if (performance === 'good') {
      coachMessage.value = `👍 ${randomPhrase}`
    } else if (performance === 'miss') {
      studentStats.value.missCount++
      if (coachLevel.value === 'beginner') {
        coachMessage.value = '没关系，失误是学习的一部分，再来一次！'
      } else {
        coachMessage.value = '集中注意力，不要失误！'
      }
    }
    
    studentStats.value.totalJumps++
  }

  const endLesson = () => {
    isCoaching.value = false
    currentLesson.value = null
    currentStepIndex.value = 0
    showTip.value = false
    coachMessage.value = ''
  }

  const setCoachLevel = (level) => {
    if (COACH_LEVELS[level]) {
      coachLevel.value = level
    }
  }

  const analyzePerformance = (jumpHistory) => {
    if (!jumpHistory || jumpHistory.length === 0) return null
    
    const perfectCount = jumpHistory.filter(j => j.quality === 'perfect').length
    const goodCount = jumpHistory.filter(j => j.quality === 'good').length
    const missCount = jumpHistory.filter(j => j.quality === 'miss').length
    const total = jumpHistory.length
    
    const accuracy = total > 0 ? Math.round((perfectCount * 100 + goodCount * 70) / total) : 0
    
    const analysis = {
      totalJumps: total,
      perfectCount,
      goodCount,
      missCount,
      accuracy,
      suggestions: []
    }
    
    if (missCount > total * 0.3) {
      analysis.suggestions.push('失误较多，建议降低难度，先练好基础动作')
    }
    
    if (accuracy < 60) {
      analysis.suggestions.push('准确率偏低，注意节奏感，可以先跟着节拍器练习')
    }
    
    if (perfectCount > total * 0.5) {
      analysis.suggestions.push('表现不错！可以尝试更难的动作了')
    }
    
    if (analysis.suggestions.length === 0) {
      analysis.suggestions.push('继续保持，你做得很好！')
    }
    
    return analysis
  }

  return {
    coachLevel,
    currentCoach,
    isCoaching,
    currentLesson,
    currentStep,
    currentStepIndex,
    coachMessage,
    showTip,
    studentStats,
    isLessonComplete,
    COACH_LEVELS,
    TEACHING_STEPS,
    startLesson,
    nextStep,
    prevStep,
    toggleTip,
    giveFeedback,
    endLesson,
    setCoachLevel,
    analyzePerformance
  }
}
