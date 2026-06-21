<template>
  <div class="game-scene" :class="scene">
    <div class="scene-background">
      <div v-if="scene === 'outdoor'" class="outdoor-scene">
        <div class="sky"></div>
        <div class="sun"></div>
        <div class="cloud cloud-1"></div>
        <div class="cloud cloud-2"></div>
        <div class="cloud cloud-3"></div>
        <div class="trees">
          <div class="tree tree-1"></div>
          <div class="tree tree-2"></div>
          <div class="tree tree-3"></div>
          <div class="tree tree-4"></div>
        </div>
        <div class="ground">
          <div class="grass-pattern"></div>
        </div>
      </div>
      <div v-else class="gym-scene">
        <div class="gym-wall">
          <div class="gym-mirror">
            <div class="mirror-frame"></div>
          </div>
          <div class="gym-poster poster-1"></div>
          <div class="gym-poster poster-2"></div>
        </div>
        <div class="gym-floor">
          <div class="floor-tile-pattern"></div>
        </div>
      </div>
    </div>

    <div class="beat-indicator" :class="{ active: beatIndicator }">
      <div class="beat-ring"></div>
      <div class="beat-core"></div>
    </div>

    <div class="player-area">
      <svg
        class="jump-rope"
        viewBox="0 0 200 200"
        :style="{ transform: `rotate(${ropeAngle}deg)` }"
      >
        <ellipse
          cx="100"
          cy="100"
          rx="90"
          ry="30"
          fill="none"
          :stroke="jumpType === 'cross' ? '#FF6B6B' : '#4ECDC4'"
          stroke-width="4"
          stroke-linecap="round"
        />
        <circle cx="10" cy="100" r="6" fill="#FFA07A" />
        <circle cx="190" cy="100" r="6" fill="#FFA07A" />
      </svg>

      <div
        class="player"
        :class="{
          jumping: playerState === 'jumping',
          landing: playerState === 'landing',
          'cross-arm': jumpType === 'cross'
        }"
      >
        <div class="shadow"></div>
        <div class="body">
          <div class="head">
            <div class="face">
              <div class="eye left"></div>
              <div class="eye right"></div>
              <div class="mouth"></div>
            </div>
            <div class="hair"></div>
          </div>
          <div class="neck"></div>
          <div class="torso">
            <div class="shirt"></div>
          </div>
          <div class="arms">
            <div class="arm left-arm">
              <div class="upper-arm"></div>
              <div class="lower-arm">
                <div class="hand"></div>
              </div>
            </div>
            <div class="arm right-arm">
              <div class="upper-arm"></div>
              <div class="lower-arm">
                <div class="hand"></div>
              </div>
            </div>
          </div>
          <div class="legs">
            <div class="leg left-leg">
              <div class="thigh"></div>
              <div class="calf">
                <div class="foot"></div>
              </div>
            </div>
            <div class="leg right-leg">
              <div class="thigh"></div>
              <div class="calf">
                <div class="foot"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="ground-mark"></div>
  </div>
</template>

<script setup>
defineProps({
  scene: {
    type: String,
    default: 'outdoor'
  },
  playerState: {
    type: String,
    default: 'idle'
  },
  ropeAngle: {
    type: Number,
    default: 0
  },
  jumpType: {
    type: String,
    default: 'single'
  },
  beatIndicator: {
    type: Boolean,
    default: false
  }
})
</script>

