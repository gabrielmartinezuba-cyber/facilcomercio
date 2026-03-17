import * as XLSX from 'xlsx';

self.onmessage = function (e) {
  try {
    const { products, documentType } = e.data;
    
    // Formatear la data según los nombres de columna exactos:
    // Proveedor | Nombre del producto | Cantidad | Tipo (Factura A o Remito) | Precio de costo unitario | Precio Final Venta
    const exportData = products.map(p => ({
      "Proveedor": p.proveedor,
      "Nombre del producto": p.nombre,
      "Cantidad": p.cantidad,
      "Tipo": p.tipo,
      "Precio de costo unitario": p.costoUnitario,
      "Precio Final Venta": p.precioFinalVenta
    }));

    // Generate Excel book
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Productos");

    // Escribir a un ArrayBuffer o base64 para enviarlo de vuelta al main thread
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    
    self.postMessage({ status: 'success', buffer: excelBuffer, documentType });
  } catch (error) {
    self.postMessage({ status: 'error', error: error.message });
  }
};
