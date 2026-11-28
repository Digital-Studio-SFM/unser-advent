import { useEffect, useRef } from 'react'
import { PortalFlyinLayer, type PortalFlyinHandle } from './PortalFlyinLayer'
import type { PersonId } from '../data/people'
import { themeForDay, type PortalTheme } from '../data/portalTheme'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'

interface PortalCinematicProps {
  day: number
  person: PersonId
  origin?: { x: number; y: number }
  onComplete: () => void
}

/** Soft cinematic vignette + gentle warp toward center during suck. */
const FinishPassShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uVignette: { value: 0.55 },
    uWarp: { value: 0 },
    uFlash: { value: 0 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uVignette;
    uniform float uWarp;
    uniform float uFlash;
    varying vec2 vUv;
    void main() {
      vec2 uv = vUv - 0.5;
      float r = length(uv);
      uv *= 1.0 - uWarp * r * r;
      uv += 0.5;
      vec4 color = texture2D(tDiffuse, uv);
      float vig = smoothstep(1.15, 0.25, r);
      color.rgb *= mix(1.0 - uVignette, 1.0, vig);
      color.rgb = mix(color.rgb, vec3(1.0, 0.96, 0.88), uFlash);
      gl_FragColor = color;
    }
  `,
}

function createPortalFrame(theme: PortalTheme): THREE.Group {
  const group = new THREE.Group()
  const s = theme.ringScale

  const metal = new THREE.MeshStandardMaterial({
    color: 0x1a2236,
    metalness: 0.9,
    roughness: 0.32,
  })
  const gold = new THREE.MeshStandardMaterial({
    color: theme.primary,
    metalness: 0.95,
    roughness: 0.22,
    emissive: theme.primary,
    emissiveIntensity: 0.35,
  })
  const ice = new THREE.MeshStandardMaterial({
    color: theme.secondary,
    metalness: 0.55,
    roughness: 0.2,
    emissive: theme.secondary,
    emissiveIntensity: 0.45,
  })

  const outer = new THREE.Mesh(new THREE.TorusGeometry(2.15 * s, 0.14, 32, 128), metal)
  group.add(outer)
  const mid = new THREE.Mesh(new THREE.TorusGeometry(1.95 * s, 0.055, 24, 128), gold)
  group.add(mid)
  const inner = new THREE.Mesh(new THREE.TorusGeometry(1.72 * s, 0.035, 20, 128), ice)
  group.add(inner)

  for (let i = 0; i < theme.gemCount; i++) {
    const a = (i / theme.gemCount) * Math.PI * 2
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), gold)
    gem.position.set(Math.cos(a) * 2.15 * s, Math.sin(a) * 2.15 * s, 0.05)
    gem.rotation.z = a
    group.add(gem)
  }

  return group
}

function softGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 64
  c.height = 64
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.25, 'rgba(255,240,200,0.85)')
  g.addColorStop(0.55, 'rgba(255,200,120,0.25)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createHorizon(theme: PortalTheme): THREE.Mesh {
  const primary = new THREE.Color(theme.primary)
  const secondary = new THREE.Color(theme.secondary)
  const accent = new THREE.Color(theme.accent)
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uPower: { value: 0 },
      uArms: { value: theme.swirlArms },
      uSpeed: { value: theme.swirlSpeed },
      uA: { value: primary },
      uB: { value: secondary },
      uC: { value: accent },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uPower;
      uniform float uArms;
      uniform float uSpeed;
      uniform vec3 uA;
      uniform vec3 uB;
      uniform vec3 uC;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
      }

      void main() {
        vec2 p = vUv - 0.5;
        float r = length(p) * 2.0;
        float a = atan(p.y, p.x);

        float swirl = a * uArms - uTime * uSpeed + r * 6.0;
        float n = noise(vec2(cos(swirl), sin(swirl)) * 3.0 + uTime * 0.35);
        n += 0.5 * noise(vec2(cos(swirl * 2.0), sin(swirl * 2.0)) * 4.5 - uTime * 0.6);
        n = clamp(n, 0.0, 1.0);

        // Dark center, bright swirling ring — readable, not a white blob
        float disk = smoothstep(1.02, 0.15, r);
        float hole = smoothstep(0.08, 0.38, r);
        float core = exp(-pow(r * 3.2, 2.0)) * 0.35;
        float rim = pow(smoothstep(0.72, 0.98, r) * smoothstep(1.06, 0.9, r), 0.65);

        vec3 voidCol = vec3(0.02, 0.03, 0.06);
        vec3 col = mix(voidCol, uA, n * hole);
        col = mix(col, uC, (1.0 - hole) * 0.45);
        col = mix(col, uB, rim * 0.7);
        col += uA * core;
        col *= disk;

        float alpha = disk * (0.75 * hole + 0.35) * uPower;
        alpha = max(alpha, rim * 0.85 * uPower);
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
      }
    `,
  })
  return new THREE.Mesh(new THREE.CircleGeometry(1.72, 128), mat)
}