<style scoped>
.game-scene {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.scene-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.outdoor-scene {
  width: 100%;
  height: 100%;
}

.sky {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 60%;
  background: linear-gradient(180deg, #87CEEB 0%, #B0E0E6 50%, #E0F7FA 100%);
}

.sun {
  position: absolute;
  top: 8%;
  right: 12%;
  width: 80px;
  height: 80px;
  background: radial-gradient(circle, #FFD700 0%, #FFA500 100%);
  border-radius: 50%;
  box-shadow: 0 0 60px rgba(255, 215, 0, 0.6);
}

.cloud {
  position: absolute;
  background: white;
  border-radius: 50px;
  opacity: 0.9;
}

.cloud::before,
.cloud::after {
  content: '';
  position: absolute;
  background: white;
  border-radius: 50%;
}

.cloud-1 {
  top: 10%;
  left: 10%;
  width: 100px;
  height: 40px;
  animation: floatCloud 20s ease-in-out infinite;
}

.cloud-1::before {
  top: -20px;
  left: 15px;
  width: 50px;
  height: 50px;
}

.cloud-1::after {
  top: -15px;
  left: 50px;
  width: 40px;
  height: 40px;
}

.cloud-2 {
  top: 18%;
  left: 45%;
  width: 80px;
  height: 35px;
  animation: floatCloud 25s ease-in-out infinite;
  animation-delay: -5s;
}

.cloud-2::before {
  top: -18px;
  left: 10px;
  width: 45px;
  height: 45px;
}

.cloud-2::after {
  top: -12px;
  left: 40px;
  width: 35px;
  height: 35px;
}

.cloud-3 {
  top: 8%;
  left: 70%;
  width: 120px;
  height: 45px;
  animation: floatCloud 30s ease-in-out infinite;
  animation-delay: -10s;
}

.cloud-3::before {
  top: -25px;
  left: 20px;
  width: 60px;
  height: 60px;
}

.cloud-3::after {
  top: -18px;
  left: 65px;
  width: 45px;
  height: 45px;
}

@keyframes floatCloud {
  0%, 100% { transform: translateX(0); }
  50% { transform: translateX(30px); }
}

.trees {
  position: absolute;
  bottom: 35%;
  width: 100%;
  height: 25%;
}

.tree {
  position: absolute;
  bottom: 0;
}

.tree::before {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 15px;
  height: 40px;
  background: linear-gradient(90deg, #8B4513 0%, #A0522D 50%, #8B4513 100%);
  border-radius: 3px;
}

.tree::after {
  content: '';
  position: absolute;
  bottom: 35px;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 35px solid transparent;
  border-right: 35px solid transparent;
  border-bottom: 70px solid #228B22;
  border-radius: 10px;
}

.tree-1 { left: 5%; height: 100px; }
.tree-2 { left: 20%; height: 120px; }
.tree-3 { right: 15%; height: 110px; }
.tree-4 { right: 5%; height: 90px; }

.ground {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 40%;
  background: linear-gradient(180deg, #90EE90 0%, #228B22 100%);
}

.grass-pattern {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: 
    radial-gradient(ellipse 8px 12px at 10% 20%, rgba(34, 139, 34, 0.4) 0%, transparent 70%),
    radial-gradient(ellipse 6px 10px at 25% 60%, rgba(34, 139, 34, 0.3) 0%, transparent 70%),
    radial-gradient(ellipse 10px 14px at 50% 30%, rgba(34, 139, 34, 0.35) 0%, transparent 70%),
    radial-gradient(ellipse 7px 11px at 75% 70%, rgba(34, 139, 34, 0.3) 0%, transparent 70%),
    radial-gradient(ellipse 9px 13px at 90% 40%, rgba(34, 139, 34, 0.4) 0%, transparent 70%);
}

.gym-scene {
  width: 100%;
  height: 100%;
}

.gym-wall {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 65%;
  background: linear-gradient(180deg, #4A5568 0%, #2D3748 100%);
}

.gym-mirror {
  position: absolute;
  top: 15%;
  left: 50%;
  transform: translateX(-50%);
  width: 50%;
  height: 60%;
}

.mirror-frame {
  position: absolute;
  top: -8px;
  left: -8px;
  right: -8px;
  bottom: -8px;
  background: linear-gradient(135deg, #C0C0C0 0%, #808080 50%, #C0C0C0 100%);
  border-radius: 4px;
  box-shadow: inset 0 0 10px rgba(0,0,0,0.5);
}

.gym-mirror::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.3) 50%, rgba(255,255,255,0.1) 100%);
  border-radius: 2px;
}

.gym-poster {
  position: absolute;
  width: 80px;
  height: 100px;
  border-radius: 4px;
  box-shadow: 2px 2px 8px rgba(0,0,0,0.3);
}

.poster-1 {
  top: 20%;
  left: 8%;
  background: linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%);
}

.poster-1::after {
  content: '健身';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-size: 18px;
  font-weight: bold;
}

.poster-2 {
  top: 20%;
  right: 8%;
  background: linear-gradient(135deg, #4ECDC4 0%, #44A08D 100%);
}

.poster-2::after {
  content: '运动';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-size: 18px;
  font-weight: bold;
}

.gym-floor {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 35%;
  background: linear-gradient(180deg, #E2E8F0 0%, #CBD5E0 100%);
}

.floor-tile-pattern {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: 
    linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px),
    linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px);
  background-size: 60px 60px;
}

.beat-indicator {
  position: absolute;
  top: 80px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 60px;
  z-index: 10;
  pointer-events: none;
}

.beat-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100%;
  height: 100%;
  border: 3px solid #FFD700;
  border-radius: 50%;
  transition: all 0.1s ease;
  opacity: 0.6;
}

.beat-core {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 20px;
  height: 20px;
  background: #FF6B6B;
  border-radius: 50%;
  transition: all 0.1s ease;
}

.beat-indicator.active .beat-ring {
  transform: translate(-50%, -50%) scale(1.5);
  opacity: 0;
  border-color: #FF6B6B;
}

.beat-indicator.active .beat-core {
  transform: translate(-50%, -50%) scale(1.3);
  background: #FFD700;
  box-shadow: 0 0 20px rgba(255, 215, 0, 0.8);
}

.player-area {
  position: absolute;
  bottom: 15%;
  left: 50%;
  transform: translateX(-50%);
  width: 200px;
  height: 300px;
}

.jump-rope {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 250px;
  height: 250px;
  z-index: 5;
  pointer-events: none;
  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));
  transition: stroke 0.2s ease;
}

