import fitz, sys, os
pdf = sys.argv[1]
d = fitz.open(pdf)
print(d.page_count)
base = os.path.splitext(pdf)[0]
for i, p in enumerate(d):
    p.get_pixmap(dpi=80).save(base + '-p%d.png' % (i + 1))
