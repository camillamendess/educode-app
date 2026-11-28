/** @type {import('tailwindcss').Config} */
module.exports = {
  // Permite Appearance.setColorScheme (usado pelo Expo) sem erro no NativeWind
  darkMode: "class",
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      // Os mesmos valores estão em src/theme/colors.ts para uso em ícones.
      // Ao mudar uma cor aqui, mude lá também.
      colors: {
        page: "#F2F3F4",
        ink: {
          DEFAULT: "#01114A",
          soft: "#35426F",
          faint: "#A3A8BF",
        },
        line: "#DCE0E8",
        // Cores do Figma: Turquesa, Ciano suave, Marinho, Azul secundário
        brand: {
          DEFAULT: "#00BEB9",
          dark: "#00968E",
          soft: "#7CDDDB",
          tint: "#E2F6F5",
        },
        // Fundo dos blocos de código
        code: {
          DEFAULT: "#0B1B4D",
          text: "#C9D3F5",
        },
        // Feedback de resposta e gamificação
        ok: "#00968E",
        err: { DEFAULT: "#A33450", tint: "#FBECEF" },
        streak: "#F26B1D",
      },
      fontFamily: {
        lexend: ["Lexend_400Regular"],
        "lexend-medium": ["Lexend_500Medium"],
        "lexend-semi": ["Lexend_600SemiBold"],
        "lexend-bold": ["Lexend_700Bold"],
        code: ["JetBrainsMono_500Medium"],
      },
    },
  },
};
