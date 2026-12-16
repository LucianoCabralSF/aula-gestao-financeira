---
name: aula-interativa-planejar
description: Primeira etapa de toda aula/curso novo do Luciano em site HTML interativo. Cobre ler a ementa, fazer as perguntas certas antes de construir (turma real, encontros, registro, entrega final), desenhar os encontros e blocos com dinâmicas, simulações, atividades por QR, personas e fechamento, calibrar a dificuldade e revisar a lógica pedagógica antes e depois de cada noite. Use sempre que ele mandar uma ementa, pedir "monta a aula/curso de X", "prepara os encontros", "o que dá pra fazer nessa aula", pedir análise pedagógica/andragógica, ou quando um improviso em sala deve virar atividade.
---

# Planejar a aula antes de construir

Construir sem planejar custou retrabalho no curso Educação Financeira:
- a 1ª versão (16 telas com rolagem) foi rejeitada;
- as atividades eram "fáceis demais";
- as dinâmicas eram para "grupos de 4" numa turma de 6.

Esta etapa evita isso.

## 1. Ler o que existe
- A ementa (no Drive). Use o conector e, para arquivos grandes, `download_file_content`.
- A memória de aulas anteriores (`aulas-html-interativas`, `aula-educacao-financeira`) e o site de referência (skill `aula-interativa-site`).
- O `GUIA-DE-CONSTRUCAO.md` do repo `modelo-aula-interativa` vale pelo tom ("você", frases curtas) e pela sequência pedagógica. O motor e o visual dele estão desatualizados.

## 2. Perguntar antes de construir (AskUserQuestion, com opção recomendada)
Na primeira vez ele aceitou as três recomendações. Pergunte só o que a ementa não responde:
1. **Formato:** um site só para todos os encontros (recomendado) ou um site por encontro.
2. **Registro:** planilha **nova** da turma (recomendado) ou a planilha compartilhada de sempre.
3. **Entrega final:** feita no próprio site, gravando na planilha e valendo nota (recomendado), ou em papel.
4. **A turma real** (pergunte sempre; é o que mais muda o desenho):
   - quantos alunos;
   - idade;
   - realidade de cada um. Exemplo do curso de finanças: quem não tem mesada, quem tem, quem vai estudar fora.
   
   Isso define o tamanho dos grupos (6 alunos → 2 trios ou 3 duplas), as **personas** e os exemplos.
