import { View } from "react-native";

interface Props {
  /** De 0 a 1 */
  value: number;
  className?: string;
}

export function ProgressBar({ value, className = "" }: Props) {
  const percent = Math.max(0, Math.min(1, value)) * 100;
  return (
    <View
      className={`h-2 overflow-hidden rounded-full bg-line ${className}`}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(percent) }}
    >
      <View
        className="h-full rounded-full bg-brand"
        style={{ width: `${percent}%` }}
      />
    </View>
  );
}
