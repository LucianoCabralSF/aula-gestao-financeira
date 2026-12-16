import { autenticar } from './cliente.mjs';
import fs from 'fs';
const { drive } = await autenticar();
const r=await drive.files.update({fileId:'14g4XCQR_s3fIc00nrUIwNIa4TISVKj0J',media:{mimeType:'application/pdf',body:fs.createReadStream('C:/Users/LENOVO/Desktop/aula-educacao-financeira/assets/atividades-aula/pesquisa-juros.pdf')},fields:'id,name,modifiedTime'});
console.log(r.data.name,r.data.modifiedTime);
