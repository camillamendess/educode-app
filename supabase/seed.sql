-- =============================================================================
-- EDUCODE — SEED OFICIAL DO CONTEÚDO DIDÁTICO (ETAPA 2)
-- 2 módulos · 9 lições · 45 exercícios · 45 gabaritos isolados
-- Script 100% idempotente (INSERT ... ON CONFLICT DO UPDATE) e não destrutivo.
-- Requer a migration 20261201230000_prepare_content_schema.sql aplicada antes.
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- 1. MÓDULOS (public.modules)
-- -----------------------------------------------------------------------------
INSERT INTO public.modules (id, slug, title, description, position)
VALUES ('00000000-0000-4000-a000-000000000001', 'm1', 'Primeiros passos', 'Mostre mensagens na tela, escreva instruções em sequência e organize seu código com comentários.', 1)
ON CONFLICT (position) DO UPDATE SET
  slug = EXCLUDED.slug,
  title = EXCLUDED.title,
  description = EXCLUDED.description;

INSERT INTO public.modules (id, slug, title, description, position)
VALUES ('00000000-0000-4000-a000-000000000002', 'm2', 'Variáveis e tipos de dados', 'Guarde valores em variáveis, conheça os tipos de dados e faça contas e textos com eles.', 2)
ON CONFLICT (position) DO UPDATE SET
  slug = EXCLUDED.slug,
  title = EXCLUDED.title,
  description = EXCLUDED.description;

