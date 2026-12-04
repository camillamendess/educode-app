# EduCode — Jogo Educativo de Lógica de Programação

O **EduCode** é um aplicativo educacional gamificado desenvolvido para auxiliar iniciantes no aprendizado de lógica de programação. A proposta utiliza microlearning, com lições curtas, exercícios interativos e feedback imediato, combinados a elementos de gamificação para estimular a continuidade dos estudos.

O conteúdo inicial aborda fundamentos de JavaScript, incluindo comandos, variáveis, tipos de dados e operadores.

## Sumário

- [EduCode — Jogo Educativo de Lógica de Programação](#educode--jogo-educativo-de-lógica-de-programação)
  - [Sumário](#sumário)
  - [Objetivos](#objetivos)
  - [Funcionalidades](#funcionalidades)
    - [Conteúdo educacional](#conteúdo-educacional)
  - [Tecnologias](#tecnologias)
  - [Arquitetura](#arquitetura)
    - [Estrutura do projeto](#estrutura-do-projeto)
    - [Responsabilidade dos diretórios](#responsabilidade-dos-diretórios)
  - [Fluxo de funcionamento](#fluxo-de-funcionamento)
  - [Sistema de exercícios](#sistema-de-exercícios)
    - [Múltipla escolha (`multiple_choice`)](#múltipla-escolha-multiple_choice)
    - [Preenchimento de lacunas (`fill_blank`)](#preenchimento-de-lacunas-fill_blank)
    - [Ordenação de blocos (`drag_blocks`)](#ordenação-de-blocos-drag_blocks)
    - [Correção das respostas](#correção-das-respostas)
  - [Sistema de gamificação](#sistema-de-gamificação)
    - [Pontuação XP](#pontuação-xp)
    - [Níveis](#níveis)
    - [Ofensiva diária](#ofensiva-diária)
    - [Desbloqueio de módulos](#desbloqueio-de-módulos)
  - [Persistência e autenticação](#persistência-e-autenticação)
    - [Persistência local](#persistência-local)
    - [Supabase](#supabase)
  - [Instalação](#instalação)
    - [Pré-requisitos](#pré-requisitos)
    - [Clonar o repositório](#clonar-o-repositório)
  - [Configuração das variáveis de ambiente](#configuração-das-variáveis-de-ambiente)
  - [Execução](#execução)
    - [Iniciar o servidor de desenvolvimento](#iniciar-o-servidor-de-desenvolvimento)
    - [Executar na web](#executar-na-web)
    - [Executar no Android](#executar-no-android)
    - [Executar no iOS](#executar-no-ios)
  - [Scripts disponíveis](#scripts-disponíveis)
  - [Desenvolvimento e contribuição](#desenvolvimento-e-contribuição)
    - [Convenção de branches](#convenção-de-branches)
    - [Convenção de commits](#convenção-de-commits)
  - [Estado atual do projeto](#estado-atual-do-projeto)

---

## Objetivos

O EduCode busca tornar o primeiro contato com a programação mais acessível por meio de uma experiência de aprendizagem progressiva.

Seus objetivos são:

- Apresentar conceitos fundamentais de lógica de programação.
- Dividir o conteúdo em lições curtas e sequenciais.
- Incentivar a aprendizagem prática por meio de exercícios.
- Oferecer feedback imediato sobre as respostas.
- Acompanhar o desempenho e a evolução do estudante.
- Estimular a regularidade dos estudos por meio da gamificação.

## Funcionalidades

| Funcionalidade | Descrição |
|---|---|
| Trilha de aprendizagem | Organização dos módulos e lições em sequência progressiva. |
| Exercícios interativos | Questões de múltipla escolha, preenchimento de lacunas e ordenação de blocos de código. |
| Feedback imediato | Apresentação do resultado e explicação após a confirmação da resposta. |
| Sistema de XP | Pontuação concedida conforme o tipo de exercício e o histórico de acertos. |
| Níveis | Progressão baseada na quantidade de XP acumulada. |
| Ofensiva diária | Contabilização de dias consecutivos com lições concluídas. |
| Desbloqueio de módulos | Liberação progressiva de conteúdo conforme o desempenho. |
| Revisão de respostas | Consulta às respostas enviadas e às respostas corretas. |
| Perfil | Visualização das informações e do progresso do estudante. |

### Conteúdo educacional

O MVP possui dois módulos, com nove lições e 45 exercícios.

**Módulo 1 — Primeiros passos**

- Olá, mundo!
- Seu primeiro código
- Comentários e organização
- Lendo código

**Módulo 2 — Variáveis e tipos de dados**

- O que são variáveis?
- Tipos de dados
- const ou let?
- Operadores básicos
- Juntando textos

## Tecnologias

| Tecnologia | Aplicação |
|---|---|
| React Native | Desenvolvimento da interface multiplataforma. |
| Expo SDK 58 | Ambiente de desenvolvimento e execução do aplicativo. |
| TypeScript | Tipagem estática e organização do código. |
| Expo Router | Navegação baseada na estrutura de arquivos. |
| NativeWind | Estilização com classes utilitárias. |
| Zustand | Gerenciamento do estado global e do progresso. |
| AsyncStorage | Persistência local do progresso. |
| Supabase | Cliente de backend e serviços de autenticação em desenvolvimento. |
| TanStack React Query | Infraestrutura de gerenciamento de dados assíncronos. |
| React Native Gesture Handler | Manipulação de gestos. |
| React Native Reanimated | Recursos de animação e interação. |

## Arquitetura

O projeto utiliza uma organização por responsabilidades, separando as telas, os componentes reutilizáveis, as funcionalidades, o conteúdo didático, os serviços e o gerenciamento de estado.

A pasta `app/` concentra as rotas e telas da aplicação. A pasta `src/` reúne a lógica de negócio e os componentes utilizados por essas telas.

### Estrutura do projeto

```text
educode-app/
│
├── app/
│   ├── (auth)/
│   │   ├── cadastro.tsx
│   │   ├── login.tsx
│   │   └── recuperar-senha.tsx
│   │
│   ├── (tabs)/
│   │   ├── _layout.tsx
│   │   ├── index.tsx
│   │   └── perfil.tsx
│   │
│   ├── licao/
│   │   └── [id].tsx
│   │
│   ├── resultado/
│   │   └── [id].tsx
│   │
│   ├── modulo-liberado/
│   │   └── [id].tsx
│   │
│   ├── revisao/
│   │   └── [id].tsx
│   │
│   └── _layout.tsx
│
├── src/
│   ├── components/
│   ├── content/
│   ├── contexts/
│   ├── features/
│   │   ├── auth/
│   │   ├── exercises/
│   │   ├── gamification/
│   │   └── trail/
│   │
│   ├── hooks/
│   ├── lib/
│   ├── services/
│   ├── store/
│   ├── theme/
│   └── types/
│
├── assets/
├── supabase/
├── .env.example
├── app.json
├── babel.config.js
├── eslint.config.js
├── global.css
├── metro.config.js
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

### Responsabilidade dos diretórios

**`app/` — Telas e navegação**

Contém as rotas reconhecidas pelo Expo Router. Os arquivos `_layout.tsx` definem a estrutura de navegação, enquanto os demais arquivos representam as telas.

**`src/components/` — Componentes reutilizáveis**

Contém elementos visuais compartilhados, como botões, logotipo, barra de progresso, barra de navegação e blocos de código.

**`src/content/` — Conteúdo didático**

Armazena os módulos, lições e exercícios. Os tipos definidos em `types.ts` padronizam a estrutura dos dados.

**`src/features/` — Funcionalidades da aplicação**

Organiza a implementação das funcionalidades por domínio:

- `auth/`: componentes visuais relacionados à autenticação.
- `exercises/`: apresentação, interação e correção dos exercícios.
- `gamification/`: XP, níveis e ofensiva.
- `trail/`: montagem da trilha e regras de desbloqueio.

**`src/contexts/` — Contextos React**

Contém o contexto de autenticação e o estado de carregamento do usuário.

**`src/hooks/` — Hooks personalizados**

Reúne comportamentos reutilizáveis, como o retorno à tela da trilha.

**`src/lib/` — Configurações de bibliotecas**

Centraliza a criação e configuração do cliente Supabase.

**`src/services/` — Serviços**

Agrupa operações de comunicação com serviços externos, como cadastro, login e recuperação de senha.

**`src/store/` — Estado global**

Contém o armazenamento do progresso do estudante, utilizando Zustand e persistência local.

**`src/theme/` — Identidade visual**

Centraliza as cores utilizadas pelos componentes.

**`src/types/` — Tipos compartilhados**

Define estruturas utilizadas por diferentes partes da aplicação.

## Fluxo de funcionamento

O fluxo principal de aprendizagem segue estas etapas:

1. O estudante acessa a trilha de aprendizagem.
2. A aplicação consulta o conteúdo disponível e o progresso armazenado.
3. A trilha identifica os módulos e as lições liberadas.
4. O estudante inicia uma lição.
5. Os exercícios são apresentados sequencialmente.
6. As respostas são verificadas localmente.
7. O estudante recebe feedback com explicações.
8. Ao finalizar a lição, o progresso é atualizado.
9. A aplicação calcula a pontuação, o XP, o nível e a ofensiva.
10. O resultado é apresentado e a trilha é atualizada.

## Sistema de exercícios

Os exercícios são estruturados por tipos, permitindo que o aplicativo identifique qual componente deve apresentar cada atividade.

### Múltipla escolha (`multiple_choice`)

O estudante seleciona uma alternativa entre as opções apresentadas. A ordem das alternativas é embaralhada na exibição.

### Preenchimento de lacunas (`fill_blank`)

O estudante completa trechos de código selecionando as peças disponíveis. As lacunas são representadas pelo marcador `___`.

### Ordenação de blocos (`drag_blocks`)

O estudante organiza blocos de código na sequência correta utilizando interação por arrastar e soltar. Também é possível reposicionar os blocos por toque.

### Correção das respostas

A lógica de correção está concentrada em `src/features/exercises/answer.ts`.

Cada tipo de exercício possui uma estrutura de resposta própria. A aplicação verifica se a resposta está completa e, em seguida, compara o conteúdo enviado com a resposta esperada.

A correção ocorre localmente, permitindo apresentar o feedback sem depender de uma requisição ao servidor.

## Sistema de gamificação

O sistema de gamificação utiliza três mecanismos principais: experiência, níveis e ofensiva diária.

### Pontuação XP

| Tipo de exercício | XP no primeiro acerto |
|---|---:|
| Múltipla escolha | 10 XP |
| Preenchimento de lacunas | 15 XP |
| Ordenação de blocos | 20 XP |
| Reforço de exercício já acertado | 2 XP |

O cálculo é realizado pela função `xpForCorrectAnswer`, localizada em `src/features/gamification/xp.ts`.

### Níveis

A progressão é calculada a partir do XP total acumulado.

A quantidade de experiência necessária para alcançar o nível `n` segue a fórmula:

```text
XP = 50 × n × (n - 1)
```

| Nível | XP acumulado necessário |
|---|---:|
| 1 | 0 |
| 2 | 100 |
| 3 | 300 |
| 4 | 600 |
| 5 | 1.000 |

A lógica está implementada em `src/features/gamification/level.ts`.

### Ofensiva diária

A ofensiva contabiliza os dias consecutivos em que o estudante conclui pelo menos uma lição.

- Concluir uma lição pela primeira vez inicia a ofensiva.
- Concluir uma lição em um dia consecutivo incrementa a contagem.
- Concluir outras lições no mesmo dia não incrementa novamente.
- Pular um dia faz a ofensiva visível retornar a zero.

A implementação está em `src/features/gamification/streak.ts`.

### Desbloqueio de módulos

O próximo módulo é liberado quando todas as lições do módulo anterior foram concluídas e a média dos melhores resultados por lição é igual ou superior a 70%.

As regras estão implementadas em:

- `src/features/trail/unlock.ts`
- `src/features/trail/build-trail.ts`

## Persistência e autenticação

### Persistência local

O progresso é gerenciado pelo Zustand e armazenado com AsyncStorage.

O estado inclui:

- Nome de exibição.
- XP acumulado.
- Ofensiva.
- Data da última atividade.
- Identificadores dos exercícios já acertados.
- Melhor pontuação por lição.

O resultado da última lição é mantido apenas durante a sessão para alimentar as telas de resultado e revisão.

A implementação está em `src/store/progress-store.ts`.

### Supabase

O projeto possui um cliente Supabase configurado em `src/lib/supabase.ts`, além de serviços de autenticação em `src/services/auth/authService.ts`.

Também existe um contexto de autenticação em `src/contexts/AuthContext.tsx`.

**Importante:** a integração completa da autenticação com as telas ainda está em desenvolvimento. As telas de login e cadastro possuem validações locais e navegação provisória. O progresso atual não é sincronizado com o Supabase.

## Instalação

### Pré-requisitos

- Node.js compatível com o Expo SDK utilizado.
- npm.
- Git.
- Visual Studio Code ou editor equivalente.
- Expo Go ou emulador compatível para testes em dispositivos móveis.

### Clonar o repositório

```bash
git clone https://github.com/camillamendess/educode-app.git
```

Acesse o diretório:

```bash
cd educode-app
```

Instale as dependências:

```bash
npm install
```

## Configuração das variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto.

Configure as seguintes variáveis:

```env
EXPO_PUBLIC_SUPABASE_URL=SUA_URL_SUPABASE
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=SUA_CHAVE_PUBLICAVEL
```

Os valores devem ser obtidos nas configurações do projeto Supabase.

Não compartilhe o arquivo `.env` nem envie suas credenciais para o repositório.

## Execução

### Iniciar o servidor de desenvolvimento

```bash
npx expo start
```

### Executar na web

```bash
npm run web
```

Ou inicie o servidor com `npx expo start` e pressione `w` no terminal.

### Executar no Android

```bash
npm run android
```

### Executar no iOS

```bash
npm run ios
```

Para testar em um dispositivo físico, utilize o Expo Go compatível com a versão do SDK do projeto.

## Scripts disponíveis

| Comando | Finalidade |
|---|---|
| `npm start` | Inicia o servidor Expo. |
| `npm run web` | Executa a aplicação na web. |
| `npm run android` | Inicia a aplicação no Android. |
| `npm run ios` | Inicia a aplicação no iOS. |
| `npm run lint` | Executa a análise estática com ESLint. |
| `npm run reset-project` | Executa o script de reinicialização do projeto. |

Comandos adicionais úteis:

```bash
npx tsc --noEmit
npx expo-doctor
npx expo start --clear
```

## Desenvolvimento e contribuição

Para manter a organização do projeto, recomenda-se:

- Criar uma branch específica para cada funcionalidade ou correção.
- Manter as telas e rotas em `app/`.
- Concentrar a lógica de negócio em `src/features/`.
- Reutilizar componentes sempre que possível.
- Manter os tipos compartilhados definidos em TypeScript.
- Separar o conteúdo didático da lógica de apresentação.
- Documentar funções e regras de negócio com comentários objetivos e JSDoc.

### Convenção de branches

```text
main
feat/nome-da-funcionalidade
fix/nome-da-correcao
docs/nome-da-documentacao
```

### Convenção de commits

Utilizar Conventional Commits:

```text
feat: adiciona nova funcionalidade
fix: corrige comportamento
docs: atualiza documentação
refactor: reorganiza implementação
chore: atualiza dependências
```

## Estado atual do projeto

O EduCode possui a estrutura principal de navegação, conteúdo didático, componentes de exercícios, correção local, trilha de aprendizagem e mecanismos de gamificação.

A persistência do progresso está implementada localmente. A integração das telas de autenticação com o Supabase e a sincronização remota do progresso ainda são etapas de desenvolvimento.

O projeto está estruturado para permitir a evolução dessas funcionalidades sem misturar a lógica de negócio com a apresentação das telas.

---

**Repositório:** https://github.com/camillamendess/educode-app

**Projeto acadêmico — EduCode.**