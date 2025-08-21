"use client"

import { useEffect, useRef } from "react"

export default function ThreeBackground() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (typeof window === "undefined") return

    let scene: any,
      camera: any,
      renderer: any,
      stars: any[] = [],
      nebula: any,
      animationId: number

    const init = async () => {
      // Dynamically import Three.js
      const THREE = await import("three")

      // Scene setup
      scene = new THREE.Scene()
      camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })

      renderer.setSize(window.innerWidth, window.innerHeight)
      renderer.setClearColor(0x000000, 0)

      if (mountRef.current) {
        mountRef.current.appendChild(renderer.domElement)
      }

      const createStarField = (count: number, size: number, distance: number, color: number) => {
        const starGeometry = new THREE.BufferGeometry()
        const positions = new Float32Array(count * 3)
        const colors = new Float32Array(count * 3)
        const sizes = new Float32Array(count)

        for (let i = 0; i < count * 3; i += 3) {
          positions[i] = (Math.random() - 0.5) * distance
          positions[i + 1] = (Math.random() - 0.5) * distance
          positions[i + 2] = (Math.random() - 0.5) * distance

          const starColor = new THREE.Color(color)
          colors[i] = starColor.r
          colors[i + 1] = starColor.g
          colors[i + 2] = starColor.b

          sizes[i / 3] = size * (0.5 + Math.random() * 0.5)
        }

        starGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3))
        starGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3))
        starGeometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1))

        const starMaterial = new THREE.PointsMaterial({
          size: size,
          transparent: true,
          opacity: 0.8,
          vertexColors: true,
          blending: THREE.AdditiveBlending,
        })

        return new THREE.Points(starGeometry, starMaterial)
      }

      // Create multiple star layers
      const starField1 = createStarField(3000, 2, 2000, 0xffffff)
      const starField2 = createStarField(1500, 1.5, 1500, 0xaaaaff)
      const starField3 = createStarField(800, 3, 1000, 0xffaaaa)

      scene.add(starField1)
      scene.add(starField2)
      scene.add(starField3)

      const nebulaGeometry = new THREE.PlaneGeometry(200, 200, 32, 32)
      const nebulaMaterial = new THREE.ShaderMaterial({
        uniforms: {
          time: { value: 0 },
          color1: { value: new THREE.Color(0x1a1a2e) },
          color2: { value: new THREE.Color(0x16213e) },
          color3: { value: new THREE.Color(0x0f3460) },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float time;
          uniform vec3 color1;
          uniform vec3 color2;
          uniform vec3 color3;
          varying vec2 vUv;
          
          void main() {
            vec2 uv = vUv;
            float noise = sin(uv.x * 10.0 + time * 0.5) * sin(uv.y * 10.0 + time * 0.3) * 0.5 + 0.5;
            vec3 color = mix(color1, color2, noise);
            color = mix(color, color3, sin(time * 0.2) * 0.5 + 0.5);
            gl_FragColor = vec4(color, 0.3);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
      })

      nebula = new THREE.Mesh(nebulaGeometry, nebulaMaterial)
      nebula.position.z = -100
      scene.add(nebula)

      for (let i = 0; i < 80; i++) {
        const geometry = new THREE.SphereGeometry(0.3 + Math.random() * 0.7, 8, 8)
        const material = new THREE.MeshBasicMaterial({
          color: new THREE.Color().setHSL(0.6 + Math.random() * 0.4, 0.8, 0.6),
          transparent: true,
          opacity: 0.7,
        })

        const particle = new THREE.Mesh(geometry, material)
        particle.position.set((Math.random() - 0.5) * 150, (Math.random() - 0.5) * 150, (Math.random() - 0.5) * 150)

        // Add custom properties for animation
        ;(particle as any).velocity = {
          x: (Math.random() - 0.5) * 0.02,
          y: (Math.random() - 0.5) * 0.02,
          z: (Math.random() - 0.5) * 0.02,
        }
        ;(particle as any).originalPosition = particle.position.clone()

        stars.push(particle)
        scene.add(particle)
      }

      camera.position.z = 50

      const animate = () => {
        animationId = requestAnimationFrame(animate)

        const time = Date.now() * 0.001

        // Update nebula shader
        if (nebula.material.uniforms) {
          nebula.material.uniforms.time.value = time
        }

        // Smooth camera movement based on mouse position
        const mouseX = (window.innerWidth / 2 - (window as any).mouseX || 0) * 0.00005
        const mouseY = (window.innerHeight / 2 - (window as any).mouseY || 0) * 0.00005

        camera.position.x += (mouseX - camera.position.x) * 0.05
        camera.position.y += (mouseY - camera.position.y) * 0.05

        // Rotate star fields at different speeds
        starField1.rotation.x += 0.0003
        starField1.rotation.y += 0.0005
        starField2.rotation.x += 0.0002
        starField2.rotation.y += 0.0003
        starField3.rotation.x += 0.0001
        starField3.rotation.y += 0.0002

        // Enhanced particle animation with physics
        stars.forEach((star, index) => {
          const particle = star as any

          // Update position based on velocity
          particle.position.add(particle.velocity)

          // Add floating motion
          particle.position.y += Math.sin(time * 0.5 + index * 0.1) * 0.005
          particle.position.x += Math.cos(time * 0.3 + index * 0.15) * 0.003

          // Rotate particles
          particle.rotation.x += 0.005 + index * 0.0001
          particle.rotation.y += 0.008 + index * 0.0001

          // Boundary check and reset
          if (Math.abs(particle.position.x) > 100 || Math.abs(particle.position.y) > 100) {
            particle.position.copy(particle.originalPosition)
          }

          // Pulsing opacity
          particle.material.opacity = 0.4 + Math.sin(time * 2 + index) * 0.3
        })

        // Subtle scene rotation
        scene.rotation.y += 0.0001

        renderer.render(scene, camera)
      }

      animate()

      const handleMouseMove = (event: MouseEvent) => {
        ;(window as any).mouseX = event.clientX
        ;(window as any).mouseY = event.clientY
      }

      // Handle resize
      const handleResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight
        camera.updateProjectionMatrix()
        renderer.setSize(window.innerWidth, window.innerHeight)
      }

      window.addEventListener("resize", handleResize)
      window.addEventListener("mousemove", handleMouseMove)

      return () => {
        window.removeEventListener("resize", handleResize)
        window.removeEventListener("mousemove", handleMouseMove)
        if (animationId) {
          cancelAnimationFrame(animationId)
        }
      }
    }

    init()

    return () => {
      if (mountRef.current && renderer) {
        mountRef.current.removeChild(renderer.domElement)
      }
      if (animationId) {
        cancelAnimationFrame(animationId)
      }
    }
  }, [])

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 -z-10 pointer-events-none"
      style={{
        background: `
          radial-gradient(ellipse at top, rgba(15, 52, 96, 0.3) 0%, transparent 50%),
          radial-gradient(ellipse at bottom, rgba(26, 26, 46, 0.4) 0%, transparent 50%),
          linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 30%, #16213e 70%, #0f3460 100%)
        `,
      }}
    />
  )
}
