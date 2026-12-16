---
name: aula-interativa-testar-publicar
description: Como testar de verdade e publicar uma aula em site HTML interativo do Luciano (GitHub Pages + Apps Script). Cobre teste local com fetch simulado (sem tocar na planilha real), navegação automática pelos slides, auditoria de "cabe na tela" e de celular, checagem de sintaxe, pedido de OK, commit/push, conferência do site no ar, aviso de recarregar e atualização da memória. Use SEMPRE antes de dizer que uma mudança no site está pronta e antes de qualquer publicação; também quando ele disser "pode publicar", "publica", "sobe", ou perguntar se algo já está no ar.
---

# Testar e publicar

O Luciano não é programador e confia no que você diz. "Pronto" só depois de ver funcionando. Publicar é ação de produção: **só com o OK dele**.

Scripts desta skill: `C:\Users\LENOVO\.claude\skills\aula-interativa-testar-publicar\scripts\`.

## 1. Checagem rápida (a cada mudança)
- Sintaxe do JS do site:
  ```
  awk '/<script>/{f=1;next}/<\/script>/{f=0}f' index.html > "$TEMP/x.js" && node --check "$TEMP/x.js"
  ```
- Sintaxe do backend: `node --check apps-script/backend.js`.
- Resquícios: `grep` por textos que deveriam ter mudado, como nomes do curso antigo ou números de slide citados no texto.

## 2. Teste local sem tocar na planilha
1. Crie o mock com `py scripts/criar_mock.py "<pasta do curso>"`. Ele gera `zz-teste-local.html` com um `fetch` falso que responde `{ok:true, liberadas:[], completo:true, prof:true}`.
2. Sirva a pasta por HTTP. `file://` não funciona: o painel embutido não roda scripts e o Playwright bloqueia.
   - Crie ou atualize `.claude/launch.json` na pasta de trabalho da sessão:
     ```json
     {"version":"0.0.1","configurations":[{"name":"<curso>","runtimeExecutable":"py","runtimeArgs":["-m","http.server","8765","--directory","C:\\Users\\LENOVO\\Desktop\\<pasta>"],"port":8765}]}
     ```
   - Use `preview_start {name}`. Rodar `py -m http.server` pelo Bash já foi negado pelo classificador.
3. Abra `http://localhost:8765/zz-teste-local.html` e preencha o login (nome e idade).
4. **Para andar pelos slides:**
   - mudar o hash (`#s40`) **não** troca de slide, e `ir()` não é global;
   - clique `#next` em laço até o `section.slide.on` ter o título desejado;
   - cada `.rev` consome um clique, então use um limite alto (até 40 por slide);
   - os botões da barra (`#nav`) pulam para o início de cada bloco.
