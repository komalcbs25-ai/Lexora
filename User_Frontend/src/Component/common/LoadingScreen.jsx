import React from "react";

export default function LoadingScreen() {
  const text = "LOADING";
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-b from-green-900 via-green-800 to-green-900"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="flex flex-col items-center">
        {/* Big spaced letters */}
        <div className="flex items-center justify-center gap-6 md:gap-8 select-none">
          {text.split("").map((char, i) => {
            // stagger each letter by 250ms instead of 120ms
            const delay = `${i * 0.15}s`;
            return (
              <span
                key={i}
                className="loading-letter text-6xl md:text-8xl lg:text-9xl font-extrabold tracking-widest text-white drop-shadow-lg"
                style={{
                  animationDelay: delay,
                }}
              >
                {char}
              </span>
            );
          })}
        </div>

        {/* Subtext */}
        {/* <p className="mt-6 text-sm md:text-base text-white-300 opacity-90">
          Preparing your experience...
        </p> */}
      </div>

      {/* Animations & styles */}
      <style>{`
        @keyframes revealLetter {
          0% {
            filter: blur(10px) saturate(0.6);
            transform: translateY(15px) scale(0.95);
            opacity: 0;
          }
          50% {
            filter: blur(5px) saturate(0.8);
            transform: translateY(5px) scale(0.99);
            opacity: 0.5;
          }
          100% {
            filter: blur(0px) saturate(1);
            transform: translateY(0) scale(1);
            opacity: 1;
            text-shadow: 0 6px 20px rgba(0,0,0,0.45);
          }
        }

        .loading-letter {
          display: inline-block;
          will-change: transform, filter, opacity;
          /* slowed down to 1.5s instead of 0.8s */
          animation: revealLetter 1.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
