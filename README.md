# Kiosco Avenida - Calculadora Automática OCR

Aplicación web "Fat Client" construida con React, Vite y TailwindCSS para automatizar el cálculo de precios mediante lectura de comprobantes por OCR en el cliente. Todo el procesamiento de imagen (Tesseract.js) y generación de archivo Excel (SheetJS) corre de manera segura en el navegador, preservando la privacidad de la información y evitando costos recurrentes en un backend tradicional.

## Requisitos
- Node.js (versión 18 o superior)
- Navegador moderno compatible con WebAssembly y Web Workers (Chrome, Firefox, Safari)

## Cómo Levantar el Proyecto

1. **Instalar Dependencias**
   Abrir una terminal en esta misma carpeta y ejecutar:
   ```bash
   npm install
   ```

2. **Levantar el Modo Desarrollo Local**
   ```bash
   npm run dev
   ```
   *Esto habilitará el servidor en `http://localhost:5173/` con Hot-Reloading.*

3. **Compilar para Producción**
   Si se requiere exportar y subir a Vercel, Netlify o cualquier CDN estático:
   ```bash
   npm run build
   ```
   *El output final listo para desplegar quedará consolidado en la carpeta `dist/`.*

## Consideraciones sobre el OCR
Tesseract.js descarga un modelo reducido gratuito de lenguaje (`spa.traineddata`) al caché del navegador durante el primer escaneo. Asegurarse que la foto/boleta del comprobante a subir esté nítida y bien encuadrada, preferiblemente escaneada digitalmente y con poca deformación.
El algoritmo diferencia "Facturas A" de "Remitos" e infiere la cantidad (bulto vs unidad) desde el prefijo de la línea calculando el markup para el Excel final según las reglas comerciales de la empresa de manera estricta.