5. Se o painel embutido estiver **escondido**, ele renderiza em branco e não avança. Mostre o painel ou use o Playwright. As screenshots do Playwright só podem ser salvas em `C:\Users\LENOVO\Desktop\DESIGNER DO SITE\.playwright-mcp\`.
6. Para clicar por coordenada, tire uma screenshot antes. Prefira `find` ou `read_page` com refs.
7. **Tela cheia não dá para testar** (os navegadores de teste negam). Diga a ele que, se não entrar, o F11 resolve.

## 3. O que conferir
- **Cabe na tela:** em 1366x768 (`resize_window`), depois do login no mock, cole `scripts/auditoria.js` no `javascript_tool`.
  - Ele revela tudo em cada slide e mede a que tamanho de letra o `caber()` precisa descer.
  - A meta é **zero "ruins"**: menos de 18px, não cabe ou vaza para o lado. Para esses, enxugue o texto ou divida o slide.
  - "Apertados" (18–23px) são aceitáveis. No curso de referência, 7 dos 149 ficaram entre 19 e 23px.
- **Revelação:**
  - cada clique revela uma coisa e a tarjeta vem por último;
  - nenhum slide entrega a resposta antes da hora;
  - grupos `data-g` aparecem juntos.
- **Simulações:** teste os casos extremos (zero, vazio, teto atingido, valor enorme). A mensagem nunca contradiz o número na tela.
- **Atividades de celular** (`?a=<id>&demo=1`, em 375x812):
  - nada vaza para o lado;
  - toques com 44px ou mais;
  - campos com letra de 16px ou mais (senão o iPhone dá zoom);
  - opções empilhadas e tabelas como cartões;
  - a nota e o feedback batem com a conta.
- **Modo professor no mock:** QR aparece, "Ver parcial" abre, liberar/bloquear responde.
- **Flashcards:** Próximo vira a carta e passa para a próxima; Voltar funciona.
- **Vídeos:** o iframe tem `start`/`end` certos e some ao avançar.
- **Console:** sem erros. Só o 404 do `favicon` é aceitável. `cssRules` da folha do Google Fonts dá SecurityError: não é bug, não investigue.
- **Mexeu no backend?** Teste o real com a turma simulada, seguindo as regras de backup e restauração da skill `aula-interativa-backend`.

## 4. Pedir o OK
- Mostre o que mudou em linguagem simples:
  - quantos slides tinha e quantos tem;
  - onde entram os slides novos (número do slide);
  - o que foi testado;
  - o que não foi possível testar.
- Pergunte com botões ("Pode publicar" recomendado / "Ainda não").
- **Não publique no meio de uma aula sem ele pedir.** Um slide que muda de número no meio da aula o deixa perdido.

## 5a. Primeira publicação de um curso novo (com o OK dele)
1. Na pasta do curso, rode `git init -b main` e crie o `.gitignore` com `apps-script/.clasp.json`, `zz-teste-local.html` e os arquivos de rascunho.
2. Crie o repo com `gh repo create LucianoCabralSF/<nome> --public --source . --push`. Público é o padrão, porque o GitHub Pages gratuito exige repo público. Nunca ponha dados de alunos no repo.
3. Ligue o Pages com `gh api -X POST repos/LucianoCabralSF/<nome>/pages -f "source[branch]=main" -f "source[path]=/"`.
4. Espere o primeiro build (pode levar alguns minutos) e confira `https://lucianocabralsf.github.io/<nome>/`.
5. Guarde o repo, o link e a pasta local na memória do projeto.

## 5. Publicar (depois do "Pode publicar")
1. Apague o mock com `py scripts/criar_mock.py "<pasta>" --apagar` e pare o servidor (`preview_stop`).
2. Se mudou o backend, publique no **mesmo deployment** primeiro (skill `aula-interativa-backend`).
3. `git add index.html assets/… apps-script/…`. **Inclua os `assets/` novos** (PDFs, SVGs): senão, dão 404 no ar.
4. Commit com uma mensagem em português dizendo o que mudou, terminando com a linha de coautoria pedida pela sessão (hoje: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`).
5. `git push -q origin main`.
6. **Confira no ar:** o Pages demora de 30 s a 2 min. Faça um laço de 10–15 s com:
   ```
   curl -s "https://<usuario>.github.io/<repo>/?v=$RANDOM" | grep -c "<texto novo>"
   ```
   E, para cada PDF novo, `curl -s -o /dev/null -w "%{http_code}"` deve dar 200.
7. **Avise:** "recarregue a página (Ctrl+F5) no computador do telão e peça aos alunos para reabrirem o QR".
8. **Depois de publicar:**
   - renumere o roteiro, se mudou o número ou a ordem dos slides (skill `aula-interativa-roteiro`);
   - atualize os PDFs do Drive, se a folha mudou;
   - atualize a memória do projeto: commit, total de slides, onde entrou o quê, status PUBLICADO.

## Pegadinhas do Windows
- `python` abre a Microsoft Store: use `py`.
- Com acentos no console, use `PYTHONIOENCODING=utf-8` ou `sys.stdout.reconfigure(encoding='utf-8')`.
- Heredoc com aspas aninhadas quebra: grave o script em arquivo.
- `rm` em massa pode ser bloqueado: não insista; use uma pasta nova.
- `Stop-Process` do http.server devolve código 255, mas o servidor para. Confirme com `curl` (resposta 000).
- PDF aberto no visualizador dele não pode ser sobrescrito: salve como `-v2.pdf`.
