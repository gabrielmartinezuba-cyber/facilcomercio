/**
 * Heuristics to parse items from OCR.
 */

export const parseInvoiceText = (text) => {
  if (!text) return { error: "No se leyó nada de la imagen.", products: [] };
  
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

  let documentType = "Remito";
  const rawTextUpper = text.toUpperCase();
  if (rawTextUpper.includes("FACTURA A") || rawTextUpper.includes("ORIGINAL A") || (rawTextUpper.includes("FACTURA") && rawTextUpper.includes(" A "))) {
    documentType = "Factura A";
  }

  // Detectar proveedor
  let provider = "Proveedor Desconocido";
  for (let i = 0; i < Math.min(lines.length, 12); i++) {
    const l = lines[i];
    const lu = l.toUpperCase();
    // Si la línea tiene "De:" o es el primer bloque de texto grande
    if (lu.includes("DE:") || (l.match(/[A-Z]{5,}/i) && !lu.includes("BOLETA") && !lu.includes("FACTURA") && !lu.includes("REMITO"))) {
      provider = l.replace(/De:/i, '').trim();
      break;
    }
  }

  const products = [];
  
  for (let line of lines) {
    const lineUpper = line.toUpperCase();
    
    // Filtros de exclusión agresivos para evitar falsos positivos (Nros de factura, CUITs, Fechas)
    if (lineUpper.includes("SUBTOTAL") || 
        lineUpper.includes("TOTAL") || 
        lineUpper.includes("FECHA") || 
        lineUpper.includes("CUIT") || 
        lineUpper.includes("RUC") || 
        lineUpper.includes("DOCUMENTO") ||
        lineUpper.includes("BOLETA") ||
        lineUpper.includes("FACTURA") ||
        lineUpper.includes("REMITO") ||
        lineUpper.includes("DIRECCIÓN") ||
        lineUpper.includes("SOLICITO") ||
        lineUpper.startsWith("DE:")) {
      continue;
    }

    // Limpieza de caracteres de ruido OCR
    let cleanLine = line.replace(/[|—_\\]/g, ' ').replace(/\s+/g, ' ').trim();

    // Regex para precio al final (con o sin decimales detectados)
    const priceMatch = cleanLine.match(/(\d+[.,]\d{2})$|(\d{3,})$/);
    
    if (priceMatch) {
      const rawPrice = priceMatch[0];
      
      // Evitar nros de comprobante largos o nros de serie (ej: 0001393)
      if (rawPrice.startsWith("000") || rawPrice.length > 8) continue;

      let priceStr = rawPrice.replace(',', '.');
      
      // Heurística de punto decimal perdido (ej: 25000 -> 250.00)
      if (!priceStr.includes('.') && priceStr.length >= 4) {
        priceStr = priceStr.slice(0, -2) + '.' + priceStr.slice(-2);
      }
      
      let precioRaw = parseFloat(priceStr);
      // Validamos rango de precio lógico para un producto de kiosco
      if (isNaN(precioRaw) || precioRaw < 5 || precioRaw > 100000) continue; 

      let remainder = cleanLine.replace(rawPrice, '').trim();
      
      // Cantidad opcional al inicio
      let qty = 1;
      const qtyMatch = remainder.match(/^(\d+)\s/);
      if (qtyMatch) {
         const val = parseInt(qtyMatch[1], 10);
         if (val > 0 && val < 500) { // Límite lógico de cantidad
            qty = val;
            remainder = remainder.replace(qtyMatch[0], '').trim();
         }
      }

      // Si lo que queda es muy corto o puramente símbolos, descartamos
      if (remainder.length < 4 || /^[0-9\W]+$/.test(remainder)) continue;

      const costoUnitario = qty > 1 ? (precioRaw / qty) : precioRaw;
      
      let precioFinalVenta = 0;
      if (documentType === "Factura A") {
        precioFinalVenta = (costoUnitario * 1.21) * 1.50;
      } else {
        precioFinalVenta = costoUnitario * 1.50;
      }

      products.push({
        proveedor: provider,
        nombre: remainder,
        cantidad: qty,
        tipo: documentType,
        costoUnitario: Number(costoUnitario.toFixed(2)),
        precioFinalVenta: Number(precioFinalVenta.toFixed(2)),
        precioRaw: precioRaw
      });
    }
  }

  if (products.length === 0) {
    return {
      error: "No se encontraron productos. La imagen puede estar muy borrosa o el formato es incompatible.",
      documentType,
      provider,
      products: [],
      itemCount: 0
    };
  }

  return {
    documentType,
    provider,
    products,
    itemCount: products.length
  };
};
