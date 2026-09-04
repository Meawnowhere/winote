export default function AboutLoading() {
  return (
    <main style={{ padding: "5rem 2rem", maxWidth: "800px", margin: "0 auto" }}>
      {/* Title skeleton */}
      <div
        style={{
          height: "2.5rem",
          width: "200px",
          background: "var(--border)",
          borderRadius: "4px",
          marginBottom: "1rem",
          animation: "pulse 1.5s ease-in-out infinite",
        }}
      />

      {/* Subtitle skeleton */}
      <div
        style={{
          height: "1rem",
          width: "120px",
          background: "var(--border)",
          borderRadius: "4px",
          marginBottom: "3rem",
          animation: "pulse 1.5s ease-in-out infinite",
        }}
      />

      {/* Paragraph skeletons */}
      {[100, 90, 95, 80, 100, 70].map((width, i) => (
        <div
          key={i}
          style={{
            height: "0.875rem",
            width: `${width}%`,
            background: "var(--border)",
            borderRadius: "4px",
            marginBottom: "0.75rem",
            animation: "pulse 1.5s ease-in-out infinite",
            animationDelay: `${i * 0.1}s`,
          }}
        />
      ))}

      {/* Image placeholder */}
      <div
        style={{
          height: "300px",
          width: "100%",
          background: "var(--border)",
          borderRadius: "4px",
          marginTop: "3rem",
          animation: "pulse 1.5s ease-in-out infinite",
        }}
      />

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </main>
  );
}
