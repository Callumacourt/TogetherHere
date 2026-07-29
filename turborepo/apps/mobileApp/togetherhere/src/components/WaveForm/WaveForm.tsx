import { Ref } from 'react';
import { StyleSheet, View } from 'react-native';

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export default function WaveForm({
  seed,
  onLayout,
  ref,
}: {
  seed: number;
  onLayout: () => void;
  ref: Ref<View>;
}) {
  const rand = seededRandom(seed);
  const waves = Array.from({ length: 12 }, () => rand() * 12 + 4);

  return (
    <View
      onLayout={onLayout}
      ref={ref}
      style={styles.wrapper}
      collapsable={false}
    >
      <View
        onTouchStart={(e) => e.stopPropagation()}
        style={styles.waveContainer}
      >
        {waves.map((height, i) => (
          <View key={i} style={[styles.wave, { height }]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: 'absolute', opacity: 0 },
  waveContainer: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
  },
  wave: {
    width: 2,
    backgroundColor: 'red',
    borderRadius: 25,
  },
});
