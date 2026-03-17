import { parseInvoiceText } from './src/utils/parser.js';

const realOcrText = `
| BOLETA DE VENTA
LIBBRERIA-IAZAR
De: MIGUEL ANGEL GONZÁLEZ YUPANQUI 002- 0001393
Jr. Marañón N* 321 - Huancayo
Señor (es): CONTASERVIS BUSINESS S.A.C.
Dirección:
Documento de Identidad: RUC 20486760576 Fecha: 26/07/2013
Libro Auditoría Tributaria —| — | 25000 |
Libro Manual del Contador | — | 25000
Compendio Laboral 2013 — | 30000
Imprenta "KARIBET" E.L.R.L. RUC: 20486792382 ATALOS - Ann
`;

const result = parseInvoiceText(realOcrText);
console.log(JSON.stringify(result, null, 2));
