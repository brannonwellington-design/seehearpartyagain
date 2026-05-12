"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import StartScreen from "@/components/StartScreen";

const Visualizer = dynamic(() => import("@/components/Visualizer"), { ssr: false });

export default function HomePage() {
  const [started, setStarted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onStart = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("This browser does not support microphone capture.");
      return;
    }
    setStarted(true);
  };

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-black">
      {started ? <Visualizer /> : <StartScreen onStart={onStart} error={error} />}
    </main>
  );
}
