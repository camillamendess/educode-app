import { useRouter } from "expo-router";

/**
 * Volta para a tela anterior ou, se não houver (ex.: link direto ou
 * recarregar a página na web), vai para a Trilha.
 */
export function useBackToTrail() {
  const router = useRouter();
  return () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };
}
