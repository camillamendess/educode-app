import { Text, View } from "react-native";

interface Props {
  size?: "sm" | "md";
}

export function Logo({ size = "md" }: Props) {
  const small = size === "sm";
  return (
    <View
      className="flex-row items-center"
      accessible
      accessibilityRole="header"
      accessibilityLabel="EduCode"
    >
      <View
        className={`items-center justify-center rounded-lg bg-brand ${small ? "h-7 w-7" : "h-9 w-9"}`}
      >
        <Text
          className={`font-code text-ink ${small ? "text-[11px]" : "text-sm"}`}
        >
          {"</>"}
        </Text>
      </View>
      <Text
        className={`ml-2 font-lexend-bold text-ink ${small ? "text-xl" : "text-2xl"}`}
      >
        EduCode
      </Text>
    </View>
  );
}
