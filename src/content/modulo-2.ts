import { ContentModule } from "./types";

export const modulo2: ContentModule = {
  id: "m2",
  order: 2,
  title: "Variáveis e tipos de dados",
  description:
    "Guarde valores em variáveis, conheça os tipos de dados e faça contas e textos com eles.",
  lessons: [
    {
      id: "m2-l1",
      title: "O que são variáveis?",
      objective:
        "Entender a variável como um espaço com nome que guarda um valor.",
      estimatedMinutes: 4,
      exercises: [
        {
          id: "m2-l1-e1",
          type: "multiple_choice",
          prompt: "O que é uma variável?",
          options: [
            "Um espaço com nome que guarda um valor",
            "Um comando que mostra texto na tela",
            "Um tipo de comentário",
            "Um erro no código",
          ],
          answer: 0,
          explanation:
            "Uma variável funciona como uma caixa com etiqueta: o nome é a etiqueta e o valor é o que está guardado dentro.",
        },
        {
          id: "m2-l1-e2",
          type: "multiple_choice",
          prompt: "O que aparece na tela?",
          code: 'let nome = "Ana";\nconsole.log(nome);',
          options: ["Ana", "nome", '"Ana"', "let nome"],
          answer: 0,
          explanation:
            "Sem aspas, nome é o nome de uma variável. O console.log mostra o valor guardado nela, que é Ana.",
        },
        {
          id: "m2-l1-e3",
          type: "fill_blank",
          prompt: "Complete para criar a variável idade.",
          code: "___ idade = 18;",
          options: ["let", "log", "print"],
          answers: [0],
          explanation:
            "A palavra let cria uma variável nova. Depois vem o nome, o sinal de = e o valor.",
        },
        {
          id: "m2-l1-e4",
          type: "fill_blank",
          prompt: "Guarde Recife na variável e depois mostre o valor dela.",
          code: 'let cidade ___ "Recife";\nconsole.log(___);',
          options: ["=", "cidade", '"cidade"'],
          answers: [0, 1],
          explanation:
            'O sinal = guarda o valor na variável. Para mostrar o valor, usamos o nome sem aspas. Com aspas, apareceria a palavra "cidade".',
        },
        {
          id: "m2-l1-e5",
          type: "drag_blocks",
          prompt:
            "Monte o programa: crie a variável fruta, guarde maçã nela e mostre o valor.",
          blocks: ["let fruta;", 'fruta = "maçã";', "console.log(fruta);"],
          expectedOutput: "maçã",
          explanation:
            "Primeiro a variável precisa existir, depois recebe um valor e só então pode ser usada.",
        },
      ],
    },
    {
      id: "m2-l2",
      title: "Tipos de dados",
      objective: "Diferenciar textos, números e valores verdadeiro ou falso.",
      estimatedMinutes: 5,
      exercises: [
        {
          id: "m2-l2-e1",
          type: "multiple_choice",
          prompt: "Qual destes valores é um texto (string)?",
          options: ['"42"', "42", "true", "3.14"],
          answer: 0,
          codeOptions: true,
          explanation:
            'Qualquer valor entre aspas é um texto, mesmo que tenha só números. "42" é texto, 42 é número.',
        },
        {
          id: "m2-l2-e2",
          type: "multiple_choice",
          prompt: "Qual é o tipo do valor true?",
          options: [
            "boolean (verdadeiro ou falso)",
            "string (texto)",
            "number (número)",
            "Não é um valor",
          ],
          answer: 0,
          explanation:
            "true e false são os dois valores do tipo boolean. Eles respondem perguntas de sim ou não.",
        },
        {
          id: "m2-l2-e3",
          type: "fill_blank",
          prompt: "Complete com um número para que a tela mostre 15.",
          code: "let pontos = ___;\nconsole.log(pontos + 5);",
          options: ["10", '"10"', "dez"],
          answers: [0],
          explanation:
            'Com o número 10, a conta 10 + 5 dá 15. Com o texto "10", o JavaScript juntaria os dois e mostraria 105.',
        },
        {
          id: "m2-l2-e4",
          type: "fill_blank",
          prompt: "nome deve guardar um texto e aprovado deve guardar um boolean.",
          code: "let nome = ___;\nlet aprovado = ___;",
          options: ['"Bia"', "true", "Bia", '"true"'],
          answers: [0, 1],
          explanation:
            'Textos vão entre aspas, então "Bia" é o texto. Booleanos ficam sem aspas: "true" com aspas seria apenas um texto.',
        },
        {
          id: "m2-l2-e5",
          type: "drag_blocks",
          prompt:
            "Monte o programa que mostra primeiro o texto Nota: e depois o número 9. Crie cada variável logo antes de usá-la.",
          blocks: [
            'let mensagem = "Nota:";',
            "console.log(mensagem);",
            "let nota = 9;",
            "console.log(nota);",
          ],
          expectedOutput: "Nota:\n9",
          explanation:
            "mensagem guarda um texto, por isso usa aspas. nota guarda um número, por isso fica sem aspas.",
        },
      ],
    },
    {
      id: "m2-l3",
      title: "const ou let?",
      objective:
        "Escolher const para valores que não mudam e let para valores que mudam.",
      estimatedMinutes: 4,
      exercises: [
        {
          id: "m2-l3-e1",
          type: "multiple_choice",
          prompt: "Qual palavra usamos para um valor que NÃO vai mudar?",
          options: ["const", "let", "console", "log"],
          answer: 0,
          codeOptions: true,
          explanation:
            "const vem de constante. Depois de criada, uma const não pode receber outro valor.",
        },
        {
          id: "m2-l3-e2",
          type: "multiple_choice",
          prompt: "O que acontece ao executar este código?",
          code: "const pi = 3.14;\npi = 3;",
          options: [
            "Dá erro, porque uma const não pode mudar",
            "pi passa a valer 3",
            "pi guarda 3.14 e 3",
            "Nada acontece",
          ],
          answer: 0,
          explanation:
            "Tentar trocar o valor de uma const gera erro. Se o valor precisa mudar, a variável deve ser criada com let.",
        },
        {
          id: "m2-l3-e3",
          type: "fill_blank",
          prompt: "Uma semana sempre tem 7 dias. Escolha a melhor palavra.",
          code: "___ diasDaSemana = 7;",
          options: ["const", "let", "log"],
          answers: [0],
          explanation:
            "O número de dias da semana nunca muda, então const é a melhor escolha. Ela evita que alguém troque o valor sem querer.",
        },
        {
          id: "m2-l3-e4",
          type: "fill_blank",
          prompt: "O jogador perde uma vida. Complete o código.",
          code: "___ vidas = 3;\nvidas = vidas - 1;\nconsole.log(___);",
          options: ["let", "const", "2", "vidas"],
          answers: [0, 3],
          explanation:
            "Como o valor de vidas muda, ela precisa ser let. Para mostrar o valor atualizado, usamos o nome da variável.",
        },
        {
          id: "m2-l3-e5",
          type: "drag_blocks",
          prompt:
            "Monte o programa: crie o placar valendo 0, some 1 ponto e mostre o placar.",
          blocks: [
            "let placar = 0;",
            "placar = placar + 1;",
            "console.log(placar);",
          ],
          expectedOutput: "1",
          explanation:
            "O placar começa em 0 e recebe +1. Como o valor muda, ele foi criado com let.",
        },
      ],
    },
    {
      id: "m2-l4",
      title: "Operadores básicos",
      objective: "Fazer contas com +, -, * e / usando variáveis.",
      estimatedMinutes: 5,
      exercises: [
        {
          id: "m2-l4-e1",
          type: "multiple_choice",
          prompt: "O que aparece na tela?",
          code: "console.log(4 * 3);",
          options: ["12", "7", "43", "4 * 3"],
          answer: 0,
          explanation:
            "O asterisco (*) é o sinal de multiplicação. Como não há aspas, o JavaScript faz a conta e mostra 12.",
        },
        {
          id: "m2-l4-e2",
          type: "multiple_choice",
          prompt: "Qual operador faz divisão em JavaScript?",
          options: ["/", "÷", ":", "%"],
          answer: 0,
          codeOptions: true,
          explanation:
            "A divisão usa a barra (/). O % existe, mas calcula o resto da divisão, não o resultado.",
        },
        {
          id: "m2-l4-e3",
          type: "fill_blank",
          prompt: "Complete para que a tela mostre 15.",
          code: "let total = 10 ___ 5;\nconsole.log(total);",
          options: ["+", "-", "*"],
          answers: [0],
          explanation: "10 + 5 = 15. Com - daria 5, e com * daria 50.",
        },
        {
          id: "m2-l4-e4",
          type: "fill_blank",
          prompt: "Calcule o total da compra para que a tela mostre 24.",
          code: "let preco = 8;\nlet quantidade = 3;\nlet total = preco ___ ___;\nconsole.log(total);",
          options: ["*", "+", "quantidade", "preco"],
          answers: [0, 2],
          explanation:
            "O total é o preço vezes a quantidade: 8 * 3 = 24. Variáveis podem ser usadas nas contas como se fossem números.",
        },
        {
          id: "m2-l4-e5",
          type: "drag_blocks",
          prompt:
            "Monte o programa que calcula a média de duas notas e mostra o resultado. Crie nota1 antes de nota2.",
          blocks: [
            "let nota1 = 8;",
            "let nota2 = 6;",
            "let media = (nota1 + nota2) / 2;",
            "console.log(media);",
          ],
          expectedOutput: "7",
          explanation:
            "Os parênteses fazem a soma acontecer antes da divisão: (8 + 6) / 2 = 7. Sem eles, só nota2 seria dividida por 2.",
        },
      ],
    },
    {
      id: "m2-l5",
      title: "Juntando textos",
      objective: "Juntar textos e variáveis com + e com template strings.",
      estimatedMinutes: 5,
      exercises: [
        {
          id: "m2-l5-e1",
          type: "multiple_choice",
          prompt: "O que aparece na tela?",
          code: 'console.log("Olá, " + "Bia");',
          options: ["Olá, Bia", "Olá, + Bia", '"Olá, " + "Bia"', "Dá erro"],
          answer: 0,
          explanation:
            "Entre dois textos, o + junta um ao outro. Essa operação se chama concatenação.",
        },
        {
          id: "m2-l5-e2",
          type: "multiple_choice",
          prompt: "O que aparece na tela?",
          code: 'console.log("5" + 3);',
          options: ["53", "8", '"5" + 3', "Dá erro"],
          answer: 0,
          explanation:
            'Quando um dos lados é texto, o + junta em vez de somar. "5" com 3 vira o texto 53.',
        },
        {
          id: "m2-l5-e3",
          type: "fill_blank",
          prompt: "Junte o texto com o nome para mostrar Oi, Leo.",
          code: 'let nome = "Leo";\nconsole.log("Oi, " ___ nome);',
          options: ["+", "-", "*"],
          answers: [0],
          explanation:
            "O + junta o texto Oi, com o valor guardado em nome. Os sinais - e * não funcionam com textos.",
        },
        {
          id: "m2-l5-e4",
          type: "fill_blank",
          prompt:
            "Template strings deixam colocar variáveis dentro do texto. Complete com o sinal certo.",
          code: 'let curso = "JavaScript";\nconsole.log(___Estou aprendendo ${curso}___);',
          options: ["`", "`", '"', "'"],
          answers: [0, 1],
          explanation:
            "Template strings usam crase (`) em vez de aspas. Só assim o ${curso} é trocado pelo valor da variável.",
        },
        {
          id: "m2-l5-e5",
          type: "drag_blocks",
          prompt:
            "Monte o programa que mostra Ana tem 20 anos. Crie nome antes de idade.",
          blocks: [
            'const nome = "Ana";',
            "const idade = 20;",
            'console.log(nome + " tem " + idade + " anos");',
          ],
          expectedOutput: "Ana tem 20 anos",
          explanation:
            "O + vai juntando cada pedaço, na ordem. Repare nos espaços dentro das aspas, eles separam as palavras.",
        },
      ],
    },
  ],
};
