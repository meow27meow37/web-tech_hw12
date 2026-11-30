import { useEffect, useRef, useState } from 'react'

const SIGNALING_URL = 'wss://inai-col3.fishrungames.com/signaling/'

export default function App() {
  const [inCall, setInCall] = useState(false)

  const myVideo = useRef<HTMLVideoElement>(null)
  const peerVideo = useRef<HTMLVideoElement>(null)

  const streamRef = useRef<MediaStream | null>(null)
  const socketRef = useRef<WebSocket | null>(null)
  const peerRef = useRef<RTCPeerConnection | null>(null)

  function newPeer(socket: WebSocket) {
    const peer = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    })
    peerRef.current = peer

    streamRef.current?.getTracks().forEach((track) => {
      peer.addTrack(track, streamRef.current!)
    })

    peer.ontrack = (e) => {
      if (peerVideo.current) peerVideo.current.srcObject = e.streams[0]
    }

    peer.onicecandidate = (e) => {
      if (e.candidate) {
        socket.send(JSON.stringify({ type: 'ice', candidate: e.candidate }))
      }
    }

    return peer
  }

  async function connect() {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
    streamRef.current = stream
    if (myVideo.current) myVideo.current.srcObject = stream

    const socket = new WebSocket(SIGNALING_URL)
    socketRef.current = socket
    setInCall(true)

    // подключились — сразу отправляем offer
    socket.onopen = async () => {
      const peer = newPeer(socket)
      const offer = await peer.createOffer()
      await peer.setLocalDescription(offer)
      socket.send(JSON.stringify({ type: 'offer', offer }))
    }

    socket.onmessage = async (event) => {
      const data = JSON.parse(event.data)

      switch (data.type) {
        case 'offer': {
          peerRef.current?.close()
          const peer = newPeer(socket)
          await peer.setRemoteDescription(data.offer)
          const answer = await peer.createAnswer()
          await peer.setLocalDescription(answer)
          socket.send(JSON.stringify({ type: 'answer', answer }))
          break
        }
        case 'answer':
          await peerRef.current?.setRemoteDescription(data.answer)
          break
        case 'ice':
          await peerRef.current?.addIceCandidate(data.candidate)
          break
        case 'peer-left':
          peerRef.current?.close()
          peerRef.current = null
          if (peerVideo.current) peerVideo.current.srcObject = null
          break
      }
    }

    socket.onclose = () => {
      if (socketRef.current === socket) disconnect()
    }
  }

  function disconnect() {
    peerRef.current?.close()
    peerRef.current = null
    socketRef.current?.close()
    socketRef.current = null
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    if (myVideo.current) myVideo.current.srcObject = null
    if (peerVideo.current) peerVideo.current.srcObject = null
    setInCall(false)
  }

  useEffect(() => () => disconnect(), [])

  const videoStyle = { width: '45%', background: 'black', margin: 5 }

  return (
    <div style={{ textAlign: 'center', fontFamily: 'Arial' }}>
      <h2>Видеозвонок</h2>
      <video ref={myVideo} autoPlay playsInline muted style={videoStyle} />
      <video ref={peerVideo} autoPlay playsInline style={videoStyle} />
      <div>
        <button onClick={connect} disabled={inCall}>Подключиться</button>
        <button onClick={disconnect} disabled={!inCall}>Отключиться</button>
      </div>
    </div>
  )
}