function createDust(glow: THREE.Texture, theme: PortalTheme): THREE.Points {
  const count = 4200
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const speeds = new Float32Array(count)

  for (let i = 0; i < count; i++) {
    const radius = 0.2 + Math.pow(Math.random(), 0.4) * 2.6
    const angle = Math.random() * Math.PI * 2
    const z = (Math.random() - 0.5) * 16
    positions[i * 3] = Math.cos(angle) * radius
    positions[i * 3 + 1] = Math.sin(angle) * radius
    positions[i * 3 + 2] = z
    speeds[i] = 0.4 + Math.random() * 2.2

    const warm = Math.random() > 0.4
    const c = warm
      ? new THREE.Color().setHSL(theme.particleHue + Math.random() * 0.04, theme.particleSat, 0.66)
      : new THREE.Color().setHSL((theme.particleHue + 0.5) % 1, theme.particleSat * 0.8, 0.7)
    colors[i * 3] = c.r
    colors[i * 3 + 1] = c.g
    colors[i * 3 + 2] = c.b
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geo.userData.speeds = speeds

  return new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      size: 0.12,
      map: glow,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    }),
  )
}

function createWormhole(theme: PortalTheme): THREE.Mesh {
  const primary = new THREE.Color(theme.primary)
  const secondary = new THREE.Color(theme.secondary)
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.BackSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPower: { value: 0 },
      uA: { value: primary },
      uB: { value: secondary },
      uSpeed: { value: theme.swirlSpeed },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uPower;
      uniform vec3 uA;
      uniform vec3 uB;
      uniform float uSpeed;
      varying vec2 vUv;
      void main() {
        float bands = abs(sin((vUv.y * 28.0 - uTime * (5.0 + uSpeed)) * 3.14159));
        float ridge = pow(bands, 6.0);
        float sweep = pow(abs(sin(vUv.x * 18.0 + uTime * uSpeed)), 3.0);
        vec3 col = mix(uA, uB, sweep);
        float alpha = (0.08 + ridge * 0.55 + sweep * 0.12) * uPower;
        alpha *= smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  })
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 2.35, 22, 64, 1, true), mat)
  mesh.rotation.x = Math.PI / 2
  mesh.position.z = -8
  return mesh
}

