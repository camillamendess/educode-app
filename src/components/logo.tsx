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
        className={`items-center justify-center bg-brand ${small ? "h-7 w-7 rounded-lg" : "h-[35px] w-[35px] rounded-[11px]"}`}
      >
        <Text
          className={`font-code text-ink ${small ? "text-[11px]" : "text-[15px]"}`}
        >
          {"</>"}
        </Text>
      </View>
      <Text
        className={`ml-2 font-lexend-bold text-ink ${small ? "text-xl" : "text-[27px]"}`}
      >
        EduCode
      </Text>
    </View>
  );
}
