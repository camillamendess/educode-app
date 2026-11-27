import { Image } from "expo-image";
import { Text, View } from "react-native";

const bg = require("@/../assets/images/auth/mascot-bg.svg");
const light = require("@/../assets/images/auth/mascot-light.svg");
const eye = require("@/../assets/images/auth/mascot-eye.svg");
const cheek = require("@/../assets/images/auth/mascot-cheek.svg");
const smile = require("@/../assets/images/auth/mascot-smile.svg");
const sparkles = require("@/../assets/images/auth/mascot-sparkles.svg");
const dot1 = require("@/../assets/images/auth/mascot-dot-1.svg");
const dot2 = require("@/../assets/images/auth/mascot-dot-2.svg");

function Piece({
  source,
  left,
  top,
  width,
  height,
}: {
  source: number;
  left: number;
  top: number;
  width: number;
  height: number;
}) {
  return (
    <Image
      source={source}
      contentFit="fill"
      style={{ position: "absolute", left, top, width, height }}
    />
  );
}

/** Mascote do EduCode (166×138), montado como no Figma. */
export function Mascot() {
  return (
    <View
      style={{ width: 166, height: 138 }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Piece source={bg} left={14} top={10} width={136} height={124} />
      <View className="absolute rounded-[3px] bg-ink" style={{ left: 80, top: 15, width: 5, height: 20 }} />
      <Piece source={light} left={76} top={7} width={13} height={13} />
      <View className="absolute rounded-[7px] bg-brand" style={{ left: 29, top: 56, width: 17, height: 28 }} />
      <View className="absolute rounded-[7px] bg-brand" style={{ left: 120, top: 56, width: 17, height: 28 }} />
      <View className="absolute rounded-xl bg-brand" style={{ left: 57, top: 99, width: 52, height: 33 }} />
      <View className="absolute rounded-[23px] bg-ink" style={{ left: 39, top: 32, width: 88, height: 73 }} />
      <View className="absolute rounded-2xl bg-page" style={{ left: 48, top: 42, width: 70, height: 49 }} />
      <Piece source={eye} left={62} top={57} width={8} height={11} />
      <Piece source={eye} left={96} top={57} width={8} height={11} />
      <Piece source={cheek} left={55} top={71} width={12} height={5} />
      <Piece source={cheek} left={99} top={71} width={12} height={5} />
      {/* O sorriso tem sangria (overflow) de -17.86% / -7.81% no Figma */}
      <Piece source={smile} left={73.75} top={70.75} width={18.5} height={9.5} />
      <Text
        className="absolute font-code text-ink"
        style={{ left: 70, top: 102, fontSize: 19 }}
      >
        {"</>"}
      </Text>
      <Piece source={sparkles} left={137} top={23} width={23} height={23} />
      <Piece source={dot1} left={10} top={45} width={7} height={7} />
      <Piece source={dot2} left={144} top={104} width={7} height={7} />
    </View>
  );
}
