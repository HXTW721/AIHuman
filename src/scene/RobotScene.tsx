import { useEffect, useRef } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RobotCreature } from './RobotCreature'
import { mood } from '../mood'
import { useCompanion } from '../store/companion'

function TintLight() {
  const lamp = useRef<THREE.PointLight>(null)
  const tint = useCompanion(s => s.tint)
  const light = useCompanion(s => s.light)
  const invalidate = useThree(s => s.invalidate)
  useEffect(() => { invalidate() }, [tint, light, invalidate])
  useFrame(() => {
    if (!lamp.current) return
    lamp.current.color.set(tint ?? mood.glow)
    lamp.current.intensity = (4 + mood.current.glow * 14) * light
  })
  return <pointLight ref={lamp} position={[-1.6, 1.2, -1.4]} distance={10} decay={2} />
}

export default function RobotScene({ still }: { still: boolean }) {
  // 资源就绪后再创建 WebGL 上下文，加载过程中由外层展示二维面板。
  const { scene, animations } = useLoader(GLTFLoader, '/models/RobotExpressive.glb')
  return (
    <Canvas
      frameloop={still ? 'demand' : 'always'}
      dpr={[1, 2]}
      camera={{ position: [0, 0.1, 6.3], fov: 30, near: 0.1, far: 40 }}
      gl={{ alpha: true, antialias: true }}
      onCreated={({ gl }) => {
        gl.setClearAlpha(0)
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.15
      }}
    >
      <ambientLight intensity={1.3} color="#dae9ff" />
      <directionalLight position={[-2.4, 4, 3]} intensity={2.5} color="#fff8eb" />
      <directionalLight position={[3, 1, -2]} intensity={1.7} color="#98c8ff" />
      <TintLight />
      <RobotCreature scene={scene} animations={animations} still={still} />
    </Canvas>
  )
}
