import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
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
  /** "wrong": bloco na posição errada depois de conferir */
  tone?: "default" | "wrong";
  onDragStart: (source: BlockSource) => void;
  onDragMove: (x: number, y: number) => void;
  onDrop: (source: BlockSource, x: number, y: number) => void;
  /** Gesto cancelado pelo sistema (ex.: outra interação tomou o toque) */
  onDragCancel: () => void;
  onTap: (source: BlockSource) => void;
}

/**
 * Bloco de código do drag-and-drop, com os estados do Figma:
 * - parado: branco com borda cinza e a alça (grip) à esquerda;
 * - arrastando: ciano, inclinado -3°, com sombra e o ícone da mão;
 * - errado: fundo rosado, borda vinho e o ícone ⓧ à direita.
 *
 * Arrastar usa o hook usePanGesture da Gesture Handler 3 (ativa depois de
 * segurar 150 ms). Tocar usa um Pressable comum e é a alternativa acessível.
 */
export function DraggableBlock({
  text,
  source,
  disabled = false,
  tone = "default",
  onDragStart,
  onDragMove,
  onDrop,
  onDragCancel,
  onTap,
}: Props) {
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const lifted = useSharedValue(0);
  // Evita que soltar o bloco depois de arrastar conte também como toque
  const dragged = useSharedValue(false);
  const [dragging, setDragging] = useState(false);

  const pan = usePanGesture({
    enabled: !disabled,
    activateAfterLongPress: 150,
    // Callbacks no thread de JS: simplifica a integração com o estado do React
    runOnJS: true,
    onActivate: () => {
      dragged.set(true);
      lifted.set(1);
      setDragging(true);
      onDragStart(source);
    },
    onUpdate: (e) => {
      tx.set(e.translationX);
      ty.set(e.translationY);
      onDragMove(e.absoluteX, e.absoluteY);
    },
    onDeactivate: (e) => {
      if (e.canceled) onDragCancel();
      else onDrop(source, e.absoluteX, e.absoluteY);
    },
    onFinalize: () => {
      lifted.set(0);
      setDragging(false);
      tx.set(withTiming(0, { duration: 180 }));
      ty.set(withTiming(0, { duration: 180 }));
    },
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
      { rotate: lifted.get() ? "-3deg" : "0deg" },
    ],
    zIndex: lifted.get() ? 100 : 0,
    elevation: lifted.get() ? 8 : 0,
    // Sombra do Figma (0 8 16, marinho a 19%), só enquanto arrasta.
    // Raio e deslocamento também zeram: na web a sombra aparece mesmo com opacidade 0.
    shadowOpacity: lifted.get() ? 0.19 : 0,
    shadowRadius: lifted.get() ? 16 : 0,
    shadowOffset: { width: 0, height: lifted.get() ? 8 : 0 },
  }));

  let box = "border border-line bg-white";
  if (tone === "wrong") box = "border-2 border-err bg-err-tint";
  if (dragging) box = "border-2 border-brand bg-brand-soft";

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[{ shadowColor: colors.ink }, style]}>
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
          className={`min-h-[44px] flex-row items-center gap-2 rounded-[10px] px-2.5 py-2 ${box}`}
        >
          <MaterialCommunityIcons
            name="drag-vertical"
            size={14}
            color={colors.ink}
          />
          <Text className="flex-1 font-code text-xs leading-4 text-ink">
            {text}
          </Text>
          {/* Sempre montado (só some): mudar a árvore durante o gesto o cancela */}
          <View style={{ opacity: tone === "wrong" && !dragging ? 1 : 0 }}>
            <Ionicons name="close-circle-outline" size={17} color={colors.err} />
          </View>
        </Pressable>

        {/* Ponto de contato: a "mão" que segura o bloco (sempre montada) */}
        <View
          pointerEvents="none"
          className="absolute h-7 w-7 items-center justify-center rounded-full bg-white"
          style={{ right: 22, bottom: -14, opacity: dragging ? 1 : 0 }}
        >
          <Ionicons name="hand-left-outline" size={18} color={colors.ink} />
        </View>
      </Animated.View>
    </GestureDetector>
  );
}