-- -----------------------------------------------------------------------------
-- 2. LIÇÕES (public.lessons)
-- -----------------------------------------------------------------------------
INSERT INTO public.lessons (id, module_id, slug, title, description, estimated_minutes, position)
VALUES ('00000000-0000-4000-b000-000000000101', (SELECT id FROM public.modules WHERE slug = 'm1'), 'm1-l1', 'Olá, mundo!', 'Usar o console.log para mostrar mensagens na tela.', 3, 1)
ON CONFLICT (module_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  estimated_minutes = EXCLUDED.estimated_minutes;

INSERT INTO public.lessons (id, module_id, slug, title, description, estimated_minutes, position)
VALUES ('00000000-0000-4000-b000-000000000102', (SELECT id FROM public.modules WHERE slug = 'm1'), 'm1-l2', 'Seu primeiro código', 'Escrever instruções em sequência e entender que o código roda de cima para baixo.', 4, 2)
ON CONFLICT (module_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  estimated_minutes = EXCLUDED.estimated_minutes;

INSERT INTO public.lessons (id, module_id, slug, title, description, estimated_minutes, position)
VALUES ('00000000-0000-4000-b000-000000000103', (SELECT id FROM public.modules WHERE slug = 'm1'), 'm1-l3', 'Comentários e organização', 'Usar comentários para explicar o código sem mudar o que ele faz.', 4, 3)
ON CONFLICT (module_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  estimated_minutes = EXCLUDED.estimated_minutes;

INSERT INTO public.lessons (id, module_id, slug, title, description, estimated_minutes, position)
VALUES ('00000000-0000-4000-b000-000000000104', (SELECT id FROM public.modules WHERE slug = 'm1'), 'm1-l4', 'Lendo código', 'Ler um programa curto e prever o que ele mostra na tela.', 4, 4)
ON CONFLICT (module_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  estimated_minutes = EXCLUDED.estimated_minutes;

INSERT INTO public.lessons (id, module_id, slug, title, description, estimated_minutes, position)
VALUES ('00000000-0000-4000-b000-000000000201', (SELECT id FROM public.modules WHERE slug = 'm2'), 'm2-l1', 'O que são variáveis?', 'Entender a variável como um espaço com nome que guarda um valor.', 4, 1)
ON CONFLICT (module_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  estimated_minutes = EXCLUDED.estimated_minutes;

INSERT INTO public.lessons (id, module_id, slug, title, description, estimated_minutes, position)
VALUES ('00000000-0000-4000-b000-000000000202', (SELECT id FROM public.modules WHERE slug = 'm2'), 'm2-l2', 'Tipos de dados', 'Diferenciar textos, números e valores verdadeiro ou falso.', 5, 2)
ON CONFLICT (module_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  estimated_minutes = EXCLUDED.estimated_minutes;

INSERT INTO public.lessons (id, module_id, slug, title, description, estimated_minutes, position)
VALUES ('00000000-0000-4000-b000-000000000203', (SELECT id FROM public.modules WHERE slug = 'm2'), 'm2-l3', 'const ou let?', 'Escolher const para valores que não mudam e let para valores que mudam.', 4, 3)
ON CONFLICT (module_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  estimated_minutes = EXCLUDED.estimated_minutes;

INSERT INTO public.lessons (id, module_id, slug, title, description, estimated_minutes, position)
VALUES ('00000000-0000-4000-b000-000000000204', (SELECT id FROM public.modules WHERE slug = 'm2'), 'm2-l4', 'Operadores básicos', 'Fazer contas com +, -, * e / usando variáveis.', 5, 4)
ON CONFLICT (module_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  estimated_minutes = EXCLUDED.estimated_minutes;

INSERT INTO public.lessons (id, module_id, slug, title, description, estimated_minutes, position)
VALUES ('00000000-0000-4000-b000-000000000205', (SELECT id FROM public.modules WHERE slug = 'm2'), 'm2-l5', 'Juntando textos', 'Juntar textos e variáveis com + e com template strings.', 5, 5)
ON CONFLICT (module_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  estimated_minutes = EXCLUDED.estimated_minutes;

-- -----------------------------------------------------------------------------
-- 3. EXERCÍCIOS PÚBLICOS SEM GABARITO (public.exercises)
-- -----------------------------------------------------------------------------
INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000010101', (SELECT id FROM public.lessons WHERE slug = 'm1-l1'), 'm1-l1-e1', 'multiple_choice', '{"prompt":"O que o comando console.log faz?","options":["Mostra uma mensagem no console","Fecha o programa","Salva o programa em um arquivo","Apaga o código escrito"],"explanation":"O console.log mostra no console o que estiver entre os parênteses. É a forma mais simples de ver o resultado do seu código."}'::jsonb, 1)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000010102', (SELECT id FROM public.lessons WHERE slug = 'm1-l1'), 'm1-l1-e2', 'multiple_choice', '{"prompt":"Qual linha mostra Olá, mundo! na tela?","options":["console.log(\"Olá, mundo!\");","log.console(\"Olá, mundo!\");","console(\"Olá, mundo!\");","print Olá, mundo!"],"codeOptions":true,"explanation":"O nome do comando é sempre console.log, nessa ordem e com o ponto no meio. A mensagem vai entre parênteses e aspas."}'::jsonb, 2)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000010103', (SELECT id FROM public.lessons WHERE slug = 'm1-l1'), 'm1-l1-e3', 'fill_blank', '{"prompt":"Complete para mostrar a mensagem na tela.","code":"___.log(\"Olá, mundo!\");","options":["show","print","console"],"explanation":"O comando começa com console. Em JavaScript não existe print nem show para mostrar mensagens."}'::jsonb, 3)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000010104', (SELECT id FROM public.lessons WHERE slug = 'm1-l1'), 'm1-l1-e4', 'fill_blank', '{"prompt":"Complete o comando que mostra a mensagem de boas-vindas.","code":"console.___(\"Bem-vindo ao EduCode!\");","options":["say","write","log"],"explanation":"Depois de console vem .log, que significa registrar. Juntos, console.log mostra a mensagem."}'::jsonb, 4)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000010105', (SELECT id FROM public.lessons WHERE slug = 'm1-l1'), 'm1-l1-e5', 'drag_blocks', '{"prompt":"Monte o programa que mostra, nesta ordem: Olá, mundo!, Eu sou programador! e Vamos começar!","blocks":["console.log(\"Eu sou programador!\");","console.log(\"Vamos começar!\");","console.log(\"Olá, mundo!\");"],"expectedOutput":"Olá, mundo!\nEu sou programador!\nVamos começar!","explanation":"Cada console.log mostra uma linha. As mensagens aparecem na mesma ordem em que os comandos foram escritos."}'::jsonb, 5)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000010201', (SELECT id FROM public.lessons WHERE slug = 'm1-l2'), 'm1-l2-e1', 'multiple_choice', '{"prompt":"Qual mensagem aparece primeiro na tela?","code":"console.log(\"Bom dia\");\nconsole.log(\"Boa tarde\");","options":["Boa tarde","Bom dia","Nenhuma","As duas ao mesmo tempo"],"explanation":"O computador executa o código de cima para baixo, uma linha por vez. Por isso Bom dia aparece antes de Boa tarde."}'::jsonb, 1)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000010202', (SELECT id FROM public.lessons WHERE slug = 'm1-l2'), 'm1-l2-e2', 'multiple_choice', '{"prompt":"Para que serve o ponto e vírgula (;) no fim da linha?","options":["Marca o fim de uma instrução","Repete a instrução","Transforma a linha em comentário","Deixa o texto em negrito"],"explanation":"O ponto e vírgula indica onde uma instrução termina. É como o ponto final de uma frase."}'::jsonb, 2)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000010203', (SELECT id FROM public.lessons WHERE slug = 'm1-l2'), 'm1-l2-e3', 'fill_blank', '{"prompt":"Complete com o sinal que encerra a instrução.","code":"console.log(\"Meu primeiro código\")___","options":[";",":","."],"explanation":"Em JavaScript, toda instrução termina com ponto e vírgula. Dois pontos e ponto final têm outros usos."}'::jsonb, 3)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000010204', (SELECT id FROM public.lessons WHERE slug = 'm1-l2'), 'm1-l2-e4', 'fill_blank', '{"prompt":"Textos precisam ficar entre aspas. Complete as duas lacunas.","code":"console.log(___Estou aprendendo JavaScript___);","options":["<","\"","\"","("],"explanation":"Todo texto fica entre aspas, uma no começo e outra no fim. Sem elas, o JavaScript tentaria ler as palavras como código."}'::jsonb, 4)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000010205', (SELECT id FROM public.lessons WHERE slug = 'm1-l2'), 'm1-l2-e5', 'drag_blocks', '{"prompt":"Monte o programa que mostra os passos na ordem: 1, 2 e 3.","blocks":["console.log(\"Passo 3\");","console.log(\"Passo 1\");","console.log(\"Passo 2\");"],"expectedOutput":"Passo 1\nPasso 2\nPasso 3","explanation":"Como o código roda de cima para baixo, a ordem das linhas define a ordem das mensagens na tela."}'::jsonb, 5)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000010301', (SELECT id FROM public.lessons WHERE slug = 'm1-l3'), 'm1-l3-e1', 'multiple_choice', '{"prompt":"Como se escreve um comentário de uma linha em JavaScript?","options":["# isto é um comentário","<!-- isto é um comentário -->","** isto é um comentário","// isto é um comentário"],"codeOptions":true,"explanation":"Em JavaScript, tudo o que vem depois de // na mesma linha é comentário. As outras formas pertencem a outras linguagens."}'::jsonb, 1)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000010302', (SELECT id FROM public.lessons WHERE slug = 'm1-l3'), 'm1-l3-e2', 'multiple_choice', '{"prompt":"O que aparece na tela?","code":"// mostra uma saudação\nconsole.log(\"Oi!\");","options":["Nada","mostra uma saudação e Oi!","mostra uma saudação","Oi!"],"explanation":"Comentários são ignorados pelo computador. Eles servem só para as pessoas que leem o código."}'::jsonb, 2)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000010303', (SELECT id FROM public.lessons WHERE slug = 'm1-l3'), 'm1-l3-e3', 'fill_blank', '{"prompt":"Transforme a linha em um comentário.","code":"___ calcula o total da compra","options":["--","//","##"],"explanation":"Duas barras no começo da linha transformam o texto em comentário."}'::jsonb, 3)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000010304', (SELECT id FROM public.lessons WHERE slug = 'm1-l3'), 'm1-l3-e4', 'fill_blank', '{"prompt":"Complete o comentário de várias linhas.","code":"___ Este programa mostra\n   uma mensagem de boas-vindas ___\nconsole.log(\"Bem-vindo!\");","options":["*/","//","/*"],"explanation":"Comentários de várias linhas abrem com /* e fecham com */. Tudo o que fica entre eles é ignorado."}'::jsonb, 4)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000010305', (SELECT id FROM public.lessons WHERE slug = 'm1-l3'), 'm1-l3-e5', 'drag_blocks', '{"prompt":"Monte o programa: cada mensagem deve vir logo depois do comentário que a explica. Primeiro a saudação, depois a despedida.","blocks":["// despedida","console.log(\"Tchau!\");","// saudação inicial","console.log(\"Olá!\");"],"expectedOutput":"Olá!\nTchau!","explanation":"Um bom comentário fica logo acima do código que ele explica. Assim fica fácil entender cada parte do programa."}'::jsonb, 5)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000010401', (SELECT id FROM public.lessons WHERE slug = 'm1-l4'), 'm1-l4-e1', 'multiple_choice', '{"prompt":"O que aparece na tela?","code":"console.log(\"A\");\n// console.log(\"B\");\nconsole.log(\"C\");","options":["A, depois C","A, B e C","Só A","Só B"],"explanation":"A segunda linha começa com //, então virou comentário e não é executada. Só A e C aparecem."}'::jsonb, 1)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000010402', (SELECT id FROM public.lessons WHERE slug = 'm1-l4'), 'm1-l4-e2', 'multiple_choice', '{"prompt":"O que aparece na tela?","code":"console.log(\"2 + 3\");","options":["Dá erro","5","2 + 3","23"],"explanation":"Como 2 + 3 está entre aspas, é um texto, não uma conta. O console mostra exatamente o que está escrito."}'::jsonb, 2)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000010403', (SELECT id FROM public.lessons WHERE slug = 'm1-l4'), 'm1-l4-e3', 'fill_blank', '{"prompt":"Complete para mostrar o número 7 na tela.","code":"console.log(___);","options":["7","\"sete\"","sete"],"explanation":"Números são escritos sem aspas. \"sete\" mostraria a palavra sete, e sete sem aspas daria erro."}'::jsonb, 3)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000010404', (SELECT id FROM public.lessons WHERE slug = 'm1-l4'), 'm1-l4-e4', 'fill_blank', '{"prompt":"Complete para que a tela mostre Início e depois Fim.","code":"console.log(\"___\");\nconsole.log(\"___\");","options":["Fim","Início","Meio"],"explanation":"A primeira linha executada é a de cima. Por isso Início vai na primeira lacuna e Fim na segunda."}'::jsonb, 4)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000010405', (SELECT id FROM public.lessons WHERE slug = 'm1-l4'), 'm1-l4-e5', 'drag_blocks', '{"prompt":"Monte o programa que mostra, nesta ordem: Lendo, código, JavaScript. Comece pelo comentário.","blocks":["// programa de revisão","console.log(\"código\");","console.log(\"JavaScript\");","console.log(\"Lendo\");"],"expectedOutput":"Lendo\ncódigo\nJavaScript","explanation":"O comentário explica o programa e não aparece na tela. Depois, cada console.log mostra uma palavra, de cima para baixo."}'::jsonb, 5)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020101', (SELECT id FROM public.lessons WHERE slug = 'm2-l1'), 'm2-l1-e1', 'multiple_choice', '{"prompt":"O que é uma variável?","options":["Um comando que mostra texto na tela","Um espaço com nome que guarda um valor","Um erro no código","Um tipo de comentário"],"explanation":"Uma variável funciona como uma caixa com etiqueta: o nome é a etiqueta e o valor é o que está guardado dentro."}'::jsonb, 1)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020102', (SELECT id FROM public.lessons WHERE slug = 'm2-l1'), 'm2-l1-e2', 'multiple_choice', '{"prompt":"O que aparece na tela?","code":"let nome = \"Ana\";\nconsole.log(nome);","options":["nome","let nome","\"Ana\"","Ana"],"explanation":"Sem aspas, nome é o nome de uma variável. O console.log mostra o valor guardado nela, que é Ana."}'::jsonb, 2)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020103', (SELECT id FROM public.lessons WHERE slug = 'm2-l1'), 'm2-l1-e3', 'fill_blank', '{"prompt":"Complete para criar a variável idade.","code":"___ idade = 18;","options":["log","print","let"],"explanation":"A palavra let cria uma variável nova. Depois vem o nome, o sinal de = e o valor."}'::jsonb, 3)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020104', (SELECT id FROM public.lessons WHERE slug = 'm2-l1'), 'm2-l1-e4', 'fill_blank', '{"prompt":"Guarde Recife na variável e depois mostre o valor dela.","code":"let cidade ___ \"Recife\";\nconsole.log(___);","options":["=","cidade","\"cidade\""],"explanation":"O sinal = guarda o valor na variável. Para mostrar o valor, usamos o nome sem aspas. Com aspas, apareceria a palavra \"cidade\"."}'::jsonb, 4)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020105', (SELECT id FROM public.lessons WHERE slug = 'm2-l1'), 'm2-l1-e5', 'drag_blocks', '{"prompt":"Monte o programa: crie a variável fruta, guarde maçã nela e mostre o valor.","blocks":["let fruta;","console.log(fruta);","fruta = \"maçã\";"],"expectedOutput":"maçã","explanation":"Primeiro a variável precisa existir, depois recebe um valor e só então pode ser usada."}'::jsonb, 5)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020201', (SELECT id FROM public.lessons WHERE slug = 'm2-l2'), 'm2-l2-e1', 'multiple_choice', '{"prompt":"Qual destes valores é um texto (string)?","options":["42","\"42\"","3.14","true"],"codeOptions":true,"explanation":"Qualquer valor entre aspas é um texto, mesmo que tenha só números. \"42\" é texto, 42 é número."}'::jsonb, 1)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020202', (SELECT id FROM public.lessons WHERE slug = 'm2-l2'), 'm2-l2-e2', 'multiple_choice', '{"prompt":"Qual é o tipo do valor true?","options":["number (número)","boolean (verdadeiro ou falso)","Não é um valor","string (texto)"],"explanation":"true e false são os dois valores do tipo boolean. Eles respondem perguntas de sim ou não."}'::jsonb, 2)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020203', (SELECT id FROM public.lessons WHERE slug = 'm2-l2'), 'm2-l2-e3', 'fill_blank', '{"prompt":"Complete com um número para que a tela mostre 15.","code":"let pontos = ___;\nconsole.log(pontos + 5);","options":["\"10\"","dez","10"],"explanation":"Com o número 10, a conta 10 + 5 dá 15. Com o texto \"10\", o JavaScript juntaria os dois e mostraria 105."}'::jsonb, 3)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020204', (SELECT id FROM public.lessons WHERE slug = 'm2-l2'), 'm2-l2-e4', 'fill_blank', '{"prompt":"nome deve guardar um texto e aprovado deve guardar um boolean.","code":"let nome = ___;\nlet aprovado = ___;","options":["true","\"Bia\"","Bia","\"true\""],"explanation":"Textos vão entre aspas, então \"Bia\" é o texto. Booleanos ficam sem aspas: \"true\" com aspas seria apenas um texto."}'::jsonb, 4)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020205', (SELECT id FROM public.lessons WHERE slug = 'm2-l2'), 'm2-l2-e5', 'drag_blocks', '{"prompt":"Monte o programa que mostra primeiro o texto Nota: e depois o número 9. Crie cada variável logo antes de usá-la.","blocks":["let nota = 9;","let mensagem = \"Nota:\";","console.log(mensagem);","console.log(nota);"],"expectedOutput":"Nota:\n9","explanation":"mensagem guarda um texto, por isso usa aspas. nota guarda um número, por isso fica sem aspas."}'::jsonb, 5)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020301', (SELECT id FROM public.lessons WHERE slug = 'm2-l3'), 'm2-l3-e1', 'multiple_choice', '{"prompt":"Qual palavra usamos para um valor que NÃO vai mudar?","options":["console","const","log","let"],"codeOptions":true,"explanation":"const vem de constante. Depois de criada, uma const não pode receber outro valor."}'::jsonb, 1)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020302', (SELECT id FROM public.lessons WHERE slug = 'm2-l3'), 'm2-l3-e2', 'multiple_choice', '{"prompt":"O que acontece ao executar este código?","code":"const pi = 3.14;\npi = 3;","options":["Nada acontece","Dá erro, porque uma const não pode mudar","pi guarda 3.14 e 3","pi passa a valer 3"],"explanation":"Tentar trocar o valor de uma const gera erro. Se o valor precisa mudar, a variável deve ser criada com let."}'::jsonb, 2)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020303', (SELECT id FROM public.lessons WHERE slug = 'm2-l3'), 'm2-l3-e3', 'fill_blank', '{"prompt":"Uma semana sempre tem 7 dias. Escolha a melhor palavra.","code":"___ diasDaSemana = 7;","options":["log","const","let"],"explanation":"O número de dias da semana nunca muda, então const é a melhor escolha. Ela evita que alguém troque o valor sem querer."}'::jsonb, 3)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020304', (SELECT id FROM public.lessons WHERE slug = 'm2-l3'), 'm2-l3-e4', 'fill_blank', '{"prompt":"O jogador perde uma vida. Complete o código.","code":"___ vidas = 3;\nvidas = vidas - 1;\nconsole.log(___);","options":["const","2","vidas","let"],"explanation":"Como o valor de vidas muda, ela precisa ser let. Para mostrar o valor atualizado, usamos o nome da variável."}'::jsonb, 4)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020305', (SELECT id FROM public.lessons WHERE slug = 'm2-l3'), 'm2-l3-e5', 'drag_blocks', '{"prompt":"Monte o programa: crie o placar valendo 0, some 1 ponto e mostre o placar.","blocks":["placar = placar + 1;","console.log(placar);","let placar = 0;"],"expectedOutput":"1","explanation":"O placar começa em 0 e recebe +1. Como o valor muda, ele foi criado com let."}'::jsonb, 5)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020401', (SELECT id FROM public.lessons WHERE slug = 'm2-l4'), 'm2-l4-e1', 'multiple_choice', '{"prompt":"O que aparece na tela?","code":"console.log(4 * 3);","options":["4 * 3","7","43","12"],"explanation":"O asterisco (*) é o sinal de multiplicação. Como não há aspas, o JavaScript faz a conta e mostra 12."}'::jsonb, 1)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020402', (SELECT id FROM public.lessons WHERE slug = 'm2-l4'), 'm2-l4-e2', 'multiple_choice', '{"prompt":"Qual operador faz divisão em JavaScript?","options":["%","÷",":","/"],"codeOptions":true,"explanation":"A divisão usa a barra (/). O % existe, mas calcula o resto da divisão, não o resultado."}'::jsonb, 2)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020403', (SELECT id FROM public.lessons WHERE slug = 'm2-l4'), 'm2-l4-e3', 'fill_blank', '{"prompt":"Complete para que a tela mostre 15.","code":"let total = 10 ___ 5;\nconsole.log(total);","options":["+","*","-"],"explanation":"10 + 5 = 15. Com - daria 5, e com * daria 50."}'::jsonb, 3)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020404', (SELECT id FROM public.lessons WHERE slug = 'm2-l4'), 'm2-l4-e4', 'fill_blank', '{"prompt":"Calcule o total da compra para que a tela mostre 24.","code":"let preco = 8;\nlet quantidade = 3;\nlet total = preco ___ ___;\nconsole.log(total);","options":["quantidade","*","preco","+"],"explanation":"O total é o preço vezes a quantidade: 8 * 3 = 24. Variáveis podem ser usadas nas contas como se fossem números."}'::jsonb, 4)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020405', (SELECT id FROM public.lessons WHERE slug = 'm2-l4'), 'm2-l4-e5', 'drag_blocks', '{"prompt":"Monte o programa que calcula a média de duas notas e mostra o resultado. Crie nota1 antes de nota2.","blocks":["let media = (nota1 + nota2) / 2;","let nota1 = 8;","console.log(media);","let nota2 = 6;"],"expectedOutput":"7","explanation":"Os parênteses fazem a soma acontecer antes da divisão: (8 + 6) / 2 = 7. Sem eles, só nota2 seria dividida por 2."}'::jsonb, 5)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020501', (SELECT id FROM public.lessons WHERE slug = 'm2-l5'), 'm2-l5-e1', 'multiple_choice', '{"prompt":"O que aparece na tela?","code":"console.log(\"Olá, \" + \"Bia\");","options":["\"Olá, \" + \"Bia\"","Olá, + Bia","Olá, Bia","Dá erro"],"explanation":"Entre dois textos, o + junta um ao outro. Essa operação se chama concatenação."}'::jsonb, 1)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020502', (SELECT id FROM public.lessons WHERE slug = 'm2-l5'), 'm2-l5-e2', 'multiple_choice', '{"prompt":"O que aparece na tela?","code":"console.log(\"5\" + 3);","options":["53","\"5\" + 3","8","Dá erro"],"explanation":"Quando um dos lados é texto, o + junta em vez de somar. \"5\" com 3 vira o texto 53."}'::jsonb, 2)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020503', (SELECT id FROM public.lessons WHERE slug = 'm2-l5'), 'm2-l5-e3', 'fill_blank', '{"prompt":"Junte o texto com o nome para mostrar Oi, Leo.","code":"let nome = \"Leo\";\nconsole.log(\"Oi, \" ___ nome);","options":["*","+","-"],"explanation":"O + junta o texto Oi, com o valor guardado em nome. Os sinais - e * não funcionam com textos."}'::jsonb, 3)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020504', (SELECT id FROM public.lessons WHERE slug = 'm2-l5'), 'm2-l5-e4', 'fill_blank', '{"prompt":"Template strings deixam colocar variáveis dentro do texto. Complete com o sinal certo.","code":"let curso = \"JavaScript\";\nconsole.log(___Estou aprendendo ${curso}___);","options":["`","''","\"","`"],"explanation":"Template strings usam crase (`) em vez de aspas. Só assim o ${curso} é trocado pelo valor da variável."}'::jsonb, 4)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

