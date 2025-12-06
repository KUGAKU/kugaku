'use client'

import { Canvas } from '@react-three/fiber'
import { OrbitControls, Stars, Environment } from '@react-three/drei'
import { Vector3 } from 'three'
import { useHandTracking } from '@/hooks/useHandTracking'
import InteractiveObject from './InteractiveObject'
import { useMemo } from 'react'

function Scene() {
  const { handData, isLoading, error } = useHandTracking()

  const handPosition = useMemo(() => {
    if (!handData?.indexTip) return null

    // 手の位置を3D空間の座標に変換
    // x: -1 to 1 (画面左右)
    // y: -1 to 1 (画面上下、反転)
    // z: -5 to 5 (奥行き)
    const x = (handData.indexTip.x - 0.5) * 10
    const y = -(handData.indexTip.y - 0.5) * 10
    const z = -handData.indexTip.z * 10

    return new Vector3(x, y, z)
  }, [handData])

  return (
    <>
      {/* 環境光 */}
      <ambientLight intensity={0.5} />

      {/* メインライト */}
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      <directionalLight position={[-10, -10, -5]} intensity={0.5} />

      {/* ポイントライト */}
      <pointLight position={[0, 5, 0]} intensity={1} color="#ffffff" />
      <pointLight position={[5, 0, 5]} intensity={0.5} color="#ff00ff" />
      <pointLight position={[-5, 0, -5]} intensity={0.5} color="#00ffff" />

      {/* 星空背景 */}
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

      {/* 環境マップ */}
      <Environment preset="sunset" />

      {/* カメラコントロール */}
      <OrbitControls
        enableZoom={true}
        enablePan={true}
        enableRotate={true}
        minDistance={5}
        maxDistance={30}
      />

      {/* インタラクティブオブジェクト */}
      <InteractiveObject
        position={[-2, 1, 0]}
        color="#FF6B6B"
        handPosition={handPosition}
        isGrabbing={handData?.isGrabbing || false}
      />
      <InteractiveObject
        position={[0, 2, -1]}
        color="#4ECDC4"
        handPosition={handPosition}
        isGrabbing={handData?.isGrabbing || false}
      />
      <InteractiveObject
        position={[2, 1.5, 0]}
        color="#95E1D3"
        handPosition={handPosition}
        isGrabbing={handData?.isGrabbing || false}
      />
      <InteractiveObject
        position={[0, 0.5, 2]}
        color="#F38181"
        handPosition={handPosition}
        isGrabbing={handData?.isGrabbing || false}
      />
      <InteractiveObject
        position={[-1.5, 3, -2]}
        color="#AA96DA"
        handPosition={handPosition}
        isGrabbing={handData?.isGrabbing || false}
      />
      <InteractiveObject
        position={[1.5, 2.5, 1]}
        color="#FCBAD3"
        handPosition={handPosition}
        isGrabbing={handData?.isGrabbing || false}
      />

      {/* 地面 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial
          color="#1a1a2e"
          metalness={0.8}
          roughness={0.2}
          opacity={0.8}
          transparent
        />
      </mesh>

      {/* 手の位置を示すカーソル */}
      {handPosition && (
        <mesh position={handPosition}>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshStandardMaterial
            color={handData?.isGrabbing ? '#FFD700' : '#00FF00'}
            emissive={handData?.isGrabbing ? '#FF6B00' : '#00FF00'}
            emissiveIntensity={1}
            transparent
            opacity={0.7}
          />
        </mesh>
      )}

      {/* ステータス表示 */}
      {error && (
        <group position={[0, 0, -5]}>
          <mesh>
            <boxGeometry args={[4, 1, 0.1]} />
            <meshStandardMaterial color="#FF0000" />
          </mesh>
        </group>
      )}
    </>
  )
}

export default function Scene3D() {
  return (
    <Canvas
      camera={{ position: [0, 5, 10], fov: 60 }}
      shadows
      style={{ width: '100%', height: '100%' }}
    >
      <Scene />
    </Canvas>
  )
}
