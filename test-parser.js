import { parseInvoiceText } from './src/utils/parser.js';

const testText = `
MIGUEL ANGEL GONZALEZ YUPANQUI
Jr. Marañon N° 321 - Huancayo
BOLETA DE VENTA
002 - 0001393
Señor (es): CONTASERVIS BUSINESS S.A.C.
Documento de Identidad: RUC 20486760576 Fecha: 26/07/2013
CANT. DESCRIPCIÓN P. UNIT. IMPORTE
01 Libro Auditoría Tributaria 250.00
01 Libro Manual del Contador 250.00
01 Compendio Laboral 2013 300.00
TOTAL 800.00
`;

const result = parseInvoiceText(testText);
console.log(JSON.stringify(result, null, 2));
