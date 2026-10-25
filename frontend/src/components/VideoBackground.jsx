export default function VideoBackground({ src, overlayOpacity = 0.6 }) {
  return (
    <>
      <video
        autoPlay
        loop
        muted
        playsInline
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: -50,
          pointerEvents: 'none',
        }}
      >
        <source src={src} type="video/mp4" />
      </video>

      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: `rgba(10,10,10,${overlayOpacity})`,
          zIndex: -49,
          pointerEvents: 'none',
        }}
      />
    </>
  )
}