.player {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100px;
  height: 200px;
  z-index: 10;
  transition: bottom 0.15s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.player.jumping {
  bottom: 60px;
}

.player.landing {
  bottom: 10px;
}

.shadow {
  position: absolute;
  bottom: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 15px;
  background: radial-gradient(ellipse, rgba(0,0,0,0.3) 0%, transparent 70%);
  border-radius: 50%;
  transition: all 0.15s ease;
}

.player.jumping .shadow {
  width: 30px;
  height: 8px;
  opacity: 0.2;
}

.body {
  position: relative;
  width: 100%;
  height: 100%;
}

.head {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 50px;
  height: 55px;
  z-index: 3;
}

.hair {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 54px;
  height: 30px;
  background: linear-gradient(180deg, #2C1810 0%, #4A3728 100%);
  border-radius: 27px 27px 5px 5px;
}

.face {
  position: absolute;
  top: 15px;
  left: 50%;
  transform: translateX(-50%);
  width: 45px;
  height: 40px;
  background: linear-gradient(135deg, #FFDAB9 0%, #FFCBA4 100%);
  border-radius: 50%;
}

.eye {
  position: absolute;
  top: 12px;
  width: 6px;
  height: 6px;
  background: #2C1810;
  border-radius: 50%;
}

.eye.left { left: 10px; }
.eye.right { right: 10px; }

.mouth {
  position: absolute;
  bottom: 8px;
  left: 50%;
  transform: translateX(-50%);
  width: 16px;
  height: 8px;
  border-bottom: 3px solid #C0392B;
  border-radius: 0 0 16px 16px;
}

.neck {
  position: absolute;
  top: 52px;
  left: 50%;
  transform: translateX(-50%);
  width: 18px;
  height: 15px;
  background: linear-gradient(135deg, #FFCBA4 0%, #E8B896 100%);
  z-index: 2;
}

.torso {
  position: absolute;
  top: 65px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 60px;
  z-index: 1;
}

.shirt {
  width: 100%;
  height: 100%;
  background: linear-gradient(180deg, #3498DB 0%, #2980B9 100%);
  border-radius: 10px 10px 5px 5px;
  box-shadow: inset 0 -5px 10px rgba(0,0,0,0.1);
}

.arms {
  position: absolute;
  top: 68px;
  left: 0;
  width: 100%;
  height: 50px;
}

.arm {
  position: absolute;
  top: 0;
  width: 16px;
  transform-origin: top center;
  transition: transform 0.2s ease;
}

.left-arm {
  left: 12px;
  transform: rotate(-20deg);
}

.right-arm {
  right: 12px;
  transform: rotate(20deg);
}

.player.cross-arm .left-arm {
  transform: rotate(40deg) translateX(25px);
  z-index: 5;
}

.player.cross-arm .right-arm {
  transform: rotate(-40deg) translateX(-25px);
  z-index: 4;
}

.upper-arm {
  width: 16px;
  height: 28px;
  background: linear-gradient(90deg, #FFCBA4 0%, #E8B896 100%);
  border-radius: 8px;
}

.lower-arm {
  position: relative;
  width: 14px;
  height: 25px;
  margin: 0 auto;
  background: linear-gradient(90deg, #FFCBA4 0%, #E8B896 100%);
  border-radius: 7px;
  transform-origin: top center;
  transform: rotate(0deg);
}

.hand {
  position: absolute;
  bottom: -4px;
  left: 50%;
  transform: translateX(-50%);
  width: 12px;
  height: 12px;
  background: #FFCBA4;
  border-radius: 50%;
}

.legs {
  position: absolute;
  top: 120px;
  left: 50%;
  transform: translateX(-50%);
  width: 50px;
  height: 75px;
}

.leg {
  position: absolute;
  top: 0;
  width: 20px;
  transform-origin: top center;
  transition: transform 0.15s ease;
}

.left-leg {
  left: 2px;
}

.right-leg {
  right: 2px;
}

.player.jumping .left-leg {
  transform: rotate(-10deg);
}

.player.jumping .right-leg {
  transform: rotate(10deg);
}

.thigh {
  width: 20px;
  height: 32px;
  background: linear-gradient(180deg, #2C3E50 0%, #34495E 100%);
  border-radius: 8px;
}

.calf {
  position: relative;
  width: 16px;
  height: 30px;
  margin: 0 auto;
  background: linear-gradient(90deg, #FFCBA4 0%, #E8B896 100%);
  border-radius: 6px;
}

.foot {
  position: absolute;
  bottom: -3px;
  left: 50%;
  transform: translateX(-50%);
  width: 22px;
  height: 10px;
  background: linear-gradient(180deg, #E74C3C 0%, #C0392B 100%);
  border-radius: 5px 5px 8px 8px;
}

.ground-mark {
  position: absolute;
  bottom: 12%;
  left: 50%;
  transform: translateX(-50%);
  width: 150px;
  height: 8px;
  background: radial-gradient(ellipse, rgba(255,255,255,0.3) 0%, transparent 70%);
  border-radius: 50%;
}
</style>
