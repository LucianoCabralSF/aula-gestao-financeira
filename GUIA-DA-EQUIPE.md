# Guia da equipe · GES2 · Gestão Financeira para Pequenos Negócios

Este guia é para a equipe do Instituto Lótus continuar o curso **sem depender da conta de uma pessoa só**. Vale para quem vai dar aula, liberar conteúdo ou mexer no site, com ou sem o Claude.

## 1. O que é o projeto, em uma página

| Peça | Onde fica | Para que serve |
|---|---|---|
| **Site** (todas as aulas) | https://lucianocabralsf.github.io/aula-gestao-financeira/ | É **um site só**. Os alunos entram por ele e as aulas vão aparecendo conforme são liberadas. |
| **Modo professor** | o mesmo endereço com `?prof` no fim | Mostra todas as aulas, os QR codes das atividades e o **Painel** para liberar. |
| **Painel de acompanhamento** | `painel.html` (link no modo professor) | Mostra quem entrou, notas e dúvidas. **Tem nomes: não projetar.** |
| **Código do site** | GitHub: `LucianoCabralSF/aula-gestao-financeira` (pasta raiz) | `index.html` é o site inteiro (Aulas 1 a 5). |
| **Planilha da turma** | Google Drive do Luciano (privada) | Guarda alunos, respostas e notas, e a aba **CONFIG**. |
| **Backend** (Apps Script) | Ligado à planilha (Extensões > Apps Script); cópia em `apps-script/` | Recebe as respostas, corrige as notas e grava na planilha. |

Quando o professor muda algo no **Painel**, isso vai para a aba **CONFIG** da planilha. O site lê a CONFIG.

## 2. Tarefas do dia a dia (sem programar)

**Abrir a aula no telão:** `https://lucianocabralsf.github.io/aula-gestao-financeira/?prof`, entrar com a senha de professor e escolher a aula no seletor ao lado do logo (ou acrescentar `#a3`, `#a4`… no endereço).

**Liberar uma atividade durante a aula:** no slide do QR code, clique em liberar. O aluno aponta a câmera e responde no celular.

**Liberar uma aula para os alunos estudarem (depois da aula):** `?prof` → **Painel** → em "Liberar para os alunos estudarem", marque a aula → **OK**. A versão dos alunos vem sem transição por clique, sem QR e sem dinâmicas. Os flashcards continuam.

**Código da turma e senha do professor:** ficam **só** na aba CONFIG da planilha (`codigo_turma` e `senha_professor`). **Nunca** escreva esses valores no GitHub, em e-mail aberto ou em grupo de WhatsApp da turma.

**Aluno esqueceu o código:** no `painel.html`, use "código novo para aluno".

## 3. Acessos que a pessoa da equipe precisa

Peça ao Luciano (dono das contas). Use sempre a conta **pessoal** de cada pessoa, nunca a senha de outro.

1. **GitHub:** ser colaborador do repositório `LucianoCabralSF/aula-gestao-financeira`, com permissão de escrita. Para mexer no site.
2. **Google:** acesso de **editor** à planilha da turma. O projeto Apps Script vem junto, porque está ligado à planilha. Para publicar o backend e conferir dados.
   - A planilha **nunca** pode ficar "qualquer pessoa com o link": tem dados de alunos, inclusive menores (LGPD).
3. **Claude** (opcional, para continuar com ajuda de IA): cada pessoa usa a própria assinatura do Claude, com o Claude Code (app de desktop ou terminal).

## 4. Continuar com o Claude Code

O repositório já traz o que o Claude precisa:
- `.claude/agents/construtor-de-aulas.md`: o agente que monta e ajusta as aulas;
- `.claude/skills/aula-interativa-*`: o passo a passo de cada etapa (planejar, site, backend, testar e publicar, impressão, roteiro, vídeos).

Como começar:
1. Instale o Git, o Node.js (versão 20 ou mais nova), o Python e o Claude Code.
2. Clone o repositório: `git clone https://github.com/LucianoCabralSF/aula-gestao-financeira.git`
3. Abra a pasta no Claude Code e peça em português normal, por exemplo: "use o construtor-de-aulas para ajustar o slide X da Aula 4".
4. Diga sempre que **a referência é a Aula 1** (o `index.html`): mesmo cabeçalho, a música, os efeitos, o celular, os QR das atividades e a avaliação com QR no fim.

