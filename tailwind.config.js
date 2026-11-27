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
        page: "#F3F5FA",
        ink: {
          DEFAULT: "#0E1B4D",
          soft: "#5B6180",
          faint: "#A3A8BF",
        },
        line: "#DDE1EC",
        // Cor principal da marca (turquesa do Figma)
        brand: {
          DEFAULT: "#00BFB5",
          dark: "#00968E",
          soft: "#7FDCD9",
          tint: "#E2F6F5",
        },
        // Fundo dos blocos de código
        code: {
          DEFAULT: "#0B1B4D",
          text: "#C9D3F5",
        },
        // Feedback de resposta e gamificação
        ok: "#00968E",
        err: { DEFAULT: "#D64545", tint: "#FCE8EA" },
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
