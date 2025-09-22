import React, { useEffect, useRef } from 'react'

const App = () => {
  const gameRef = useRef(null)
  const phaserGameRef = useRef(null)

  useEffect(() => {
    // Phaser scene functions
    function preload() {
      // Load talking.mp3 with proper key and format specification
      console.log('Loading talking.mp3...');
      
      // Load with explicit format for better compatibility
      this.load.audio('talking', ['talking.mp3']);
      
      // Load siren.mp3 for emergency button
      console.log('Loading siren.mp3...');
      this.load.audio('siren', ['siren.mp3']);
      
      // Alternative: try with full URL
      // this.load.audio('talking', 'http://localhost:5174/talking.mp3');
      // this.load.audio('siren', 'http://localhost:5174/siren.mp3');
    }

    function create() {
      // Store scene reference for animations
      const scene = this;
      
      // Debug audio after scene creation
      console.log('Scene created. Checking sounds...');
      console.log('Total sounds loaded:', this.sound.sounds.length);
      if (this.sound.get('talking')) {
        console.log('✅ talking sound is available!');
      } else {
        console.log('❌ talking sound NOT available!');
        console.log('Available sound keys:', this.sound.sounds.map(s => s.key));
      }
      
      if (this.sound.get('siren')) {
        console.log('✅ siren sound is available!');
      } else {
        console.log('❌ siren sound NOT available!');
      }
      
      // Enhanced Background - Government office with atmospheric lighting
      this.add.rectangle(400, 300, 800, 600, 0x1a1a1a) // Dark room background
      
      // Enhanced back wall with detailed wood paneling
      const backWall = this.add.rectangle(400, 200, 800, 300, 0x3d2914)
      backWall.setStrokeStyle(2, 0x2a1a0a)
      
      // Wood grain pattern (simplified for performance)
      for (let i = 0; i < 10; i++) {
        const x = 80 + i * 64
        this.add.rectangle(x, 200, 1, 300, 0x2a1a0a)
        // Add occasional wood knots
        if (i % 3 === 0) {
          this.add.circle(x, 180 + Math.random() * 200, 2, 0x1a0a0a)
        }
      }
      
      // Enhanced Officer Achievement Badge Wall System
      console.log('🏅 Setting up Officer Achievement Badge Wall...');
      
      // Badge wall frame - mounted on the right side of the back wall
      const badgeWallFrame = this.add.rectangle(600, 250, 120, 80, 0x2a1a0a)
      badgeWallFrame.setStrokeStyle(3, 0x1a0a00)
      
      // Badge wall backing (felt-like surface)
      const badgeWallBacking = this.add.rectangle(600, 250, 110, 70, 0x1a4a1a)
      badgeWallBacking.setStrokeStyle(2, 0x0f2f0f)
      
      // Badge wall title plaque
      const badgeTitlePlaque = this.add.rectangle(600, 215, 100, 15, 0x8B7355)
      badgeTitlePlaque.setStrokeStyle(1, 0x5a4a35)
      
      const badgeWallTitle = this.add.text(600, 215, 'OFFICER ACHIEVEMENTS', {
        fontSize: '7px',
        fill: '#ffffff',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      
      // Achievement badge system variables
      let officerStats = {
        mimicsDetected: 0,
        humansProcessed: 0,
        emergenciesHandled: 0,
        perfectShifts: 0,
        interrogationsCompleted: 0
      }
      
      // Perfect shift tracking
      let currentShiftCorrectActions = 0
      let currentShiftMistakes = 0
      const PERFECT_SHIFT_THRESHOLD = 3 // Need 3 correct actions with no mistakes
      
      // Achievement definitions
      const achievements = [
        {
          id: 'first_mimic',
          title: 'FIRST CATCH',
          description: 'Detected your first mimic',
          condition: () => officerStats.mimicsDetected >= 1,
          color: 0xFFD700, // Gold
          position: { x: 580, y: 240 },
          earned: false
        },
        {
          id: 'mimic_hunter',
          title: 'MIMIC HUNTER',
          description: 'Detected 5 mimics',
          condition: () => officerStats.mimicsDetected >= 5,
          color: 0xFF4500, // Orange-red
          position: { x: 600, y: 240 },
          earned: false
        },
        {
          id: 'human_processor',
          title: 'PEOPLE PERSON',
          description: 'Processed 10 humans safely',
          condition: () => officerStats.humansProcessed >= 10,
          color: 0x32CD32, // Lime green
          position: { x: 620, y: 240 },
          earned: false
        },
        {
          id: 'emergency_responder',
          title: 'QUICK RESPONSE',
          description: 'Used emergency button',
          condition: () => officerStats.emergenciesHandled >= 1,
          color: 0xFF0000, // Red
          position: { x: 580, y: 260 },
          earned: false
        },
        {
          id: 'interrogator',
          title: 'INTERROGATOR',
          description: 'Completed 5 interrogations',
          condition: () => officerStats.interrogationsCompleted >= 5,
          color: 0x4169E1, // Royal blue
          position: { x: 600, y: 260 },
          earned: false
        },
        {
          id: 'perfect_officer',
          title: 'PERFECT OFFICER',
          description: 'No mistakes in 3 visitors',
          condition: () => officerStats.perfectShifts >= 1,
          color: 0x9400D3, // Purple
          position: { x: 620, y: 260 },
          earned: false
        }
      ]
      
      // Store badge visual elements
      const badgeElements = []
      
      // Create badge display function
      const createBadgeDisplay = (achievement) => {
        // Badge base (circular)
        const badgeBase = this.add.circle(achievement.position.x, achievement.position.y, 8, 0x2c2c2c)
        badgeBase.setStrokeStyle(1, 0x1a1a1a)
        badgeBase.setVisible(false) // Hidden until earned
        
        // Badge inner circle
        const badgeInner = this.add.circle(achievement.position.x, achievement.position.y, 6, achievement.color)
        badgeInner.setStrokeStyle(1, 0x000000)
        badgeInner.setVisible(false) // Hidden until earned
        
        // Badge center symbol
        let badgeSymbol
        if (achievement.id === 'first_mimic' || achievement.id === 'mimic_hunter') {
          badgeSymbol = this.add.text(achievement.position.x, achievement.position.y, '👹', {
            fontSize: '8px'
          }).setOrigin(0.5)
        } else if (achievement.id === 'human_processor') {
          badgeSymbol = this.add.text(achievement.position.x, achievement.position.y, '👤', {
            fontSize: '8px'
          }).setOrigin(0.5)
        } else if (achievement.id === 'emergency_responder') {
          badgeSymbol = this.add.text(achievement.position.x, achievement.position.y, '🚨', {
            fontSize: '8px'
          }).setOrigin(0.5)
        } else if (achievement.id === 'interrogator') {
          badgeSymbol = this.add.text(achievement.position.x, achievement.position.y, '❓', {
            fontSize: '8px'
          }).setOrigin(0.5)
        } else if (achievement.id === 'perfect_officer') {
          badgeSymbol = this.add.text(achievement.position.x, achievement.position.y, '⭐', {
            fontSize: '8px'
          }).setOrigin(0.5)
        }
        badgeSymbol.setVisible(false) // Hidden until earned
        
        // Store badge elements
        const badgeData = {
          achievement: achievement,
          base: badgeBase,
          inner: badgeInner,
          symbol: badgeSymbol
        }
        
        badgeElements.push(badgeData)
        
        // Make badge interactive when earned
        const makeBadgeInteractive = () => {
          badgeBase.setInteractive()
          badgeBase.on('pointerover', () => {
            // Show achievement details on hover
            showBadgeTooltip(achievement)
          })
          
          badgeBase.on('pointerout', () => {
            // Hide tooltip
            hideBadgeTooltip()
          })
        }
        
        return { badgeData, makeBadgeInteractive }
      }
      
      // Create all badge displays
      achievements.forEach(achievement => {
        const { badgeData, makeBadgeInteractive } = createBadgeDisplay(achievement)
        achievement.badgeElements = badgeData
        achievement.makeInteractive = makeBadgeInteractive
      })
      
      // Badge tooltip system
      let currentTooltip = null
      
      const showBadgeTooltip = (achievement) => {
        // Remove existing tooltip
        if (currentTooltip) {
          hideBadgeTooltip()
        }
        
        // Create tooltip background
        const tooltipBg = this.add.rectangle(achievement.position.x, achievement.position.y - 25, 120, 30, 0x000000)
        tooltipBg.setAlpha(0.9)
        tooltipBg.setStrokeStyle(1, 0x666666)
        tooltipBg.setDepth(250)
        
        // Create tooltip text
        const tooltipTitle = this.add.text(achievement.position.x, achievement.position.y - 30, achievement.title, {
          fontSize: '6px',
          fill: '#ffff00',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(251)
        
        const tooltipDesc = this.add.text(achievement.position.x, achievement.position.y - 20, achievement.description, {
          fontSize: '5px',
          fill: '#ffffff',
          fontFamily: 'Arial'
        }).setOrigin(0.5).setDepth(251)
        
        // Store tooltip elements
        currentTooltip = {
          bg: tooltipBg,
          title: tooltipTitle,
          desc: tooltipDesc
        }
        
        // Animate tooltip appearance
        tooltipBg.setScale(0.5)
        tooltipTitle.setAlpha(0)
        tooltipDesc.setAlpha(0)
        
        this.tweens.add({
          targets: tooltipBg,
          scaleX: 1,
          scaleY: 1,
          duration: 200,
          ease: 'Back.easeOut'
        })
        
        this.tweens.add({
          targets: [tooltipTitle, tooltipDesc],
          alpha: 1,
          duration: 300,
          delay: 100
        })
      }
      
      const hideBadgeTooltip = () => {
        if (currentTooltip) {
          currentTooltip.bg.destroy()
          currentTooltip.title.destroy()
          currentTooltip.desc.destroy()
          currentTooltip = null
        }
      }
      
      // Function to award achievement
      const awardAchievement = (achievementId) => {
        const achievement = achievements.find(a => a.id === achievementId)
        if (!achievement || achievement.earned) return
        
        achievement.earned = true
        
        // Show badge with animation
        achievement.badgeElements.base.setVisible(true)
        achievement.badgeElements.inner.setVisible(true)
        achievement.badgeElements.symbol.setVisible(true)
        
        // Make badge interactive
        achievement.makeInteractive()
        
        // Celebration animation
        achievement.badgeElements.base.setScale(0)
        achievement.badgeElements.inner.setScale(0)
        achievement.badgeElements.symbol.setScale(0)
        
        this.tweens.add({
          targets: [achievement.badgeElements.base, achievement.badgeElements.inner, achievement.badgeElements.symbol],
          scaleX: 1.5,
          scaleY: 1.5,
          duration: 400,
          ease: 'Back.easeOut',
          onComplete: () => {
            this.tweens.add({
              targets: [achievement.badgeElements.base, achievement.badgeElements.inner, achievement.badgeElements.symbol],
              scaleX: 1,
              scaleY: 1,
              duration: 200,
              ease: 'Power2.out'
            })
          }
        })
        
        // Show achievement notification
        const notificationBg = this.add.rectangle(400, 100, 300, 50, 0x000000)
        notificationBg.setAlpha(0.9)
        notificationBg.setStrokeStyle(2, 0xFFD700)
        notificationBg.setDepth(300)
        
        const notificationText = this.add.text(400, 90, 'ACHIEVEMENT UNLOCKED!', {
          fontSize: '10px',
          fill: '#FFD700',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(301)
        
        const achievementNameText = this.add.text(400, 105, achievement.title, {
          fontSize: '8px',
          fill: '#ffffff',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(301)
        
        const achievementDescText = this.add.text(400, 115, achievement.description, {
          fontSize: '6px',
          fill: '#cccccc',
          fontFamily: 'Arial'
        }).setOrigin(0.5).setDepth(301)
        
        // Animate notification
        notificationBg.setScale(0.5)
        notificationText.setAlpha(0)
        achievementNameText.setAlpha(0)
        achievementDescText.setAlpha(0)
        
        this.tweens.add({
          targets: notificationBg,
          scaleX: 1,
          scaleY: 1,
          duration: 300,
          ease: 'Back.easeOut'
        })
        
        this.tweens.add({
          targets: [notificationText, achievementNameText, achievementDescText],
          alpha: 1,
          duration: 400,
          delay: 200
        })
        
        // Remove notification after delay
        this.time.delayedCall(3000, () => {
          this.tweens.add({
            targets: [notificationBg, notificationText, achievementNameText, achievementDescText],
            alpha: 0,
            duration: 500,
            onComplete: () => {
              notificationBg.destroy()
              notificationText.destroy()
              achievementNameText.destroy()
              achievementDescText.destroy()
            }
          })
        })
        
        console.log(`🏅 Achievement earned: ${achievement.title}!`)
      }
      
      // Function to check and award achievements
      const checkAchievements = () => {
        achievements.forEach(achievement => {
          if (!achievement.earned && achievement.condition()) {
            awardAchievement(achievement.id)
          }
        })
      }
      
      // Function to update officer stats (will be called from various game events)
      const updateOfficerStats = (statType, increment = 1) => {
        if (officerStats.hasOwnProperty(statType)) {
          officerStats[statType] += increment
          console.log(`📊 Updated ${statType}: ${officerStats[statType]}`)
          checkAchievements()
        }
      }
      
      // Enhanced floor with government office tiles
      this.add.rectangle(400, 500, 800, 200, 0x2c2c2c)
      // Floor tiles (simplified pattern)
      for (let x = 0; x < 800; x += 50) {
        for (let y = 400; y < 600; y += 50) {
          const tile = this.add.rectangle(x + 25, y + 25, 48, 48, 0x262626)
          tile.setStrokeStyle(1, 0x1a1a1a)
          tile.setAlpha(0.8)
        }
      }
      
      // Enhanced window with realistic government office design
      const windowShadow = this.add.rectangle(402, 152, 315, 115, 0x000000)
      windowShadow.setAlpha(0.3)
      
      const windowFrame = this.add.rectangle(400, 150, 320, 110, 0x2d4a73)
      windowFrame.setStrokeStyle(4, 0x1a2a4a)
      
      // Window sill and architectural details
      const windowSill = this.add.rectangle(400, 205, 330, 8, 0x5a4a35)
      windowSill.setStrokeStyle(1, 0x4a3a25)
      
      const windowGlass = this.add.rectangle(400, 150, 300, 100, 0x4a6fa5)
      windowGlass.setAlpha(0.7)
      
      // Enhanced window grid with realistic mullions
      const verticalMullion = this.add.rectangle(400, 150, 3, 100, 0x2d4a73)
      const horizontalMullion = this.add.rectangle(400, 150, 300, 3, 0x2d4a73)
      
      // Corner reinforcements
      this.add.rectangle(250, 100, 6, 6, 0x1a2a4a)
      this.add.rectangle(550, 100, 6, 6, 0x1a2a4a)
      this.add.rectangle(250, 200, 6, 6, 0x1a2a4a)
      this.add.rectangle(550, 200, 6, 6, 0x1a2a4a)
      
      // Professional window reflections
      const primaryReflection = this.add.rectangle(320, 120, 80, 40, 0x8fb8e8)
      primaryReflection.setAlpha(0.4)
      
      const secondaryReflection = this.add.rectangle(480, 130, 50, 25, 0xaaccff)
      secondaryReflection.setAlpha(0.3)
      
      // Environmental reflections (clouds/sky)
      const cloudReflection1 = this.add.ellipse(350, 140, 30, 15, 0xffffff)
      cloudReflection1.setAlpha(0.2)
      const cloudReflection2 = this.add.ellipse(450, 160, 25, 12, 0xffffff)
      cloudReflection2.setAlpha(0.15)
      
      // Clouds in the sky (visible day and night)
      const cloud1 = this.add.ellipse(320, 125, 35, 18, 0xffffff)
      cloud1.setAlpha(0.8)
      const cloud1Part2 = this.add.ellipse(310, 125, 25, 12, 0xffffff)
      cloud1Part2.setAlpha(0.8)
      const cloud1Part3 = this.add.ellipse(330, 125, 20, 10, 0xffffff)
      cloud1Part3.setAlpha(0.8)
      
      const cloud2 = this.add.ellipse(480, 115, 30, 15, 0xffffff)
      cloud2.setAlpha(0.7)
      const cloud2Part2 = this.add.ellipse(470, 115, 20, 10, 0xffffff)
      cloud2Part2.setAlpha(0.7)
      
      const cloud3 = this.add.ellipse(380, 165, 25, 12, 0xffffff)
      cloud3.setAlpha(0.6)
      const cloud3Part2 = this.add.ellipse(390, 165, 18, 8, 0xffffff)
      cloud3Part2.setAlpha(0.6)
      
      // Store all cloud elements for easy management
      const dayTimeClouds = [cloud1, cloud1Part2, cloud1Part3, cloud2, cloud2Part2, cloud3, cloud3Part2]
      
      // Sun and Moon in the window
      const sun = this.add.circle(470, 130, 15, 0xFFD700)
      sun.setStrokeStyle(2, 0xFFA500)
      sun.setVisible(true) // Start visible (daytime)
      
      // Sun rays
      const sunRays = []
      for (let i = 0; i < 8; i++) {
        const angle = (i * 45) * Math.PI / 180
        const startX = 470 + Math.cos(angle) * 20 // Start a bit further from sun's edge
        const startY = 130 + Math.sin(angle) * 20
        const endX = 470 + Math.cos(angle) * 32 // Longer rays
        const endY = 130 + Math.sin(angle) * 32
        const ray = this.add.line(startX, startY, 0, 0, endX - startX, endY - startY, 0xFFD700, 1)
        ray.setLineWidth(2.5)
        ray.setVisible(true)
        sunRays.push(ray)
      }
      
      const moon = this.add.circle(330, 130, 12, 0xF5F5DC)
      moon.setStrokeStyle(2, 0xE6E6FA)
      moon.setVisible(false) // Start hidden
      
      // Moon craters for detail
      const crater1 = this.add.circle(335, 125, 2, 0xD3D3D3)
      crater1.setVisible(false)
      const crater2 = this.add.circle(325, 135, 1.5, 0xD3D3D3)
      crater2.setVisible(false)
      const crater3 = this.add.circle(332, 132, 1, 0xD3D3D3)
      crater3.setVisible(false)
      
      // Stars (only visible at night)
      const stars = []
      for (let i = 0; i < 6; i++) {
        const starX = 280 + Math.random() * 240 // Random position in window
        const starY = 110 + Math.random() * 60
        const star = this.add.circle(starX, starY, 1, 0xFFFFFF)
        star.setVisible(false)
        stars.push(star)
      }
      
      // Window blinds/curtains (partially visible)
      const leftBlind = this.add.rectangle(280, 150, 15, 100, 0x6a5a45)
      leftBlind.setAlpha(0.6)
      const rightBlind = this.add.rectangle(520, 150, 15, 100, 0x6a5a45)
      rightBlind.setAlpha(0.6)
      
      // Blind slats detail
      for (let i = 0; i < 8; i++) {
        const slat1 = this.add.rectangle(280, 115 + i * 12, 15, 2, 0x5a4a35)
        slat1.setAlpha(0.8)
        const slat2 = this.add.rectangle(520, 115 + i * 12, 15, 2, 0x5a4a35)
        slat2.setAlpha(0.8)
      }
      
      // Enhanced ceiling light
      const ceiling = this.add.rectangle(400, 60, 800, 40, 0x1a1a1a)
      ceiling.setStrokeStyle(2, 0x2a2a2a)
      
      const lightFixture = this.add.rectangle(400, 80, 120, 25, 0x8B7355)
      lightFixture.setStrokeStyle(2, 0x5a4a35)
      
      const lightPanel = this.add.rectangle(400, 70, 100, 15, 0xFFFFCC)
      lightPanel.setAlpha(0.9)
      
      // Wall Clock
      const clockShadow = this.add.circle(150, 150, 32, 0x000000)
      clockShadow.setAlpha(0.3)
      
      const clockFrame = this.add.circle(150, 150, 30, 0x8B7355)
      clockFrame.setStrokeStyle(3, 0x5a4a35)
      
      const clockFace = this.add.circle(150, 150, 25, 0xf5f5dc)
      clockFace.setStrokeStyle(2, 0x333333)
      
      // Clock numbers
      for (let i = 1; i <= 12; i++) {
        const angle = (i * 30 - 90) * Math.PI / 180
        const x = 150 + Math.cos(angle) * 18
        const y = 150 + Math.sin(angle) * 18
        this.add.text(x, y, i.toString(), {
          fontSize: '8px',
          fill: '#000000',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0.5)
      }
      
      // Clock hands (will be updated by time system)
      const hourHand = this.add.line(150, 150, 0, 0, 0, -10, 0x000000, 1)
      hourHand.setLineWidth(3)
      
      const minuteHand = this.add.line(150, 150, 0, 0, 0, -15, 0x000000, 1)
      minuteHand.setLineWidth(2)
      
      const clockCenter = this.add.circle(150, 150, 2, 0x000000)
      
      // Time system variables
      let currentHour = 13 // Start at 1 PM (13:00)
      let timeUpdateTimer
      
      // Window color based on time
      const updateWindowColor = (hour) => {
        let color
        if (hour >= 6 && hour < 12) {
          // Morning (6 AM - 12 PM) - Light blue
          color = 0x87CEEB
        } else if (hour >= 12 && hour < 18) {
          // Afternoon (12 PM - 6 PM) - Blue
          color = 0x4a6fa5
        } else if (hour >= 18 && hour < 21) {
          // Evening (6 PM - 9 PM) - Orange/purple
          color = 0x8B4B9B
        } else {
          // Night (9 PM - 6 AM) - Dark blue
          color = 0x2F2F4F
        }
        
        // Update window glass color
        windowGlass.setFillStyle(color)
        
        // Update celestial objects and cloud appearance based on time
        if (hour >= 6 && hour < 19) {
          // Daytime - show sun and bright clouds
          
          // Smooth sun fade in
          if (!sun.visible) {
            sun.setVisible(true)
            sunRays.forEach(ray => ray.setVisible(true))
          }
          
          // Animate sun to full opacity
          scene.tweens.add({
            targets: [sun, ...sunRays],
            alpha: 1,
            duration: 2000,
            ease: 'Power2.out'
          })
          
          // Smooth moon fade out
          if (moon.visible) {
            scene.tweens.add({
              targets: [moon, crater1, crater2, crater3],
              alpha: 0,
              duration: 2000,
              ease: 'Power2.out',
              onComplete: () => {
                moon.setVisible(false)
                crater1.setVisible(false)
                crater2.setVisible(false)
                crater3.setVisible(false)
              }
            })
          }
          
          // Fade out stars
          scene.tweens.add({
            targets: stars,
            alpha: 0,
            duration: 1500,
            ease: 'Power2.out',
            onComplete: () => {
              stars.forEach(star => star.setVisible(false))
            }
          })
          
          // Bright daytime clouds transition
          dayTimeClouds.forEach(cloud => {
            cloud.setVisible(true)
            scene.tweens.add({
              targets: cloud,
              alpha: 0.8,
              duration: 1500,
              ease: 'Power2.out',
              onStart: () => {
                cloud.setFillStyle(0xffffff)
              }
            })
          })
          
          primaryReflection.setVisible(true)
          secondaryReflection.setVisible(true)
          cloudReflection1.setVisible(true)
          cloudReflection2.setVisible(true)
        } else {
          // Nighttime - show moon, stars, and dimmer clouds
          
          // Smooth sun fade out
          if (sun.visible) {
            scene.tweens.add({
              targets: [sun, ...sunRays],
              alpha: 0,
              duration: 2000,
              ease: 'Power2.out',
              onComplete: () => {
                sun.setVisible(false)
                sunRays.forEach(ray => ray.setVisible(false))
              }
            })
          }
          
          // Smooth moon fade in
          if (!moon.visible) {
            moon.setVisible(true)
            crater1.setVisible(true)
            crater2.setVisible(true)
            crater3.setVisible(true)
            // Start with 0 alpha for fade in effect
            moon.setAlpha(0)
            crater1.setAlpha(0)
            crater2.setAlpha(0)
            crater3.setAlpha(0)
          }
          
          // Animate moon to full opacity
          scene.tweens.add({
            targets: [moon, crater1, crater2, crater3],
            alpha: 1,
            duration: 2000,
            ease: 'Power2.out'
          })
          
          // Fade in stars with staggered timing for twinkling effect
          stars.forEach((star, index) => {
            star.setVisible(true)
            star.setAlpha(0)
            scene.tweens.add({
              targets: star,
              alpha: 1,
              duration: 1000,
              delay: index * 200, // Stagger star appearance
              ease: 'Power2.out'
            })
          })
          
          // Darker nighttime clouds transition
          dayTimeClouds.forEach(cloud => {
            cloud.setVisible(true)
            scene.tweens.add({
              targets: cloud,
              alpha: 0.4,
              duration: 1500,
              ease: 'Power2.out',
              onStart: () => {
                cloud.setFillStyle(0x888888) // Darker gray clouds at night
              }
            })
          })
          
          primaryReflection.setVisible(false)
          secondaryReflection.setVisible(false)
          cloudReflection1.setVisible(false)
          cloudReflection2.setVisible(false)
        }
      }
      
      // Update clock hands
      const updateClockHands = (hour) => {
        // Convert 24-hour to 12-hour format for display
        const displayHour = hour > 12 ? hour - 12 : hour
        
        // Hour hand angle (30 degrees per hour)
        const hourAngle = (displayHour * 30 - 90) * Math.PI / 180
        const hourX = Math.cos(hourAngle) * 10
        const hourY = Math.sin(hourAngle) * 10
        
        // Minute hand always points to 12 (0 minutes)
        const minuteAngle = -90 * Math.PI / 180
        const minuteX = Math.cos(minuteAngle) * 15
        const minuteY = Math.sin(minuteAngle) * 15
        
        // Update hand positions
        hourHand.setTo(0, 0, hourX, hourY)
        minuteHand.setTo(0, 0, minuteX, minuteY)
      }
      
      // Start time progression (changes every 3 seconds)
      const startTimeProgression = () => {
        updateWindowColor(currentHour)
        updateClockHands(currentHour)
        
        timeUpdateTimer = this.time.addEvent({
          delay: 3000, // 3 seconds
          callback: () => {
            currentHour++
            if (currentHour > 24) currentHour = 1 // Reset after 24 hours
            
            console.log(`🕐 Time progressed to ${currentHour}:00`)
            updateWindowColor(currentHour)
            updateClockHands(currentHour)
          },
          loop: true
        })
      }
      
      // Start the time system after a short delay
      this.time.delayedCall(1000, () => {
        console.log('🕐 Starting time progression system...')
        startTimeProgression()
      })
      
      // Enhanced government desk (simplified for stability)
      const deskShadow = this.add.rectangle(400, 455, 710, 110, 0x000000)
      deskShadow.setAlpha(0.3)
      
      const desk = this.add.rectangle(400, 450, 700, 100, 0x654321)
      desk.setStrokeStyle(4, 0x4a2c17)
      
      // Desk surface details
      this.add.rectangle(400, 440, 680, 5, 0x4a2c17) // Top edge
      this.add.rectangle(400, 480, 680, 5, 0x4a2c17) // Bottom edge
      this.add.rectangle(400, 460, 680, 3, 0x5a3a1a) // Middle detail
      
      // 6-drawer cabinet system below desk (single row layout)
      // Left side cabinet (3 drawers) - leaving space for chair in center
      const leftCabinetFrame = this.add.rectangle(200, 530, 180, 50, 0x4a2c17)
      leftCabinetFrame.setStrokeStyle(3, 0x3d2914)
      
      const rightCabinetFrame = this.add.rectangle(600, 530, 180, 50, 0x4a2c17)
      rightCabinetFrame.setStrokeStyle(3, 0x3d2914)
      
      // Cabinet shadows
      const leftCabinetShadow = this.add.rectangle(202, 532, 180, 50, 0x000000)
      leftCabinetShadow.setAlpha(0.3)
      leftCabinetShadow.setDepth(-1)
      
      const rightCabinetShadow = this.add.rectangle(602, 532, 180, 50, 0x000000)
      rightCabinetShadow.setAlpha(0.3)
      rightCabinetShadow.setDepth(-1)
      
      // Left cabinet drawers (single row: FORMS, DOCS, FILES)
      const formsDrawer = this.add.rectangle(140, 530, 50, 40, 0x5a3a1a)
      formsDrawer.setStrokeStyle(2, 0x4a2c17)
      const formsHandle = this.add.rectangle(155, 530, 8, 4, 0x8a6a3a)
      const formsLabel = this.add.text(140, 510, 'FORMS', {
        fontSize: '6px',
        fill: '#ffffff',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      
      const docsDrawer = this.add.rectangle(200, 530, 50, 40, 0x5a3a1a)
      docsDrawer.setStrokeStyle(2, 0x4a2c17)
      const docsHandle = this.add.rectangle(215, 530, 8, 4, 0x8a6a3a)
      const docsLabel = this.add.text(200, 510, 'DOCS', {
        fontSize: '6px',
        fill: '#ffffff',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      
      const filesDrawer = this.add.rectangle(260, 530, 50, 40, 0x5a3a1a)
      filesDrawer.setStrokeStyle(2, 0x4a2c17)
      const filesHandle = this.add.rectangle(275, 530, 8, 4, 0x8a6a3a)
      const filesLabel = this.add.text(260, 510, 'FILES', {
        fontSize: '6px',
        fill: '#ffffff',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      
      // Right cabinet drawers (single row: RECORDS, PERMITS, MISC)
      const recordsDrawer = this.add.rectangle(540, 530, 50, 40, 0x5a3a1a)
      recordsDrawer.setStrokeStyle(2, 0x4a2c17)
      const recordsHandle = this.add.rectangle(555, 530, 8, 4, 0x8a6a3a)
      const recordsLabel = this.add.text(540, 510, 'RECORDS', {
        fontSize: '5px',
        fill: '#ffffff',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      
      const permitsDrawer = this.add.rectangle(600, 530, 50, 40, 0x5a3a1a)
      permitsDrawer.setStrokeStyle(2, 0x4a2c17)
      const permitsHandle = this.add.rectangle(615, 530, 8, 4, 0x8a6a3a)
      const permitsLabel = this.add.text(600, 510, 'PERMITS', {
        fontSize: '5px',
        fill: '#ffffff',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      
      const miscDrawer = this.add.rectangle(660, 530, 50, 40, 0x5a3a1a)
      miscDrawer.setStrokeStyle(2, 0x4a2c17)
      const miscHandle = this.add.rectangle(675, 530, 8, 4, 0x8a6a3a)
      const miscLabel = this.add.text(660, 510, 'MISC', {
        fontSize: '6px',
        fill: '#ffffff',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      
      // Drawer state tracking
      let drawersOpen = {
        forms: false,
        docs: false, 
        files: false,
        records: false,
        permits: false,
        misc: false
      }
      
      // Store original positions for animation
      const originalPositions = {
        forms: { x: 140, y: 530 },
        docs: { x: 200, y: 530 },
        files: { x: 260, y: 530 },
        records: { x: 540, y: 530 },
        permits: { x: 600, y: 530 },
        misc: { x: 660, y: 530 }
      }
      
      // Make drawers interactive with sliding animation and paper management
      const setupDrawerInteraction = (drawer, handle, drawerKey, originalX, originalY) => {
        drawer.setInteractive()
        drawer.on('pointerdown', () => {
          enableAudio()
          
          if (!drawersOpen[drawerKey]) {
            // Open drawer - slide out 8 pixels
            drawersOpen[drawerKey] = true
            this.tweens.add({
              targets: [drawer, handle],
              x: originalX + 8,
              duration: 300,
              ease: 'Power2.out'
            })
            
            // Show paper from this drawer
            const paperData = paperElements[drawerKey]
            if (paperData && !paperData.onDesk) {
              paperData.onDesk = true
              
              // Show all paper elements at drawer position first
              paperData.paper.setVisible(true)
              paperData.title.setVisible(true)
              paperData.subtitle.setVisible(true)
              paperData.lines.forEach(line => line.setVisible(true))
              
              // Calculate desk position based on drawer
              let deskX = 300 // Default center
              if (drawerKey === 'forms') deskX = 250
              else if (drawerKey === 'files') deskX = 350
              else if (drawerKey === 'records') deskX = 450
              else if (drawerKey === 'permits') deskX = 500
              else if (drawerKey === 'misc') deskX = 550
              
              // Animate paper sliding from drawer to desk
              this.tweens.add({
                targets: [paperData.paper, paperData.title, paperData.subtitle, ...paperData.lines],
                x: deskX,
                y: paperData.paper.y - 110, // Move up to desk level
                alpha: 1,
                duration: 800,
                ease: 'Power2.out',
                delay: 200,
                onUpdate: () => {
                  paperData.title.setPosition(paperData.paper.x, paperData.paper.y - 15)
                  paperData.subtitle.setPosition(paperData.paper.x, paperData.paper.y - 5)
                  for (let i = 0; i < paperData.lines.length; i++) {
                    paperData.lines[i].setPosition(paperData.paper.x, paperData.paper.y + 5 + i * 3)
                  }
                }
              })
            }
            
            // Set automatic close timer for drawer (3 seconds)
            this.time.delayedCall(3000, () => {
              if (drawersOpen[drawerKey]) {
                console.log(`🕐 Auto-closing ${drawerKey} drawer after 3 seconds...`)
                
                // Automatically close the drawer
                drawersOpen[drawerKey] = false
                this.tweens.add({
                  targets: [drawer, handle],
                  x: originalX,
                  duration: 300,
                  ease: 'Power2.out'
                })
                
                // Note: Paper stays on desk when drawer auto-closes
                // Paper only disappears when manually dragged back to drawer
              }
            })
            
          } else {
            // Close drawer - slide back in
            drawersOpen[drawerKey] = false
            this.tweens.add({
              targets: [drawer, handle],
              x: originalX,
              duration: 300,
              ease: 'Power2.out'
            })
            
            // Note: Paper stays on desk when drawer closes
            // Paper only disappears when manually dragged back to drawer
          }
        })
      }
      
      // Setup interactions for all drawers
      setupDrawerInteraction(formsDrawer, formsHandle, 'forms', 140, 530)
      setupDrawerInteraction(docsDrawer, docsHandle, 'docs', 200, 530)
      setupDrawerInteraction(filesDrawer, filesHandle, 'files', 260, 530)
      setupDrawerInteraction(recordsDrawer, recordsHandle, 'records', 540, 530)
      setupDrawerInteraction(permitsDrawer, permitsHandle, 'permits', 600, 530)
      setupDrawerInteraction(miscDrawer, miscHandle, 'misc', 660, 530)
      
      // Enhanced vintage government desk lamp
      const lampBaseShadow = this.add.ellipse(150, 425, 35, 8, 0x000000)
      lampBaseShadow.setAlpha(0.4)
      
      const lampBase = this.add.rectangle(150, 420, 35, 18, 0x2c2c2c)
      lampBase.setStrokeStyle(2, 0x1a1a1a)
      
      // Lamp base details
      this.add.rectangle(150, 415, 30, 8, 0x3a3a3a)
      this.add.circle(150, 420, 3, 0x4a4a4a) // Base button
      
      const lampArm = this.add.rectangle(160, 400, 4, 40, 0x2c2c2c)
      lampArm.setStrokeStyle(1, 0x1a1a1a)
      
      // Lamp joint
      this.add.circle(160, 380, 4, 0x3a3a3a)
      
      const lampShade = this.add.rectangle(175, 385, 45, 25, 0x1a4a1a)
      lampShade.setStrokeStyle(2, 0x0f2f0f)
      
      // Lamp shade interior
      this.add.rectangle(175, 388, 40, 15, 0x2a5a2a)
      
      // Enhanced light beam with realistic spread
      const lightCone = this.add.graphics()
      lightCone.fillGradientStyle(0xFFFFCC, 0xFFFFCC, 0x000000, 0x000000, 0.4, 0.0)
      lightCone.fillTriangle(175, 395, 150, 450, 300, 450)
      lightCone.setAlpha(0.2)
      
      // Enhanced retro government computer terminal
      const computerShadow = this.add.rectangle(185, 435, 85, 45, 0x000000)
      computerShadow.setAlpha(0.3)
      
      const computerBase = this.add.rectangle(180, 430, 80, 40, 0x2c2c2c)
      computerBase.setStrokeStyle(3, 0x1a1a1a)
      
      // Computer base details
      this.add.rectangle(180, 420, 70, 8, 0x3a3a3a) // Top vent
      this.add.rectangle(180, 445, 75, 3, 0x1a1a1a) // Base line
      
      // Power LED
      this.add.circle(200, 415, 2, 0x00ff00)
      
      const monitorStand = this.add.rectangle(180, 450, 20, 15, 0x2c2c2c)
      monitorStand.setStrokeStyle(2, 0x1a1a1a)
      
      const monitor = this.add.rectangle(180, 395, 105, 75, 0x1a1a1a)
      monitor.setStrokeStyle(4, 0x333333)
      
      // Monitor bezel
      const monitorBezel = this.add.rectangle(180, 395, 95, 65, 0x2a2a2a)
      monitorBezel.setStrokeStyle(2, 0x1a1a1a)
      
      const screen = this.add.rectangle(180, 395, 85, 55, 0x003300)
      screen.setStrokeStyle(1, 0x001100)
      
      // Screen reflection effect
      const screenReflection = this.add.rectangle(165, 380, 30, 20, 0x004400)
      screenReflection.setAlpha(0.3)
      
      // Enhanced computer screen terminal interface
      this.add.text(180, 365, 'MIMIC BUREAU', {
        fontSize: '9px',
        fill: '#00ff00',
        fontFamily: 'monospace',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      
      this.add.text(180, 378, 'DATABASE v2.1', {
        fontSize: '7px',
        fill: '#00aa00',
        fontFamily: 'monospace'
      }).setOrigin(0.5)
      
      this.add.text(180, 390, 'READY', {
        fontSize: '7px',
        fill: '#00ff00',
        fontFamily: 'monospace'
      }).setOrigin(0.5)
      
      this.add.text(180, 403, '> _', {
        fontSize: '7px',
        fill: '#00ff00',
        fontFamily: 'monospace'
      }).setOrigin(0.5)
      
      // Blinking cursor effect
      const cursor = this.add.text(185, 403, '█', {
        fontSize: '7px',
        fill: '#00ff00',
        fontFamily: 'monospace'
      }).setOrigin(0.5)
      
      this.tweens.add({
        targets: cursor,
        alpha: 0,
        duration: 500,
        repeat: -1,
        yoyo: true
      })
      
      // Keyboard
      this.add.rectangle(180, 460, 90, 25, 0x2c2c2c)
      // Keys
      for (let i = 0; i < 10; i++) {
        this.add.rectangle(140 + i * 8, 460, 6, 6, 0x404040)
      }
      
      // Interrogation paper (initially hidden - will appear from DOCS drawer when opened)
      let interrogationPaper = this.add.rectangle(200, 530, 40, 60, 0xf5f5dc) // Start at drawer position
      interrogationPaper.setStrokeStyle(2, 0x000000)
      interrogationPaper.setVisible(false) // Hidden initially
      interrogationPaper.setAlpha(0) // Start transparent for fade-in animation
      
      let paperTitle = this.add.text(200, 515, 'SECURITY', {
        fontSize: '6px',
        fill: '#000000',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      paperTitle.setVisible(false) // Hidden initially
      paperTitle.setAlpha(0)
      
      let paperSubtitle = this.add.text(200, 525, 'QUESTIONS', {
        fontSize: '6px',
        fill: '#000000',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      paperSubtitle.setVisible(false) // Hidden initially
      paperSubtitle.setAlpha(0)
      
      let paperLines = []
      for (let i = 0; i < 5; i++) {
        let line = this.add.rectangle(200, 535 + i * 3, 30, 1, 0x000000) // Start at drawer position
        line.setVisible(false) // Hidden initially
        line.setAlpha(0)
        paperLines.push(line)
      }
      
      // Paper state tracking
      let paperInDrawer = true // Paper is conceptually "in" the drawer
      let paperPulledOut = false
      // Note: paperOnDesk is now tracked as paperElements.docs.onDesk
      
      // Tips and Tricks paper (FORMS drawer)
      let tipsPaper = this.add.rectangle(140, 530, 40, 60, 0xffe4b5) // Light orange paper
      tipsPaper.setStrokeStyle(2, 0x000000)
      tipsPaper.setVisible(false)
      tipsPaper.setAlpha(0)
      
      let tipsTitle = this.add.text(140, 515, 'TIPS &', {
        fontSize: '6px',
        fill: '#8B4513',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      tipsTitle.setVisible(false)
      tipsTitle.setAlpha(0)
      
      let tipsSubtitle = this.add.text(140, 525, 'TRICKS', {
        fontSize: '6px',
        fill: '#8B4513',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      tipsSubtitle.setVisible(false)
      tipsSubtitle.setAlpha(0)
      
      let tipsLines = []
      for (let i = 0; i < 5; i++) {
        let line = this.add.rectangle(140, 535 + i * 3, 30, 1, 0x8B4513)
        line.setVisible(false)
        line.setAlpha(0)
        tipsLines.push(line)
      }
      
      // Case Files paper (FILES drawer)
      let casesPaper = this.add.rectangle(260, 530, 40, 60, 0xe6f3ff) // Light blue paper
      casesPaper.setStrokeStyle(2, 0x000000)
      casesPaper.setVisible(false)
      casesPaper.setAlpha(0)
      
      let casesTitle = this.add.text(260, 515, 'CASE', {
        fontSize: '6px',
        fill: '#1e3a8a',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      casesTitle.setVisible(false)
      casesTitle.setAlpha(0)
      
      let casesSubtitle = this.add.text(260, 525, 'FILES', {
        fontSize: '6px',
        fill: '#1e3a8a',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      casesSubtitle.setVisible(false)
      casesSubtitle.setAlpha(0)
      
      let casesLines = []
      for (let i = 0; i < 5; i++) {
        let line = this.add.rectangle(260, 535 + i * 3, 30, 1, 0x1e3a8a)
        line.setVisible(false)
        line.setAlpha(0)
        casesLines.push(line)
      }
      
      // Criminal Records paper (RECORDS drawer)
      let recordsPaper = this.add.rectangle(540, 530, 40, 60, 0xfde68a) // Light yellow paper
      recordsPaper.setStrokeStyle(2, 0x000000)
      recordsPaper.setVisible(false)
      recordsPaper.setAlpha(0)
      
      let recordsTitle = this.add.text(540, 515, 'CRIMINAL', {
        fontSize: '5px',
        fill: '#92400e',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      recordsTitle.setVisible(false)
      recordsTitle.setAlpha(0)
      
      let recordsSubtitle = this.add.text(540, 525, 'RECORDS', {
        fontSize: '6px',
        fill: '#92400e',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      recordsSubtitle.setVisible(false)
      recordsSubtitle.setAlpha(0)
      
      let recordsLines = []
      for (let i = 0; i < 5; i++) {
        let line = this.add.rectangle(540, 535 + i * 3, 30, 1, 0x92400e)
        line.setVisible(false)
        line.setAlpha(0)
        recordsLines.push(line)
      }
      
      // ID Permits paper (PERMITS drawer)
      let permitsPaper = this.add.rectangle(600, 530, 40, 60, 0xdcfce7) // Light green paper
      permitsPaper.setStrokeStyle(2, 0x000000)
      permitsPaper.setVisible(false)
      permitsPaper.setAlpha(0)
      
      let permitsTitle = this.add.text(600, 515, 'ID', {
        fontSize: '6px',
        fill: '#166534',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      permitsTitle.setVisible(false)
      permitsTitle.setAlpha(0)
      
      let permitsSubtitle = this.add.text(600, 525, 'PERMITS', {
        fontSize: '6px',
        fill: '#166534',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      permitsSubtitle.setVisible(false)
      permitsSubtitle.setAlpha(0)
      
      let permitsLines = []
      for (let i = 0; i < 5; i++) {
        let line = this.add.rectangle(600, 535 + i * 3, 30, 1, 0x166534)
        line.setVisible(false)
        line.setAlpha(0)
        permitsLines.push(line)
      }
      
      // Emergency Protocols paper (MISC drawer)
      let miscPaper = this.add.rectangle(660, 530, 40, 60, 0xfce7f3) // Light pink paper
      miscPaper.setStrokeStyle(2, 0x000000)
      miscPaper.setVisible(false)
      miscPaper.setAlpha(0)
      
      let miscTitle = this.add.text(660, 515, 'EMERGENCY', {
        fontSize: '5px',
        fill: '#9d174d',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      miscTitle.setVisible(false)
      miscTitle.setAlpha(0)
      
      let miscSubtitle = this.add.text(660, 525, 'PROTOCOLS', {
        fontSize: '5px',
        fill: '#9d174d',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      miscSubtitle.setVisible(false)
      miscSubtitle.setAlpha(0)
      
      let miscLines = []
      for (let i = 0; i < 5; i++) {
        let line = this.add.rectangle(660, 535 + i * 3, 30, 1, 0x9d174d)
        line.setVisible(false)
        line.setAlpha(0)
        miscLines.push(line)
      }
      
      // Store all paper elements for easy management
      const paperElements = {
        forms: { paper: tipsPaper, title: tipsTitle, subtitle: tipsSubtitle, lines: tipsLines, onDesk: false },
        docs: { paper: interrogationPaper, title: paperTitle, subtitle: paperSubtitle, lines: paperLines, onDesk: false },
        files: { paper: casesPaper, title: casesTitle, subtitle: casesSubtitle, lines: casesLines, onDesk: false },
        records: { paper: recordsPaper, title: recordsTitle, subtitle: recordsSubtitle, lines: recordsLines, onDesk: false },
        permits: { paper: permitsPaper, title: permitsTitle, subtitle: permitsSubtitle, lines: permitsLines, onDesk: false },
        misc: { paper: miscPaper, title: miscTitle, subtitle: miscSubtitle, lines: miscLines, onDesk: false }
      }
      
      // Enhanced emergency button with protective cover system - properly positioned
      let emergencyCoverOpen = false;
      let coverAnimating = false; // Prevent multiple animations
      let lastCoverClickTime = 0; // Debounce rapid clicks
      const COVER_CLICK_DELAY = 500; // Minimum delay between clicks (milliseconds)
      
      // Store original positions for absolute positioning
      const COVER_CLOSED_Y = 420; // Original Y position when closed
      const COVER_OPEN_Y = 385;   // Y position when open (35 pixels up)
      
      // Calculate text positions relative to cover
      const COVER_LABEL_OFFSET = -5;  // coverLabel is 5 pixels above cover center
      const COVER_SUBLABEL_OFFSET = 5; // coverSubLabel is 5 pixels below cover center
      const COVER_WINDOW_OFFSET = -5;  // coverWindow is 5 pixels above cover center
      
      // Emergency button base and mount - positioned at far right of desk
      const emergencyMount = this.add.rectangle(630, 420, 35, 35, 0x333333)
      emergencyMount.setStrokeStyle(2, 0x1a1a1a)
      
      // The actual emergency button (hidden under cover initially) - centered in mount
      const alarmButton = this.add.circle(630, 420, 12, 0xff0000)
      alarmButton.setStrokeStyle(2, 0x800000)
      alarmButton.setVisible(false) // Hidden by cover initially
      
      const alarmSymbol = this.add.text(630, 420, '!', {
        fontSize: '10px',
        fill: '#ffffff',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      alarmSymbol.setVisible(false) // Hidden by cover initially
      
      // Protective cover (starts closed) - properly sized
      const emergencyCover = this.add.rectangle(630, 420, 32, 32, 0x666666)
      emergencyCover.setStrokeStyle(2, 0x444444)
      
      // Cover hinge detail - positioned correctly
      this.add.rectangle(612, 420, 4, 25, 0x444444)
      
      // Cover window/label - better positioned
      const coverWindow = this.add.rectangle(630, 415, 22, 10, 0x000000)
      coverWindow.setAlpha(0.7)
      
      const coverLabel = this.add.text(630, 415, 'EMERGENCY', {
        fontSize: '4px',
        fill: '#ff0000',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      
      const coverSubLabel = this.add.text(630, 425, 'LIFT COVER', {
        fontSize: '4px',
        fill: '#ffff00',
        fontFamily: 'Arial'
      }).setOrigin(0.5)
      
      this.add.text(630, 450, 'EMERGENCY', {
        fontSize: '6px',
        fill: '#ff0000',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      
      // Make interrogation paper interactive and draggable (only when visible and pulled out)
      let paperDragStartTime = 0;
      let paperDragStartX = 0;
      let paperDragStartY = 0;
      let paperHasSignificantDrag = false;
      
      interrogationPaper.setInteractive({ draggable: true });
      
      interrogationPaper.on('pointerdown', (pointer) => {
        // Only allow interaction when paper is visible on desk
        if (!paperElements.docs.onDesk) return;
        
        enableAudio();
        paperHasSignificantDrag = false;
        paperDragStartTime = Date.now();
        paperDragStartX = pointer.x;
        paperDragStartY = pointer.y;
      });
      
      interrogationPaper.on('pointerup', () => {
        // Only allow interaction when paper is on desk
        if (!paperElements.docs.onDesk) return;
        
        // Only open interrogation menu if it was a short click without significant dragging
        if (!paperHasSignificantDrag && visitorAtDesk) {
          createInterrogationUI();
        }
      });
      
      interrogationPaper.on('dragstart', () => {
        if (!paperElements.docs.onDesk) return;
        console.log('📝 Started dragging interrogation paper');
      });
      
      interrogationPaper.on('drag', (pointer, dragX, dragY) => {
        // Only allow dragging when paper is on desk
        if (!paperElements.docs.onDesk) return;
        
        // Calculate drag distance and time
        const dragDistance = Math.sqrt(
          Math.pow(pointer.x - paperDragStartX, 2) + Math.pow(pointer.y - paperDragStartY, 2)
        );
        const dragTime = Date.now() - paperDragStartTime;
        
        // Consider it significant drag if moved > 20 pixels OR dragged > 300ms
        if (dragDistance > 20 || dragTime > 300) {
          paperHasSignificantDrag = true;
        }
        
        // Move all paper elements together when dragging
        interrogationPaper.setPosition(dragX, dragY);
        paperTitle.setPosition(dragX, dragY - 15);
        paperSubtitle.setPosition(dragX, dragY - 5);
        for (let i = 0; i < paperLines.length; i++) {
          paperLines[i].setPosition(dragX, dragY + 5 + i * 3);
        }
      });
      
      interrogationPaper.on('dragend', () => {
        // Only process dragend when paper is on desk
        if (!paperElements.docs.onDesk) return;
        
        console.log('📝 Stopped dragging interrogation paper');
        
        // Check if paper is dragged near DOCS drawer to hide it
        const docsDrawerX = 200;
        const docsDrawerY = 530;
        const returnDistance = 80;
        
        const distanceToDocsDrawer = Math.sqrt(
          Math.pow(interrogationPaper.x - docsDrawerX, 2) + 
          Math.pow(interrogationPaper.y - docsDrawerY, 2)
        );
        
        if (distanceToDocsDrawer < returnDistance) {
          // Slide paper back to drawer when returned
          console.log('📋 Returning interrogation paper to DOCS drawer');
          
          paperInDrawer = true;
          paperPulledOut = false;
          paperElements.docs.onDesk = false;
          
          // Animate paper sliding back to drawer position
          this.tweens.add({
            targets: [interrogationPaper, paperTitle, paperSubtitle, ...paperLines],
            x: 200, // Slide back to drawer position
            y: 530, // Move to drawer level
            alpha: 0, // Fade out during movement
            duration: 500, // Smooth return animation
            ease: 'Power2.out',
            onUpdate: () => {
              paperTitle.setPosition(interrogationPaper.x, interrogationPaper.y - 15);
              paperSubtitle.setPosition(interrogationPaper.x, interrogationPaper.y - 5);
              for (let i = 0; i < paperLines.length; i++) {
                paperLines[i].setPosition(interrogationPaper.x, interrogationPaper.y + 5 + i * 3);
              }
            },
            onComplete: () => {
              // Hide all paper elements
              interrogationPaper.setVisible(false);
              paperTitle.setVisible(false);
              paperSubtitle.setVisible(false);
              paperLines.forEach(line => line.setVisible(false));
              
              // Reset positions to drawer for next time
              interrogationPaper.setPosition(200, 530);
              paperTitle.setPosition(200, 515);
              paperSubtitle.setPosition(200, 525);
              for (let i = 0; i < paperLines.length; i++) {
                paperLines[i].setPosition(200, 535 + i * 3);
              }
            }
          });
          
          return;
        }
        
        // Normal bounds checking for desk area
        const x = Math.max(200, Math.min(600, interrogationPaper.x));
        const y = Math.max(380, Math.min(480, interrogationPaper.y));
        
        if (x !== interrogationPaper.x || y !== interrogationPaper.y) {
          // Animate back to valid position if dragged outside desk
          this.tweens.add({
            targets: interrogationPaper,
            x: x,
            y: y,
            duration: 300,
            ease: 'Power2.out',
            onUpdate: () => {
              paperTitle.setPosition(interrogationPaper.x, interrogationPaper.y - 15);
              paperSubtitle.setPosition(interrogationPaper.x, interrogationPaper.y - 5);
              for (let i = 0; i < paperLines.length; i++) {
                paperLines[i].setPosition(interrogationPaper.x, interrogationPaper.y + 5 + i * 3);
              }
            }
          });
        }
      });
      
      // Setup paper interactions for all paper types
      const setupPaperInteraction = (paperData, drawerKey, originalX) => {
        let paperDragStartTime = 0;
        let paperDragStartX = 0;
        let paperDragStartY = 0;
        let paperHasSignificantDrag = false;
        
        paperData.paper.setInteractive({ draggable: true });
        
        paperData.paper.on('pointerdown', (pointer) => {
          // Only allow interaction when paper is visible on desk
          if (!paperData.onDesk) return;
          
          enableAudio();
          paperHasSignificantDrag = false;
          paperDragStartTime = Date.now();
          paperDragStartX = pointer.x;
          paperDragStartY = pointer.y;
        });
        
        paperData.paper.on('pointerup', () => {
          // Only allow interaction when paper is on desk
          if (!paperData.onDesk) return;
          
          // Only open paper UI if it was a short click without significant dragging
          if (!paperHasSignificantDrag && visitorAtDesk) {
            if (drawerKey === 'forms') createTipsUI();
            else if (drawerKey === 'files') createCasesUI();
            else if (drawerKey === 'records') createRecordsUI();
            else if (drawerKey === 'permits') createPermitsUI();
            else if (drawerKey === 'misc') createMiscUI();
          }
        });
        
        paperData.paper.on('dragstart', () => {
          if (!paperData.onDesk) return;
          console.log(`📝 Started dragging ${drawerKey} paper`);
        });
        
        paperData.paper.on('drag', (pointer, dragX, dragY) => {
          // Only allow dragging when paper is on desk
          if (!paperData.onDesk) return;
          
          // Calculate drag distance and time
          const dragDistance = Math.sqrt(
            Math.pow(pointer.x - paperDragStartX, 2) + Math.pow(pointer.y - paperDragStartY, 2)
          );
          const dragTime = Date.now() - paperDragStartTime;
          
          // Consider it significant drag if moved > 20 pixels OR dragged > 300ms
          if (dragDistance > 20 || dragTime > 300) {
            paperHasSignificantDrag = true;
          }
          
          // Move all paper elements together when dragging
          paperData.paper.setPosition(dragX, dragY);
          paperData.title.setPosition(dragX, dragY - 15);
          paperData.subtitle.setPosition(dragX, dragY - 5);
          for (let i = 0; i < paperData.lines.length; i++) {
            paperData.lines[i].setPosition(dragX, dragY + 5 + i * 3);
          }
        });
        
        paperData.paper.on('dragend', () => {
          // Only process dragend when paper is on desk
          if (!paperData.onDesk) return;
          
          console.log(`📝 Stopped dragging ${drawerKey} paper`);
          
          // Check if paper is dragged near its original drawer to hide it
          const returnDistance = 80;
          
          const distanceToDrawer = Math.sqrt(
            Math.pow(paperData.paper.x - originalX, 2) + 
            Math.pow(paperData.paper.y - 530, 2)
          );
          
          if (distanceToDrawer < returnDistance) {
            // Slide paper back to drawer when returned
            console.log(`📋 Returning ${drawerKey} paper to drawer`);
            
            paperData.onDesk = false;
            
            // Animate paper sliding back to drawer position
            this.tweens.add({
              targets: [paperData.paper, paperData.title, paperData.subtitle, ...paperData.lines],
              x: originalX, // Slide back to drawer position
              y: 530, // Move to drawer level
              alpha: 0, // Fade out during movement
              duration: 500, // Smooth return animation
              ease: 'Power2.out',
              onUpdate: () => {
                paperData.title.setPosition(paperData.paper.x, paperData.paper.y - 15);
                paperData.subtitle.setPosition(paperData.paper.x, paperData.paper.y - 5);
                for (let i = 0; i < paperData.lines.length; i++) {
                  paperData.lines[i].setPosition(paperData.paper.x, paperData.paper.y + 5 + i * 3);
                }
              },
              onComplete: () => {
                // Hide all paper elements
                paperData.paper.setVisible(false);
                paperData.title.setVisible(false);
                paperData.subtitle.setVisible(false);
                paperData.lines.forEach(line => line.setVisible(false));
                
                // Reset positions to drawer for next time
                paperData.paper.setPosition(originalX, 530);
                paperData.title.setPosition(originalX, 515);
                paperData.subtitle.setPosition(originalX, 525);
                for (let i = 0; i < paperData.lines.length; i++) {
                  paperData.lines[i].setPosition(originalX, 535 + i * 3);
                }
              }
            });
            
            return;
          }
          
          // Normal bounds checking for desk area
          const x = Math.max(200, Math.min(600, paperData.paper.x));
          const y = Math.max(380, Math.min(480, paperData.paper.y));
          
          if (x !== paperData.paper.x || y !== paperData.paper.y) {
            // Animate back to valid position if dragged outside desk
            this.tweens.add({
              targets: paperData.paper,
              x: x,
              y: y,
              duration: 300,
              ease: 'Power2.out',
              onUpdate: () => {
                paperData.title.setPosition(paperData.paper.x, paperData.paper.y - 15);
                paperData.subtitle.setPosition(paperData.paper.x, paperData.paper.y - 5);
                for (let i = 0; i < paperData.lines.length; i++) {
                  paperData.lines[i].setPosition(paperData.paper.x, paperData.paper.y + 5 + i * 3);
                }
              }
            });
          }
        });
      };
      
      // Setup interactions for all papers
      setupPaperInteraction(paperElements.forms, 'forms', 140);
      setupPaperInteraction(paperElements.files, 'files', 260);
      setupPaperInteraction(paperElements.records, 'records', 540);
      setupPaperInteraction(paperElements.permits, 'permits', 600);
      setupPaperInteraction(paperElements.misc, 'misc', 660);
      
      // Create UI functions for each paper type
      const createTipsUI = () => {
        if (!visitorAtDesk) return;
        
        // Dark overlay
        const overlay = this.add.rectangle(400, 300, 800, 600, 0x000000).setAlpha(0.8).setDepth(150);
        
        // Tips panel background
        const panelBg = this.add.rectangle(400, 300, 500, 400, 0x2c2c2c).setDepth(151);
        panelBg.setStrokeStyle(3, 0xFFA500);
        
        // Title
        const titleText = this.add.text(400, 130, 'SECURITY TIPS & TRICKS', {
          fontSize: '16px',
          fill: '#FFA500',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(152);
        
        // Tips content
        const tipsContent = [
          '• Watch for inconsistent eye movements',
          '• Listen for unnatural speech patterns', 
          '• Check for unusual body temperature',
          '• Notice if they avoid certain questions',
          '• Look for micro-expressions that don\'t match',
          '• Pay attention to breathing patterns'
        ];
        
        const tipsTextElements = [];
        for (let i = 0; i < tipsContent.length; i++) {
          const textElement = this.add.text(200, 180 + i * 25, tipsContent[i], {
            fontSize: '12px',
            fill: '#ffffff',
            fontFamily: 'Arial'
          }).setDepth(152);
          tipsTextElements.push(textElement);
        }
        
        // Close button
        const closeBtn = this.add.rectangle(400, 450, 100, 30, 0x666600).setDepth(152);
        closeBtn.setStrokeStyle(2, 0x888800);
        const cancelText = this.add.text(400, 450, 'CLOSE', {
          fontSize: '10px',
          fill: '#ffffff',
          fontFamily: 'Arial'
        }).setOrigin(0.5).setDepth(152);
        
        const destroyTipsUI = () => {
          overlay.destroy();
          panelBg.destroy();
          titleText.destroy();
          closeBtn.destroy();
          cancelText.destroy();
          tipsTextElements.forEach(element => element.destroy());
        };
        
        closeBtn.setInteractive();
        closeBtn.on('pointerdown', destroyTipsUI);
        
        // Make overlay clickable to close
        overlay.setInteractive();
        overlay.on('pointerdown', destroyTipsUI);
      };
      
      const createCasesUI = () => {
        if (!visitorAtDesk) return;
        
        // Dark overlay
        const overlay = this.add.rectangle(400, 300, 800, 600, 0x000000).setAlpha(0.8).setDepth(150);
        
        // Cases panel background
        const panelBg = this.add.rectangle(400, 300, 500, 400, 0x2c2c2c).setDepth(151);
        panelBg.setStrokeStyle(3, 0x4169E1);
        
        // Title
        const titleText = this.add.text(400, 130, 'RECENT CASE FILES', {
          fontSize: '16px',
          fill: '#4169E1',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(152);
        
        // Cases content
        const casesContent = [
          'CASE #2024-001: Mimic infiltration attempt',
          'CASE #2024-002: False identity documentation',
          'CASE #2024-003: Shapeshifter in transit hub',
          'CASE #2024-004: Memory manipulation incident',
          'CASE #2024-005: Unauthorized border crossing'
        ];
        
        const casesTextElements = [];
        for (let i = 0; i < casesContent.length; i++) {
          const textElement = this.add.text(200, 180 + i * 30, casesContent[i], {
            fontSize: '11px',
            fill: '#ffffff',
            fontFamily: 'Arial'
          }).setDepth(152);
          casesTextElements.push(textElement);
        }
        
        // Close button
        const closeBtn = this.add.rectangle(400, 450, 100, 30, 0x666600).setDepth(152);
        closeBtn.setStrokeStyle(2, 0x888800);
        const cancelText = this.add.text(400, 450, 'CLOSE', {
          fontSize: '10px',
          fill: '#ffffff',
          fontFamily: 'Arial'
        }).setOrigin(0.5).setDepth(152);
        
        const destroyCasesUI = () => {
          overlay.destroy();
          panelBg.destroy();
          titleText.destroy();
          closeBtn.destroy();
          cancelText.destroy();
          casesTextElements.forEach(element => element.destroy());
        };
        
        closeBtn.setInteractive();
        closeBtn.on('pointerdown', destroyCasesUI);
        
        // Make overlay clickable to close
        overlay.setInteractive();
        overlay.on('pointerdown', destroyCasesUI);
      };
      
      const createRecordsUI = () => {
        if (!visitorAtDesk) return;
        
        // Dark overlay
        const overlay = this.add.rectangle(400, 300, 800, 600, 0x000000).setAlpha(0.8).setDepth(150);
        
        // Records panel background
        const panelBg = this.add.rectangle(400, 300, 500, 400, 0x2c2c2c).setDepth(151);
        panelBg.setStrokeStyle(3, 0xFFD700);
        
        // Title
        const titleText = this.add.text(400, 130, 'CRIMINAL RECORDS DATABASE', {
          fontSize: '16px',
          fill: '#FFD700',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(152);
        
        // Records content
        const recordsContent = [
          'Known Mimic Traits:',
          '• Cannot replicate scars accurately',
          '• Body temperature 2-3°F below normal',
          '• Avoids questions about childhood',
          '• Pupils don\'t dilate normally',
          '• No emotional micro-expressions'
        ];
        
        const recordsTextElements = [];
        for (let i = 0; i < recordsContent.length; i++) {
          const textElement = this.add.text(200, 180 + i * 25, recordsContent[i], {
            fontSize: '12px',
            fill: '#ffffff',
            fontFamily: 'Arial',
            fontStyle: i === 0 ? 'bold' : 'normal'
          }).setDepth(152);
          recordsTextElements.push(textElement);
        }
        
        // Close button
        const closeBtn = this.add.rectangle(400, 450, 100, 30, 0x666600).setDepth(152);
        closeBtn.setStrokeStyle(2, 0x888800);
        const cancelText = this.add.text(400, 450, 'CLOSE', {
          fontSize: '10px',
          fill: '#ffffff',
          fontFamily: 'Arial'
        }).setOrigin(0.5).setDepth(152);
        
        const destroyRecordsUI = () => {
          overlay.destroy();
          panelBg.destroy();
          titleText.destroy();
          closeBtn.destroy();
          cancelText.destroy();
          recordsTextElements.forEach(element => element.destroy());
        };
        
        closeBtn.setInteractive();
        closeBtn.on('pointerdown', destroyRecordsUI);
        
        // Make overlay clickable to close
        overlay.setInteractive();
        overlay.on('pointerdown', destroyRecordsUI);
      };
      
      const createPermitsUI = () => {
        if (!visitorAtDesk) return;
        
        // Dark overlay
        const overlay = this.add.rectangle(400, 300, 800, 600, 0x000000).setAlpha(0.8).setDepth(150);
        
        // Permits panel background
        const panelBg = this.add.rectangle(400, 300, 500, 400, 0x2c2c2c).setDepth(151);
        panelBg.setStrokeStyle(3, 0x32CD32);
        
        // Title
        const titleText = this.add.text(400, 130, 'ID PERMIT VERIFICATION', {
          fontSize: '16px',
          fill: '#32CD32',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(152);
        
        // Permits content
        const permitsContent = [
          'Valid ID Requirements:',
          '• Government-issued photo ID',
          '• Biometric data must match',
          '• No signs of tampering',
          '• Holographic security features',
          '• Current expiration date'
        ];
        
        const permitsTextElements = [];
        for (let i = 0; i < permitsContent.length; i++) {
          const textElement = this.add.text(200, 180 + i * 25, permitsContent[i], {
            fontSize: '12px',
            fill: '#ffffff',
            fontFamily: 'Arial',
            fontStyle: i === 0 ? 'bold' : 'normal'
          }).setDepth(152);
          permitsTextElements.push(textElement);
        }
        
        // Close button
        const closeBtn = this.add.rectangle(400, 450, 100, 30, 0x666600).setDepth(152);
        closeBtn.setStrokeStyle(2, 0x888800);
        const cancelText = this.add.text(400, 450, 'CLOSE', {
          fontSize: '10px',
          fill: '#ffffff',
          fontFamily: 'Arial'
        }).setOrigin(0.5).setDepth(152);
        
        const destroyPermitsUI = () => {
          overlay.destroy();
          panelBg.destroy();
          titleText.destroy();
          closeBtn.destroy();
          cancelText.destroy();
          permitsTextElements.forEach(element => element.destroy());
        };
        
        closeBtn.setInteractive();
        closeBtn.on('pointerdown', destroyPermitsUI);
        
        // Make overlay clickable to close
        overlay.setInteractive();
        overlay.on('pointerdown', destroyPermitsUI);
      };
      
      const createMiscUI = () => {
        if (!visitorAtDesk) return;
        
        // Dark overlay
        const overlay = this.add.rectangle(400, 300, 800, 600, 0x000000).setAlpha(0.8).setDepth(150);
        
        // Misc panel background
        const panelBg = this.add.rectangle(400, 300, 500, 400, 0x2c2c2c).setDepth(151);
        panelBg.setStrokeStyle(3, 0xFF1493);
        
        // Title
        const titleText = this.add.text(400, 130, 'EMERGENCY PROTOCOLS', {
          fontSize: '16px',
          fill: '#FF1493',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(152);
        
        // Emergency content
        const emergencyContent = [
          'Emergency Procedures:',
          '• Press RED BUTTON for immediate threat',
          '• Use interrogation for suspicious visitors',
          '• Never let unverified visitors pass',
          '• Contact backup if overwhelmed',
          '• Document all incidents thoroughly'
        ];
        
        const emergencyTextElements = [];
        for (let i = 0; i < emergencyContent.length; i++) {
          const textElement = this.add.text(200, 180 + i * 25, emergencyContent[i], {
            fontSize: '12px',
            fill: '#ffffff',
            fontFamily: 'Arial',
            fontStyle: i === 0 ? 'bold' : 'normal'
          }).setDepth(152);
          emergencyTextElements.push(textElement);
        }
        
        // Close button
        const closeBtn = this.add.rectangle(400, 450, 100, 30, 0x666600).setDepth(152);
        closeBtn.setStrokeStyle(2, 0x888800);
        const cancelText = this.add.text(400, 450, 'CLOSE', {
          fontSize: '10px',
          fill: '#ffffff',
          fontFamily: 'Arial'
        }).setOrigin(0.5).setDepth(152);
        
        const destroyMiscUI = () => {
          overlay.destroy();
          panelBg.destroy();
          titleText.destroy();
          closeBtn.destroy();
          cancelText.destroy();
          emergencyTextElements.forEach(element => element.destroy());
        };
        
        closeBtn.setInteractive();
        closeBtn.on('pointerdown', destroyMiscUI);
        
        // Make overlay clickable to close
        overlay.setInteractive();
        overlay.on('pointerdown', destroyMiscUI);
      };
      
      // Interactive cover - click to open/close with debounce protection
      emergencyCover.setInteractive()
      emergencyCover.on('pointerdown', () => {
        enableAudio();
        
        // Get current time
        const currentTime = Date.now();
        
        // Check if enough time has passed since last click (debounce)
        if (currentTime - lastCoverClickTime < COVER_CLICK_DELAY) {
          console.log('🚫 Cover click ignored - too fast!');
          return; // Ignore rapid clicks
        }
        
        // Check if cover is currently animating
        if (coverAnimating) {
          console.log('🚫 Cover click ignored - animation in progress!');
          return; // Ignore clicks during animation
        }
        
        // Update last click time
        lastCoverClickTime = currentTime;
        
        if (!emergencyCoverOpen) {
          // Open the cover
          console.log('🔓 Emergency cover opened');
          emergencyCoverOpen = true;
          coverAnimating = true; // Mark as animating
          
          // Animate cover opening (slide up to absolute position)
          this.tweens.add({
            targets: emergencyCover,
            y: COVER_OPEN_Y, // Use absolute position
            duration: 400,
            ease: 'Power2.out',
            onComplete: () => {
              coverAnimating = false; // Animation complete
              console.log('✅ Cover open animation completed');
            }
          });
          
          // Animate cover elements to match cover position
          this.tweens.add({
            targets: coverWindow,
            y: COVER_OPEN_Y + COVER_WINDOW_OFFSET,
            duration: 400,
            ease: 'Power2.out'
          });
          
          this.tweens.add({
            targets: coverLabel,
            y: COVER_OPEN_Y + COVER_LABEL_OFFSET,
            duration: 400,
            ease: 'Power2.out'
          });
          
          this.tweens.add({
            targets: coverSubLabel,
            y: COVER_OPEN_Y + COVER_SUBLABEL_OFFSET,
            duration: 400,
            ease: 'Power2.out'
          });
          
          // Show the actual emergency button
          alarmButton.setVisible(true);
          alarmSymbol.setVisible(true);
          
          // Update cover label
          coverSubLabel.setText('PRESS BUTTON');
          
          // Set a timeout to auto-close cover after 10 seconds if not used
          this.time.delayedCall(10000, () => {
            if (emergencyCoverOpen && !coverAnimating) {
              emergencyCoverOpen = false;
              coverAnimating = true; // Mark as animating
              
              // Animate cover closing (return to absolute closed position)
              this.tweens.add({
                targets: emergencyCover,
                y: COVER_CLOSED_Y, // Use absolute position
                duration: 400,
                ease: 'Power2.out',
                onComplete: () => {
                  coverAnimating = false; // Animation complete
                  console.log('✅ Cover auto-close animation completed');
                }
              });
              
              // Animate cover elements to match cover position
              this.tweens.add({
                targets: coverWindow,
                y: COVER_CLOSED_Y + COVER_WINDOW_OFFSET,
                duration: 400,
                ease: 'Power2.out'
              });
              
              this.tweens.add({
                targets: coverLabel,
                y: COVER_CLOSED_Y + COVER_LABEL_OFFSET,
                duration: 400,
                ease: 'Power2.out'
              });
              
              this.tweens.add({
                targets: coverSubLabel,
                y: COVER_CLOSED_Y + COVER_SUBLABEL_OFFSET,
                duration: 400,
                ease: 'Power2.out'
              });
              
              // Hide the emergency button
              alarmButton.setVisible(false);
              alarmSymbol.setVisible(false);
              
              // Reset cover label
              coverSubLabel.setText('LIFT COVER');
              
              console.log('🔒 Emergency cover auto-closed');
            }
          });
        } else {
          // Close the cover manually
          console.log('🔒 Emergency cover manually closed');
          emergencyCoverOpen = false;
          coverAnimating = true; // Mark as animating
          
          // Animate cover closing (return to absolute closed position)
          this.tweens.add({
            targets: emergencyCover,
            y: COVER_CLOSED_Y, // Use absolute position
            duration: 400,
            ease: 'Power2.out',
            onComplete: () => {
              coverAnimating = false; // Animation complete
              console.log('✅ Cover manual close animation completed');
            }
          });
          
          // Animate cover elements to match cover position
          this.tweens.add({
            targets: coverWindow,
            y: COVER_CLOSED_Y + COVER_WINDOW_OFFSET,
            duration: 400,
            ease: 'Power2.out'
          });
          
          this.tweens.add({
            targets: coverLabel,
            y: COVER_CLOSED_Y + COVER_LABEL_OFFSET,
            duration: 400,
            ease: 'Power2.out'
          });
          
          this.tweens.add({
            targets: coverSubLabel,
            y: COVER_CLOSED_Y + COVER_SUBLABEL_OFFSET,
            duration: 400,
            ease: 'Power2.out'
          });
          
          // Hide the emergency button
          alarmButton.setVisible(false);
          alarmSymbol.setVisible(false);
          
          // Reset cover label
          coverSubLabel.setText('LIFT COVER');
        }
      });
      
      // Emergency button - second click activates emergency
      alarmButton.setInteractive()
      alarmButton.on('pointerdown', () => {
        enableAudio();
        
        // Update interrogation count for achievements
        updateOfficerStats('interrogationsCompleted');
        
        // Get current time for debounce check
        const currentTime = Date.now();
        
        // Check if enough time has passed since cover was opened (prevent immediate button press)
        if (currentTime - lastCoverClickTime < 300) {
          console.log('🚫 Emergency button ignored - too soon after cover open!');
          return;
        }
        
        if (emergencyCoverOpen && !coverAnimating) { // Only activate if cover is open and not animating
          if (visitorAtDesk) {
            console.log('🚨 MANUAL THREAT ELIMINATION ACTIVATED!');
            
            // Play siren sound when emergency button is pressed
            try {
              this.sound.play('siren');
              console.log('🔊 Playing emergency siren sound');
            } catch (error) {
              console.error('❌ Error playing siren sound:', error);
            }
            
            // Update emergency response count for achievements
            updateOfficerStats('emergenciesHandled');
            
            // Set threat detection manually and eliminate
            threatDetected = true;
            eliminateMimic();
            
            // Close cover after activation with absolute positioning
            emergencyCoverOpen = false;
            coverAnimating = true; // Mark as animating
            
            this.tweens.add({
              targets: emergencyCover,
              y: COVER_CLOSED_Y, // Use absolute position to ensure correct placement
              duration: 200,
              ease: 'Power2.out',
              onComplete: () => {
                coverAnimating = false; // Animation complete
                console.log('✅ Cover close after activation animation completed');
              }
            });
            
            // Animate cover elements to match cover position
            this.tweens.add({
              targets: coverWindow,
              y: COVER_CLOSED_Y + COVER_WINDOW_OFFSET,
              duration: 200,
              ease: 'Power2.out'
            });
            
            this.tweens.add({
              targets: coverLabel,
              y: COVER_CLOSED_Y + COVER_LABEL_OFFSET,
              duration: 200,
              ease: 'Power2.out'
            });
            
            this.tweens.add({
              targets: coverSubLabel,
              y: COVER_CLOSED_Y + COVER_SUBLABEL_OFFSET,
              duration: 200,
              ease: 'Power2.out'
            });
            
            alarmButton.setVisible(false);
            alarmSymbol.setVisible(false);
            coverSubLabel.setText('LIFT COVER');
            
            // Update last click time to prevent rapid re-opening
            lastCoverClickTime = currentTime;
            
          } else {
            this.add.text(630, 390, 'NO SUBJECT', {
              fontSize: '6px',
              fill: '#888888',
              fontFamily: 'Arial'
            }).setOrigin(0.5)
          }
        } else if (coverAnimating) {
          console.log('🚫 Emergency button ignored - cover is animating!');
        } else if (!emergencyCoverOpen) {
          console.log('🚫 Emergency button ignored - cover is closed!');
        }
      })
      

      
      // Enhanced executive office chair
      const chairShadow = this.add.ellipse(400, 525, 70, 20, 0x000000)
      chairShadow.setAlpha(0.4)
      
      // Chair base with wheels
      const chairBase = this.add.circle(400, 540, 25, 0x2c2c2c)
      chairBase.setStrokeStyle(2, 0x1a1a1a)
      
      // Chair wheels
      for (let i = 0; i < 5; i++) {
        const angle = (i * 72) * Math.PI / 180
        const wheelX = 400 + Math.cos(angle) * 20
        const wheelY = 540 + Math.sin(angle) * 20
        this.add.circle(wheelX, wheelY, 3, 0x404040)
      }
      
      // Chair column
      const chairColumn = this.add.rectangle(400, 525, 8, 30, 0x3a3a3a)
      chairColumn.setStrokeStyle(1, 0x2a2a2a)
      
      // Chair seat
      const chairSeat = this.add.rectangle(400, 520, 65, 40, 0x2c2c2c)
      chairSeat.setStrokeStyle(2, 0x1a1a1a)
      
      // Seat cushion details
      const seatCushion = this.add.rectangle(400, 520, 55, 30, 0x3a3a3a)
      seatCushion.setStrokeStyle(1, 0x2a2a2a)
      
      // Chair backrest
      const chairBack = this.add.rectangle(400, 495, 55, 40, 0x2c2c2c)
      chairBack.setStrokeStyle(2, 0x1a1a1a)
      
      // Backrest padding
      const backPadding = this.add.rectangle(400, 495, 45, 30, 0x3a3a3a)
      backPadding.setStrokeStyle(1, 0x2a2a2a)
      
      // Armrests
      const leftArmrest = this.add.rectangle(370, 505, 25, 8, 0x2c2c2c)
      leftArmrest.setStrokeStyle(1, 0x1a1a1a)
      const rightArmrest = this.add.rectangle(430, 505, 25, 8, 0x2c2c2c)
      rightArmrest.setStrokeStyle(1, 0x1a1a1a)
      

      

      

      

      
      // Enhanced exit door with premium security features
      const exitDoorShadow = this.add.rectangle(722, 282, 65, 145, 0x000000)
      exitDoorShadow.setAlpha(0.3)
      
      const exitDoorFrame = this.add.rectangle(720, 280, 70, 150, 0x3d2914)
      exitDoorFrame.setStrokeStyle(4, 0x2a1a0a)
      
      const exitDoor = this.add.rectangle(720, 280, 60, 140, 0x4a2c17)
      exitDoor.setStrokeStyle(3, 0x3d2914)
      
      // Door panels and details
      const upperPanel = this.add.rectangle(720, 250, 50, 60, 0x5a3521)
      upperPanel.setStrokeStyle(2, 0x4a2c17)
      const lowerPanel = this.add.rectangle(720, 310, 50, 60, 0x5a3521)
      lowerPanel.setStrokeStyle(2, 0x4a2c17)
      
      // Enhanced door handle assembly
      const exitDoorHandle = this.add.rectangle(730, 280, 12, 12, 0x666666)
      exitDoorHandle.setStrokeStyle(2, 0x444444)
      const handleCenter = this.add.circle(730, 280, 3, 0x8a8a8a) // Handle center
      const handleBase = this.add.rectangle(725, 280, 6, 3, 0x555555) // Handle base
      
      // Security features
      const exitKeypad = this.add.rectangle(705, 270, 8, 12, 0x1a1a1a)
      exitKeypad.setStrokeStyle(1, 0x333333)
      const statusLight = this.add.circle(705, 265, 1, 0x00ff00) // Status light
      
      // Door hinge details
      const hinge1 = this.add.rectangle(695, 230, 3, 8, 0x444444)
      const hinge2 = this.add.rectangle(695, 280, 3, 8, 0x444444)
      const hinge3 = this.add.rectangle(695, 330, 3, 8, 0x444444)
      
      // Professional exit signage system (matching entry design)
      const exitSignFrame = this.add.rectangle(720, 190, 60, 30, 0x2a2a2a)
      exitSignFrame.setStrokeStyle(3, 0x1a1a1a)
      exitSignFrame.setDepth(9)
      
      const exitSignBg = this.add.rectangle(720, 190, 55, 25, 0x009900)
      exitSignBg.setStrokeStyle(2, 0x006600)
      exitSignBg.setDepth(10)
      
      // Professional EXIT text
      const exitText = this.add.text(720, 190, 'EXIT', {
        fontSize: '12px',
        fill: '#ffffff',
        fontFamily: 'Arial Black, Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5).setDepth(12)
      
      // Exit arrow pointing outward
      const exitArrow = this.add.graphics().setDepth(12)
      exitArrow.fillStyle(0xffffff)
      exitArrow.fillTriangle(740, 185, 740, 195, 750, 190)
      const exitAuthorizedText1 = this.add.text(720, 340, 'AUTHORIZED', {
        fontSize: '6px',
        fill: '#888888',
        fontFamily: 'Arial'
      }).setOrigin(0.5)
      const exitAuthorizedText2 = this.add.text(720, 350, 'PERSONNEL ONLY', {
        fontSize: '6px',
        fill: '#888888',
        fontFamily: 'Arial'
      }).setOrigin(0.5)
      
      // Exit door toggle lever on desk edge
      const leverBase = this.add.rectangle(680, 430, 25, 15, 0x2c2c2c)
      leverBase.setStrokeStyle(2, 0x1a1a1a)
      
      // Lever mechanism base
      const leverMount = this.add.rectangle(680, 430, 20, 8, 0x444444)
      leverMount.setStrokeStyle(1, 0x333333)
      
      // Toggle lever handle (starts in DOWN/CLOSED position)
      const leverHandle = this.add.rectangle(675, 435, 12, 3, 0x666666)
      leverHandle.setStrokeStyle(1, 0x888888)
      
      // Lever pivot point
      const leverPivot = this.add.circle(680, 430, 2, 0x333333)
      
      // Lever labels
      const leverLabelOpen = this.add.text(670, 420, 'OPEN', {
        fontSize: '5px',
        fill: '#00aa00',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      
      const leverLabelClosed = this.add.text(690, 440, 'CLOSED', {
        fontSize: '5px',
        fill: '#aa0000',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      
      // Status indicator on desk
      const exitDoorStatus = this.add.text(680, 450, 'CLOSED', {
        fontSize: '6px',
        fill: '#ff0000',
        fontFamily: 'monospace',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      
      // Lever state tracking
      let leverUp = false // false = closed, true = open
      
      // Enhanced entrance door with premium security features
      const entranceDoorShadow = this.add.rectangle(82, 282, 65, 145, 0x000000)
      entranceDoorShadow.setAlpha(0.3)
      
      const entranceDoorFrame = this.add.rectangle(80, 280, 70, 150, 0x3d2914)
      entranceDoorFrame.setStrokeStyle(4, 0x2a1a0a)
      
      const entranceDoor = this.add.rectangle(80, 280, 60, 140, 0x4a2c17)
      entranceDoor.setStrokeStyle(3, 0x3d2914)
      
      // Door panels and details
      const entranceUpperPanel = this.add.rectangle(80, 250, 50, 60, 0x5a3521)
      entranceUpperPanel.setStrokeStyle(2, 0x4a2c17)
      const entranceLowerPanel = this.add.rectangle(80, 310, 50, 60, 0x5a3521)
      entranceLowerPanel.setStrokeStyle(2, 0x4a2c17)
      
      // Enhanced door handle assembly
      const entranceHandle = this.add.rectangle(90, 280, 12, 12, 0x666666)
      entranceHandle.setStrokeStyle(2, 0x444444)
      const entranceHandleCenter = this.add.circle(90, 280, 3, 0x8a8a8a) // Handle center
      const entranceHandleBase = this.add.rectangle(95, 280, 6, 3, 0x555555) // Handle base
      
      // Advanced security scanner system
      const scannerPanel = this.add.rectangle(75, 270, 10, 8, 0x1a1a1a)
      scannerPanel.setStrokeStyle(1, 0x333333)
      const scannerLight = this.add.circle(75, 270, 1.5, 0xff0000)
      scannerLight.setStrokeStyle(0.5, 0x800000)
      
      // Scanner details
      const scannerSlot = this.add.rectangle(75, 275, 6, 2, 0x333333) // Scanner slot
      const scanText = this.add.text(75, 265, 'SCAN', {
        fontSize: '3px',
        fill: '#ffffff',
        fontFamily: 'Arial',
        fontWeight: 'bold'
      }).setOrigin(0.5)
      
      // Door hinge details
      const entranceHinge1 = this.add.rectangle(105, 230, 3, 8, 0x444444)
      const entranceHinge2 = this.add.rectangle(105, 280, 3, 8, 0x444444)
      const entranceHinge3 = this.add.rectangle(105, 330, 3, 8, 0x444444)
      
      // Window with reinforced glass
      const doorWindow = this.add.rectangle(80, 240, 30, 25, 0x4a6fa5)
      doorWindow.setAlpha(0.6)
      doorWindow.setStrokeStyle(2, 0x2d4a73)
      
      // Window grid
      const windowGridVertical = this.add.rectangle(80, 240, 2, 25, 0x2d4a73)
      const windowGridHorizontal = this.add.rectangle(80, 240, 30, 2, 0x2d4a73)
      
      // Professional entrance signage system (matching exit design)
      const entranceSignFrame = this.add.rectangle(80, 190, 60, 30, 0x2a2a2a)
      entranceSignFrame.setStrokeStyle(3, 0x1a1a1a)
      entranceSignFrame.setDepth(9)
      
      const entranceSignBg = this.add.rectangle(80, 190, 55, 25, 0x0066cc)
      entranceSignBg.setStrokeStyle(2, 0x004499)
      entranceSignBg.setDepth(10)
      
      // Professional ENTRY text
      const entryText = this.add.text(80, 190, 'ENTRY', {
        fontSize: '12px',
        fill: '#ffffff',
        fontFamily: 'Arial Black, Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5).setDepth(12)
      
      // Entry arrow pointing inward
      const entryArrow = this.add.graphics().setDepth(12)
      entryArrow.fillStyle(0xffffff)
      entryArrow.fillTriangle(100, 185, 100, 195, 110, 190)
      
      // Security level indicator
      const idRequiredText = this.add.text(80, 360, 'ID REQUIRED', {
        fontSize: '6px',
        fill: '#ffff00',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      
      // Generate random clothing colors for visitor variety
      const generateClothingColors = () => {
        const colorSchemes = [
          // Dark Gray (original)
          { body: 0x4a4a4a, collar: 0x3a3a3a, lapels: 0x5a5a5a, buttons: 0x2a2a2a, hat: 0x2c2c2c, hatBrim: 0x1a1a1a, hatBand: 0x3c3c3c },
          // Black Professional
          { body: 0x1a1a1a, collar: 0x0a0a0a, lapels: 0x2a2a2a, buttons: 0x000000, hat: 0x0f0f0f, hatBrim: 0x050505, hatBand: 0x1f1f1f },
          // Brown Business
          { body: 0x654321, collar: 0x4a2c17, lapels: 0x7a5a3a, buttons: 0x3d2914, hat: 0x5a3a1a, hatBrim: 0x2a1a0a, hatBand: 0x6a4a2a },
          // Navy Blue
          { body: 0x2c5aa0, collar: 0x1a3d73, lapels: 0x4a7bc8, buttons: 0x0f2a5a, hat: 0x1e4a7a, hatBrim: 0x0a1a3a, hatBand: 0x3a6aa0 },
          // Charcoal
          { body: 0x36454f, collar: 0x263238, lapels: 0x455a64, buttons: 0x1c2833, hat: 0x2e3a42, hatBrim: 0x1a252b, hatBand: 0x3e4a52 },
          // Dark Green
          { body: 0x2e4a2e, collar: 0x1a2e1a, lapels: 0x3a5a3a, buttons: 0x0f1f0f, hat: 0x1e3a1e, hatBrim: 0x0a1a0a, hatBand: 0x2e4a2e }
        ];
        
        return colorSchemes[Math.floor(Math.random() * colorSchemes.length)];
      };
      
      // Store all visitor elements for movement animations
      let visitorElements = [];
      
      // Generate random clothing colors for first visitor
      let visitorColors = generateClothingColors();
      
      // Enhanced visitor character with detailed appearance
      let visitor = this.add.rectangle(80, 300, 30, 65, visitorColors.body) // Larger body
      visitor.setStrokeStyle(1, 0x2a2a2a)
      visitorElements.push(visitor)
      
      // Coat details
      let coatCollar = this.add.rectangle(80, 285, 25, 15, visitorColors.collar) // Coat collar
      let leftLapel = this.add.rectangle(75, 310, 6, 25, visitorColors.lapels) // Left lapel
      let rightLapel = this.add.rectangle(85, 310, 6, 25, visitorColors.lapels) // Right lapel
      visitorElements.push(coatCollar, leftLapel, rightLapel)
      
      // Coat buttons
      let button1 = this.add.circle(80, 300, 2, visitorColors.buttons)
      let button2 = this.add.circle(80, 315, 2, visitorColors.buttons)
      let button3 = this.add.circle(80, 330, 2, visitorColors.buttons)
      visitorElements.push(button1, button2, button3)
      
      let visitorHead = this.add.circle(80, 270, 15, 0xFFDBB5) // Larger head
      visitorHead.setStrokeStyle(1, 0xE6C299)
      visitorElements.push(visitorHead)
      
      // Facial features
      let leftEye = this.add.circle(75, 265, 1.5, 0x000000) // Left eye
      let rightEye = this.add.circle(85, 265, 1.5, 0x000000) // Right eye
      let mouth = this.add.rectangle(80, 275, 3, 1, 0x000000) // Mouth
      let nose = this.add.rectangle(80, 270, 2, 3, 0xFFB5A5) // Nose
      visitorElements.push(leftEye, rightEye, mouth, nose)
      
      let visitorHat = this.add.rectangle(80, 255, 25, 10, visitorColors.hat) // Larger hat
      visitorHat.setStrokeStyle(1, 0x1a1a1a)
      visitorElements.push(visitorHat)
      
      // Hat details
      let hatBrim = this.add.rectangle(80, 260, 30, 3, visitorColors.hatBrim) // Hat brim
      let hatBand = this.add.rectangle(80, 250, 15, 5, visitorColors.hatBand) // Hat band
      visitorElements.push(hatBrim, hatBand)
      
      // Enhanced briefcase with realistic details
      let briefcase = this.add.rectangle(95, 315, 18, 25, 0x2c2c2c)
      briefcase.setStrokeStyle(2, 0x1a1a1a)
      visitorElements.push(briefcase)
      
      // Briefcase details
      let briefcaseTop = this.add.rectangle(95, 310, 15, 3, 0x1a1a1a) // Top edge
      let briefcaseBottom = this.add.rectangle(95, 320, 15, 3, 0x1a1a1a) // Bottom edge
      let briefcaseLock = this.add.rectangle(100, 315, 3, 8, 0x666666) // Lock
      let briefcaseHandle = this.add.rectangle(95, 305, 8, 3, 0x4a4a4a) // Handle
      visitorElements.push(briefcaseTop, briefcaseBottom, briefcaseLock, briefcaseHandle)
      
      // ID Card (more official looking) - initially hidden
      let idCard = this.add.rectangle(105, 290, 20, 30, 0xffffff)
      idCard.setStrokeStyle(1, 0x000000)
      idCard.setVisible(false) // Hidden initially
      let idPhotoArea = this.add.rectangle(105, 285, 16, 8, 0xcccccc) // Photo area
      idPhotoArea.setVisible(false) // Hidden initially
      let idText = this.add.text(105, 300, 'ID', {
        fontSize: '6px',
        fill: '#000000',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      idText.setVisible(false) // Hidden initially
      let idNumber = this.add.text(105, 307, '######', {
        fontSize: '4px',
        fill: '#666666',
        fontFamily: 'monospace'
      }).setOrigin(0.5)
      idNumber.setVisible(false) // Hidden initially
      
      // Game title (more official)
      this.add.text(400, 40, 'MIMIC IDENTIFICATION BUREAU', {
        fontSize: '20px',
        fill: '#ff0000',
        fontFamily: 'Arial',
        fontStyle: 'bold'
      }).setOrigin(0.5)
      
      // Official subtitle
      this.add.text(400, 60, 'Department of Anomalous Entity Detection', {
        fontSize: '10px',
        fill: '#cccccc',
        fontFamily: 'Arial'
      }).setOrigin(0.5)
      
      // Status bar (like government software)
      const statusBar = this.add.rectangle(400, 580, 800, 30, 0x1a1a1a)
      statusBar.setStrokeStyle(1, 0x333333)
      this.add.text(20, 580, 'STATUS: OPERATIONAL | THREAT LEVEL: YELLOW | SHIFT: DAY', {
        fontSize: '8px',
        fill: '#00ff00',
        fontFamily: 'monospace'
      }).setOrigin(0, 0.5)
      
      // Fullscreen button (styled to match)
      const fullscreenBtn = this.add.rectangle(750, 25, 80, 25, 0x2c2c2c)
      fullscreenBtn.setStrokeStyle(2, 0x666666)
      this.add.text(750, 25, 'FULLSCREEN', {
        fontSize: '8px',
        fill: '#ffffff',
        fontFamily: 'Arial'
      }).setOrigin(0.5)
      
      fullscreenBtn.setInteractive()
      fullscreenBtn.on('pointerdown', () => {
        if (this.scale.isFullscreen) {
          this.scale.stopFullscreen()
        } else {
          this.scale.startFullscreen()
        }
      })
      // Toggle lever interaction - single lever controls both open/close
      leverBase.setInteractive()
      leverBase.on('pointerdown', () => {
        enableAudio();
        
        if (!leverUp) {
          // Lever UP = OPEN door
          leverUp = true;
          
          // Animate lever to UP position
          this.tweens.add({
            targets: leverHandle,
            x: 685, // Move right and up
            y: 425,
            rotation: -0.5, // Tilt upward
            duration: 300,
            ease: 'Power2.out'
          });
          
          // Open the exit door
          exitDoorOpen = true;
          exitDoorStatus.setText('OPEN');
          exitDoorStatus.setFill('#00ff00');
          console.log('🟢 Exit door opened via lever - visitors can escape!');
          
          // Transform door to open state - pure white opening
          exitDoor.setFillStyle(0xffffff); // Pure white
          exitDoor.setStrokeStyle(0, 0x000000); // Remove border
          exitDoorHandle.setVisible(false); // Hide door handle
          
          // Hide ALL door elements when opened (except EXIT sign)
          exitDoorShadow.setVisible(false); // Hide door shadow
          exitDoorFrame.setVisible(false); // Hide door frame
          upperPanel.setVisible(false); // Hide upper panel
          lowerPanel.setVisible(false); // Hide lower panel
          handleCenter.setVisible(false); // Hide handle center
          handleBase.setVisible(false); // Hide handle base
          exitKeypad.setVisible(false); // Hide keypad
          statusLight.setVisible(false); // Hide status light
          hinge1.setVisible(false); // Hide hinge 1
          hinge2.setVisible(false); // Hide hinge 2
          hinge3.setVisible(false); // Hide hinge 3
          
          // Hide AUTHORIZED text
          exitAuthorizedText1.setVisible(false); // Hide AUTHORIZED text
          exitAuthorizedText2.setVisible(false); // Hide PERSONNEL ONLY text
          
          // Add white background behind the door opening
          const corridorBackground = this.add.rectangle(720, 280, 60, 140, 0xffffff);
          corridorBackground.setDepth(1);
          corridorBackground.setStrokeStyle(3, 0x000000);
          this.exitCorridorBg = corridorBackground;
          
          // Check if approved visitor is waiting at exit and let them through
          if (visitorWaitingAtExit && visitorApproved) {
            console.log('🟢 Approved visitor is waiting - letting them through!');
            continueVisitorExit();
          }
          
          // Set automatic close timer for exit door (2 seconds)
          this.time.delayedCall(2000, () => {
            if (leverUp && exitDoorOpen) {
              console.log('🕐 Auto-closing exit door after 2 seconds...');
              
              // Automatically close the lever and door
              leverUp = false;
              
              // Animate lever to DOWN position
              this.tweens.add({
                targets: leverHandle,
                x: 675, // Move left and down
                y: 435,
                rotation: 0, // Reset rotation
                duration: 300,
                ease: 'Power2.out'
              });
              
              // Close the exit door
              exitDoorOpen = false;
              exitDoorStatus.setText('CLOSED');
              exitDoorStatus.setFill('#ff0000');
              console.log('🔴 Exit door auto-closed after timeout');
              
              // Restore door to closed state - original appearance
              exitDoor.setFillStyle(0x4a2c17); // Original brown door color
              exitDoor.setStrokeStyle(3, 0x3d2914); // Restore border
              exitDoorHandle.setVisible(true); // Show door handle
              
              // Show ALL door elements when closed (except EXIT sign)
              exitDoorShadow.setVisible(true); // Show door shadow
              exitDoorFrame.setVisible(true); // Show door frame
              upperPanel.setVisible(true); // Show upper panel
              lowerPanel.setVisible(true); // Show lower panel
              handleCenter.setVisible(true); // Show handle center
              handleBase.setVisible(true); // Show handle base
              exitKeypad.setVisible(true); // Show keypad
              statusLight.setVisible(true); // Show status light
              hinge1.setVisible(true); // Show hinge 1
              hinge2.setVisible(true); // Show hinge 2
              hinge3.setVisible(true); // Show hinge 3
              
              // Show AUTHORIZED text
              exitAuthorizedText1.setVisible(true); // Show AUTHORIZED text
              exitAuthorizedText2.setVisible(true); // Show PERSONNEL ONLY text
              
              // Remove white background when door closes
              if (this.exitCorridorBg && this.exitCorridorBg.destroy) {
                this.exitCorridorBg.destroy();
                this.exitCorridorBg = null;
              }
            }
          });
          
        } else {
          // Lever DOWN = CLOSE door
          leverUp = false;
          
          // Animate lever to DOWN position
          this.tweens.add({
            targets: leverHandle,
            x: 675, // Move left and down
            y: 435,
            rotation: 0, // Reset rotation
            duration: 300,
            ease: 'Power2.out'
          });
          
          // Close the exit door
          exitDoorOpen = false;
          exitDoorStatus.setText('CLOSED');
          exitDoorStatus.setFill('#ff0000');
          console.log('🔴 Exit door closed via lever - visitors cannot leave');
          
          // Restore door to closed state - original appearance
          exitDoor.setFillStyle(0x4a2c17); // Original brown door color
          exitDoor.setStrokeStyle(3, 0x3d2914); // Restore border
          exitDoorHandle.setVisible(true); // Show door handle
          
          // Show ALL door elements when closed (except EXIT sign)
          exitDoorShadow.setVisible(true); // Show door shadow
          exitDoorFrame.setVisible(true); // Show door frame
          upperPanel.setVisible(true); // Show upper panel
          lowerPanel.setVisible(true); // Show lower panel
          handleCenter.setVisible(true); // Show handle center
          handleBase.setVisible(true); // Show handle base
          exitKeypad.setVisible(true); // Show keypad
          statusLight.setVisible(true); // Show status light
          hinge1.setVisible(true); // Show hinge 1
          hinge2.setVisible(true); // Show hinge 2
          hinge3.setVisible(true); // Show hinge 3
          
          // Show AUTHORIZED text
          exitAuthorizedText1.setVisible(true); // Show AUTHORIZED text
          exitAuthorizedText2.setVisible(true); // Show PERSONNEL ONLY text
          
          // Remove white background when door closes
          if (this.exitCorridorBg && this.exitCorridorBg.destroy) {
            this.exitCorridorBg.destroy();
            this.exitCorridorBg = null;
          }
          
          // If mimic is trying to escape, they're now trapped
          if (visitorWaitingAtExit && threatDetected) {
            console.log('😈 Mimic trapped at closed exit door!');
            createSubtitle('"Why won\'t this door open?! You know what I am!"', 3000, '#ff0000');
          }
        }
      })
      
      // Function to continue visitor exit when door opens
      const continueVisitorExit = () => {
        if (!visitorWaitingAtExit || !visitorApproved) return;
        
        visitorWaitingAtExit = false;
        console.log('🏃 Approved visitor proceeding through opened exit...');
        
        // Check if the approved visitor is actually a mimic (MONSTER ATTACK!)
        if (idCardData.isMimic) {
          console.log('👹 MIMIC DETECTED EXITING - TRANSFORMING INTO MONSTER!');
          
          // Track major mistake - let a mimic escape
          currentShiftMistakes += 5; // Major penalty
          console.log(`❌ MAJOR MISTAKE: Let mimic escape! Current shift mistakes: ${currentShiftMistakes}`);
          
          // Play siren sound for monster attack
          try {
            this.sound.play('siren');
            console.log('🔊 Playing monster attack siren');
          } catch (error) {
            console.error('❌ Error playing monster attack siren:', error);
          }
          
          // MONSTER TRANSFORMATION SEQUENCE
          createSubtitle('"HAHAHA! YOU FOOL! NOW I REVEAL MY TRUE FORM!"', 4000, '#ff0000');
          
          // Play monster dialogue
          try {
            this.sound.play('talking');
            this.time.delayedCall(4000, () => {
              this.sound.stopAll();
              this.sound.sounds.forEach(sound => {
                if (sound.isPlaying) sound.stop();
              });
            });
          } catch (error) {
            console.error('❌ Error playing monster dialogue:', error);
          }
          
          // Transform visitor appearance into monster
          this.time.delayedCall(1000, () => {
            // Change colors to monstrous appearance
            visitor.setFillStyle(0x2a0a0a); // Dark red body
            visitor.setScale(1.5, 2); // Make taller and wider
            visitorHead.setFillStyle(0x4a1a1a); // Dark red head
            visitorHead.setScale(1.8); // Bigger head
            
            // Transform coat parts
            coatCollar.setFillStyle(0x1a0505);
            leftLapel.setFillStyle(0x3a0a0a);
            rightLapel.setFillStyle(0x3a0a0a);
            
            // Transform eyes to glowing red
            leftEye.setFillStyle(0xff0000);
            leftEye.setScale(2);
            rightEye.setFillStyle(0xff0000);
            rightEye.setScale(2);
            
            // Transform mouth to menacing grin
            mouth.setFillStyle(0xff0000);
            mouth.setScale(3, 1.5);
            
            // Transform hat to dark menacing color
            visitorHat.setFillStyle(0x0a0a0a);
            hatBrim.setFillStyle(0x050505);
            hatBand.setFillStyle(0x1a0505);
            
            // Briefcase becomes a weapon
            briefcase.setFillStyle(0x1a0505);
            briefcase.setScale(1.5);
          });
          
          // Monster lunges toward player (attack animation)
          this.time.delayedCall(2500, () => {
            createSubtitle('"PREPARE TO BE CONSUMED!"', 3000, '#ff0000');
            
            // Monster charges at player position (center of desk)
            const attackTargetX = 400;
            const attackTargetY = 450;
            
            visitorElements.forEach(element => {
              this.tweens.add({
                targets: element,
                x: attackTargetX + (Math.random() - 0.5) * 30, // Spread around attack point
                y: attackTargetY + (Math.random() - 0.5) * 20,
                scaleX: element.scaleX * 1.5,
                scaleY: element.scaleY * 1.5,
                duration: 800,
                ease: 'Power2.in'
              });
            });
            
            // Screen shake effect during attack
            this.cameras.main.shake(2000, 0.02);
            
            // Red screen flash
            const attackFlash = this.add.rectangle(400, 300, 800, 600, 0xff0000);
            attackFlash.setAlpha(0.6);
            attackFlash.setDepth(500);
            
            this.tweens.add({
              targets: attackFlash,
              alpha: 0,
              duration: 2000,
              onComplete: () => {
                attackFlash.destroy();
              }
            });
          });
          
          // GAME OVER sequence
          this.time.delayedCall(4000, () => {
            // Final monster taunt
            createSubtitle('"YOUR SECURITY FAILED! THE FACILITY IS OURS!"', 4000, '#ff0000');
            
            // Play final monster sound
            try {
              this.sound.play('talking');
              this.time.delayedCall(4000, () => {
                this.sound.stopAll();
              });
            } catch (error) {
              console.error('❌ Error playing final monster sound:', error);
            }
            
            // GAME OVER screen
            this.time.delayedCall(2000, () => {
              const gameOverBg = this.add.rectangle(400, 300, 800, 600, 0x000000);
              gameOverBg.setAlpha(0.9);
              gameOverBg.setDepth(600);
              
              const gameOverText = this.add.text(400, 250, 'SECURITY BREACH', {
                fontSize: '36px',
                fill: '#ff0000',
                fontFamily: 'Arial',
                fontStyle: 'bold'
              }).setOrigin(0.5).setDepth(601);
              
              const gameOverSubtext = this.add.text(400, 300, 'FACILITY COMPROMISED', {
                fontSize: '20px',
                fill: '#ff6666',
                fontFamily: 'Arial',
                fontStyle: 'bold'
              }).setOrigin(0.5).setDepth(601);
              
              const failureText = this.add.text(400, 350, `You let a MIMIC escape (Visitor #${visitorCount})`, {
                fontSize: '14px',
                fill: '#ffaa00',
                fontFamily: 'Arial'
              }).setOrigin(0.5).setDepth(601);
              
              const consequenceText = this.add.text(400, 380, 'The monster has compromised the facility.', {
                fontSize: '12px',
                fill: '#ffffff',
                fontFamily: 'Arial'
              }).setOrigin(0.5).setDepth(601);
              
              const restartText = this.add.text(400, 420, 'Press S to restart with a new visitor', {
                fontSize: '10px',
                fill: '#888888',
                fontFamily: 'Arial'
              }).setOrigin(0.5).setDepth(601);
              
              // Add clickable restart button
              const restartButton = this.add.rectangle(400, 460, 200, 40, 0x2c2c2c).setDepth(601);
              restartButton.setStrokeStyle(3, 0x666666);
              
              const restartButtonText = this.add.text(400, 460, 'RESTART GAME', {
                fontSize: '14px',
                fill: '#ffffff',
                fontFamily: 'Arial',
                fontStyle: 'bold'
              }).setOrigin(0.5).setDepth(602);
              
              // Make restart button interactive
              restartButton.setInteractive();
              restartButton.on('pointerdown', () => {
                console.log('🔄 Restart button clicked - spawning new visitor...');
                
                // Destroy game over screen
                gameOverBg.destroy();
                gameOverText.destroy();
                gameOverSubtext.destroy();
                failureText.destroy();
                consequenceText.destroy();
                restartText.destroy();
                restartButton.destroy();
                restartButtonText.destroy();
                
                // Spawn new visitor
                spawnNewVisitor('restart');
              });
              
              // Add hover effect to restart button
              restartButton.on('pointerover', () => {
                restartButton.setFillStyle(0x444444);
                restartButtonText.setFill('#ffff00');
              });
              
              restartButton.on('pointerout', () => {
                restartButton.setFillStyle(0x2c2c2c);
                restartButtonText.setFill('#ffffff');
              });
              
              // Reset game state but don't auto-spawn
              visitorAtDesk = false;
              visitorApproved = false;
              threatDetected = false;
              eliminationMode = false;
              visitorWaitingAtExit = false;
              
              // Destroy monster elements after game over
              this.time.delayedCall(1000, () => {
                visitorElements.forEach(element => {
                  if (element && element.destroy) element.destroy();
                });
                visitorElements = [];
                
                if (idCard && idCard.destroy) idCard.destroy();
                if (idPhotoArea && idPhotoArea.destroy) idPhotoArea.destroy();
                if (idText && idText.destroy) idText.destroy();
                if (idNumber && idNumber.destroy) idNumber.destroy();
              });
            });
          });
          
          return; // Exit early - no normal exit for mimics!
        }
        
        // NORMAL HUMAN EXIT (original code)
        // Visitor exits - fade out ALL elements
        this.tweens.add({
          targets: [...visitorElements, idCard, idPhotoArea, idText, idNumber],
          alpha: 0,
          x: 750, // Move slightly past the door
          duration: 1000,
          onComplete: () => {
            // Destroy all visitor elements
            visitorElements.forEach(element => element.destroy());
            visitorElements = [];
            
            // Destroy ID card elements
            idCard.destroy();
            idPhotoArea.destroy();
            idText.destroy();
            idNumber.destroy();
            
            console.log('📋 Human visitor has safely exited through door. Preparing next visitor...');
            
            // Update human processing count for achievements (only if human)
            if (!idCardData.isMimic) {
              updateOfficerStats('humansProcessed');
              currentShiftCorrectActions++;
              
              // Check for perfect shift achievement
              if (currentShiftCorrectActions >= PERFECT_SHIFT_THRESHOLD && currentShiftMistakes === 0) {
                updateOfficerStats('perfectShifts');
                // Reset shift tracking
                currentShiftCorrectActions = 0;
                currentShiftMistakes = 0;
                console.log('🎆 Perfect shift completed!');
              }
            }
            
            // Show completion message
            const completionText = this.add.text(400, 300, `Visitor #${visitorCount} successfully exited`, {
              fontSize: '12px',
              fill: '#00ff00',
              fontFamily: 'Arial'
            }).setOrigin(0.5)
            
            // Spawn next visitor after exit
            this.time.delayedCall(1500, () => {
              completionText.destroy();
              spawnNewVisitor('approval');
            });
          }
        })
      };
      
      // Function removed - visitors no longer automatically escape when exit door opens
      this.input.keyboard.on('keydown-F', () => {
        if (this.scale.isFullscreen) {
          this.scale.stopFullscreen()
          console.log('🔳 Exited fullscreen via F key')
        } else {
          this.scale.startFullscreen()
          console.log('🖥️ Entered fullscreen via F key')
        }
      })
      
      // Add keyboard shortcut for emergency elimination (E key) - manual threat elimination
      this.input.keyboard.on('keydown-E', () => {
        if (visitorAtDesk) {
          console.log('😨 Emergency elimination activated via E key!')
          
          // Play siren sound when E key is pressed
          try {
            this.sound.play('siren');
            console.log('🔊 Playing emergency siren sound via E key');
          } catch (error) {
            console.error('❌ Error playing siren sound:', error);
          }
          
          // Update emergency response count for achievements
          updateOfficerStats('emergenciesHandled');
          
          threatDetected = true; // Manually set threat detection
          eliminateMimic();
        } else {
          console.log('🚫 No visitor present')
        }
      })
      
      // Manual spawning shortcut for debugging remains available
      this.input.keyboard.on('keydown-S', () => {
        console.log('🚀 Manual spawn triggered via S key!');
        try {
          spawnNewVisitor('manual');
        } catch (error) {
          console.error('❌ Error in manual spawn:', error);
        }
      })
      
      // Interrogation questions and answers
      const interrogationQuestions = [
        {
          question: "What is your favorite human food?",
          humanAnswers: ["Pizza", "Burgers", "Pasta", "Salad", "Ice cream"],
          mimicAnswers: ["Raw meat", "Human flesh", "Blood soup", "Bones", "Living tissue"]
        },
        {
          question: "What do you do for entertainment?",
          humanAnswers: ["Watch movies", "Read books", "Play games", "Listen to music", "Exercise"],
          mimicAnswers: ["Hunt prey", "Stalk humans", "Practice mimicking", "Study victims", "Consume memories"]
        },
        {
          question: "Where did you sleep last night?",
          humanAnswers: ["In my bed", "At home", "Hotel room", "Friend's house", "My apartment"],
          mimicAnswers: ["In the sewers", "Underground tunnels", "Abandoned building", "The void", "Colony nest"]
        },
        {
          question: "What is your job?",
          humanAnswers: ["Office worker", "Teacher", "Engineer", "Doctor", "Manager"],
          mimicAnswers: ["Soul harvester", "Human infiltrator", "Flesh weaver", "Memory thief", "Colony scout"]
        },
        {
          question: "What time did you wake up today?",
          humanAnswers: ["7 AM", "6:30 AM", "8 AM", "Around 7", "Early morning"],
          mimicAnswers: ["When the moon set", "At midnight", "Never sleep", "Dawn of terror", "When hunger called"]
        }
      ];
      
      // Create interrogation interface
      const createInterrogationUI = () => {
        if (!visitorAtDesk) return;
        
        // Dark overlay
        const overlay = this.add.rectangle(400, 300, 800, 600, 0x000000).setAlpha(0.8).setDepth(150);
        
        // Interrogation panel background
        const panelBg = this.add.rectangle(400, 300, 500, 400, 0x2c2c2c).setDepth(151);
        panelBg.setStrokeStyle(3, 0x666666);
        
        // Title
        const titleText = this.add.text(400, 130, 'SECURITY INTERROGATION', {
          fontSize: '16px',
          fill: '#ffff00',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(152);
        
        const instructionText = this.add.text(400, 150, 'Select a question to ask the visitor:', {
          fontSize: '10px',
          fill: '#ffffff',
          fontFamily: 'Arial'
        }).setOrigin(0.5).setDepth(152);
        
        // Question buttons
        const questionElements = [];
        for (let i = 0; i < interrogationQuestions.length; i++) {
          const questionBtn = this.add.rectangle(400, 200 + i * 40, 450, 30, 0x004400).setDepth(152);
          questionBtn.setStrokeStyle(2, 0x006600);
          
          const questionText = this.add.text(400, 200 + i * 40, interrogationQuestions[i].question, {
            fontSize: '10px',
            fill: '#ffffff',
            fontFamily: 'Arial',
            wordWrap: { width: 430 }
          }).setOrigin(0.5).setDepth(152);
          
          questionBtn.setInteractive();
          questionBtn.on('pointerdown', () => {
            askQuestion(i);
            destroyInterrogationUI();
          });
          
          questionElements.push(questionBtn, questionText);
        }
        
        // Close button
        const closeBtn = this.add.rectangle(400, 450, 100, 30, 0x666600).setDepth(152);
        closeBtn.setStrokeStyle(2, 0x888800);
        const cancelText = this.add.text(400, 450, 'CANCEL', {
          fontSize: '10px',
          fill: '#ffffff',
          fontFamily: 'Arial'
        }).setOrigin(0.5).setDepth(152);
        
        closeBtn.setInteractive();
        closeBtn.on('pointerdown', () => {
          destroyInterrogationUI();
        });
        
        // Store references for cleanup
        window.interrogationUI = {
          overlay,
          panelBg,
          closeBtn,
          cancelText,
          titleText,
          instructionText,
          elements: [overlay, panelBg, closeBtn, cancelText, titleText, instructionText, ...questionElements]
        };
        
        // Make overlay clickable to close
        overlay.setInteractive();
        overlay.on('pointerdown', () => {
          destroyInterrogationUI();
        });
      };
      
      // Function to ask a question and get visitor response
      const askQuestion = (questionIndex) => {
        const question = interrogationQuestions[questionIndex];
        
        // Show the question being asked
        createSubtitle(`Officer: "${question.question}"`, 3000, '#00ff00');
        
        // Visitor responds after a delay
        this.time.delayedCall(3500, () => {
          let answer;
          let answerColor = '#ffffff';
          
          if (idCardData.isMimic) {
            // Mimic has 75% chance to give correct human answer (to fool you)
            const mimicDeceptionChance = Math.random();
            if (mimicDeceptionChance < 0.75) {
              // 75% chance: Mimic gives convincing human answer
              answer = question.humanAnswers[Math.floor(Math.random() * question.humanAnswers.length)];
              console.log('🎭 Mimic giving deceptive human answer:', answer);
            } else {
              // 25% chance: Mimic slips up and gives suspicious answer
              answer = question.mimicAnswers[Math.floor(Math.random() * question.mimicAnswers.length)];
              console.log('🚨 Mimic gave suspicious answer:', answer);
            }
            // No red text - all answers look normal
            answerColor = '#ffffff';
          } else {
            // Human gives normal answer
            answer = question.humanAnswers[Math.floor(Math.random() * question.humanAnswers.length)];
            answerColor = '#ffffff';
          }
          
          createSubtitle(`Visitor: "${answer}"`, 4000, answerColor);
          
          // Play response sound
          try {
            this.sound.play('talking');
            this.time.delayedCall(4000, () => {
              this.sound.stopAll();
              this.sound.sounds.forEach(sound => {
                if (sound.isPlaying) sound.stop();
              });
            });
          } catch (error) {
            console.error('❌ Error playing interrogation response sound:', error);
          }
        });
      };
      
      // Destroy interrogation UI
      const destroyInterrogationUI = () => {
        if (window.interrogationUI) {
          window.interrogationUI.elements.forEach(element => {
            if (element && element.destroy) {
              element.destroy();
            }
          });
          window.interrogationUI = null;
        }
      };
      
      // Game state variables
      let visitorAtDesk = false;
      let idChecked = false;
      let visitorApproved = false;
      let audioEnabled = false;
      let currentVisitorType = 'human'; // 'human' or 'mimic'
      let threatDetected = false;
      let eliminationMode = false;
      let visitorCount = 1; // Track visitor number
      let exitDoorOpen = false; // Exit door starts closed (like That's Not My Neighbor)
      let visitorWaitingAtExit = false; // Track if approved visitor is waiting at exit
      
      // Visitor dialogue variations with realistic durations (in milliseconds)
      const visitorDialogues = [
        { text: "Good evening, officer. I have my identification ready for inspection.", duration: 4500 },
        { text: "Hello there. Here's my ID card as requested.", duration: 3000 },
        { text: "Evening, sir. I believe you need to see my credentials.", duration: 3500 },
        { text: "Greetings. I have all my paperwork in order.", duration: 3200 },
        { text: "Good day, officer. My identification is right here.", duration: 3500 },
        { text: "Hello. I'm here for the standard security check.", duration: 3800 }
      ]
      
      const suspiciousDialogues = [
        { text: "Um... hello officer. Here's my... identification.", duration: 4000 },
        { text: "Good evening. This should be... sufficient documentation.", duration: 4200 },
        { text: "Ah, yes. My papers are all... in order, I assure you.", duration: 4800 },
        { text: "Hello there. I have what you need... right here.", duration: 3600 }
      ]
      
      const mimicDialogues = [
        { text: "Greetings human officer. I possess required documentation.", duration: 4200 },
        { text: "Hello fellow human. My human papers are very normal.", duration: 3800 },
        { text: "Good evening flesh-being. I am definitely not suspicious.", duration: 4000 },
        { text: "Salutations meat-person. These documents prove my humanity.", duration: 4500 }
      ]
      
      // Random dialogue selection based on visitor type
      const getRandomDialogue = () => {
        let dialogues;
        if (idCardData.isMimic) {
          dialogues = Math.random() < 0.7 ? mimicDialogues : suspiciousDialogues;
        } else {
          dialogues = Math.random() < 0.2 ? suspiciousDialogues : visitorDialogues;
        }
        return dialogues[Math.floor(Math.random() * dialogues.length)]
      }
      
      // Enable audio on first user interaction
      const enableAudio = () => {
        if (!audioEnabled && this.sound.context) {
          this.sound.context.resume().then(() => {
            audioEnabled = true;
            console.log('Audio enabled!');
          });
        }
      };
      
      // Create enhanced subtitle system with improved design
      const createSubtitle = (text, duration = 3000, color = '#ffffff') => {
        // Enhanced subtitle background with gradient effect
        const subtitleBg = this.add.rectangle(400, 520, 650, 60, 0x000000)
        subtitleBg.setAlpha(0.85)
        subtitleBg.setDepth(200)
        subtitleBg.setStrokeStyle(2, 0x333333)
        
        // Inner border for premium look
        const innerBorder = this.add.rectangle(400, 520, 640, 50, 0x1a1a1a)
        innerBorder.setAlpha(0.6)
        innerBorder.setDepth(200)
        innerBorder.setStrokeStyle(1, 0x555555)
        
        // Subtle corner accents
        const cornerAccent1 = this.add.rectangle(75, 495, 8, 8, 0x444444).setDepth(201)
        const cornerAccent2 = this.add.rectangle(725, 495, 8, 8, 0x444444).setDepth(201)
        const cornerAccent3 = this.add.rectangle(75, 545, 8, 8, 0x444444).setDepth(201)
        const cornerAccent4 = this.add.rectangle(725, 545, 8, 8, 0x444444).setDepth(201)
        
        // Enhanced subtitle text with shadow effect
        const textShadow = this.add.text(402, 522, text, {
          fontSize: '16px',
          fill: '#000000',
          fontFamily: 'Georgia, serif',
          align: 'center',
          wordWrap: { width: 600 }
        }).setOrigin(0.5).setDepth(201)
        
        const subtitleText = this.add.text(400, 520, text, {
          fontSize: '16px',
          fill: color,
          fontFamily: 'Georgia, serif',
          align: 'center',
          wordWrap: { width: 600 },
          fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(202)
        
        // Animated entrance effect
        subtitleBg.setScale(0.8)
        innerBorder.setScale(0.8)
        subtitleText.setAlpha(0)
        textShadow.setAlpha(0)
        
        this.tweens.add({
          targets: [subtitleBg, innerBorder],
          scaleX: 1,
          scaleY: 1,
          duration: 300,
          ease: 'Back.easeOut'
        })
        
        this.tweens.add({
          targets: [subtitleText, textShadow],
          alpha: subtitleText === textShadow ? 0.3 : 1,
          duration: 400,
          delay: 150,
          ease: 'Power2.easeOut'
        })
        
        // Subtle pulsing effect for important messages
        if (color === '#ff0000' || color === '#ffaa00') {
          this.tweens.add({
            targets: [cornerAccent1, cornerAccent2, cornerAccent3, cornerAccent4],
            alpha: 0.3,
            duration: 800,
            yoyo: true,
            repeat: -1
          })
        }
        
        // Auto-remove subtitle with fade-out animation
        this.time.delayedCall(duration - 500, () => {
          this.tweens.add({
            targets: [subtitleBg, innerBorder, subtitleText, textShadow, cornerAccent1, cornerAccent2, cornerAccent3, cornerAccent4],
            alpha: 0,
            scaleX: 0.9,
            scaleY: 0.9,
            duration: 500,
            ease: 'Power2.easeIn',
            onComplete: () => {
              if (subtitleBg && subtitleBg.destroy) subtitleBg.destroy()
              if (innerBorder && innerBorder.destroy) innerBorder.destroy()
              if (subtitleText && subtitleText.destroy) subtitleText.destroy()
              if (textShadow && textShadow.destroy) textShadow.destroy()
              if (cornerAccent1 && cornerAccent1.destroy) cornerAccent1.destroy()
              if (cornerAccent2 && cornerAccent2.destroy) cornerAccent2.destroy()
              if (cornerAccent3 && cornerAccent3.destroy) cornerAccent3.destroy()
              if (cornerAccent4 && cornerAccent4.destroy) cornerAccent4.destroy()
            }
          })
        })
        
        return { bg: subtitleBg, border: innerBorder, text: subtitleText, shadow: textShadow }
      }
      // Generate visitor data with mimic detection clues
      const generateVisitorData = (clothingColors = null) => {
        const isMimic = Math.random() < 0.3; // 30% chance of mimic
        currentVisitorType = isMimic ? 'mimic' : 'human';
        
        const humanNames = ['John A. Smith', 'Sarah Johnson', 'Michael Brown', 'Emily Davis', 'Robert Wilson'];
        const mimicNames = ['John A. Smyth', 'Sara Jonhson', 'Micheal Browne', 'Emilie Daviss', 'Robbert Wilsons'];
        
        // Generate appearance description based on clothing colors
        const generateAppearance = (colors, isMimic) => {
          const colorDescriptions = {
            0x4a4a4a: 'Dark Gray', 0x1a1a1a: 'Black', 0x654321: 'Brown',
            0x2c5aa0: 'Navy Blue', 0x36454f: 'Charcoal', 0x2e4a2e: 'Dark Green'
          };
          
          const suitColor = colorDescriptions[colors?.body] || 'Dark Gray';
          const hatColor = colorDescriptions[colors?.hat] || 'Dark Gray';
          
          if (isMimic) {
            // 50% chance mimic appearance matches, 50% chance it's different
            if (Math.random() < 0.5) {
              // Matching appearance (harder to detect)
              return `Person in ${suitColor} suit with ${hatColor} hat and briefcase`;
            } else {
              // Different appearance (easier to detect)
              const wrongColors = Object.values(colorDescriptions).filter(c => c !== suitColor && c !== hatColor);
              const wrongSuit = wrongColors[Math.floor(Math.random() * wrongColors.length)];
              const wrongHat = wrongColors[Math.floor(Math.random() * wrongColors.length)];
              return `Person in ${wrongSuit} suit with ${wrongHat} hat and briefcase`;
            }
          } else {
            // Human appearance always matches
            return `Person in ${suitColor} suit with ${hatColor} hat and briefcase`;
          }
        };
        
        // Pre-generate mimic photo colors (fixed for consistency)
        let mimicPhotoColors = null;
        if (isMimic) {
          if (Math.random() < 0.5) {
            // 50% chance - show correct appearance in photo
            mimicPhotoColors = clothingColors;
          } else {
            // 50% chance - show wrong appearance in photo
            mimicPhotoColors = generateClothingColors();
            // Make sure it's actually different
            while (mimicPhotoColors.body === clothingColors.body && mimicPhotoColors.hat === clothingColors.hat) {
              mimicPhotoColors = generateClothingColors();
            }
          }
        }
        
        const baseData = {
          name: isMimic ? 
            mimicNames[Math.floor(Math.random() * mimicNames.length)] : 
            humanNames[Math.floor(Math.random() * humanNames.length)],
          id: `MB-2024-${String(Math.floor(Math.random() * 9999)).padStart(4, '0')}`,
          department: isMimic ? 'Reserach Division' : 'Research Division', // Typo for mimics
          clearance: `Level ${Math.floor(Math.random() * 3) + 1}`,
          issued: '2024-01-15',
          expires: isMimic ? '2024-13-31' : '2024-12-31', // Invalid date for mimics
          photo: isMimic ? 'Suspicious' : 'Valid',
          appearance: generateAppearance(clothingColors, isMimic),
          photoColors: mimicPhotoColors // Store the fixed photo colors for mimics
        };
        
        return { ...baseData, isMimic };
      };
      
      let idCardData = generateVisitorData(visitorColors);
      
      // UI Elements (initially hidden)
      let idCardUI = null;
      let computerUI = null;
      
      // Create ID Card inspection interface
      const createIDCardUI = () => {
        if (idCardUI) return; // Already created
        
        // Dark overlay with subtle pattern
        const overlay = this.add.rectangle(400, 300, 800, 600, 0x000000).setAlpha(0.85).setDepth(100);
        
        // Main card container with proper government styling
        const cardContainer = this.add.rectangle(400, 300, 700, 400, 0x1a1a1a).setDepth(100);
        cardContainer.setStrokeStyle(4, 0x444444);
        
        // ID Card background with professional government styling
        const cardBg = this.add.rectangle(400, 300, 680, 380, 0xf5f5f5).setDepth(101);
        cardBg.setStrokeStyle(3, 0x2c5aa0);
        
        // Government header section
        const headerSection = this.add.rectangle(400, 150, 680, 60, 0x2c5aa0).setDepth(102);
        headerSection.setStrokeStyle(2, 0x1a3d73);
        
        // Header gradient for depth
        const headerGradient = this.add.rectangle(400, 145, 670, 25, 0x4a7bc8).setDepth(102);
        headerGradient.setAlpha(0.6);
        
        // Official government seal
        const sealBg = this.add.circle(220, 150, 22, 0xffd700).setDepth(103);
        sealBg.setStrokeStyle(3, 0xb8860b);
        const sealInner = this.add.circle(220, 150, 18, 0xffed4e).setDepth(104);
        this.add.text(220, 145, 'MIB', {
          fontSize: '12px',
          fill: '#000000',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(105);
        this.add.text(220, 155, 'OFFICIAL', {
          fontSize: '6px',
          fill: '#000000',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(105);
        
        // Main header text
        this.add.text(400, 140, 'MIMIC IDENTIFICATION BUREAU', {
          fontSize: '18px',
          fill: '#ffffff',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(103);
        
        this.add.text(400, 160, 'SECURITY CLEARANCE IDENTIFICATION', {
          fontSize: '12px',
          fill: '#e6f3ff',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(103);
        
        // Photo section - left side with proper positioning
        const photoFrame = this.add.rectangle(250, 280, 140, 170, 0x2a2a2a).setDepth(102);
        photoFrame.setStrokeStyle(3, 0x1a1a1a);
        
        const photoArea = this.add.rectangle(250, 280, 130, 160, 0xcccccc).setDepth(103);
        photoArea.setStrokeStyle(2, 0x666666);
        
        // Photo content with better positioning
        if (idCardData.isMimic) {
          // Photo for mimics - looks completely normal
          const photoBg = this.add.rectangle(250, 280, 125, 155, 0xf5f5f5).setDepth(104);
          photoBg.setAlpha(0.9);
          
          this.add.text(250, 230, 'PHOTO ID', {
            fontSize: '14px',
            fill: '#333333',
            fontFamily: 'Arial',
            fontStyle: 'bold'
          }).setOrigin(0.5).setDepth(105);
          
          // Use pre-generated photo colors for mimics (consistent appearance)
          const photoColors = idCardData.photoColors || visitorColors;
          
          // Mini visitor body in photo
          const photoVisitorBody = this.add.rectangle(250, 290, 20, 40, photoColors.body).setDepth(105);
          photoVisitorBody.setStrokeStyle(1, 0x666666); // Same neutral border as humans
          
          // Mini visitor head in photo
          const photoVisitorHead = this.add.circle(250, 275, 8, 0xFFDBB5).setDepth(105);
          photoVisitorHead.setStrokeStyle(1, 0x666666);
          
          // Mini visitor hat in photo
          const photoVisitorHat = this.add.rectangle(250, 268, 16, 6, photoColors.hat).setDepth(105);
          photoVisitorHat.setStrokeStyle(1, 0x666666);
          
          // Mini coat details
          const photoCoatCollar = this.add.rectangle(250, 282, 15, 8, photoColors.collar).setDepth(105);
          const photoLeftLapel = this.add.rectangle(245, 295, 4, 15, photoColors.lapels).setDepth(105);
          const photoRightLapel = this.add.rectangle(255, 295, 4, 15, photoColors.lapels).setDepth(105);
          
          // Mini buttons
          const photoButton1 = this.add.circle(250, 285, 1, photoColors.buttons).setDepth(105);
          const photoButton2 = this.add.circle(250, 295, 1, photoColors.buttons).setDepth(105);
          
          // Mini briefcase in photo
          const photoBriefcase = this.add.rectangle(265, 300, 10, 15, 0x2c2c2c).setDepth(105);
          photoBriefcase.setStrokeStyle(1, 0x666666);
          
        } else {
          // Valid photo for humans - shows correct appearance
          const validPhotoBg = this.add.rectangle(250, 280, 125, 155, 0xf5f5f5).setDepth(104);
          validPhotoBg.setAlpha(0.9);
          
          this.add.text(250, 230, 'PHOTO ID', {
            fontSize: '14px',
            fill: '#333333',
            fontFamily: 'Arial',
            fontStyle: 'bold'
          }).setOrigin(0.5).setDepth(105);
          
          // Mini visitor representation for humans (always correct)
          // Mini visitor body in photo
          const photoVisitorBody = this.add.rectangle(250, 290, 20, 40, visitorColors.body).setDepth(105);
          photoVisitorBody.setStrokeStyle(1, 0x666666); // Same neutral border as mimics
          
          // Mini visitor head in photo
          const photoVisitorHead = this.add.circle(250, 275, 8, 0xFFDBB5).setDepth(105);
          photoVisitorHead.setStrokeStyle(1, 0x666666);
          
          // Mini visitor hat in photo
          const photoVisitorHat = this.add.rectangle(250, 268, 16, 6, visitorColors.hat).setDepth(105);
          photoVisitorHat.setStrokeStyle(1, 0x666666);
          
          // Mini coat details
          const photoCoatCollar = this.add.rectangle(250, 282, 15, 8, visitorColors.collar).setDepth(105);
          const photoLeftLapel = this.add.rectangle(245, 295, 4, 15, visitorColors.lapels).setDepth(105);
          const photoRightLapel = this.add.rectangle(255, 295, 4, 15, visitorColors.lapels).setDepth(105);
          
          // Mini buttons
          const photoButton1 = this.add.circle(250, 285, 1, visitorColors.buttons).setDepth(105);
          const photoButton2 = this.add.circle(250, 295, 1, visitorColors.buttons).setDepth(105);
          
          // Mini briefcase in photo
          const photoBriefcase = this.add.rectangle(265, 300, 10, 15, 0x2c2c2c).setDepth(105);
          photoBriefcase.setStrokeStyle(1, 0x666666);
        }
        
        // Information panel - clean design without container box
        // Clean information layout with 2-column design
        const infoX = 380;
        const infoX2 = 520; // Second column
        const startY = 240;
        const lineSpacing = 50;
        
        // Left column - Name and ID
        this.add.text(infoX, startY, 'FULL NAME:', {
          fontSize: '12px',
          fill: '#2c5aa0',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0, 0).setDepth(104);
        
        this.add.text(infoX, startY + 15, `${idCardData.name}`, {
          fontSize: '14px',
          fill: idCardData.name.includes('yth') || idCardData.name.includes('ss') || idCardData.name.includes('hael') ? '#cc0000' : '#000000',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0, 0).setDepth(104);
        
        this.add.text(infoX, startY + lineSpacing, 'ID NUMBER:', {
          fontSize: '12px',
          fill: '#666666',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0, 0).setDepth(104);
        
        this.add.text(infoX, startY + lineSpacing + 15, `${idCardData.id}`, {
          fontSize: '13px',
          fill: '#000000',
          fontFamily: 'monospace',
          fontStyle: 'bold'
        }).setOrigin(0, 0).setDepth(104);
        
        // Right column - Department and Clearance
        this.add.text(infoX2, startY, 'DEPARTMENT:', {
          fontSize: '12px',
          fill: '#2c5aa0',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0, 0).setDepth(104);
        
        this.add.text(infoX2, startY + 15, `${idCardData.department}`, {
          fontSize: '13px',
          fill: idCardData.department.includes('Reserach') ? '#cc0000' : '#000000',
          fontFamily: 'Arial',
          fontStyle: idCardData.department.includes('Reserach') ? 'bold' : 'normal'
        }).setOrigin(0, 0).setDepth(104);
        
        this.add.text(infoX2, startY + lineSpacing, 'CLEARANCE LEVEL:', {
          fontSize: '12px',
          fill: '#ff6600',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0, 0).setDepth(104);
        
        this.add.text(infoX2, startY + lineSpacing + 15, `${idCardData.clearance}`, {
          fontSize: '13px',
          fill: '#cc4400',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0, 0).setDepth(104);
        
        // Date section - bottom of card with wider span
        const datesSectionBg = this.add.rectangle(400, 420, 660, 50, 0xf8f8f8).setDepth(103);
        datesSectionBg.setStrokeStyle(2, 0xcccccc);
        
        // Issued date - left side
        this.add.text(150, 405, 'ISSUED:', {
          fontSize: '14px',
          fill: '#666666',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0, 0.5).setDepth(104);
        
        this.add.text(150, 425, `${idCardData.issued}`, {
          fontSize: '14px',
          fill: '#000000',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0, 0.5).setDepth(104);
        
        // Expiry date - right side
        this.add.text(550, 405, 'EXPIRES:', {
          fontSize: '14px',
          fill: '#666666',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0, 0.5).setDepth(104);
        
        this.add.text(550, 425, `${idCardData.expires}`, {
          fontSize: '14px',
          fill: idCardData.expires.includes('13') ? '#cc0000' : '#000000',
          fontFamily: 'Arial',
          fontStyle: idCardData.expires.includes('13') ? 'bold' : 'bold'
        }).setOrigin(0, 0.5).setDepth(104);
        
        // Security features and authenticity markers
        const securityStrip = this.add.rectangle(130, 300, 12, 380, 0x4a7bc8).setDepth(102);
        securityStrip.setAlpha(0.8);
        
        
        // Microtext security feature
        this.add.text(400, 470, 'OFFICIAL GOVERNMENT IDENTIFICATION - NOT FOR REPRODUCTION', {
          fontSize: '6px',
          fill: '#999999',
          fontFamily: 'Arial'
        }).setOrigin(0.5).setDepth(104);
        
        // Store references
        idCardUI = {
          overlay,
          cardBg,
          photoArea,
          elements: this.children.list.filter(child => child.depth >= 100)
        };
        
        // Make overlay clickable to close (no close button for clean design)
        overlay.setInteractive();
        overlay.on('pointerdown', () => {
          destroyIDCardUI();
        });
      };
      
      // Destroy ID Card UI
      const destroyIDCardUI = () => {
        if (idCardUI) {
          idCardUI.elements.forEach(element => {
            if (element && element.destroy) {
              element.destroy();
            }
          });
          idCardUI = null;
        }
      };
      
      // Create computer database interface with 3-name lookup system
      const createComputerUI = () => {
        if (computerUI) return; // Already created
        
        // Dark overlay
        const overlay = this.add.rectangle(400, 300, 800, 600, 0x000000).setAlpha(0.9).setDepth(100);
        
        // Computer screen background
        const screenBg = this.add.rectangle(400, 300, 500, 350, 0x003300).setDepth(101);
        screenBg.setStrokeStyle(4, 0x006600);
        
        // Terminal header
        this.add.text(400, 150, 'MIMIC BUREAU DATABASE TERMINAL', {
          fontSize: '14px',
          fill: '#00ff00',
          fontFamily: 'monospace',
          fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(102);
        
        this.add.text(400, 170, 'Version 2.1 - Identity Verification System', {
          fontSize: '10px',
          fill: '#00aa00',
          fontFamily: 'monospace'
        }).setOrigin(0.5).setDepth(102);
        
        // Database query instruction
        this.add.text(400, 200, 'SELECT MATCHING IDENTITY FROM DATABASE:', {
          fontSize: '10px',
          fill: '#ffff00',
          fontFamily: 'monospace',
          fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(102);
        
        // Generate 3 names for selection (including the correct visitor name)
        const correctName = idCardData.name;
        const nameDatabase = [
          'John Smith', 'Sarah Connor', 'Michael Johnson', 'Emily Davis', 
          'Robert Wilson', 'Jennifer Brown', 'David Miller', 'Lisa Anderson',
          'James Taylor', 'Maria Garcia', 'Christopher Lee', 'Amanda White',
          'Daniel Harris', 'Jessica Thompson', 'Matthew Clark', 'Ashley Martinez'
        ];
        
        // Filter out the correct name from database and get 2 random names
        const availableNames = nameDatabase.filter(name => name !== correctName);
        const randomNames = [];
        
        // Get 2 random names from database
        while (randomNames.length < 2) {
          const randomName = availableNames[Math.floor(Math.random() * availableNames.length)];
          if (!randomNames.includes(randomName)) {
            randomNames.push(randomName);
          }
        }
        
        // Create array of 3 names (correct + 2 random) and shuffle
        const nameOptions = [correctName, ...randomNames];
        const shuffledNames = nameOptions.sort(() => Math.random() - 0.5);
        
        console.log(`🔍 Database lookup - Correct name: ${correctName}`);
        console.log(`🎲 Name options: ${shuffledNames.join(', ')}`);
        
        // Create name selection buttons
        const nameButtons = [];
        shuffledNames.forEach((name, index) => {
          const buttonY = 240 + (index * 40);
          
          // Button background
          const nameBtn = this.add.rectangle(400, buttonY, 350, 30, 0x004400).setDepth(102);
          nameBtn.setStrokeStyle(2, 0x006600);
          
          // Button text
          const nameText = this.add.text(400, buttonY, `${index + 1}. ${name}`, {
            fontSize: '11px',
            fill: '#ffffff',
            fontFamily: 'monospace'
          }).setOrigin(0.5).setDepth(103);
          
          // Store button elements
          nameButtons.push({ btn: nameBtn, text: nameText });
          
          // Make button interactive
          nameBtn.setInteractive();
          nameBtn.on('pointerover', () => {
            nameBtn.setFillStyle(0x006600);
            nameText.setFill('#ffff00');
          });
          
          nameBtn.on('pointerout', () => {
            nameBtn.setFillStyle(0x004400);
            nameText.setFill('#ffffff');
          });
          
          nameBtn.on('pointerdown', () => {
            // Handle name selection with progress animation
            handleNameSelectionWithProgress(name, correctName, shuffledNames);
            
            // Disable all buttons during processing
            nameButtons.forEach(({btn}) => {
              btn.disableInteractive();
              btn.setAlpha(0.5);
            });
            
            // Disable and hide EXIT button during processing
            if (computerUI.exitBtn) {
              computerUI.exitBtn.disableInteractive();
              computerUI.exitBtn.setAlpha(0.3);
            }
            if (computerUI.exitBtnText) {
              computerUI.exitBtnText.setAlpha(0.3);
            }
            
            console.log('🚫 All buttons disabled during processing');
          });
        });
        
        // Single unified EXIT button
        const exitBtn = this.add.rectangle(400, 400, 100, 25, 0x666600).setDepth(102);
        exitBtn.setStrokeStyle(2, 0x888800);
        const exitBtnText = this.add.text(400, 400, 'EXIT', {
          fontSize: '9px',
          fill: '#ffffff',
          fontFamily: 'monospace'
        }).setOrigin(0.5).setDepth(102);
        
        exitBtn.setInteractive();
        exitBtn.on('pointerdown', () => {
          console.log('🚪 EXIT button clicked - destroying computer UI');
          destroyComputerUI();
        });
        
        exitBtn.on('pointerover', () => {
          exitBtn.setFillStyle(0x888800);
          exitBtnText.setFill('#ffff00');
        });
        
        exitBtn.on('pointerout', () => {
          exitBtn.setFillStyle(0x666600);
          exitBtnText.setFill('#ffffff');
        });
        
        // Store references
        computerUI = {
          overlay,
          screenBg,
          exitBtn: exitBtn,
          exitBtnText: exitBtnText,
          nameButtons: nameButtons,
          elements: this.children.list.filter(child => child.depth >= 100)
        };
        
        // Make overlay clickable to close
        overlay.setInteractive();
        overlay.on('pointerdown', () => {
          console.log('💻 Overlay clicked - destroying computer UI');
          destroyComputerUI();
        });
      };
      
      // Handle name selection with progress animation
      const handleNameSelectionWithProgress = (selectedName, correctName, allNames) => {
        console.log(`🔍 Starting database query for: ${selectedName}`);
        
        // Clear existing content and show processing screen
        if (computerUI) {
          // Disable overlay click during progress to prevent accidental closure
          if (computerUI.overlay) {
            computerUI.overlay.disableInteractive();
            console.log('🚫 Overlay interaction disabled during progress');
          }
          
          // Remove name buttons
          computerUI.nameButtons.forEach(({btn, text}) => {
            if (btn && btn.destroy) btn.destroy();
            if (text && text.destroy) text.destroy();
          });
          
          // Remove the EXIT button specifically (both visual and interactive)
          if (computerUI.exitBtn) {
            computerUI.exitBtn.disableInteractive(); // Disable interaction first
            if (computerUI.exitBtn.destroy) {
              computerUI.exitBtn.destroy();
            }
          }
          if (computerUI.exitBtnText && computerUI.exitBtnText.destroy) {
            computerUI.exitBtnText.destroy();
          }
          
          // Clear ALL text elements from the UI (including any leftover elements)
          this.children.list.forEach(child => {
            if (child && child.depth === 102 && child.type === 'Text') {
              child.destroy();
            }
          });
          
          // Clear ALL button elements from the UI
          this.children.list.forEach(child => {
            if (child && child.depth === 102 && child.type === 'Rectangle' && child !== computerUI.screenBg) {
              child.destroy();
            }
          });
          
          console.log('🧹 Cleaned up all name selection UI elements');
        }
        
        // Show processing header
        const processingHeader = this.add.text(400, 150, 'MIMIC BUREAU DATABASE TERMINAL', {
          fontSize: '14px',
          fill: '#00ff00',
          fontFamily: 'monospace',
          fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(102);
        
        const processingSubheader = this.add.text(400, 170, 'PROCESSING IDENTITY VERIFICATION...', {
          fontSize: '10px',
          fill: '#ffff00',
          fontFamily: 'monospace'
        }).setOrigin(0.5).setDepth(102);
        
        // Show selected name
        const selectedText = this.add.text(400, 200, `QUERYING: ${selectedName}`, {
          fontSize: '11px',
          fill: '#ffffff',
          fontFamily: 'monospace',
          fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(102);
        
        // Progress bar background
        const progressBg = this.add.rectangle(400, 240, 300, 20, 0x001100).setDepth(102);
        progressBg.setStrokeStyle(2, 0x003300);
        
        // Progress bar fill
        const progressFill = this.add.rectangle(250, 240, 0, 16, 0x00ff00).setDepth(103);
        
        // Progress percentage text
        const progressText = this.add.text(400, 270, '0%', {
          fontSize: '10px',
          fill: '#00aa00',
          fontFamily: 'monospace'
        }).setOrigin(0.5).setDepth(102);
        
        // Status messages that change during progress
        const statusText = this.add.text(400, 300, 'Connecting to central database...', {
          fontSize: '9px',
          fill: '#888888',
          fontFamily: 'monospace'
        }).setOrigin(0.5).setDepth(102);
        
        // Progress animation stages
        const progressStages = [
          { progress: 20, duration: 800, message: 'Verifying security credentials...' },
          { progress: 40, duration: 600, message: 'Searching identity records...' },
          { progress: 60, duration: 700, message: 'Cross-referencing biometric data...' },
          { progress: 80, duration: 500, message: 'Running anomaly detection algorithms...' },
          { progress: 100, duration: 400, message: 'Finalizing verification results...' }
        ];
        
        let currentStage = 0;
        let totalTime = 0;
        
        const runProgressStage = () => {
          if (currentStage >= progressStages.length) {
            // Progress complete - show results
            this.time.delayedCall(500, () => {
              showDatabaseResults(selectedName, correctName, [
                processingHeader, processingSubheader, selectedText, 
                progressBg, progressFill, progressText, statusText
              ]);
            });
            return;
          }
          
          const stage = progressStages[currentStage];
          
          // Update status message
          statusText.setText(stage.message);
          
          // Animate progress bar
          this.tweens.add({
            targets: progressFill,
            width: (stage.progress / 100) * 296, // 296 = 300 - 4 (for border)
            duration: stage.duration,
            ease: 'Power2.out',
            onUpdate: () => {
              const currentProgress = Math.floor((progressFill.width / 296) * 100);
              progressText.setText(`${currentProgress}%`);
            },
            onComplete: () => {
              currentStage++;
              totalTime += stage.duration;
              
              // Add small delay between stages
              this.time.delayedCall(200, runProgressStage);
            }
          });
        };
        
        // Start progress animation
        runProgressStage();
      };
      
      // Show database results after progress completes
      const showDatabaseResults = (selectedName, correctName, elementsToDestroy) => {
        // Clean up progress elements
        elementsToDestroy.forEach(element => {
          if (element && element.destroy) {
            element.destroy();
          }
        });
        
        // Show results header
        this.add.text(400, 150, 'VERIFICATION COMPLETE', {
          fontSize: '16px',
          fill: '#00ff00',
          fontFamily: 'monospace',
          fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(102);
        
        // Determine result based on selection logic
        let resultMessage, resultColor, detailMessage, detailColor;
        
        if (selectedName === correctName) {
          // CORRECT NAME SELECTED
          if (idCardData.isMimic) {
            // MIMIC WITH CORRECT NAME - 50/50 chance
            const mimicEscapeChance = Math.random();
            console.log(`🎲 Mimic detection roll: ${mimicEscapeChance.toFixed(2)} (need > 0.5 to detect)`);
            
            if (mimicEscapeChance > 0.5) {
              // MIMIC DETECTED (50% chance)
              resultMessage = 'DATA MATCH - ANOMALY DETECTED';
              resultColor = '#ff6600';
              detailMessage = 'WARNING: Identity theft patterns detected';
              detailColor = '#ff0000';
              
            } else {
              // MIMIC ESCAPED DETECTION (50% chance)
              resultMessage = 'DATA MATCH - VERIFIED';
              resultColor = '#00ff00';
              detailMessage = 'All records verified successfully';
              detailColor = '#00aa00';
            }
            
          } else {
            // HUMAN WITH CORRECT NAME
            resultMessage = 'DATA MATCH - VERIFIED';
            resultColor = '#00ff00';
            detailMessage = 'Identity confirmed as legitimate';
            detailColor = '#00aa00';
          }
          
        } else {
          // WRONG NAME SELECTED
          resultMessage = 'DATA MISMATCH - FAILED';
          resultColor = '#ff0000';
          detailMessage = 'Selected identity does not match records';
          detailColor = '#ffaa00';
        }
        
        // Display results with typing effect
        const resultText = this.add.text(400, 200, '', {
          fontSize: '14px',
          fill: resultColor,
          fontFamily: 'monospace',
          fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(102);
        
        const detailText = this.add.text(400, 230, '', {
          fontSize: '10px',
          fill: detailColor,
          fontFamily: 'monospace'
        }).setOrigin(0.5).setDepth(102);
        
        // Type out result message
        let charIndex = 0;
        const typeResult = () => {
          if (charIndex < resultMessage.length) {
            resultText.setText(resultMessage.substring(0, charIndex + 1));
            charIndex++;
            this.time.delayedCall(50, typeResult);
          } else {
            // Start typing detail message
            this.time.delayedCall(300, () => {
              let detailCharIndex = 0;
              const typeDetail = () => {
                if (detailCharIndex < detailMessage.length) {
                  detailText.setText(detailMessage.substring(0, detailCharIndex + 1));
                  detailCharIndex++;
                  this.time.delayedCall(30, typeDetail);
                } else {
                  // Show close button after typing completes
                  this.time.delayedCall(500, showCloseButton);
                }
              };
              typeDetail();
            });
          }
        };
        
        typeResult();
        
        const showCloseButton = () => {
          // Show database query time
          this.add.text(400, 270, `Query completed in 3.2 seconds`, {
            fontSize: '8px',
            fill: '#666666',
            fontFamily: 'monospace'
          }).setOrigin(0.5).setDepth(102);
          
          // Single unified EXIT button (reused throughout)
          const exitBtn = this.add.rectangle(400, 320, 120, 30, 0x666600).setDepth(102);
          exitBtn.setStrokeStyle(2, 0x888800);
          const exitBtnText = this.add.text(400, 320, 'EXIT', {
            fontSize: '10px',
            fill: '#ffffff',
            fontFamily: 'monospace'
          }).setOrigin(0.5).setDepth(102);
          
          exitBtn.setInteractive();
          exitBtn.on('pointerdown', () => {
            console.log('🚪 EXIT button clicked - destroying computer UI');
            destroyComputerUI();
          });
          
          exitBtn.on('pointerover', () => {
            exitBtn.setFillStyle(0x888800);
            exitBtnText.setFill('#ffff00');
          });
          
          exitBtn.on('pointerout', () => {
            exitBtn.setFillStyle(0x666600);
            exitBtnText.setFill('#ffffff');
          });
        };
        
        // Update officer stats
        updateOfficerStats('interrogationsCompleted');
      };
      
      // Destroy computer UI
      const destroyComputerUI = () => {
        console.log('💻 destroyComputerUI called');
        
        if (computerUI) {
          console.log('💻 computerUI exists, destroying elements...');
          
          // First try to destroy tracked elements
          try {
            if (computerUI.overlay && computerUI.overlay.destroy) {
              computerUI.overlay.destroy();
            }
            if (computerUI.screenBg && computerUI.screenBg.destroy) {
              computerUI.screenBg.destroy();
            }
          } catch (error) {
            console.log('❌ Error destroying tracked elements:', error);
          }
        }
        
        // Force destroy ALL elements with depth >= 100 (computer UI elements)
        console.log('💻 Force destroying all depth >= 100 elements...');
        const elementsToDestroy = [];
        
        this.children.list.forEach(child => {
          if (child && child.depth >= 100) {
            elementsToDestroy.push(child);
          }
        });
        
        console.log(`💻 Found ${elementsToDestroy.length} elements to destroy`);
        
        elementsToDestroy.forEach(element => {
          try {
            if (element && element.destroy) {
              element.destroy();
            }
          } catch (error) {
            console.log('❌ Error destroying element:', error);
          }
        });
        
        // Clear the computerUI reference
        computerUI = null;
        
        console.log('💻 Computer UI cleanup complete');
      };
      
      // Start visitor walking animation (reduced initial delay from 1000 to 500)
      this.time.delayedCall(500, () => {
        // Walk to checkpoint (in front of desk) - reduced from 3000 to 2000
        // Walk to checkpoint (in front of desk) with proper relative positioning
        const targetX = 400;
        const deltaX = targetX - visitor.x;
        
        // Calculate target positions for all elements while maintaining relative positioning
        const animationTargets = visitorElements.map(element => ({
          element: element,
          targetX: element.x + deltaX
        }));
        
        // Animate all elements to their target positions with bobbing effect
        animationTargets.forEach(({element, targetX}) => {
          this.tweens.add({
            targets: element,
            x: targetX,
            duration: 3000, // Slower movement
            ease: 'Power2'
          });
        });
        
        // Add vertical bobbing animation to simulate walking
        visitorElements.forEach((element, index) => {
          const originalY = element.y;
          this.tweens.add({
            targets: element,
            y: originalY - 3 - (index % 2), // Slight up and down movement
            duration: 300,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: Math.floor(3000 / 600) - 1 // Repeat for duration of walk
          });
        });
        
        // Use a single tween for timing control
        this.tweens.add({
          targets: visitor,
          alpha: 1, // Dummy animation for timing
          duration: 3000, // Match the slower movement
          ease: 'Power2',
          onComplete: () => {
            visitorAtDesk = true;
            
            // Enable audio and play visitor speech sound effect
            enableAudio();
            console.log('🎵 Attempting to play sound...');
            
            // Use the shared createSubtitle function
            
            // Show visitor dialogue with subtitle (random dialogue with proper duration)
            const dialogue = getRandomDialogue()
            createSubtitle(`"${dialogue.text}"`, dialogue.duration)
            
            // Try multiple ways to play the sound
            try {
              if (this.sound.get('talking')) {
                console.log('✅ Sound found via get(), playing...');
                this.sound.play('talking');
              } else {
                console.log('❌ Sound not found via get()');
                // Try direct play
                console.log('🔄 Trying direct play...');
                this.sound.play('talking');
              }
              
              // Stop ALL audio when dialogue ends
              this.time.delayedCall(dialogue.duration, () => {
                // Multiple ways to stop audio
                this.sound.stopAll();
                
                // Also try stopping by key
                if (this.sound.get('talking')) {
                  this.sound.get('talking').stop();
                }
                
                // Force stop all instances
                this.sound.sounds.forEach(sound => {
                  if (sound.isPlaying) {
                    sound.stop();
                  }
                });
                
                console.log('🔇 All audio stopped after dialogue duration');
              });
              
            } catch (error) {
              console.error('❌ Error playing sound:', error);
            }
            
            // Show visitor reached checkpoint message
            const reachedText = this.add.text(400, 320, 'Visitor presents identification', {
              fontSize: '10px',
              fill: '#ffff00',
              fontFamily: 'Arial'
            }).setOrigin(0.5)
            
            // Make ID card visible and animate it sliding onto your desk
            idCard.setVisible(true)
            idPhotoArea.setVisible(true)
            idText.setVisible(true)
            idNumber.setVisible(true)
            
            // Start ID card near visitor, then slide it onto your desk
            idCard.setPosition(430, 290)
            idPhotoArea.setPosition(430, 285)
            idText.setPosition(430, 300)
            idNumber.setPosition(430, 307)
            
            // Animate ID card sliding onto your desk
            this.tweens.add({
              targets: idCard,
              x: 400,
              y: 420,
              duration: 800,
              ease: 'Power2.out'
            })
            this.tweens.add({
              targets: idPhotoArea,
              x: 400,
              y: 415,
              duration: 800,
              ease: 'Power2.out'
            })
            this.tweens.add({
              targets: idText,
              x: 400,
              y: 430,
              duration: 800,
              ease: 'Power2.out'
            })
            this.tweens.add({
              targets: idNumber,
              x: 400,
              y: 437,
              duration: 800,
              ease: 'Power2.out'
            })
            
            // Remove message after 2 seconds
            this.time.delayedCall(2000, () => {
              reachedText.destroy();
            })
          }
        })
        
        // Briefcase moves with visitor as part of visitorElements, so no separate animation needed
      })
      
      // Function to spawn a new visitor (reusable for both approval and elimination scenarios)
      const spawnNewVisitor = (reason = 'general') => {
        console.log(`🚀 SPAWN FUNCTION CALLED with reason: ${reason}`);
        
        // Increment visitor counter
        visitorCount++;
        console.log(`📊 Visitor counter incremented to: ${visitorCount}`);
        
        // Initialize shift tracking for first visitor
        if (visitorCount === 1) {
          currentShiftCorrectActions = 0;
          currentShiftMistakes = 0;
          console.log('🌟 Starting new shift tracking');
        }
        
        // Generate new visitor data
        idCardData = generateVisitorData(visitorColors);
        console.log(`🃏 New visitor data generated:`, idCardData);
        
        visitorAtDesk = false;
        idChecked = false;
        visitorApproved = false;
        threatDetected = false;
        eliminationMode = false;
        console.log(`🔄 Game state reset for new visitor`);
        
        // Create new visitor (respawn) with all detailed elements
        console.log(`🎭 Creating new visitor sprites...`);
        
        // Destroy old visitor elements
        visitorElements.forEach(element => element.destroy());
        visitorElements = [];
        
        // Generate new random clothing colors for this visitor
        visitorColors = generateClothingColors();
        
        // Create new enhanced visitor character
        visitor = this.add.rectangle(80, 300, 30, 65, visitorColors.body);
        visitor.setStrokeStyle(1, 0x2a2a2a);
        visitorElements.push(visitor);
        
        // Coat details
        coatCollar = this.add.rectangle(80, 285, 25, 15, visitorColors.collar);
        leftLapel = this.add.rectangle(75, 310, 6, 25, visitorColors.lapels);
        rightLapel = this.add.rectangle(85, 310, 6, 25, visitorColors.lapels);
        visitorElements.push(coatCollar, leftLapel, rightLapel);
        
        // Coat buttons
        button1 = this.add.circle(80, 300, 2, visitorColors.buttons);
        button2 = this.add.circle(80, 315, 2, visitorColors.buttons);
        button3 = this.add.circle(80, 330, 2, visitorColors.buttons);
        visitorElements.push(button1, button2, button3);
        
        visitorHead = this.add.circle(80, 270, 15, 0xFFDBB5);
        visitorHead.setStrokeStyle(1, 0xE6C299);
        visitorElements.push(visitorHead);
        
        // Facial features
        leftEye = this.add.circle(75, 265, 1.5, 0x000000);
        rightEye = this.add.circle(85, 265, 1.5, 0x000000);
        mouth = this.add.rectangle(80, 275, 3, 1, 0x000000);
        nose = this.add.rectangle(80, 270, 2, 3, 0xFFB5A5);
        visitorElements.push(leftEye, rightEye, mouth, nose);
        
        visitorHat = this.add.rectangle(80, 255, 25, 10, visitorColors.hat);
        visitorHat.setStrokeStyle(1, 0x1a1a1a);
        visitorElements.push(visitorHat);
        
        // Hat details
        hatBrim = this.add.rectangle(80, 260, 30, 3, visitorColors.hatBrim);
        hatBand = this.add.rectangle(80, 250, 15, 5, visitorColors.hatBand);
        visitorElements.push(hatBrim, hatBand);
        
        briefcase = this.add.rectangle(95, 315, 18, 25, 0x2c2c2c);
        briefcase.setStrokeStyle(2, 0x1a1a1a);
        visitorElements.push(briefcase);
        
        // Briefcase details
        briefcaseTop = this.add.rectangle(95, 310, 15, 3, 0x1a1a1a);
        briefcaseBottom = this.add.rectangle(95, 320, 15, 3, 0x1a1a1a);
        briefcaseLock = this.add.rectangle(100, 315, 3, 8, 0x666666);
        briefcaseHandle = this.add.rectangle(95, 305, 8, 3, 0x4a4a4a);
        visitorElements.push(briefcaseTop, briefcaseBottom, briefcaseLock, briefcaseHandle);
        console.log(`🔗 Visitor references updated`);
        
        // Create new ID card elements at visitor's position
        console.log(`🎨 Creating ID card elements...`);
        idCard = this.add.rectangle(430, 290, 20, 30, 0xffffff).setVisible(false);
        idCard.setStrokeStyle(1, 0x000000);
        idPhotoArea = this.add.rectangle(430, 285, 16, 8, 0xcccccc).setVisible(false);
        idText = this.add.text(430, 300, 'ID', {
          fontSize: '6px',
          fill: '#000000',
          fontFamily: 'Arial',
          fontStyle: 'bold'
        }).setOrigin(0.5).setVisible(false);
        idNumber = this.add.text(430, 307, '######', {
          fontSize: '4px',
          fill: '#666666',
          fontFamily: 'monospace'
        }).setOrigin(0.5).setVisible(false);
        
        // Make new ID card interactive and draggable
        idCard.setInteractive({ draggable: true });
        
        let isDragging = false;
        let dragStartTime = 0;
        let dragStartX = 0;
        let dragStartY = 0;
        let hasSignificantDrag = false;
        
        idCard.on('pointerdown', (pointer) => {
          enableAudio();
          isDragging = false;
          hasSignificantDrag = false;
          dragStartTime = Date.now();
          dragStartX = pointer.x;
          dragStartY = pointer.y;
        });
        
        idCard.on('pointerup', () => {
          // Only open detailed view if it was a short click without significant dragging
          if (!hasSignificantDrag && visitorAtDesk) {
            createIDCardUI();
          }
          // Reset flags
          isDragging = false;
          hasSignificantDrag = false;
        });
        
        // Add drag functionality for ID card and all its elements
        idCard.on('dragstart', () => {
          console.log('📝 Started dragging ID card');
          isDragging = true;
        });
        
        idCard.on('drag', (pointer, dragX, dragY) => {
          // Calculate drag distance and time
          const dragDistance = Math.sqrt(
            Math.pow(pointer.x - dragStartX, 2) + Math.pow(pointer.y - dragStartY, 2)
          );
          const dragTime = Date.now() - dragStartTime;
          
          // Consider it significant drag if moved > 20 pixels OR dragged > 300ms
          if (dragDistance > 20 || dragTime > 300) {
            hasSignificantDrag = true;
          }
          
          // Move all ID elements together when dragging
          idCard.setPosition(dragX, dragY);
          idPhotoArea.setPosition(dragX, dragY - 5);
          idText.setPosition(dragX, dragY + 10);
          idNumber.setPosition(dragX, dragY + 17);
        });
        
        idCard.on('dragend', () => {
          console.log('📝 Stopped dragging ID card');
          
          // Only check for approval if it was a significant drag
          if (hasSignificantDrag) {
            // Check if ID was dragged to visitor area (approval zone)
            const visitorZoneX = idCard.x >= 350 && idCard.x <= 450;
            const visitorZoneY = idCard.y >= 250 && idCard.y <= 350;
            
            if (visitorZoneX && visitorZoneY && visitorAtDesk && !visitorApproved) {
              console.log('✅ ID dragged to visitor - APPROVING!');
              // Auto-approve visitor when ID is dragged back to them
              approveVisitor();
              return; // Exit early, don't do boundary checking
            }
          }
          
          // Ensure ID stays within desk bounds
          const x = Math.max(200, Math.min(600, idCard.x));
          const y = Math.max(380, Math.min(480, idCard.y));
          
          if (x !== idCard.x || y !== idCard.y) {
            // Animate back to valid position if dragged outside desk
            this.tweens.add({
              targets: idCard,
              x: x,
              y: y,
              duration: 300,
              ease: 'Power2.out',
              onUpdate: () => {
                idPhotoArea.setPosition(idCard.x, idCard.y - 5);
                idText.setPosition(idCard.x, idCard.y + 10);
                idNumber.setPosition(idCard.x, idCard.y + 17);
              }
            });
          }
        });
        console.log(`📝 ID card made interactive`);
        
        console.log(`🆕 Visitor #${visitorCount} generated after ${reason}:`, idCardData.isMimic ? 'MIMIC' : 'HUMAN');
        
        // Automatically open entrance door when visitor spawns and add white background
        console.log('🟢 Automatically opening entrance door for visitor arrival');
        entranceDoor.setFillStyle(0xffffff); // Pure white
        entranceDoor.setStrokeStyle(0, 0x000000); // Remove border
        entranceHandle.setVisible(false); // Hide door handle
        
        // Hide ALL entrance door elements when opened (except sign board)
        entranceDoorShadow.setVisible(false); // Hide door shadow
        entranceDoorFrame.setVisible(false); // Hide door frame
        entranceUpperPanel.setVisible(false); // Hide upper panel
        entranceLowerPanel.setVisible(false); // Hide lower panel
        entranceHandleCenter.setVisible(false); // Hide handle center
        entranceHandleBase.setVisible(false); // Hide handle base
        scannerPanel.setVisible(false); // Hide scanner panel
        scannerLight.setVisible(false); // Hide scanner light
        scannerSlot.setVisible(false); // Hide scanner slot
        scanText.setVisible(false); // Hide SCAN text
        entranceHinge1.setVisible(false); // Hide hinge 1
        entranceHinge2.setVisible(false); // Hide hinge 2
        entranceHinge3.setVisible(false); // Hide hinge 3
        doorWindow.setVisible(false); // Hide window
        windowGridVertical.setVisible(false); // Hide window grid vertical
        windowGridHorizontal.setVisible(false); // Hide window grid horizontal
        idRequiredText.setVisible(false); // Hide ID REQUIRED text
        
        // Add white background behind the entrance door
        console.log('🏠 Creating entrance corridor background');
        // First destroy any existing background
        if (this.entranceCorridorBg) {
          console.log('🗑️ Destroying existing entrance corridor background before creating new one');
          this.entranceCorridorBg.destroy();
          this.entranceCorridorBg = null;
        }
        const entranceCorridorBackground = this.add.rectangle(80, 280, 60, 140, 0xffffff);
        entranceCorridorBackground.setDepth(1);
        entranceCorridorBackground.setStrokeStyle(3, 0x000000);
        this.entranceCorridorBg = entranceCorridorBackground;
        console.log('✅ Entrance corridor background created and assigned:', this.entranceCorridorBg);
        
        // Start new visitor sequence (reduced from 1000 to 500)
        console.log(`⏰ Starting visitor sequence in 0.5 seconds...`);
        this.time.delayedCall(500, () => {
          console.log(`🏃 Starting visitor walk animation...`);
          // New visitor walks to checkpoint with proper relative positioning
          const newTargetX = 400;
          const newDeltaX = newTargetX - visitor.x;
          
          // Calculate target positions for all elements while maintaining relative positioning
          const newAnimationTargets = visitorElements.map(element => ({
            element: element,
            targetX: element.x + newDeltaX
          }));
          
          // Animate all elements to their target positions with bobbing effect
          newAnimationTargets.forEach(({element, targetX}) => {
            this.tweens.add({
              targets: element,
              x: targetX,
              duration: 3000, // Slower movement
              ease: 'Power2'
            });
          });
          
          // Add vertical bobbing animation to simulate walking for new visitor
          visitorElements.forEach((element, index) => {
            const originalY = element.y;
            this.tweens.add({
              targets: element,
              y: originalY - 3 - (index % 2), // Slight up and down movement
              duration: 300,
              ease: 'Sine.easeInOut',
              yoyo: true,
              repeat: Math.floor(3000 / 600) - 1 // Repeat for duration of walk
            });
          });
          
          // Use a single tween for timing control
          this.tweens.add({
            targets: visitor,
            alpha: 1, // Dummy animation for timing
            duration: 3000, // Match the slower movement
            ease: 'Power2',
            onComplete: () => {
              console.log(`🏁 Visitor #${visitorCount} reached checkpoint!`);
              visitorAtDesk = true;
              enableAudio();
              
              // Automatically close entrance door when visitor reaches desk
              console.log('🔴 Automatically closing entrance door after visitor arrival');
              entranceDoor.setFillStyle(0x4a2c17); // Original brown door color
              entranceDoor.setStrokeStyle(3, 0x3d2914); // Restore border
              entranceHandle.setVisible(true); // Show door handle
              
              // Show ALL entrance door elements when closed (except sign board)
              entranceDoorShadow.setVisible(true); // Show door shadow
              entranceDoorFrame.setVisible(true); // Show door frame
              entranceUpperPanel.setVisible(true); // Show upper panel
              entranceLowerPanel.setVisible(true); // Show lower panel
              entranceHandleCenter.setVisible(true); // Show handle center
              entranceHandleBase.setVisible(true); // Show handle base
              scannerPanel.setVisible(true); // Show scanner panel
              scannerLight.setVisible(true); // Show scanner light
              scannerSlot.setVisible(true); // Show scanner slot
              scanText.setVisible(true); // Show SCAN text
              entranceHinge1.setVisible(true); // Show hinge 1
              entranceHinge2.setVisible(true); // Show hinge 2
              entranceHinge3.setVisible(true); // Show hinge 3
              doorWindow.setVisible(true); // Show window
              windowGridVertical.setVisible(true); // Show window grid vertical
              windowGridHorizontal.setVisible(true); // Show window grid horizontal
              idRequiredText.setVisible(true); // Show ID REQUIRED text
              
              // Remove white background when visitor reaches checkpoint
              console.log('🔍 Checking entrance corridor background:', this.entranceCorridorBg);
              if (this.entranceCorridorBg) {
                console.log('🗑️ Destroying entrance corridor background');
                this.entranceCorridorBg.destroy();
                this.entranceCorridorBg = null;
                console.log('✅ Entrance corridor background destroyed and nullified');
              } else {
                console.log('⚠️ No entrance corridor background to destroy');
              }
              
              const dialogue = getRandomDialogue();
              console.log(`💬 Playing dialogue:`, dialogue.text);
              createSubtitle(`"${dialogue.text}"`, dialogue.duration);
              
              // Play audio with proper synchronization
              try {
                this.sound.play('talking');
                console.log(`🎵 Playing new visitor dialogue after ${reason}`);
                this.time.delayedCall(dialogue.duration, () => {
                  this.sound.stopAll();
                  this.sound.sounds.forEach(sound => {
                    if (sound.isPlaying) sound.stop();
                  });
                  console.log(`🔇 New visitor dialogue audio stopped after ${reason}`);
                });
              } catch (error) {
                console.error('❌ Error playing new visitor dialogue sound:', error);
              }
              
              // Show ID card and animate it sliding onto your desk
              idCard.setVisible(true);
              idPhotoArea.setVisible(true);
              idText.setVisible(true);
              idNumber.setVisible(true);
              
              // Start ID card near visitor, then slide it onto your desk
              idCard.setPosition(430, 290);
              idPhotoArea.setPosition(430, 285);
              idText.setPosition(430, 300);
              idNumber.setPosition(430, 307);
              
              // Animate ID card sliding onto your desk
              this.tweens.add({
                targets: idCard,
                x: 400,
                y: 420,
                duration: 800,
                ease: 'Power2.out'
              });
              this.tweens.add({
                targets: idPhotoArea,
                x: 400,
                y: 415,
                duration: 800,
                ease: 'Power2.out'
              });
              this.tweens.add({
                targets: idText,
                x: 400,
                y: 430,
                duration: 800,
                ease: 'Power2.out'
              });
              this.tweens.add({
                targets: idNumber,
                x: 400,
                y: 437,
                duration: 800,
                ease: 'Power2.out'
              });
              
              // Show visitor reached checkpoint message
              const reachedText = this.add.text(400, 320, `Visitor #${visitorCount} presents identification`, {
                fontSize: '10px',
                fill: '#ffff00',
                fontFamily: 'Arial'
              }).setOrigin(0.5)
              
              // Remove message after 2 seconds
              this.time.delayedCall(2000, () => {
                reachedText.destroy();
              })
            }
          });
          
          this.tweens.add({
            targets: [briefcase],
            x: 415,
            duration: 3000, // Match slower movement
            ease: 'Power2'
          });
        });
      };
      
      // Function to eliminate mimic threat
      const eliminateMimic = () => {
        if (visitorAtDesk && threatDetected) {
          eliminationMode = true;
          
          // Create emergency alert system
          const createEmergencyAlert = () => {
            // Red flashing overlay
            const alertOverlay = this.add.rectangle(400, 300, 800, 600, 0xff0000).setAlpha(0.3).setDepth(300);
            
            // Emergency alert text
            const alertText = this.add.text(400, 100, 'EMERGENCY PROTOCOL ACTIVATED', {
              fontSize: '20px',
              fill: '#ff0000',
              fontFamily: 'Arial',
              fontStyle: 'bold'
            }).setOrigin(0.5).setDepth(301);
            
            const alertSubtext = this.add.text(400, 130, 'THREAT ELIMINATION IN PROGRESS', {
              fontSize: '12px',
              fill: '#ffaa00',
              fontFamily: 'Arial'
            }).setOrigin(0.5).setDepth(301);
            
            // Flashing effect
            this.tweens.add({
              targets: [alertOverlay, alertText, alertSubtext],
              alpha: 0,
              duration: 500,
              yoyo: true,
              repeat: 3
            });
            
            // Remove alert after animation
            this.time.delayedCall(3000, () => {
              alertOverlay.destroy();
              alertText.destroy();
              alertSubtext.destroy();
            });
          };
          
          createEmergencyAlert();
          
          // Check if visitor is actually a mimic or human and respond accordingly
          this.time.delayedCall(1000, () => {
            if (idCardData.isMimic) {
              // MIMIC ELIMINATION - Correct threat detection
              console.log('🎯 Correct! Eliminating actual mimic threat');
              
              // Update mimic detection count for achievements
              updateOfficerStats('mimicsDetected');
              currentShiftCorrectActions++;
              
              // Check for perfect shift achievement
              if (currentShiftCorrectActions >= PERFECT_SHIFT_THRESHOLD && currentShiftMistakes === 0) {
                updateOfficerStats('perfectShifts');
                // Reset shift tracking
                currentShiftCorrectActions = 0;
                currentShiftMistakes = 0;
                console.log('🎆 Perfect shift completed!');
              }
              
              // Change visitor appearance to reveal mimic nature
              visitor.setFillStyle(0x2a4a2a); // Greenish skin
              visitorHead.setFillStyle(0x1a3a1a); // Darker green head
              
              // Mimic panic dialogue - reveals true nature
              createSubtitle('"HOW DID YOU KNOW?! I THOUGHT MY DISGUISE WAS PERFECT!"', 4000, '#ff0000');
              
            } else {
              // HUMAN ELIMINATION - Wrong target (innocent human)
              console.log('💀 MISTAKE! Eliminated innocent human visitor');
              
              // Track mistake for perfect shift system
              currentShiftMistakes++;
              console.log(`❌ Mistake recorded. Current shift mistakes: ${currentShiftMistakes}`);
              
              // Human panic dialogue - confused and terrified
              createSubtitle('"WAIT! WHAT ARE YOU DOING?! I\'M HUMAN! THIS IS A MISTAKE!"', 4000, '#ffaa00');
            }
            
            // Play sound effect for dialogue
            try {
              this.sound.play('talking');
              this.time.delayedCall(4000, () => {
                this.sound.stopAll();
                this.sound.sounds.forEach(sound => {
                  if (sound.isPlaying) sound.stop();
                });
                console.log('🔇 Elimination dialogue audio stopped');
              });
            } catch (error) {
              console.error('❌ Error playing elimination dialogue sound:', error);
            }
            
            // Security laser effect
            this.time.delayedCall(2000, () => {
              const laser = this.add.rectangle(400, 300, 10, 600, 0xff0000).setDepth(250);
              this.tweens.add({
                targets: laser,
                scaleX: 3,
                alpha: 0,
                duration: 1000,
                onComplete: () => laser.destroy()
              });
              
              // Elimination sound effect (visual representation)
              const explosionEffect = this.add.circle(400, 300, 50, 0xffaa00).setDepth(250);
              this.tweens.add({
                targets: explosionEffect,
                scaleX: 4,
                scaleY: 4,
                alpha: 0,
                duration: 800,
                onComplete: () => explosionEffect.destroy()
              });
              
              // Different final words based on visitor type
              if (idCardData.isMimic) {
                // Mimic final words - threatening
                createSubtitle('"NOOOO! THE COLONY WILL AVENGE ME!"', 3000, '#ff0000');
              } else {
                // Human final words - desperate plea
                createSubtitle('"PLEASE... I HAVE A FAMILY... WHY...?"', 3000, '#ffaa00');
              }
              
              // Play sound effect for final words
              try {
                this.sound.play('talking');
                this.time.delayedCall(3000, () => {
                  this.sound.stopAll();
                  this.sound.sounds.forEach(sound => {
                    if (sound.isPlaying) sound.stop();
                  });
                  console.log('🔇 Final words audio stopped');
                });
              } catch (error) {
                console.error('❌ Error playing final words sound:', error);
              }
              
              // Eliminate visitor with dramatic effect
              this.time.delayedCall(1000, () => {
                this.tweens.add({
                  targets: [visitor, visitorHead, visitorHat, briefcase, idCard, idPhotoArea, idText, idNumber],
                  alpha: 0,
                  scaleX: 0.1,
                  scaleY: 0.1,
                  rotation: Math.PI * 2,
                  duration: 1500,
                  onComplete: () => {
                    visitor.destroy();
                    visitorHead.destroy();
                    visitorHat.destroy();
                    briefcase.destroy();
                    idCard.destroy();
                    idPhotoArea.destroy();
                    idText.destroy();
                    idNumber.destroy();
                    
                    // Different success/failure messages based on visitor type
                    if (idCardData.isMimic) {
                      // Successful mimic elimination
                      const successText = this.add.text(400, 300, `Visitor #${visitorCount} THREAT ELIMINATED`, {
                        fontSize: '16px',
                        fill: '#00ff00',
                        fontFamily: 'Arial',
                        fontStyle: 'bold'
                      }).setOrigin(0.5).setDepth(200);
                      
                      const bonusText = this.add.text(400, 330, 'Excellent work, Agent. The facility is secure.', {
                        fontSize: '12px',
                        fill: '#00aa00',
                        fontFamily: 'Arial'
                      }).setOrigin(0.5).setDepth(200);
                      
                      const nextText = this.add.text(400, 360, `Next visitor (#${visitorCount + 1}) incoming in 2 seconds...`, {
                        fontSize: '10px',
                        fill: '#ffff00',
                        fontFamily: 'Arial'
                      }).setOrigin(0.5).setDepth(200);
                      
                      // Reset for next visitor
                      this.time.delayedCall(2000, () => {
                        console.log('🕐 2 seconds elapsed, cleaning up messages...');
                        successText.destroy();
                        bonusText.destroy();
                        nextText.destroy();
                        
                        console.log('🚀 About to spawn new visitor after mimic elimination...');
                        spawnNewVisitor('elimination');
                      });
                      
                    } else {
                      // Wrongful human elimination - mission failure
                      const failureText = this.add.text(400, 300, `INNOCENT HUMAN ELIMINATED`, {
                        fontSize: '16px',
                        fill: '#ff0000',
                        fontFamily: 'Arial',
                        fontStyle: 'bold'
                      }).setOrigin(0.5).setDepth(200);
                      
                      const errorText = this.add.text(400, 330, 'CRITICAL ERROR: You killed an innocent person!', {
                        fontSize: '12px',
                        fill: '#ff6666',
                        fontFamily: 'Arial'
                      }).setOrigin(0.5).setDepth(200);
                      
                      const consequenceText = this.add.text(400, 360, 'Mission compromised. Authorities will investigate.', {
                        fontSize: '10px',
                        fill: '#ffaa00',
                        fontFamily: 'Arial'
                      }).setOrigin(0.5).setDepth(200);
                      
                      const continueText = this.add.text(400, 390, `Next visitor (#${visitorCount + 1}) incoming in 3 seconds...`, {
                        fontSize: '10px',
                        fill: '#888888',
                        fontFamily: 'Arial'
                      }).setOrigin(0.5).setDepth(200);
                      
                      // Longer delay for failure scenario
                      this.time.delayedCall(3000, () => {
                        console.log('🕐 3 seconds elapsed, cleaning up failure messages...');
                        failureText.destroy();
                        errorText.destroy();
                        consequenceText.destroy();
                        continueText.destroy();
                        
                        console.log('🚀 About to spawn new visitor after human elimination error...');
                        spawnNewVisitor('elimination');
                      });
                    }
                  }
                });
              });
            });
          });
        }
      };
      
      // Function to approve visitor and make them exit
      const approveVisitor = () => {
        console.log('🚀 Approval process started. Visitor at desk:', visitorAtDesk, 'Already approved:', visitorApproved);
        
        if (visitorAtDesk && !visitorApproved) {
          visitorApproved = true;
          console.log('✅ Visitor approved! Starting exit sequence...');
          
          // Show approval message
          const approvalText = this.add.text(400, 340, 'CLEARANCE APPROVED - Visitor may proceed', {
            fontSize: '10px',
            fill: '#00ff00',
            fontFamily: 'Arial'
          }).setOrigin(0.5)
          
          // Visitor response to approval
          createSubtitle('"Thank you, officer. Have a pleasant evening."', 2800, '#00ff00')
          
          // Play sound effect for approval response
          try {
            this.sound.play('talking');
            this.time.delayedCall(2800, () => {
              this.sound.stopAll();
              this.sound.sounds.forEach(sound => {
                if (sound.isPlaying) sound.stop();
              });
              console.log('🔇 Approval response audio stopped');
            });
          } catch (error) {
            console.error('❌ Error playing approval response sound:', error);
          }
          
          // Stamp approval sound effect (visual)
          const stampEffect = this.add.circle(450, 430, 20, 0xff0000).setAlpha(0.7)
          this.tweens.add({
            targets: stampEffect,
            scaleX: 1.5,
            scaleY: 1.5,
            alpha: 0,
            duration: 500
          })
          
          // Wait a moment then start exit animation (reduced from 2000 to 1000)
          this.time.delayedCall(1000, () => {
            approvalText.destroy();
            
            // Walk to exit door with proper relative positioning
            const exitTargetX = 700;
            const exitDeltaX = exitTargetX - visitor.x;
            
            // Calculate target positions for all elements while maintaining relative positioning
            const exitAnimationTargets = visitorElements.map(element => ({
              element: element,
              targetX: element.x + exitDeltaX
            }));
            
            // Animate all elements to their target positions with bobbing
            exitAnimationTargets.forEach(({element, targetX}) => {
              this.tweens.add({
                targets: element,
                x: targetX,
                duration: 2000, // Slower exit walk
                ease: 'Power2'
              });
            });
            
            // Add bobbing animation for exit walk
            visitorElements.forEach((element, index) => {
              const originalY = element.y;
              this.tweens.add({
                targets: element,
                y: originalY - 2 - (index % 2), // Gentle movement for normal exit
                duration: 400,
                ease: 'Sine.easeInOut',
                yoyo: true,
                repeat: Math.floor(2000 / 800) - 1 // Repeat for duration of exit walk
              });
            });
            
            // Use a single tween for timing control
            this.tweens.add({
              targets: visitor,
              alpha: 1, // Dummy animation for timing
              duration: 2000, // Match slower exit walk
              ease: 'Power2',
              onComplete: () => {
                visitorWaitingAtExit = true;
                console.log('🚪 Visitor reached exit door - waiting for door to open...');
                
                // Check if exit door is already open
                if (exitDoorOpen) {
                  console.log('🟢 Exit door is open - visitor proceeding...');
                  continueVisitorExit();
                } else {
                  console.log('🔴 Exit door is closed - visitor waiting...');
                  createSubtitle('"Could you please open the exit door?"', 2500, '#ffff00');
                  
                  // Play waiting sound
                  try {
                    this.sound.play('talking');
                    this.time.delayedCall(2500, () => {
                      this.sound.stopAll();
                      this.sound.sounds.forEach(sound => {
                        if (sound.isPlaying) sound.stop();
                      });
                    });
                  } catch (error) {
                    console.error('❌ Error playing waiting sound:', error);
                  }
                }
              }
            })
            
            // Move briefcase and ID card with visitor to exit (including all ID elements)
            this.tweens.add({
              targets: [briefcase, idCard, idPhotoArea, idText, idNumber],
              x: 720, // Stop at exit door
              duration: 2000, // Match slower exit walk
              ease: 'Power2'
            })
          })
        } else {
          console.log('❌ Cannot approve visitor. Visitor at desk:', visitorAtDesk, 'Already approved:', visitorApproved);
        }
      }
      
      // Interactive elements - Computer for database lookup (no auto-threat detection)
      monitor.setInteractive()
      monitor.on('pointerdown', () => {
        enableAudio(); // Enable audio on click
        console.log('💻 Computer clicked. Visitor at desk:', visitorAtDesk);
        
        if (visitorAtDesk) {
          console.log('🔍 Opening database interface...');
          createComputerUI();
          if (!idChecked) {
            idChecked = true;
            console.log('✅ ID verification completed - manual assessment required');
          }
        } else {
          console.log('❌ No visitor to check');
          this.add.text(180, 360, 'NO SUBJECT DETECTED', {
            fontSize: '6px',
            fill: '#ff0000',
            fontFamily: 'monospace'
          }).setOrigin(0.5)
        }
      })
      
      // Make ID card clickable when visitor is at desk and draggable
      idCard.setInteractive({ draggable: true })
      
      let isDragging = false;
      let dragStartTime = 0;
      let dragStartX = 0;
      let dragStartY = 0;
      let hasSignificantDrag = false;
      
      idCard.on('pointerdown', (pointer) => {
        enableAudio(); // Enable audio on click
        isDragging = false;
        hasSignificantDrag = false;
        dragStartTime = Date.now();
        dragStartX = pointer.x;
        dragStartY = pointer.y;
      })
      
      idCard.on('pointerup', () => {
        // Only open detailed view if it was a short click without significant dragging
        if (!hasSignificantDrag && visitorAtDesk) {
          createIDCardUI();
        }
        // Reset flags
        isDragging = false;
        hasSignificantDrag = false;
      })
      
      // Add drag functionality for initial ID card and all its elements
      idCard.on('dragstart', () => {
        console.log('📝 Started dragging ID card');
        isDragging = true;
      });
      
      idCard.on('drag', (pointer, dragX, dragY) => {
        // Calculate drag distance and time
        const dragDistance = Math.sqrt(
          Math.pow(pointer.x - dragStartX, 2) + Math.pow(pointer.y - dragStartY, 2)
        );
        const dragTime = Date.now() - dragStartTime;
        
        // Consider it significant drag if moved > 20 pixels OR dragged > 300ms
        if (dragDistance > 20 || dragTime > 300) {
          hasSignificantDrag = true;
        }
        
        // Move all ID elements together when dragging
        idCard.setPosition(dragX, dragY);
        idPhotoArea.setPosition(dragX, dragY - 5);
        idText.setPosition(dragX, dragY + 10);
        idNumber.setPosition(dragX, dragY + 17);
      });
      
      idCard.on('dragend', () => {
        console.log('📝 Stopped dragging ID card');
        
        // Only check for approval if it was a significant drag
        if (hasSignificantDrag) {
          // Check if ID was dragged to visitor area (approval zone)
          const visitorZoneX = idCard.x >= 350 && idCard.x <= 450;
          const visitorZoneY = idCard.y >= 250 && idCard.y <= 350;
          
          if (visitorZoneX && visitorZoneY && visitorAtDesk && !visitorApproved) {
            console.log('✅ ID dragged to visitor - APPROVING!');
            // Auto-approve visitor when ID is dragged back to them
            approveVisitor();
            return; // Exit early, don't do boundary checking
          }
        }
        
        // Ensure ID stays within desk bounds (desk area coordinates)
        const x = Math.max(200, Math.min(600, idCard.x));
        const y = Math.max(380, Math.min(480, idCard.y));
        
        if (x !== idCard.x || y !== idCard.y) {
          // Animate back to valid position if dragged outside desk
          this.tweens.add({
            targets: idCard,
            x: x,
            y: y,
            duration: 300,
            ease: 'Power2.out',
            onUpdate: () => {
              idPhotoArea.setPosition(idCard.x, idCard.y - 5);
              idText.setPosition(idCard.x, idCard.y + 10);
              idNumber.setPosition(idCard.x, idCard.y + 17);
            }
          });
        }
      })
      
      phoneBase.setInteractive()
      phoneBase.on('pointerdown', () => {
        this.add.text(580, 420, 'LINE BUSY...', {
          fontSize: '5px',
          fill: '#ffff00',
          fontFamily: 'monospace'
        }).setOrigin(0.5)
      })
    }

    function update() {
      // Game update loop
    }

    // Phaser game configuration
    const config = {
      type: Phaser.AUTO,
      width: 800,
      height: 600,
      parent: gameRef.current,
      backgroundColor: '#2c3e50',
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        fullscreenTarget: gameRef.current
      },
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { y: 300 },
          debug: false
        }
      },
      scene: {
        preload: preload,
        create: create,
        update: update
      }
    }

    // Initialize Phaser game
    if (window.Phaser && !phaserGameRef.current) {
      phaserGameRef.current = new Phaser.Game(config)
    }

    // Cleanup function
    return () => {
      if (phaserGameRef.current) {
        phaserGameRef.current.destroy(true)
        phaserGameRef.current = null
      }
    }
  }, [])

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4">
      <h1 className="text-4xl font-bold text-white mb-8">Horror Game - Mimic Identification Bureau</h1>
      
      <div className="bg-gray-800 p-6 rounded-lg shadow-2xl">
        <div 
          ref={gameRef} 
          className="border-4 border-gray-600 rounded-lg overflow-hidden"
          style={{ width: '800px', height: '600px' }}
        />
      </div>
      
      <div className="mt-6 text-center text-gray-300 max-w-2xl">
        <p className="mb-2">🕵️ Security Checkpoint Simulator</p>
        <p className="text-sm mb-2">You are an identification officer. Verify visitor IDs against the database.</p>
        <div className="text-xs text-gray-400 space-y-1">
          <p>• Click the <span className="text-blue-400">computer monitor</span> to check database (NO auto-detection)</p>
          <p>• Click/drag the <span className="text-green-400">ID card</span> to inspect and move around desk</p>
          <p>• Click the <span className="text-yellow-400">interrogation paper</span> to ask security questions</p>
          <p>• <span className="text-green-400">Drag ID to visitor</span> to approve HUMANS (proper verification)</p>
          <p>• <span className="text-orange-400">Open exit door</span> = visitors ESCAPE unverified (security breach!)</p>
          <p>• Click the <span className="text-red-400">red alarm button</span> to eliminate MIMICS</p>
          <p className="text-purple-400">• Press <span className="font-bold">F</span> for fullscreen | Press <span className="font-bold">E</span> for emergency elimination | Press <span className="font-bold">S</span> to spawn visitor</p>
          <p className="text-red-400 mt-2">⚠️ YOU MUST MANUALLY DECIDE - system won't tell you who is human/mimic!</p>
          <p className="text-orange-400">Look for: misspelled names, invalid dates, corrupted photos, strange dialogue, suspicious answers</p>
          <p className="text-red-500 font-bold">👹 WARNING: If you let a MIMIC exit, it will transform into a MONSTER and attack you!</p>
          <p className="text-yellow-400">WRONG CHOICE = GAME OVER! Trust your instincts!</p>
        </div>
      </div>
    </div>
  )
}

export default App
