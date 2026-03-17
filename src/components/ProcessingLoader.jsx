import { motion } from 'framer-motion';
import { Loader2, Zap } from 'lucide-react';

export default function ProcessingLoader({ progress }) {
  const getStatusText = () => {
    if (progress < 30) return "Escaneando imagen...";
    if (progress < 70) return "Leyendo productos y precios...";
    if (progress < 90) return "Calculando rentabilidad...";
    return "Finalizando Excel...";
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="glass-panel w-full p-10 flex flex-col items-center justify-center text-center gap-6 shadow-2xl"
    >
      <div className="relative flex items-center justify-center">
        {/* Animated outer ring */}
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
          className="w-24 h-24 rounded-full border-t-2 border-r-2 border-blue-500 border-b-2 border-transparent border-l-transparent"
        />
        {/* Inner static or pulsating icon */}
        <motion.div 
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
          className="absolute text-blue-400 bg-blue-500/10 p-4 rounded-full"
        >
          <Zap size={32} />
        </motion.div>
      </div>

      <div className="w-full space-y-3">
        <h3 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
          Procesando con IA
        </h3>
        
        <p className="text-blue-200/80 text-sm h-5 transition-all">
          {getStatusText()}
        </p>

        {/* Progress Bar Container */}
        <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden mt-4 shadow-inner">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ ease: "easeOut", duration: 0.5 }}
            className="h-full bg-gradient-to-r from-blue-600 to-indigo-400 relative"
          >
            {/* Shimmer effect inside progress bar */}
            <motion.div
              animate={{ x: ['-100%', '200%'] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
              className="absolute top-0 bottom-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent"
            />
          </motion.div>
        </div>
        
        <div className="text-xs text-white/40 text-right mt-1 w-full font-mono">
          {Math.round(progress)}%
        </div>
      </div>
    </motion.div>
  );
}
