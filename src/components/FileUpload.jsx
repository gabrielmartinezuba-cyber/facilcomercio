import { useRef, useState } from 'react';
import { Camera, UploadCloud, FileType2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function FileUpload({ onFileSubmit }) {
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const validateAndProcessFile = (file) => {
    setErrorMsg("");
    if (!file) return;

    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
       setErrorMsg("Formato no válido. Soportado: JPG, PNG, PDF.");
       return;
    }

    onFileSubmit(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full flex flex-col gap-6"
    >
      <div className="text-center mb-4">
        <h2 className="text-3xl font-bold mb-2 text-white">Digitalizar Comprobante</h2>
        <p className="text-white/60 text-sm">Escaneá o subí tu Remito o Factura A.</p>
      </div>

      <AnimatePresence>
        {errorMsg && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-xl text-sm font-medium text-center"
          >
            {errorMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col gap-4">
        {/* HUGE CAMERA BUTTON */}
        <button
          onClick={() => cameraInputRef.current?.click()}
          className="relative group overflow-hidden bg-gradient-to-br from-[#1d4ed8] to-[#1e3a8a] hover:from-[#2563eb] hover:to-[#1d4ed8] transition-all duration-300 rounded-3xl p-8 shadow-[0_0_30px_rgba(29,78,216,0.4)] hover:shadow-[0_0_40px_rgba(29,78,216,0.6)] border border-white/10 flex flex-col items-center justify-center gap-4 active:scale-95 focus:outline-none focus:ring-4 focus:ring-blue-500/50"
        >
          <div className="bg-white/20 p-4 rounded-full backdrop-blur-sm shadow-inner group-hover:scale-110 transition-transform duration-300">
            <Camera className="w-10 h-10 text-white" strokeWidth={1.5} />
          </div>
          <span className="font-semibold text-xl tracking-wide">Sacar Foto a la Boleta</span>
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
        </button>
        <input 
          type="file" 
          accept="image/*" 
          capture="environment" 
          ref={cameraInputRef} 
          className="hidden" 
          onChange={handleFileChange}
        />

        {/* DRAG & DROP OR ATTACH AREA */}
        <div 
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`
            glass-panel rounded-3xl p-8 border-2 border-dashed transition-all duration-300 cursor-pointer focus:outline-none focus:ring-4 focus:ring-blue-500/50
            flex flex-col items-center justify-center gap-3 active:scale-[0.98]
            ${isDragging ? 'border-blue-500 bg-blue-600/20' : 'border-white/10 hover:border-white/30 hover:bg-white/5'}
          `}
        >
          <div className="flex space-x-2 text-white/40 mb-2">
            <UploadCloud className="w-8 h-8" />
            <FileType2 className="w-8 h-8" />
          </div>
          <span className="font-medium text-white/80 text-lg">Subir Imagen o PDF</span>
          <span className="text-xs text-white/40 mt-1">Soporta arrastrar y soltar</span>
        </div>
        <input 
          id="file-upload-input"
          type="file" 
          accept="image/*,application/pdf" 
          ref={fileInputRef} 
          className="hidden" 
          onChange={handleFileChange}
        />
      </div>

    </motion.div>
  );
}
