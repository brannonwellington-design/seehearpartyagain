export type BpmHandle = {
  dispose: () => void;
};

type BpmEvent = {
  bpm: ReadonlyArray<{ tempo: number; count: number; confidence: number }>;
};

export async function attachBpm(
  ctx: AudioContext,
  source: AudioNode,
  onBpm: (bpm: number) => void,
): Promise<BpmHandle> {
  const { createRealtimeBpmAnalyzer } = await import("realtime-bpm-analyzer");
  const analyzer = await createRealtimeBpmAnalyzer(ctx, {
    continuousAnalysis: true,
    stabilizationTime: 20000,
  });

  source.connect(analyzer.node);

  const handle = (data: BpmEvent) => {
    const top = data.bpm[0];
    if (!top) return;
    if (top.tempo > 40 && top.tempo < 220) onBpm(top.tempo);
  };

  analyzer.on("bpm", handle);
  analyzer.on("bpmStable", handle);

  return {
    dispose: () => {
      try {
        analyzer.stop();
      } catch {}
      try {
        source.disconnect(analyzer.node);
      } catch {}
    },
  };
}
