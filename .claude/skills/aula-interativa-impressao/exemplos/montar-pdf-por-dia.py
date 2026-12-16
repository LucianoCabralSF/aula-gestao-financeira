# -*- coding: utf-8 -*-
# Monta um PDF único por noite, já com o número de cópias para a turma de 6 alunos.
import os, re, subprocess, fitz
K = os.path.dirname(os.path.abspath(__file__))
P = os.path.join(K, 'pdf'); D = os.path.join(K, 'dias'); os.makedirs(D, exist_ok=True)
src = open(os.path.join(K, 'gerar.py'), encoding='utf-8').read()
CSS = re.search(r'CSS = """(.*?)"""', src, re.S).group(1)
LOGO = 'file:///C:/Users/LENOVO/Desktop/aula-educacao-financeira/logo-lotus.png'
EDGE = next(p for p in [r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', r'C:\Program Files\Microsoft\Edge\Application\msedge.exe'] if os.path.exists(p))

# (arquivo, páginas [índices] ou None = todas, cópias, nome, quando, para quem)
PROF = [('01-presenca-e-controle', None, 1, 'Lista de presença e controle', 'Início da noite', 'Professor'),
        ('02-placar-das-dinamicas', None, 1, 'Placar das dinâmicas', 'Durante as dinâmicas', 'Professor')]
DIAS = {
 1: ('Encontro 1 · 07/12/2026', 'Hábitos, necessidade x desejo e orçamento', PROF + [
     ('14-gabarito-do-professor', [0], 1, 'Gabarito das contas', 'Consulta', 'Professor'),
     ('05-desmonte-o-anuncio', None, 2, 'Desmonte o anúncio', 'Bloco 2', '1 por trio (2 trios)'),
     ('04-meu-orcamento-50-30-20', None, 6, 'Meu orçamento 50-30-20', 'Bloco 3', '1 por aluno'),
     ('06-cartoes-conversa-dificil', None, 2, 'Cartões da conversa difícil (recortar)', 'Bloco 4', '3 duplas'),
     ('03-meus-gastos-tarefa', None, 3, 'Meus gastos até amanhã (2 por folha, cortar)', 'Leve para casa', '1 meia-folha por aluno'),
     ('12-flashcards-para-recortar', [0, 1, 2], 1, 'Flashcards da noite (recortar)', 'Fim da noite', '1 jogo')]),
 2: ('Encontro 2 · 08/12/2026', 'Juros, cartão, golpes e apostas', PROF + [
     ('14-gabarito-do-professor', [0, 1], 1, 'Gabarito: contas, golpes, quiz e casos', 'Consulta', 'Professor'),
     ('07-detetives-do-golpe', None, 2, 'Detetives do golpe', 'Bloco 7', '1 por trio (2 trios)'),
     ('15-tres-realidades-davi-lara-lia', None, 1, 'E se fosse com eles? Davi, Lara e Lia (recortar)', 'Bloco 8', '1 caso por dupla'),
     ('12-flashcards-para-recortar', [3, 4, 5], 1, 'Flashcards da noite (recortar)', 'Fim da noite', '1 jogo')]),
 3: ('Encontro 3 · 09/12/2026', 'Metas, renda, salário e o plano final', PROF + [
     ('14-gabarito-do-professor', [0, 1], 1, 'Gabarito: contas, quiz final e casos', 'Consulta', 'Professor'),
     ('08-meta-na-parede', None, 3, 'A meta na parede (2 por folha, cortar)', 'Bloco 9', '1 meia-folha por aluno'),
     ('09-feira-de-ideias', None, 3, 'Feira de ideias', 'Bloco 10', '1 por dupla (3 duplas)'),
     ('10-primeiro-salario', None, 3, 'O primeiro salário', 'Bloco 11', '1 por dupla (3 duplas)'),
     ('11-meu-plano-em-1-minuto', None, 6, 'Meu plano em 1 minuto', 'Bloco 12', '1 por aluno'),
     ('13-cartao-de-bolso-5-regras', None, 1, 'Cartão de bolso: 5 regras (10 por folha)', 'Encerramento', '1 por aluno'),
     ('12-flashcards-para-recortar', [6, 7, 8], 1, 'Flashcards da noite (recortar)', 'Fim da noite', '1 jogo')]),
}

for n, (titulo, tema, itens) in DIAS.items():
    linhas, pag = '', 2  # página 1 = esta capa
    for arq, pgs, cop, nome, quando, quem in itens:
        k = len(pgs) if pgs else fitz.open(os.path.join(P, arq + '.pdf')).page_count
        tot = k * cop
        faixa = f'{pag}' if tot == 1 else f'{pag} a {pag + tot - 1}'
        linhas += f'<tr><td style="text-align:center">{faixa}</td><td><b>{nome}</b></td><td>{quando}</td><td>{quem}</td><td style="text-align:center">{cop}</td></tr>'
        pag += tot
    total = pag - 1
    capa = (f'<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}</style></head><body><div class="pg">'
            f'<div class="top"><img src="{LOGO}"><div class="tag">EDUCAÇÃO FINANCEIRA PARA JOVENS · CF27-EDF4<br>IMPRESSÃO DA NOITE · TURMA DE 6 ALUNOS</div></div>'
            f'<h1>{titulo}</h1><p class="sub">{tema}. Tudo o que precisa ser impresso para esta noite, já na quantidade certa e na ordem de uso.</p>'
            f'<table class="alt"><tr><th style="width:13%">Páginas</th><th>Material</th><th>Quando</th><th>Para quem</th><th style="width:9%">Cópias</th></tr>{linhas}</table>'
            f'<div class="box az" style="margin-top:12px"><span class="lbl">Como imprimir</span><p style="margin:3px 0 0">Mande imprimir o arquivo inteiro de uma vez: <b>{total} páginas</b>, A4, só frente, “tamanho real” (sem ajustar à página). As cópias já estão dentro do arquivo: imprima <b>1 vez</b>. A lista de presença sai em folha deitada; a impressora gira sozinha.</p></div>'
            f'<div class="box" style="margin-top:8px"><span class="lbl">Antes da aula</span><p style="margin:3px 0 0">Separe as folhas do professor (as primeiras), recorte o que está marcado “recortar” e deixe os montinhos por trio ou dupla.</p></div>'
            '</div></body></html>')
    h = os.path.join(D, f'capa{n}.html'); open(h, 'w', encoding='utf-8').write(capa)
    cp = os.path.join(D, f'capa{n}.pdf')
    subprocess.run([EDGE, '--headless', '--disable-gpu', '--no-pdf-header-footer', '--virtual-time-budget=4000', '--print-to-pdf=' + cp, 'file:///' + h.replace('\\', '/')], check=True, capture_output=True)
    out = fitz.open(); out.insert_pdf(fitz.open(cp))
    for arq, pgs, cop, *_ in itens:
        doc = fitz.open(os.path.join(P, arq + '.pdf'))
        for _ in range(cop):
            for i in (pgs or range(doc.page_count)):
                out.insert_pdf(doc, from_page=i, to_page=i)
    nome = os.path.join(D, f'Dia {n} - impressao completa.pdf')
    out.save(nome)
    print(n, out.page_count, 'págs (previsto', total, ')', fitz.open(cp).page_count, 'pág capa')
    out[0].get_pixmap(dpi=70).save(os.path.join(D, f'capa{n}.png'))
