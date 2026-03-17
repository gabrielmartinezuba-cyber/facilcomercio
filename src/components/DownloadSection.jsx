import { useState } from 'react';
import { Download, RefreshCcw, CheckCircle2, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function DownloadSection({ resultData, onReset }) {
  const [isExporting, setIsExporting] = useState(false);

  const handleDownload = () => {
    if (!resultData || !resultData.products || resultData.products.length === 0) {
      alert("No se encontraron productos para exportar.");
      return;
    }

    setIsExporting(true);

    // Initializing the Web Worker
    const worker = new Worker(new URL('../workers/excelWorker.js', import.meta.url), { type: 'module' });

    worker.onmessage = (e) => {
      setIsExporting(false);
      const { status, buffer, error } = e.data;
      if (status === 'success') {
        // Blob from ArrayBuffer to save
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Kiosco_${resultData.documentType.replace(' ', '_')}_${new Date().getTime()}.xlsx`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        alert("Error al generar Excel: " + error);
      }
      worker.terminate();
    };

    worker.onerror = (err) => {
      setIsExporting(false);
      alert("Falla en el Web Worker de Excel.");
      console.error(err);
      worker.terminate();
    };

    worker.postMessage({
      products: resultData.products,
      documentType: resultData.documentType
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      className="w-full flex flex-col gap-6 items-center text-center"
    >
      <div className="flex justify-center mb-2">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 10, delay: 0.1 }}
          className="bg-blue-600/20 text-blue-400 p-6 rounded-full shadow-[0_0_20px_rgba(29,78,216,0.4)]"
        >
          <CheckCircle2 size={48} strokeWidth={2} />
        </motion.div>
      </div>

      <h2 className="text-3xl font-extrabold text-white">¡Lista para Excel!</h2>
      <p className="text-white/60 text-sm mb-4 px-4">
        Se procesaron los datos con éxito. Encontrados {resultData?.itemCount || 0} items y los importes calculados en base a {resultData?.documentType || 'Factura'}.
      </p>

      {/* HUGE MAIN DOWNLOAD BUTTON */}
      <motion.button
        whileHover={{ scale: isExporting || !resultData?.itemCount ? 1 : 1.02 }}
        whileTap={{ scale: isExporting || !resultData?.itemCount ? 1 : 0.96 }}
        onClick={handleDownload}
        disabled={isExporting || (!resultData || resultData.itemCount === 0)}
        className={`w-full relative overflow-hidden group rounded-3xl p-6 shadow-xl transition-all flex flex-col gap-3 justify-center items-center border focus:outline-none focus:ring-4 focus:ring-blue-500/50 ${
          resultData?.itemCount > 0 
          ? 'bg-gradient-to-br from-[#1d4ed8] to-[#1e3a8a] hover:from-[#2563eb] hover:to-[#1d4ed8] shadow-[0_0_40px_rgba(29,78,216,0.5)] border-white/20 text-white cursor-pointer' 
          : 'bg-gray-800 border-gray-700 text-gray-500 cursor-not-allowed'
        }`}
      >
        {isExporting ? (
          <Loader2 className="w-10 h-10 text-white animate-spin" strokeWidth={1.5} />
        ) : (
          <Download className={`w-10 h-10 ${resultData?.itemCount > 0 ? 'text-white' : 'text-gray-500'}`} strokeWidth={1.5} />
        )}
        
        <span className="font-bold text-xl tracking-wide drop-shadow-md">
          {isExporting ? 'Generando Archivo...' : (resultData?.itemCount > 0 ? 'Descargar Planilla' : 'Sin datos válidos')}
        </span>
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
      </motion.button>

      {/* SECONDARY RESET BUTTON */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onReset}
        disabled={isExporting}
        className="mt-4 px-6 py-4 glass-panel flex items-center gap-3 text-white/70 hover:text-white transition-colors bg-white/5 hover:bg-white/10"
      >
        <RefreshCcw size={20} />
        <span className="font-medium text-sm">Cargar otra boleta</span>
      </motion.button>

    </motion.div>
  );
}
