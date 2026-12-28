import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { EMOTIONS } from '../data/emotions'
import { mood } from '../mood'
import { useCompanion } from '../store/companion'

const expressions = [['angry', 'Angry'], ['surprised', 'Surprised'], ['sad', 'Sad']] as const
const shell = new THREE.Color('#ffb23d')
const joints = new THREE.Color('#e8edf7')

type RobotProps = Pick<GLTF, 'scene' | 'animations'> & { still: boolean }

export function RobotCreature({ still, scene, animations }: RobotProps) {
  const group = useRef<THREE.Group>(null)
  const previous = useRef<THREE.AnimationAction | null>(null)
  const recent = useCompanion(s => s.recent)
  const invalidate = useThree(s => s.invalidate)
  const emotion = useCompanion(s => s.emotion)
  const light = useCompanion(s => s.light)
  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene])
  const clip = EMOTIONS[emotion].clip
  const { scale, floor, materials, faces } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene)
    const scale = 2.35 / (box.max.y - box.min.y)
    const materials = new Set<THREE.MeshStandardMaterial>()
    const faces: THREE.Mesh[] = []
    scene.traverse(obj => {
      if (!(obj instanceof THREE.Mesh)) return
      // 头盔、面板和眼睛是三个不同的网格，必须一起变形。
      if (obj.morphTargetDictionary?.Angry != null) faces.push(obj)
      const list = Array.isArray(obj.material) ? obj.material : [obj.material]
      for (const mat of list) {
        if (mat.isMeshStandardMaterial) materials.add(mat)
      }
    })
    return { scale, floor: -1.1 - box.min.y * scale, materials, faces }
  }, [scene])

  useEffect(() => {
    for (const mat of materials) {
      mat.roughness = .44
      mat.metalness = .15
    }
    return () => {
      mixer.stopAllAction()
      previous.current = null
    }
  }, [materials, mixer])

  useEffect(() => {
    const animation = animations.find(a => a.name === clip) ?? animations.find(a => a.name === 'Idle')
    if (!animation) return
    const action = mixer.clipAction(animation)
    const looping = ['Idle', 'Dance'].includes(animation.name)
    const speed = emotion === 'bored' || emotion === 'sad' ? .48 : emotion === 'sleepy' ? .55 : 1
    // 仅在改换片段时交叉淡化；同片段重播不经过默认的 T 字姿势。
    if (still) mixer.stopAllAction()
    const same = previous.current === action
    if (!same || !looping || still || action.paused) action.reset()
    action.setEffectiveWeight(1).setEffectiveTimeScale(speed)
    action.setLoop(looping ? THREE.LoopRepeat : THREE.LoopOnce, looping ? Infinity : 1)
    action.clampWhenFinished = !looping
    if (still) {
      action.time = animation.duration * (clip === 'Sitting' || clip === 'Standing' ? 1 : .5)
      action.paused = true
    } else if (previous.current && !same) {
      action.crossFadeFrom(previous.current, .24, false)
    }
    previous.current = action.play()
    invalidate()
  }, [animations, clip, mixer, emotion, recent, still, invalidate])

  const pose = useRef({ slouch: 0, tilt: 0, face: { Angry: 0, Surprised: 0, Sad: 0 } })
  useFrame((state, dt) => {
    if (!group.current) return
    mixer.update(still ? 0 : Math.min(dt, .05))
    const t = still ? 0 : state.clock.elapsedTime
    const p = pose.current
    const k = still ? 1 : 1 - Math.exp(-dt * 8)
    const slouch = emotion === 'sad' ? .16 : emotion === 'sleepy' ? .1 : 0
    const tilt = emotion === 'curious' ? -.1 : emotion === 'shy' ? .08 : 0
    p.slouch += (slouch - p.slouch) * k
    p.tilt += (tilt - p.tilt) * k
    const response = Math.sin(10 * (1 - mood.pulse)) * mood.pulse
    const turn = mood.gaze.x * .32 - .1 + Math.sin(t * .85) * .045
    const size = scale * (emotion === 'surprised' ? .84 : 1)
    group.current.position.y = floor + .11 * response
    group.current.rotation.set(p.slouch + mood.gaze.y * .035, turn, p.tilt + response * .06)
    group.current.scale.set(size, size * (1 - p.slouch * .42 - response * .045), size)

    for (const mat of materials) {
      if (mat.name === 'Black') {
        mat.color.set('#12233c')
        continue
      }
      mat.color.copy(mat.name === 'Main' ? shell : joints).lerp(mood.glow, .11)
      mat.emissive.copy(mood.glow)
      mat.emissiveIntensity = light * (.07 + mood.current.glow * .13)
    }
    // 混合器每帧也会写入 morph，独立保存插值进度，避免表情被动画轨道清零。
    for (const [key, shape] of expressions) {
      p.face[shape] += ((emotion === key ? 1 : 0) - p.face[shape]) * k
      for (const mesh of faces) {
        const index = mesh.morphTargetDictionary?.[shape]
        if (index != null && mesh.morphTargetInfluences) mesh.morphTargetInfluences[index] = p.face[shape]
      }
    }
  })

  return <group ref={group}><primitive object={scene} /></group>
}
