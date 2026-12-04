// Registra o loader que permite rodar os arquivos .ts do projeto direto no
// Node (sem instalar nenhuma dependência nova): resolve o alias "@/" e
// transpila TypeScript com o próprio compilador do projeto.
import { register } from "node:module";

register("./loader.mjs", import.meta.url);