INSERT INTO public.exercises (id, lesson_id, slug, type, content, position)
VALUES ('00000000-0000-4000-8000-000000020505', (SELECT id FROM public.lessons WHERE slug = 'm2-l5'), 'm2-l5-e5', 'drag_blocks', '{"prompt":"Monte o programa que mostra Ana tem 20 anos. Crie nome antes de idade.","blocks":["const idade = 20;","console.log(nome + \" tem \" + idade + \" anos\");","const nome = \"Ana\";"],"expectedOutput":"Ana tem 20 anos","explanation":"O + vai juntando cada pedaço, na ordem. Repare nos espaços dentro das aspas, eles separam as palavras."}'::jsonb, 5)
ON CONFLICT (lesson_id, position) DO UPDATE SET
  slug = EXCLUDED.slug,
  type = EXCLUDED.type,
  content = EXCLUDED.content;

-- -----------------------------------------------------------------------------
-- 4. GABARITOS PRIVADOS (public.exercise_answer_keys)
-- Protegidos por RLS e sem privilégio SELECT para anon/authenticated.
-- -----------------------------------------------------------------------------
INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm1-l1-e1'), '{"type":"multiple_choice","correct_option_index":0,"correct_option_text":"Mostra uma mensagem no console"}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm1-l1-e2'), '{"type":"multiple_choice","correct_option_index":0,"correct_option_text":"console.log(\"Olá, mundo!\");"}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm1-l1-e3'), '{"type":"fill_blank","correct_option_indices":[2],"expected_pieces":["console"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm1-l1-e4'), '{"type":"fill_blank","correct_option_indices":[2],"expected_pieces":["log"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm1-l1-e5'), '{"type":"drag_blocks","correct_order":[2,0,1],"ordered_blocks":["console.log(\"Olá, mundo!\");","console.log(\"Eu sou programador!\");","console.log(\"Vamos começar!\");"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm1-l2-e1'), '{"type":"multiple_choice","correct_option_index":1,"correct_option_text":"Bom dia"}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm1-l2-e2'), '{"type":"multiple_choice","correct_option_index":0,"correct_option_text":"Marca o fim de uma instrução"}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm1-l2-e3'), '{"type":"fill_blank","correct_option_indices":[0],"expected_pieces":[";"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm1-l2-e4'), '{"type":"fill_blank","correct_option_indices":[2,1],"expected_pieces":["\"","\""]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm1-l2-e5'), '{"type":"drag_blocks","correct_order":[1,2,0],"ordered_blocks":["console.log(\"Passo 1\");","console.log(\"Passo 2\");","console.log(\"Passo 3\");"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm1-l3-e1'), '{"type":"multiple_choice","correct_option_index":3,"correct_option_text":"// isto é um comentário"}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm1-l3-e2'), '{"type":"multiple_choice","correct_option_index":3,"correct_option_text":"Oi!"}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm1-l3-e3'), '{"type":"fill_blank","correct_option_indices":[1],"expected_pieces":["//"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm1-l3-e4'), '{"type":"fill_blank","correct_option_indices":[2,0],"expected_pieces":["/*","*/"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm1-l3-e5'), '{"type":"drag_blocks","correct_order":[2,3,0,1],"ordered_blocks":["// saudação inicial","console.log(\"Olá!\");","// despedida","console.log(\"Tchau!\");"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm1-l4-e1'), '{"type":"multiple_choice","correct_option_index":0,"correct_option_text":"A, depois C"}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm1-l4-e2'), '{"type":"multiple_choice","correct_option_index":2,"correct_option_text":"2 + 3"}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm1-l4-e3'), '{"type":"fill_blank","correct_option_indices":[0],"expected_pieces":["7"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm1-l4-e4'), '{"type":"fill_blank","correct_option_indices":[1,0],"expected_pieces":["Início","Fim"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm1-l4-e5'), '{"type":"drag_blocks","correct_order":[0,3,1,2],"ordered_blocks":["// programa de revisão","console.log(\"Lendo\");","console.log(\"código\");","console.log(\"JavaScript\");"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l1-e1'), '{"type":"multiple_choice","correct_option_index":1,"correct_option_text":"Um espaço com nome que guarda um valor"}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l1-e2'), '{"type":"multiple_choice","correct_option_index":3,"correct_option_text":"Ana"}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l1-e3'), '{"type":"fill_blank","correct_option_indices":[2],"expected_pieces":["let"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l1-e4'), '{"type":"fill_blank","correct_option_indices":[0,1],"expected_pieces":["=","cidade"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l1-e5'), '{"type":"drag_blocks","correct_order":[0,2,1],"ordered_blocks":["let fruta;","fruta = \"maçã\";","console.log(fruta);"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l2-e1'), '{"type":"multiple_choice","correct_option_index":1,"correct_option_text":"\"42\""}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l2-e2'), '{"type":"multiple_choice","correct_option_index":1,"correct_option_text":"boolean (verdadeiro ou falso)"}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l2-e3'), '{"type":"fill_blank","correct_option_indices":[2],"expected_pieces":["10"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l2-e4'), '{"type":"fill_blank","correct_option_indices":[1,0],"expected_pieces":["\"Bia\"","true"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l2-e5'), '{"type":"drag_blocks","correct_order":[1,2,0,3],"ordered_blocks":["let mensagem = \"Nota:\";","console.log(mensagem);","let nota = 9;","console.log(nota);"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l3-e1'), '{"type":"multiple_choice","correct_option_index":1,"correct_option_text":"const"}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l3-e2'), '{"type":"multiple_choice","correct_option_index":1,"correct_option_text":"Dá erro, porque uma const não pode mudar"}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l3-e3'), '{"type":"fill_blank","correct_option_indices":[1],"expected_pieces":["const"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l3-e4'), '{"type":"fill_blank","correct_option_indices":[3,2],"expected_pieces":["let","vidas"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l3-e5'), '{"type":"drag_blocks","correct_order":[2,0,1],"ordered_blocks":["let placar = 0;","placar = placar + 1;","console.log(placar);"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l4-e1'), '{"type":"multiple_choice","correct_option_index":3,"correct_option_text":"12"}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l4-e2'), '{"type":"multiple_choice","correct_option_index":3,"correct_option_text":"/"}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l4-e3'), '{"type":"fill_blank","correct_option_indices":[0],"expected_pieces":["+"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l4-e4'), '{"type":"fill_blank","correct_option_indices":[1,0],"expected_pieces":["*","quantidade"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l4-e5'), '{"type":"drag_blocks","correct_order":[1,3,0,2],"ordered_blocks":["let nota1 = 8;","let nota2 = 6;","let media = (nota1 + nota2) / 2;","console.log(media);"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l5-e1'), '{"type":"multiple_choice","correct_option_index":2,"correct_option_text":"Olá, Bia"}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l5-e2'), '{"type":"multiple_choice","correct_option_index":0,"correct_option_text":"53"}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l5-e3'), '{"type":"fill_blank","correct_option_indices":[1],"expected_pieces":["+"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l5-e4'), '{"type":"fill_blank","correct_option_indices":[0,3],"expected_pieces":["`","`"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

INSERT INTO public.exercise_answer_keys (exercise_id, answer_key)
VALUES ((SELECT id FROM public.exercises WHERE slug = 'm2-l5-e5'), '{"type":"drag_blocks","correct_order":[2,0,1],"ordered_blocks":["const nome = \"Ana\";","const idade = 20;","console.log(nome + \" tem \" + idade + \" anos\");"]}'::jsonb)
ON CONFLICT (exercise_id) DO UPDATE SET
  answer_key = EXCLUDED.answer_key;

COMMIT;
