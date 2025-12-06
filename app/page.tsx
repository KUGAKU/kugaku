'use client'

import dynamic from 'next/dynamic'
import { Suspense } from 'react'

const Scene3D = dynamic(() => import('@/components/Scene3D'), {
  ssr: false,
  loading: () => <div className="loading">Loading 3D Scene...</div>
})

export default function Home() {
  return (
    <main style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        zIndex: 10,
        background: 'rgba(0,0,0,0.7)',
        padding: '15px 20px',
        borderRadius: '10px',
        maxWidth: '300px'
      }}>
        <h1 style={{ fontSize: '24px', marginBottom: '10px' }}>3D Hand Gesture</h1>
        <p style={{ fontSize: '14px', opacity: 0.9 }}>
          ウェブカメラを有効にして、手を動かしてオブジェクトを掴んでみよう！
        </p>
        <div style={{ marginTop: '10px', fontSize: '12px', opacity: 0.7 }}>
          <p>✋ 手のひらを開く: オブジェクトを離す</p>
          <p>✊ 手を握る: オブジェクトを掴む</p>
        </div>
      </div>

      <Suspense fallback={<div className="loading">Loading...</div>}>
        <Scene3D />
      </Suspense>
    </main>
  )
}
