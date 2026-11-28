import { ContentModule } from "./types";

export const modulo1: ContentModule = {
  id: "m1",
  order: 1,
  title: "Primeiros passos",
  description:
    "Mostre mensagens na tela, escreva instruções em sequência e organize seu código com comentários.",
  lessons: [
    {
      id: "m1-l1",
      title: "Olá, mundo!",
      objective: "Usar o console.log para mostrar mensagens na tela.",
      estimatedMinutes: 3,
      exercises: [
        {
          id: "m1-l1-e1",
          type: "multiple_choice",
          prompt: "O que o comando console.log faz?",
          options: [
            "Mostra uma mensagem no console",
            "Apaga o código escrito",
            "Salva o programa em um arquivo",
            "Fecha o programa",
          ],
          answer: 0,
          explanation:
            "O console.log mostra no console o que estiver entre os parênteses. É a forma mais simples de ver o resultado do seu código.",
        },
        {
          id: "m1-l1-e2",
          type: "multiple_choice",
          prompt: "Qual linha mostra Olá, mundo! na tela?",
          options: [
            'console.log("Olá, mundo!");',
            'console("Olá, mundo!");',
            'log.console("Olá, mundo!");',
            "print Olá, mundo!",
          ],
          answer: 0,
          codeOptions: true,
          explanation:
            "O nome do comando é sempre console.log, nessa ordem e com o ponto no meio. A mensagem vai entre parênteses e aspas.",
        },
        {
          id: "m1-l1-e3",
          type: "fill_blank",
          prompt: "Complete para mostrar a mensagem na tela.",
          code: '___.log("Olá, mundo!");',
          options: ["console", "print", "show"],
          answers: [0],
          explanation:
            "O comando começa com console. Em JavaScript não existe print nem show para mostrar mensagens.",
        },
        {
          id: "m1-l1-e4",
          type: "fill_blank",
          prompt: "Complete o comando que mostra a mensagem de boas-vindas.",
          code: 'console.___("Bem-vindo ao EduCode!");',
          options: ["log", "write", "say"],
          answers: [0],
          explanation:
            "Depois de console vem .log, que significa registrar. Juntos, console.log mostra a mensagem.",
        },
        {
          id: "m1-l1-e5",
          type: "drag_blocks",
          prompt:
            "Monte o programa que mostra, nesta ordem: Olá, mundo!, Eu sou programador! e Vamos começar!",
          blocks: [
            'console.log("Olá, mundo!");',
            'console.log("Eu sou programador!");',
            'console.log("Vamos começar!");',
          ],
          expectedOutput: "Olá, mundo!\nEu sou programador!\nVamos começar!",
          explanation:
            "Cada console.log mostra uma linha. As mensagens aparecem na mesma ordem em que os comandos foram escritos.",
        },
      ],
    },
    {
      id: "m1-l2",
      title: "Seu primeiro código",
      objective:
        "Escrever instruções em sequência e entender que o código roda de cima para baixo.",
      estimatedMinutes: 4,
      exercises: [
        {
          id: "m1-l2-e1",
          type: "multiple_choice",
          prompt: "Qual mensagem aparece primeiro na tela?",
          code: 'console.log("Bom dia");\nconsole.log("Boa tarde");',
          options: ["Bom dia", "Boa tarde", "As duas ao mesmo tempo", "Nenhuma"],
          answer: 0,
          explanation:
            "O computador executa o código de cima para baixo, uma linha por vez. Por isso Bom dia aparece antes de Boa tarde.",
        },
        {
          id: "m1-l2-e2",
          type: "multiple_choice",
          prompt: "Para que serve o ponto e vírgula (;) no fim da linha?",
          options: [
            "Marca o fim de uma instrução",
            "Deixa o texto em negrito",
            "Transforma a linha em comentário",
            "Repete a instrução",
          ],
          answer: 0,
          explanation:
            "O ponto e vírgula indica onde uma instrução termina. É como o ponto final de uma frase.",
        },
        {
          id: "m1-l2-e3",
          type: "fill_blank",
          prompt: "Complete com o sinal que encerra a instrução.",
          code: 'console.log("Meu primeiro código")___',
          options: [";", ":", "."],
          answers: [0],
          explanation:
            "Em JavaScript, toda instrução termina com ponto e vírgula. Dois pontos e ponto final têm outros usos.",
        },
        {
          id: "m1-l2-e4",
          type: "fill_blank",
          prompt: "Textos precisam ficar entre aspas. Complete as duas lacunas.",
          code: "console.log(___Estou aprendendo JavaScript___);",
          options: ['"', '"', "(", "<"],
          answers: [0, 1],
          explanation:
            "Todo texto fica entre aspas, uma no começo e outra no fim. Sem elas, o JavaScript tentaria ler as palavras como código.",
        },
        {
          id: "m1-l2-e5",
          type: "drag_blocks",
          prompt: "Monte o programa que mostra os passos na ordem: 1, 2 e 3.",
          blocks: [
            'console.log("Passo 1");',
            'console.log("Passo 2");',
            'console.log("Passo 3");',
          ],
          expectedOutput: "Passo 1\nPasso 2\nPasso 3",
          explanation:
            "Como o código roda de cima para baixo, a ordem das linhas define a ordem das mensagens na tela.",
        },
      ],
    },
    {
      id: "m1-l3",
      title: "Comentários e organização",
      objective:
        "Usar comentários para explicar o código sem mudar o que ele faz.",
      estimatedMinutes: 4,
      exercises: [
        {
          id: "m1-l3-e1",
          type: "multiple_choice",
          prompt: "Como se escreve um comentário de uma linha em JavaScript?",
          options: [
            "// isto é um comentário",
            "# isto é um comentário",
            "<!-- isto é um comentário -->",
            "** isto é um comentário",
          ],
          answer: 0,
          codeOptions: true,
          explanation:
            "Em JavaScript, tudo o que vem depois de // na mesma linha é comentário. As outras formas pertencem a outras linguagens.",
        },
        {
          id: "m1-l3-e2",
          type: "multiple_choice",
          prompt: "O que aparece na tela?",
          code: '// mostra uma saudação\nconsole.log("Oi!");',
          options: [
            "Oi!",
            "mostra uma saudação",
            "mostra uma saudação e Oi!",
            "Nada",
          ],
          answer: 0,
          explanation:
            "Comentários são ignorados pelo computador. Eles servem só para as pessoas que leem o código.",
        },
        {
          id: "m1-l3-e3",
          type: "fill_blank",
          prompt: "Transforme a linha em um comentário.",
          code: "___ calcula o total da compra",
          options: ["//", "--", "##"],
          answers: [0],
          explanation:
            "Duas barras no começo da linha transformam o texto em comentário.",
        },
        {
          id: "m1-l3-e4",
          type: "fill_blank",
          prompt: "Complete o comentário de várias linhas.",
          code: '___ Este programa mostra\n   uma mensagem de boas-vindas ___\nconsole.log("Bem-vindo!");',
          options: ["/*", "*/", "//"],
          answers: [0, 1],
          explanation:
            "Comentários de várias linhas abrem com /* e fecham com */. Tudo o que fica entre eles é ignorado.",
        },
        {
          id: "m1-l3-e5",
          type: "drag_blocks",
          prompt:
            "Monte o programa: cada mensagem deve vir logo depois do comentário que a explica. Primeiro a saudação, depois a despedida.",
          blocks: [
            "// saudação inicial",
            'console.log("Olá!");',
            "// despedida",
            'console.log("Tchau!");',
          ],
          expectedOutput: "Olá!\nTchau!",
          explanation:
            "Um bom comentário fica logo acima do código que ele explica. Assim fica fácil entender cada parte do programa.",
        },
      ],
    },
    {
      id: "m1-l4",
      title: "Lendo código",
      objective: "Ler um programa curto e prever o que ele mostra na tela.",
      estimatedMinutes: 4,
      exercises: [
        {
          id: "m1-l4-e1",
          type: "multiple_choice",
          prompt: "O que aparece na tela?",
          code: 'console.log("A");\n// console.log("B");\nconsole.log("C");',
          options: ["A, depois C", "A, B e C", "Só A", "Só B"],
          answer: 0,
          explanation:
            "A segunda linha começa com //, então virou comentário e não é executada. Só A e C aparecem.",
        },
        {
          id: "m1-l4-e2",
          type: "multiple_choice",
          prompt: "O que aparece na tela?",
          code: 'console.log("2 + 3");',
          options: ["2 + 3", "5", "23", "Dá erro"],
          answer: 0,
          explanation:
            "Como 2 + 3 está entre aspas, é um texto, não uma conta. O console mostra exatamente o que está escrito.",
        },
        {
          id: "m1-l4-e3",
          type: "fill_blank",
          prompt: "Complete para mostrar o número 7 na tela.",
          code: "console.log(___);",
          options: ["7", '"sete"', "sete"],
          answers: [0],
          explanation:
            'Números são escritos sem aspas. "sete" mostraria a palavra sete, e sete sem aspas daria erro.',
        },
        {
          id: "m1-l4-e4",
          type: "fill_blank",
          prompt: "Complete para que a tela mostre Início e depois Fim.",
          code: 'console.log("___");\nconsole.log("___");',
          options: ["Início", "Fim", "Meio"],
          answers: [0, 1],
          explanation:
            "A primeira linha executada é a de cima. Por isso Início vai na primeira lacuna e Fim na segunda.",
        },
        {
          id: "m1-l4-e5",
          type: "drag_blocks",
          prompt:
            "Monte o programa que mostra, nesta ordem: Lendo, código, JavaScript. Comece pelo comentário.",
          blocks: [
            "// programa de revisão",
            'console.log("Lendo");',
            'console.log("código");',
            'console.log("JavaScript");',
          ],
          expectedOutput: "Lendo\ncódigo\nJavaScript",
          explanation:
            "O comentário explica o programa e não aparece na tela. Depois, cada console.log mostra uma palavra, de cima para baixo.",
        },
      ],
    },
  ],
};
