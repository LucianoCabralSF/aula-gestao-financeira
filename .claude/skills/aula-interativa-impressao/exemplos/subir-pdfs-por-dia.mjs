import { autenticar } from './cliente.mjs';
import fs from 'fs';
const { drive } = await autenticar();
const DIR='C:/Users/LENOVO/AppData/Local/Temp/claude/ec613ee4f9a041a2/32326389-d633-4973-9675-f841e53ad434/scratchpad/kit/dias/';
const PASTA='1J3lbXHfH5CL0KHes7oRip69uad17tCye';
const N={1:'DIA 1 · 07-12 · Imprimir tudo (turma de 6)',2:'DIA 2 · 08-12 · Imprimir tudo (turma de 6)',3:'DIA 3 · 09-12 · Imprimir tudo (turma de 6)'};
const lst=(await drive.files.list({q:`'${PASTA}' in parents and trashed=false`,fields:'files(id,name)'})).data.files;
for(const [n,nome] of Object.entries(N)){
  const media={mimeType:'application/pdf',body:fs.createReadStream(DIR+`Dia ${n} - impressao completa.pdf`)};
  const f=lst.find(x=>x.name===nome+'.pdf');
  const r=f?await drive.files.update({fileId:f.id,media,fields:'id,webViewLink'}):await drive.files.create({requestBody:{name:nome+'.pdf',parents:[PASTA]},media,fields:'id,webViewLink'});
  console.log(nome,r.data.webViewLink);
}
