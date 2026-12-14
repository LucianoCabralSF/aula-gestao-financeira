# Passos de publicação que faltam (só com o OK do Luciano)

IDs já criados (privados, na conta do Luciano):
- Planilha: `1qj3RelMPbpSLJRYg_UlAwVfYbOY2ALFSUlXSPjmLGfQ`
- Apps Script ligado a ela: `1kQ_xlrAoxK4jyYwx70HWpbKQiARbPGesZh_GcGXaD7XWgx1Vte4kuJqM` (código já enviado com `clasp push`; **sem deployment**)

1. **Luciano autoriza o script (uma vez):** abrir o editor do script (Extensões > Apps Script na planilha), escolher a função `autorizar` e clicar em Executar > Autorizar.
2. **Criar o Web App (deployment único, que nunca muda):**
   ```
   cd apps-script
   clasp create-deployment -d "v1 · Aula 01"
   clasp deployments          # copiar o deploymentId
   ```
   URL: `https://script.google.com/macros/s/<deploymentId>/exec`
3. **Pôr a URL no site:** trocar `__URL_DO_APPS_SCRIPT__` pela URL `/exec` em `index.html` e `painel.html`; commit.
4. **Testar a URL real:** `curl -L "<URL>?acao=ping"` deve responder `{"ok":true...}`.
5. **Repositório e GitHub Pages:**
   ```
   gh repo create LucianoCabralSF/aula-gestao-financeira --public --source . --push
   gh api -X POST repos/LucianoCabralSF/aula-gestao-financeira/pages -f "source[branch]=main" -f "source[path]=/"
   ```
   Site: `https://lucianocabralsf.github.io/aula-gestao-financeira/`
6. **Conferir no ar:** abrir o site, entrar com `?prof`, liberar uma atividade, abrir pelo celular (QR), cadastrar um aluno de teste, enviar, conferir a planilha e **apagar o aluno de teste** (linhas nas abas ALUNOS, SESSOES, PROGRESSO, ATIVIDADES, NEGOCIOS e nas abas da atividade). Não mexer em `codigo_turma` nem em `senha_professor`.
7. **Atualizações futuras** (sempre no mesmo deployment, a URL e os QR não mudam):
   ```
   clasp push -f && clasp deploy -i <deploymentId> -d "vN: o que mudou"
   ```
