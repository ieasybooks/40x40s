import { View } from "react-native";
import Svg, { Circle, G, Path, Polygon } from "react-native-svg";
import { usePalette } from "../lib/session";

export function Rosette({ size, compact = false }: { size: number; compact?: boolean }) {
  const c = usePalette();
  const n = compact ? 8 : 12;
  const star = (r: number, s: number, shift = 0) =>
    Array.from({ length: 2 * n }, (_, i) => {
      const a = ((i + shift) * Math.PI) / n,
        radius = i % 2 ? s : r;
      return [radius * Math.cos(a), radius * Math.sin(a)].join(",");
    }).join(" ");
  return (
    <Svg width={size} height={size} viewBox="-100 -100 200 200" fill="none" stroke={c.foil} strokeWidth={compact ? 4 : 0.7}>
      <Circle r="97" />
      <Circle r={compact ? 83 : 94} />
      {compact ? (
        <>
          <Polygon points={star(81, 39)} />
          <Polygon points={star(81, 39, 1)} />
        </>
      ) : (
        <>
          {Array.from({ length: n }, (_, i) => (
            <G key={i} rotation={(i * 360) / n}>
              <Path d="M0 -22Q-2 -33 -11 -45Q-19 -57 0 -87Q19 -57 11 -45Q2 -33 0 -22ZM0 -37Q-17 -54 0 -76Q17 -54 0 -37ZM0 -51l-4 -6 4 -9 4 9Z" />
              <Circle cy="-91" r="1.3" />
            </G>
          ))}
          <Polygon points={star(98, 65, 1)} />
          <Polygon points={star(92, 61, 1)} />
          <Circle r="32" />
          <Polygon points={star(28, 13, 1)} />
        </>
      )}
      <Polygon points={star(40, compact ? 25 : 17)} />
      <Circle r={compact ? 14 : 7} />
    </Svg>
  );
}

const binding = [
  "#244560",
  "#865124",
  "#493c51",
  "#493c51",
  "#204f48",
  "#735337",
  "#244560",
  "#244560",
  "#305651",
  "#1e4c42",
  "#75403a",
  "#743b40",
];
export function Cover({ id }: { id: number }) {
  return (
    <View
      testID="book-cover"
      style={{ width: 40, height: 56, backgroundColor: binding[id % binding.length], borderRadius: 3, padding: 4, paddingStart: 8 }}
    >
      <View style={{ position: "absolute", start: 4, top: 0, bottom: 0, width: 1, backgroundColor: "#0004" }} />
      <View style={{ flex: 1, borderWidth: 1, borderColor: "#e6c68ba8", padding: 2 }}>
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            borderTopWidth: 1,
            borderBottomWidth: 1,
            borderColor: "#e6c68b77",
          }}
        >
          <Rosette size={22} compact />
        </View>
      </View>
    </View>
  );
}
