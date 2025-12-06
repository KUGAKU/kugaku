import { useEffect, useRef, useState, useCallback } from 'react'

export interface HandLandmark {
  x: number
  y: number
  z: number
}

export interface HandData {
  landmarks: HandLandmark[]
  isGrabbing: boolean
  indexTip: HandLandmark | null
  thumbTip: HandLandmark | null
}

export const useHandTracking = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [handData, setHandData] = useState<HandData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const handsRef = useRef<any>(null)

  const calculateDistance = (p1: HandLandmark, p2: HandLandmark): number => {
    return Math.sqrt(
      Math.pow(p1.x - p2.x, 2) +
      Math.pow(p1.y - p2.y, 2) +
      Math.pow(p1.z - p2.z, 2)
    )
  }

  const isHandGrabbing = (landmarks: HandLandmark[]): boolean => {
    // 親指の先端（4）と人差し指の先端（8）の距離を測定
    const thumbTip = landmarks[4]
    const indexTip = landmarks[8]
    const distance = calculateDistance(thumbTip, indexTip)

    // 距離が小さければ掴んでいる状態
    return distance < 0.08
  }

  const onResults = useCallback((results: any) => {
    if (!canvasRef.current) return

    const canvasCtx = canvasRef.current.getContext('2d')
    if (!canvasCtx) return

    canvasCtx.save()
    canvasCtx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      const landmarks = results.multiHandLandmarks[0]

      // ランドマークを描画
      drawConnectors(canvasCtx, landmarks)
      drawLandmarks(canvasCtx, landmarks)

      const handLandmarks: HandLandmark[] = landmarks.map((lm: any) => ({
        x: lm.x,
        y: lm.y,
        z: lm.z,
      }))

      const grabbing = isHandGrabbing(handLandmarks)

      setHandData({
        landmarks: handLandmarks,
        isGrabbing: grabbing,
        indexTip: handLandmarks[8] || null,
        thumbTip: handLandmarks[4] || null,
      })
    } else {
      setHandData(null)
    }

    canvasCtx.restore()
  }, [])

  const drawConnectors = (ctx: CanvasRenderingContext2D, landmarks: any[]) => {
    const connections = [
      [0, 1], [1, 2], [2, 3], [3, 4], // 親指
      [0, 5], [5, 6], [6, 7], [7, 8], // 人差し指
      [0, 9], [9, 10], [10, 11], [11, 12], // 中指
      [0, 13], [13, 14], [14, 15], [15, 16], // 薬指
      [0, 17], [17, 18], [18, 19], [19, 20], // 小指
      [5, 9], [9, 13], [13, 17] // 手のひら
    ]

    ctx.strokeStyle = '#00FF00'
    ctx.lineWidth = 2

    connections.forEach(([start, end]) => {
      const startPoint = landmarks[start]
      const endPoint = landmarks[end]

      if (canvasRef.current) {
        ctx.beginPath()
        ctx.moveTo(startPoint.x * canvasRef.current.width, startPoint.y * canvasRef.current.height)
        ctx.lineTo(endPoint.x * canvasRef.current.width, endPoint.y * canvasRef.current.height)
        ctx.stroke()
      }
    })
  }

  const drawLandmarks = (ctx: CanvasRenderingContext2D, landmarks: any[]) => {
    landmarks.forEach((landmark, index) => {
      if (canvasRef.current) {
        ctx.fillStyle = (index === 4 || index === 8) ? '#FF0000' : '#00FF00'
        ctx.beginPath()
        ctx.arc(
          landmark.x * canvasRef.current.width,
          landmark.y * canvasRef.current.height,
          5,
          0,
          2 * Math.PI
        )
        ctx.fill()
      }
    })
  }

  useEffect(() => {
    const initHandTracking = async () => {
      try {
        // MediaPipe Handsの動的インポート
        const { Hands } = await import('@mediapipe/hands')
        const { Camera } = await import('@mediapipe/camera_utils')

        const videoElement = document.createElement('video')
        const canvasElement = document.createElement('canvas')

        videoElement.style.display = 'none'
        canvasElement.width = 640
        canvasElement.height = 480
        canvasElement.style.position = 'absolute'
        canvasElement.style.top = '20px'
        canvasElement.style.right = '20px'
        canvasElement.style.width = '320px'
        canvasElement.style.height = '240px'
        canvasElement.style.border = '2px solid #00FF00'
        canvasElement.style.borderRadius = '10px'
        canvasElement.style.zIndex = '100'

        document.body.appendChild(videoElement)
        document.body.appendChild(canvasElement)

        videoRef.current = videoElement
        canvasRef.current = canvasElement

        const hands = new Hands({
          locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
          }
        })

        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 1,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
        })

        hands.onResults(onResults)
        handsRef.current = hands

        const camera = new Camera(videoElement, {
          onFrame: async () => {
            await hands.send({ image: videoElement })
          },
          width: 640,
          height: 480
        })

        await camera.start()
        setIsLoading(false)
      } catch (err) {
        console.error('Hand tracking initialization error:', err)
        setError('カメラの初期化に失敗しました')
        setIsLoading(false)
      }
    }

    initHandTracking()

    return () => {
      if (videoRef.current) {
        const stream = videoRef.current.srcObject as MediaStream
        if (stream) {
          stream.getTracks().forEach(track => track.stop())
        }
        videoRef.current.remove()
      }
      if (canvasRef.current) {
        canvasRef.current.remove()
      }
      if (handsRef.current) {
        handsRef.current.close()
      }
    }
  }, [onResults])

  return { handData, isLoading, error }
}
