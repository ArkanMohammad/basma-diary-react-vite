import React from "react";
import "./AnimatedBackground.css";

function AnimatedBackground() {
  return (
    <div className="animated-bg-container">
     <svg className="fluid-lines-svg" viewBox="0 0 1440 800" xmlns="http://w3.org">
        <path className="stream-line line-alpha" d="M-80,450 C120,520 280,380 450,490 C620,600 780,680 980,560 C1180,440 1320,520 1520,480" />
        <path className="stream-line line-beta" d="M-80,250 C160,180 320,320 520,220 C720,120 890,260 1090,190 C1290,120 1380,290 1520,240" />
        <path className="stream-line line-gamma" d="M-80,550 C200,680 410,480 620,580 C830,680 1020,510 1210,610 C1400,710 1460,590 1520,640" />
      </svg>
    </div>
  );
}

export default AnimatedBackground;