export function PortalCinematic({ day, person, origin, onComplete }: PortalCinematicProps) {
  const mountRef = useRef<HTMLDivElement | null>(null)
  const overlayRef = useRef<HTMLDivElement | null>(null)
  const flyinRef = useRef<PortalFlyinHandle | null>(null)
  const doneRef = useRef(false)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let width = window.innerWidth
    let height = window.innerHeight
    doneRef.current = false

    const theme = themeForDay(day, person)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(theme.bg)
    scene.fog = new THREE.FogExp2(theme.bg, 0.035)

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 80)
    camera.position.set(0, 0.35, 7.5)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(width, height)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    // Tone mapping happens in OutputPass — avoid double mapping (was blowing out to white)
    renderer.toneMapping = THREE.NoToneMapping
    mount.appendChild(renderer.domElement)

    const composer = new EffectComposer(renderer)
    composer.addPass(new RenderPass(scene, camera))
    const bloom = new UnrealBloomPass(new THREE.Vector2(width, height), theme.bloom, 0.4, 0.95)
    composer.addPass(bloom)
    const finishPass = new ShaderPass(FinishPassShader)
    composer.addPass(finishPass)
    const output = new OutputPass()
    composer.addPass(output)

    const hemi = new THREE.HemisphereLight(0xb7d8e8, 0x1a1510, 0.55)
    scene.add(hemi)
    const key = new THREE.SpotLight(0xffe2a8, 40, 30, Math.PI / 5, 0.4, 1.2)
    key.position.set(3, 5, 6)
    scene.add(key)
    const portalLight = new THREE.PointLight(theme.primary, 0, 12)
    portalLight.position.set(0, 0, 0.8)
    scene.add(portalLight)
    const rim = new THREE.PointLight(theme.secondary, 0, 14)
    rim.position.set(-2.5, 1.5, 3)
    scene.add(rim)

    const glowMap = softGlowTexture()

    const frame = createPortalFrame(theme)
    frame.scale.setScalar(0.01)
    scene.add(frame)

    const horizon = createHorizon(theme)
    horizon.position.z = 0.02
    scene.add(horizon)

    const dust = createDust(glowMap, theme)
    scene.add(dust)

    const wormhole = createWormhole(theme)
    scene.add(wormhole)

    const clock = new THREE.Clock()
    let raf = 0

    const finish = () => {
      if (doneRef.current) return
      doneRef.current = true
      onComplete()
    }

    const onResize = () => {
      width = window.innerWidth
      height = window.innerHeight
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
      composer.setSize(width, height)
      bloom.setSize(width, height)
    }
    window.addEventListener('resize', onResize)

    const ox = origin ? (origin.x / width) * 2 - 1 : 0
    const oy = origin ? -(origin.y / height) * 2 + 1 : 0

    const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3)
    const easeInOut = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2)

    const animate = () => {
      const t = clock.getElapsedTime()

      // Short intro, then the fly-in is on screen before any loop seam
      const awaken = easeOutCubic(smoothstep(0, 0.45, t))
      const open = easeInOut(smoothstep(0.15, 0.85, t))
      const climb = easeOutCubic(smoothstep(0.3, 1.05, t))
      const present = easeInOut(smoothstep(0.9, 1.45, t))
      const dive = easeInOut(smoothstep(3.2, 4.5, t))
      const flash = smoothstep(4.15, 4.7, t)

      frame.scale.setScalar(0.01 + awaken * 0.99)
      frame.rotation.z = awaken * 0.15 + t * theme.spin
      frame.rotation.x = Math.sin(t * 0.35) * 0.04

      const horizonMat = horizon.material as THREE.ShaderMaterial
      horizonMat.uniforms.uTime.value = t

      portalLight.intensity = open * 16 + present * 6
      rim.intensity = open * 10
      bloom.strength = 0.08 + open * 0.05 + dive * 0.12
      bloom.threshold = 0.98
      bloom.radius = 0.28
      finishPass.uniforms.uWarp.value = dive * 0.55
      finishPass.uniforms.uFlash.value = flash * 0.85
      finishPass.uniforms.uVignette.value = 0.55 + dive * 0.12

      // Dust spiral
      const pos = dust.geometry.getAttribute('position') as THREE.BufferAttribute
      const speeds = dust.geometry.userData.speeds as Float32Array
      for (let i = 0; i < pos.count; i++) {
        let z = pos.getZ(i) + speeds[i] * (0.04 + dive * 0.28)
        if (z > 5) z -= 16
        const x = pos.getX(i)
        const y = pos.getY(i)
        const ang = 0.022 + open * 0.05
        pos.setXYZ(
          i,
          (x * Math.cos(ang) - y * Math.sin(ang)) * (1 - dive * 0.01),
          (x * Math.sin(ang) + y * Math.cos(ang)) * (1 - dive * 0.01),
          z,
        )
      }
      pos.needsUpdate = true
      ;(dust.material as THREE.PointsMaterial).opacity = 0.25 + open * 0.4 + dive * 0.25
      ;(dust.material as THREE.PointsMaterial).size = 0.07 + dive * 0.05

      const wormMat = wormhole.material as THREE.ShaderMaterial
      wormMat.uniforms.uTime.value = t
      wormMat.uniforms.uPower.value = Math.max(0, dive - 0.15)
      wormhole.position.z = -8 + dive * 6
      wormhole.rotation.z = t * 0.35 * dive
      wormhole.visible = dive > 0.12

      // Video robot floats on its own layer above the portal
      flyinRef.current?.setProgress(climb, dive)
      horizonMat.uniforms.uPower.value = open * (1 - present * 0.15) * (1 - dive * 0.35)
      frame.visible = dive < 0.85
      horizon.visible = dive < 0.9

      // Wide locked-off portal shot — robot is composited in HTML above
      const camZ = 9.4 - awaken * 0.3 - dive * 10.2
      const camX = ox * 0.55 * (1 - awaken)
      const camY = 0.35 + oy * 0.3 * (1 - awaken)
      camera.position.set(camX, camY, dive > 0.15 ? camZ : Math.max(camZ, 8.6))
      camera.lookAt(0, 0.15, dive > 0.15 ? -dive * 5 : 0)
      camera.fov = 42 + dive * 22
      camera.updateProjectionMatrix()

      if (overlayRef.current) {
        overlayRef.current.style.setProperty('--c-op', String(Math.min(1, awaken * 1.2)))
        overlayRef.current.style.setProperty('--c-flash', String(flash))
        overlayRef.current.dataset.phase =
          dive > 0.2 ? 'dive' : climb > 0.3 ? 'reveal' : 'awaken'
      }

      composer.render()

      if (t >= 4.85) {
        finish()
        return
      }
      raf = requestAnimationFrame(animate)
    }
    raf = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      composer.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement)
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose()
          const mat = obj.material
          if (Array.isArray(mat)) mat.forEach((m) => m.dispose())
          else mat.dispose()
        }
      })
    }
  }, [day, person, origin, onComplete])

  return (
    <div
      className="portal-cinematic"
      role="presentation"
      onClick={() => {
        if (!doneRef.current) {
          doneRef.current = true
          onComplete()
        }
      }}
    >
      <div className="portal-cinematic__canvas" ref={mountRef} />
      <PortalFlyinLayer ref={flyinRef} day={day} person={person} />
      <div className="portal-cinematic__overlay" ref={overlayRef} data-phase="awaken">
        <div className="portal-cinematic__film" />
        <p className="portal-cinematic__caption">
          <span className="portal-cinematic__day">Türchen {day}</span>
          <span className="portal-cinematic__line">Ein Portal öffnet sich</span>
        </p>
        <p className="portal-cinematic__skip">Tippen zum Überspringen</p>
      </div>
    </div>
  )
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}
