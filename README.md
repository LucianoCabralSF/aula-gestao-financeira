# Gestão Financeira para Pequenos Negócios · Turma GES2

Curso do Instituto Lótus (14 a 18/12/2026, 18h às 22h) em formato de **site interativo em slides** (1280×720, sem rolagem no projetor). As atividades abrem no celular do aluno pelo QR code de cada slide e gravam na planilha da turma.

**Equipe do Instituto: comece pelo [GUIA-DA-EQUIPE.md](GUIA-DA-EQUIPE.md)** (o que é cada peça, como liberar aulas, acessos, como continuar com o Claude Code, como publicar e testar).

## Arquivos
| Arquivo | O que é |
|---|---|
| `index.html` | O site: slides, modo professor (`?prof`), atividades (`?a=<id>`), parcial ao vivo sem nomes |
| `painel.html` | Painel do professor: quem entrou, o que concluiu, notas, questões com mais erros, código novo para aluno. **Mostra nomes: não projetar.** |
| `apps-script/backend.js` | Backend (Google Apps Script ligado à planilha da turma) |
| `apps-script/appsscript.json` | Manifesto (fuso America/Manaus, Web App) |
| `assets/aula-01/` | 8 fotos editoriais (WebP) da Aula 01 |
| `docs/` | Especificação, fontes oficiais, estudo de caso e gabarito, roteiro da Aula 01, plano, direção de arte |
| `testes/` | Servidor local que imita o Apps Script + testes automáticos |

## Segurança dos alunos
- O nome **não** é a chave: cada aluno recebe um **ID permanente** (ex.: `G2-7KQ4`) e um **código individual** de 6 caracteres, guardado na planilha só como hash (SHA-256 com sal).
- Primeiro acesso exige o **código da turma** (aba CONFIG). 5 erros de código bloqueiam aquele ID por 10 minutos.
- O site nunca diz "sou o aluno X": manda um token de sessão, e o servidor descobre quem é. Cada aluno só lê e grava os próprios dados.
- Nenhuma senha no HTML. A senha do professor fica só na aba CONFIG (planilha privada).
- Histórico sem apagar: cada reenvio vira versão nova; a anterior fica como `substituida`.
- Envio com identificador único (não duplica se a internet cair) e controle de versão (avisa se outro aparelho mudou a mesma atividade).

## Testar no computador (sem tocar na planilha real)
```
node testes/servidor-local.mjs 8790      # abre http://localhost:8790  (senha de teste: Teste-Prof-123, código da turma: LOTUS7)
node testes/teste-backend.mjs            # 52 verificações do backend
```
O teste de ponta a ponta no navegador está em `testes/e2e-aula01.js` (rodar pelo Playwright com o servidor local ligado): 51 verificações.

## Publicar (falta o OK do Luciano)
Ver a lista de passos em `docs/publicacao.md`.