## 5. Como o site está organizado (para quem programa)

- `index.html` tem todas as aulas, numa lista de slides. Cada aula usa um prefixo nos ids: Aula 1 = `s…`, Aula 2 = `a2-…`, Aula 3 = `a3-…`, e assim por diante. Os renderizadores ficam em `MODELO`.
- As atividades com QR têm ids como `a1diag`, `a2livro` e `a3class`. O gabarito e a correção ficam **no backend** (`apps-script/backend.js`, lista `ATIVIDADES`), nunca só no site.
- Os endereços antigos `aula-02.html` a `aula-05.html` só redirecionam para o lugar certo do `index.html`.
- Os roteiros do professor estão em `docs/roteiro-aulaNN.md`, com os números dos slides e o passo a passo. Os gabaritos ficam em `docs/`.

## 6. Publicar mudanças

**Site:** a mudança vai para o ar sozinha cerca de 1 minuto depois de um `git push` na branch `main` (GitHub Pages).

**Backend** (só quando mudar `apps-script/backend.js`):
1. **Antes, faça backup:** `clasp pull` para uma pasta de backup e uma cópia da planilha (Arquivo > Fazer uma cópia, sem compartilhar).
2. Entre no clasp com a sua conta, uma vez: `npx @google/clasp login`.
3. Dentro de `apps-script/`, rode:
   - `npx @google/clasp push -f`
   - `npx @google/clasp deploy -i AKfycbyIG7pbnjZRRa4yJ0v_s0EVjXezybIA_Mj-igYX0N1VTZmWG_79ygvlBfInywWefJG1SQ -d "vN: o que mudou"`

   Use **sempre esse mesmo deployment**. Assim o endereço e os QR codes não mudam.
4. Mudanças só **acrescentam**: não apague abas, colunas nem dados.

## 7. Testar antes de publicar

```
node testes/servidor-local.mjs 8790     # imita o backend; senha de teste Teste-Prof-123, código da turma LOTUS7 (só no computador)
node testes/teste-backend.mjs           # backend
```
Os testes de navegador estão em `testes/e2e-aula01.js`, `e2e-aula02.js`, `e2e-aula03.js`, `e2e-aula04.js` etc. Eles rodam pelo Playwright com o servidor local ligado. A pasta `testes/antigos/` guarda testes das páginas separadas de antes do site único: não rodam mais. Confira também no telão (1280×720 e 1024×600) e no celular (375 px de largura, sem rolagem para o lado).

## 8. Regras que não mudam

- Nenhuma senha, código, token ou dado de aluno no GitHub. O repositório é **público**.
- A planilha é privada, com acesso só por pessoa e por e-mail.
- Os números do curso são fictícios. Números inventados só para ensinar levam o selo "hipótese".
- A versão liberada aos alunos não tem efeito por clique, QR code nem dinâmicas. Os flashcards ficam.

## 9. Situação em 16/12/2026

- As 5 aulas estão no site único (`index.html`). As Aulas 1 e 2 já estão liberadas aos alunos; as Aulas 3, 4 e 5 o professor libera pelo Painel depois de cada encontro.
- A Aula 5 (18/12) fecha o curso: inclui o split payment (slides 22 e 23), 5 atividades por QR (a5cred, a5giro, a5dec, a5plano e a avaliação final a5aval) e o slide "Meu caderno" (35), que gera o PDF do caderno do aluno, com as notas das cinco aulas e o plano de ação, e a planilha `caderno-ges2.xlsx`. O plano de ação vai para a aba PLANO_ACAO e não tem painel no telão.
- O backend está na versão v5 (mesmo endereço de sempre). Roteiro de cada aula: `docs/roteiro-aula0N.md`.
- As folhas de impressão, com os gabaritos do professor, ficam no computador do Luciano (`Documentos\GES2-impressao`). As folhas dos alunos que já estão no site ficam em `assets/atividades-aula/`.
