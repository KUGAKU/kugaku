import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Mesh, Vector3 } from 'three'

interface InteractiveObjectProps {
  position: [number, number, number]
  color: string
  handPosition: Vector3 | null
  isGrabbing: boolean
}

export default function InteractiveObject({
  position,
  color,
  handPosition,
  isGrabbing
}: InteractiveObjectProps) {
  const meshRef = useRef<Mesh>(null)
  const [isGrabbed, setIsGrabbed] = useState(false)
  const [hovered, setHovered] = useState(false)
  const targetPosition = useRef(new Vector3(...position))
  const velocity = useRef(new Vector3(0, 0, 0))

  useFrame((state, delta) => {
    if (!meshRef.current) return

    const currentPos = meshRef.current.position

    if (handPosition && isGrabbing) {
      // 手の位置からの距離を計算
      const distance = currentPos.distanceTo(handPosition)

      // 距離が近ければ掴む
      if (distance < 2.5) {
        setIsGrabbed(true)
        targetPosition.current.copy(handPosition)
      }
    } else {
      setIsGrabbed(false)
    }

    if (isGrabbed && handPosition) {
      // 掴まれている場合、手の位置に滑らかに追従
      const direction = new Vector3()
      direction.subVectors(handPosition, currentPos)

      const speed = 0.15
      velocity.current.lerp(direction.multiplyScalar(speed), 0.2)

      currentPos.add(velocity.current)
    } else {
      // 掴まれていない場合、元の位置に戻る
      targetPosition.current.set(...position)

      const direction = new Vector3()
      direction.subVectors(targetPosition.current, currentPos)

      velocity.current.lerp(direction.multiplyScalar(0.05), 0.1)
      currentPos.add(velocity.current)

      // 重力効果を追加
      if (currentPos.y > position[1]) {
        velocity.current.y -= 0.01
      }

      // 地面でバウンド
      if (currentPos.y < position[1]) {
        currentPos.y = position[1]
        velocity.current.y *= -0.5
      }
    }

    // 回転アニメーション
    if (isGrabbed) {
      meshRef.current.rotation.x += delta * 2
      meshRef.current.rotation.y += delta * 3
    } else {
      meshRef.current.rotation.x += delta * 0.5
      meshRef.current.rotation.y += delta * 0.5
    }

    // スケールアニメーション
    const targetScale = isGrabbed ? 1.3 : hovered ? 1.1 : 1
    const currentScale = meshRef.current.scale.x
    meshRef.current.scale.setScalar(
      currentScale + (targetScale - currentScale) * 0.1
    )
  })

  return (
    <mesh
      ref={meshRef}
      position={position}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        color={isGrabbed ? '#FFD700' : color}
        emissive={isGrabbed ? '#FF6B00' : hovered ? '#330000' : '#000000'}
        emissiveIntensity={isGrabbed ? 0.5 : hovered ? 0.2 : 0}
        metalness={0.5}
        roughness={0.2}
      />
    </mesh>
  )
}