5. **Nomes:** o código da turma (ex.: CF27-EDF4), que entra no título da planilha e da pasta do Drive, e um nome curto para o repo e para a pasta local (ex.: `aula-empreendedorismo` em `C:\Users\LENOVO\Desktop\`). Sugira um nome e confirme com ele.
6. Datas, horário e local de cada encontro. No curso de finanças: 4h por noite, 18h–22h, no auditório.

Já decidido (não pergunte de novo):
- slides sem rolagem;
- alunos acessam só pelo QR que o professor libera, atividade por atividade;
- tudo pelo celular;
- identidade do Instituto Lótus;
- música no cronômetro;
- modo professor com senha.

## 3. Desenhar a estrutura
**Cada noite** (cerca de 4h):
- agenda;
- quebra-gelo, ou **retomada da tarefa de casa** (15 min, com um passo a mais);
- blocos de cerca de 1h;
- pausa de 10 min com cronômetro;
- fechamento: quiz → "Leve para casa" → **reflexão por QR** (antes dos flashcards; 3 perguntas rendem mais que 6) → **cerca de 15 flashcards**.

**Cada bloco** (cerca de 1h):
1. abertura com frase-gancho (modelo `bloco`);
2. **conceito formal antes dos exemplos** (modelo `duas` ou `cards`), com exemplos da cidade e dos alunos;
3. **simulação no telão** em que a turma prevê antes de ver;
4. **atividade no celular** com QR (10–15 min);
5. **dinâmica em grupo** com cronômetro (grupos que dividam bem a turma real: 6 → trios ou duplas; 8 → duplas ou quartetos);
6. frase de fechamento.

**Outros temas:** os exemplos abaixo vêm do curso de finanças. Traduza cada um para o tema novo. Em empreendedorismo, por exemplo:
- documento simulado = nota fiscal, cardápio de custos ou extrato de vendas;
- calculadora = preço de venda, margem ou ponto de equilíbrio;
- pesquisa no mundo real = preços de fornecedores da cidade.

O que não muda é a estrutura.

**Ao longo do curso:**
- **3 personas** da realidade dos alunos, que voltam em todas as noites ("E se fosse com eles?").
- **Um desafio de decisão por encontro:** escolha + motivo → 2 justificativas → nova condição → manter ou mudar + "Eu mudaria de ideia se…".
- **Conceitos clicáveis** ("Aprofundar") para dúvidas que surgem.
- **Documentos simulados** com leitura guiada (extrato, fatura, contracheque, ou o equivalente do tema).
- **Visuais de decisão** (estimativa antes, revelação depois).
- **Atividade principal para casa** por noite, em folha impressa, retomada na noite seguinte.
- **Pesquisa no mundo real**, com números de hoje e fontes oficiais, alimentando uma calculadora no telão.
- **Trechos curtos de vídeo** (desenho ou filme) no ponto exato do assunto, com flashcards depois (skill `aula-interativa-videos`).
- **Painel parcial anônimo** ao vivo nas atividades.
- **Material impresso** por dia (skill `aula-interativa-impressao`) e **roteiro do professor** (skill `aula-interativa-roteiro`).

## 4. Dificuldade e lógica (o padrão dele é alto)
- **Desafiar:**
  - distratores plausíveis que obrigam a fazer a conta;
  - dica específica no erro;
  - "X de N de primeira";
  - questão parecida extra;
  - perguntas de aplicação ao próprio dinheiro ou vida do aluno, não só teoria. Diagnóstico real: eles acertavam a teoria e erravam ao aplicar ("lanche" e "recarga" marcados como desejo).
- **Revelação progressiva:** pergunta → pista → explicação, controlada pelo professor. Nada de cor, título ou resumo que entregue a resposta. Títulos em forma de pergunta.
- **"O aluno pode fazer tudo certo e sair com uma ideia errada?"** Faça essa pergunta para cada atividade e simulação. Casos reais corrigidos:
  - tabela × aviso contraditórios;
  - "Sorte! Jogue de novo" numa aposta;
  - "corte desejos" para quem não tem desejos;
  - metas que não cabem no que dá para guardar.
- Dados fictícios marcados como fictícios. Preços locais são estimativas: peça a ele para conferir.
- Golpes e anúncios reais: use reportagens com prints, nunca links de golpe no ar.

## 5. Entregar o plano e esperar o OK
- Mostre o plano em forma curta (uma tabela por noite: bloco, conceito, simulação, atividade, dinâmica, tempo).
- Grave como `plano-complementar-aula.md` na pasta do curso. O exemplo real está em `exemplos/plano-complementar-aula.md`.
- Ele também escreve planos e revisões por conta própria e pode dizer "fiz uma atualização importante no plano, leia novamente antes de começar". **Sempre releia o arquivo** antes de implementar.
- Só construa depois do sim dele.

## 6. Durante o curso (entre uma noite e outra)
- **Análise depois da 1ª noite:** leia as notas, orçamentos e reflexões da planilha (skill `aula-interativa-backend`). Proponha ajustes concretos, como dificuldade, tamanho dos grupos, ordem e personas. Ele aprovou isso e corrigiu o rumo com dados que só ele tinha.
- **Improviso que deu certo vira atividade.** Quando ele contar algo que fez em sala, transforme em slides + folha + calculadora na noite certa e mostre antes.
- Mudanças em encontros já dados também valem: o material é reutilizado com outras turmas.
- Registre cada revisão num .md do projeto (exemplo: `exemplos/revisao-revelacao-progressiva.md`).
