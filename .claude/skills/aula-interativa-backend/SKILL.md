---
name: aula-interativa-backend
description: Backend das aulas interativas do Luciano. É o Google Apps Script ligado a uma planilha nova por turma: boletim do aluno (aba Registro), controle do professor (senha, atividades liberadas, site completo), respostas anônimas para o painel parcial ao vivo e a reflexão de cada encontro (Avaliações). A skill cobre criar a planilha, publicar com clasp sempre no MESMO deployment, autorizar, testar com turma simulada e proteger o estado real do professor em dia de aula. Use sempre que uma aula/curso interativo precisar gravar respostas, quando entrar atividade nova com QR, quando "não grava", "não libera", "não aparece no parcial", ou para criar/mexer na planilha de registro da turma.
---

> **Cópia da equipe:** `referencia/backend.js` é o modelo simples de outro curso (identifica o aluno pelo nome e tem parcial aberto) e tem limites de segurança conhecidos. **No GES2, siga `apps-script/backend.js` deste repositório**: ID + código individual com hash, código da turma, token de sessão e parcial só para o professor.


# Backend: Apps Script + planilha da turma

Referência que funcionou com 6 alunos ao mesmo tempo:
- `referencia/backend.js` + `referencia/appsscript.json` (curso Educação Financeira, deployment @6).
- Os scripts de apoio estão em `exemplos/`. Copie-os para `C:\Users\LENOVO\.claude\google\` com um sufixo do curso novo e troque os IDs.
- Para problemas genéricos de Apps Script (CORS, Content-Type, "Acesso negado", curl e acentos), veja também a skill `sites-apps-script-planilha`.

## Como o backend funciona
- **Aba `Registro`:** uma linha por aluno.
  - Colunas fixas: Aluno, Idade, Entrou em, Última atividade e Código (um código secreto do aparelho; só ele atualiza a própria linha).
  - Uma coluna por item de `ETAPAS` (`{titulo, total}`). A célula guarda a **melhor** nota, no formato "7 de 8". O servidor não confia no total enviado pelo site.
  - Uma coluna por item de `TEXTOS` (a última versão do texto do aluno).
- **Aba `Controle`:** só o professor mexe.
  - `B1` = senha do professor;
  - `B2` = atividades liberadas, separadas por vírgula. **Vazio é `-`**: gravar `''` não limpa a célula, e a liberação pareceu "não funcionar";
  - `B3` = SIM/NÃO para o site completo.
- **`ATIVIDADES`:** a lista de todos os ids de QR (`e1b1`, `e1q`, `e1r`, `e1d`, …). `soValidas` filtra as liberações por ela.
- **Aba `Respostas`:** anônima. A chave é um hash do código do aparelho. Alimenta o **parcial** (`doGet ?parcial=<atv>`), que devolve só totais, a partir de 3 respostas, com cache de 4 s.
- **Aba `Avaliações`:** a reflexão de cada encontro, uma linha por aluno e encontro.
- **Desempenho:**
  - `doPost` usa `LockService.waitLock(60000)` (fila, em vez de falhar quando a turma termina junto).
  - O cabeçalho só é formatado quando falta coluna. Isso derrubou o tempo de cerca de 2,3 s para cerca de 1,5 s por gravação.
  - O site tenta 3 vezes.
- **Ações do professor** (`acao:'login'|'config'` + senha): uma senha errada espera 1,5 s.
- **Manifesto:** `timeZone: America/Manaus`, escopo `spreadsheets.currentonly`, webapp `USER_DEPLOYING` + `ANYONE_ANONYMOUS`.

## Criar para um curso novo (com o OK dele para criar a planilha)
1. **Planilha nova da turma**, criada pelo cofre OAuth (veja `exemplos/criar-planilha-edfin.mjs`):
   - título "<TURMA> · <Curso> · Registro";
   - `locale: 'pt_BR'`, fuso America/Manaus;
   - aba `Registro` com a linha 1 e a coluna A congeladas.
   
   Guarde o ID na memória do projeto.
2. **Aba Controle** (veja `exemplos/criar-controle-edfin.mjs`): senha aleatória longa ("Lotus-" + 10 letras e números), B2 `-`, B3 `NÃO`.
   - Rode **uma vez só**. Rodar de novo gera senha nova, e isso já confundiu o professor.
3. **Adapte o `backend.js`:** `ETAPAS`, `TEXTOS` e `ATIVIDADES`, os textos dos comentários e as perguntas de `AVAL_CAMPOS`.
   - Os **ids e os títulos precisam bater** com o que o site manda (`etapa`, `atv`).
4. **Projeto Apps Script ligado à planilha**, na pasta `apps-script/` do curso:
   - `clasp create-script --parentId <ID_DA_PLANILHA> --title "<Curso> · backend"`.
   - **Nunca use `--type sheets` junto com `--parentId`:** o clasp ignora o parentId, cria uma planilha nova vazia e liga o script nela (confira a linha "Bound to document" no retorno).
   - **O `create-script` sobrescreve o `appsscript.json`** com o fuso de Nova York e sem webapp. Copie de novo o `referencia/appsscript.json` **antes** do push.
   - `.gitignore` com `apps-script/.clasp.json`.
5. **Publicar:** `clasp push -f`, depois `clasp create-deployment -d "v1"`.
   - Guarde o **deploymentId** e a URL `/exec` na memória e em `AULA.api` no site.
6. **Autorização (uma vez, quem faz é ele):** peça para abrir o editor do script, escolher a função `autorizar` e clicar em Executar.
   - Guie passo a passo: "Avançado" → "Acessar (não seguro)" → Permitir.
   - Está certo quando o log mostra o nome da planilha. "Acesso negado" no `/exec` = autorização incompleta.
7. **Teste de ponta a ponta** (`exemplos/teste-edfin.mjs`, que tem modo `limpar`):
   - grava a melhor nota;
   - recusa valor fora do limite;
   - recusa o código de outro aparelho;
   - não deixa `=HYPERLINK(` virar fórmula.
   
   Depois limpe as linhas de teste.

## Mudar o backend depois (atividade nova, campo novo)
- **Sempre no MESMO deployment.** Assim a URL e os QR impressos não mudam:
  ```
  clasp push -f && clasp deploy -i <deploymentId> -d "vN: o que mudou"
  ```
  (ou `clasp create-version "vN"` + `clasp update-deployment <deploymentId> -V N`)
- **Atividade nova no site = atividade nova no backend.** Acrescente em `ATIVIDADES` (e em `ETAPAS`/`TEXTOS`, se gravar nota ou texto) e publique **antes** de ele liberar em aula. Sem isso, o botão "Liberar" não faz nada.
- **Depois de publicar, confira:** `curl -sL "<URL /exec>"` deve responder `{"ok":true,"liberadas":[…],"completo":false}` com as liberações **dele** intactas.
- Rode `node --check apps-script/backend.js` antes do push.

## Proteger o estado real do professor (muito importante)
Ele libera atividades de verdade pela aba Controle, inclusive durante os dias de aula.
- **Antes de qualquer teste que mexe no Controle:** faça backup (`exemplos/simular-turma-edfin.mjs backup`, que grava `B1:B3` num json).
- **Depois:** restaure. Se ele liberou algo nesse meio-tempo, **mescle** (as liberações dele + as originais). Nunca devolva um estado velho por cima.
- **A senha dele:** nunca gere senha nova. Para testar, troque temporariamente (`exemplos/senha-teste-edfin.mjs`, com uma senha de teste sua) e restaure a senha dele em seguida.
- **Em dia de aula:** prefira testar no mock local (veja a skill `aula-interativa-testar-publicar`), que não toca na planilha.
- **Simulação de turma** (para o painel parcial):
  1. backup;
  2. `simular` (5 alunos `TESTE-E2E` ao mesmo tempo, medindo o tempo);
  3. confira `?parcial=<atv>`;
  4. `limpar` (apaga as linhas TESTE-E2E do Registro e as respostas de teste);
  5. `restaurar`.

## Ler os dados da turma (análise pedagógica)
Use `exemplos/edfin-ler-aval.mjs`, que lê Avaliações, Registro e Respostas. Ele serviu para a análise da 1ª noite: os alunos acertavam a teoria e erravam ao aplicar ao próprio dinheiro. Na análise, nunca exponha nomes ao telão. Os textos livres ficam só para o professor.

## Segurança: o que já foi revisado (10/12/2026)
- **Senha do professor fora da fila.** No `referencia/backend.js`, as ações `login` e `config` são tratadas **antes** do `LockService`. Antes, uma senha errada esperava 1,5 s segurando a fila, e alguém tentando senhas em sequência travaria a gravação da turma. O curso Educação Financeira já recebeu a correção (deployment @7, 10/12/2026). Em cursos copiados de versões antigas, confira se o `doPost` trata o professor antes do lock. A versão atual da referência também põe as tentativas de senha numa fila própria (`LockService.getDocumentLock()`, que só existe em script ligado à planilha): pedidos em paralelo não aceleram quem tenta adivinhar, e a fila dos alunos não é afetada. Senha curta (6 dígitos) é o ponto fraco: prefira a senha longa.
  - **Troca aceita (decisão de 10/12/2026):** quem mandar muitas senhas erradas de propósito pode fazer o login do professor demorar ou responder "Servidor ocupado" enquanto o ataque durar. Os alunos não são afetados. Um esquema que deixasse a senha certa passar sem esperar revelaria quais tentativas estão certas e anularia a proteção, por isso ficou assim. Se acontecer em aula, o professor libera as atividades direto na planilha (aba Controle, B2) e, para encerrar o ataque, troca a senha (B1).
- **Limite conhecido: nome "ocupado".** A linha do aluno fica presa ao primeiro aparelho que usou aquele nome. Se alguém digitar primeiro o nome de um colega, o colega verdadeiro recebe "Esse nome já está sendo usado em outro aparelho". O conserto em aula é o professor apagar o "Código" daquela linha na planilha. Para turmas pequenas e presenciais, isso é aceitável. Para turmas grandes ou a distância, proponha a ele códigos individuais entregues pelo professor.
- **Limite conhecido: o mínimo de 3 respostas do parcial pode ser burlado** por quem inventar códigos de aparelho. O parcial só mostra totais, então o risco é baixo. Uma melhoria barata, se for preciso, é contar só as respostas cujo código existe na aba Registro.

## Banco na VPS?
Ele perguntou se valia usar um banco na VPS. Para turmas pequenas, a planilha basta. A VPS fica para quando houver muitas turmas ou alunos; é uma decisão dele, depois do curso.

- **Lista de números na planilha (pt-BR):** um valor como "2,3" gravado numa célula vira o NÚMERO 2,3, e a lista some. Aconteceu no GES2 em 16/12/2026: a liberação de aulas "se desfazia". Grave a lista com "; " como separador e, ao ler, separe também por ponto (`/[\s,;.]+/`).
