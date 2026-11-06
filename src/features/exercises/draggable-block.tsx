import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, Text } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { colors } from "@/theme/colors";

export type BlockSource =
  | { from: "pool"; block: number }
  | { from: "slot"; slot: number };

interface Props {
  text: string;
  source: BlockSource;
  disabled?: boolean;
  /** Cor da borda depois da correção */
  tone?: "default" | "right" | "wrong";
  onDragStart: (source: BlockSource) => void;
  onDragMove: (x: number, y: number) => void;
  onDrop: (source: BlockSource, x: number, y: number) => void;
  onTap: (source: BlockSource) => void;
}

/**
 * Bloco de código que pode ser arrastado (segurar e mover) ou tocado.
 * - Arrastar: gesto Pan do gesture-handler, ativado depois de segurar 150 ms.
 * - Tocar: Pressable comum. É a alternativa acessível ao arrasto.
 */
export function DraggableBlock({
  text,
  source,
  disabled = false,
  tone = "default",
  onDragStart,
  onDragMove,
  onDrop,
  onTap,
}: Props) {
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const lifted = useSharedValue(0);
  // Evita que soltar o bloco depois de arrastar conte também como toque
  const dragged = useSharedValue(false);

  // Callbacks no thread de JS: simplifica a integração com o estado do React
  const pan = Gesture.Pan()
    .enabled(!disabled)
    .activateAfterLongPress(150)
    .runOnJS(true)
    .onStart(() => {
      dragged.set(true);
      lifted.set(1);
      onDragStart(source);
    })
    .onUpdate((e) => {
      tx.set(e.translationX);
      ty.set(e.translationY);
      onDragMove(e.absoluteX, e.absoluteY);
    })
    .onEnd((e) => {
      onDrop(source, e.absoluteX, e.absoluteY);
    })
    .onFinalize(() => {
      lifted.set(0);
      tx.set(withTiming(0, { duration: 180 }));
      ty.set(withTiming(0, { duration: 180 }));
    });

  const handlePress = () => {
    if (dragged.get()) {
      dragged.set(false);
      return;
    }
    onTap(source);
  };

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: tx.get() },
      { translateY: ty.get() },
      { scale: lifted.get() ? 1.03 : 1 },
    ],
    zIndex: lifted.get() ? 100 : 0,
    elevation: lifted.get() ? 8 : 0,
    shadowOpacity: lifted.get() ? 0.18 : 0,
  }));

  const box = {
    default: "border-line bg-white",
    right: "border-brand bg-brand-tint",
    wrong: "border-err bg-err-tint",
  }[tone];

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        style={[
          style,
          {
            shadowColor: colors.ink,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 4 },
          },
        ]}
      >
        <Pressable
          onPressIn={() => {
            dragged.set(false);
          }}
          onPress={handlePress}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={text}
          accessibilityHint={
            source.from === "pool"
              ? "Toque para encaixar na próxima linha livre"
              : "Toque para tirar o bloco desta linha"
          }
          className={`min-h-[48px] flex-row items-center rounded-xl border px-3 py-2.5 ${box}`}
        >
          <MaterialCommunityIcons
            name="drag"
            size={18}
            color={colors.inkSoft}
          />
          <Text className="ml-2 flex-1 font-code text-sm text-ink">{text}</Text>
        </Pressable>
      </Animated.View>
    </GestureDetector>
  );
}
