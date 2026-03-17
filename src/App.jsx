import { useState, useRef, useEffect } from 'react';
import Tesseract from 'tesseract.js';
import FileUpload from './components/FileUpload';
import ProcessingLoader from './components/ProcessingLoader';
import DownloadSection from './components/DownloadSection';
import { parseInvoiceText } from './utils/parser';

function App() {
  const [stage, setStage] = useState('upload'); // 'upload' | 'processing' | 'download'
  const [resultData, setResultData] = useState(null);
  const [progress, setProgress] = useState(0);
  const [parseError, setParseError] = useState(null);

  const workerRef = useRef(null);

  useEffect(() => {
    const initWorker = async () => {
      const worker = await Tesseract.createWorker('spa', 1, {
        logger: m => {
          if (m.status === 'recognizing text') {
            setProgress(m.progress * 100);
          }
        }
      });
      workerRef.current = worker;
    };
    initWorker();

    return () => {
      if (workerRef.current) workerRef.current.terminate();
    };
  }, []);

  const preprocessImage = (file) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        // Escalar X2 para mejorar lectura de fuentes chicas
        canvas.width = img.width * 2;
        canvas.height = img.height * 2;
        
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imgData.data;

        // Contraste altísimo para aislar texto (ideal cursivas oscuras)
        const contrast = 120;
        const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));

        for (let i = 0; i < data.length; i += 4) {
          // Escala de grises (luminosidad)
          const avg = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          
          // Aplicar contraste
          let color = factor * (avg - 128) + 128;
          color = Math.max(0, Math.min(255, color));
          
          data[i] = color;     // r
          data[i + 1] = color; // g
          data[i + 2] = color; // b
        }

        ctx.putImageData(imgData, 0, 0);
        
        canvas.toBlob((blob) => resolve(blob), 'image/jpeg', 0.95);
      };
      img.onerror = (err) => reject(err);
      img.src = URL.createObjectURL(file);
    });
  };

  const handleFileSubmit = async (selectedFile) => {
    setStage('processing');
    setProgress(0);
    setParseError(null);
    
    try {
      if (!workerRef.current) {
        throw new Error("Worker no inicializado");
      }
      
      const processedBlob = await preprocessImage(selectedFile);
      const ret = await workerRef.current.recognize(processedBlob);
      const text = ret.data.text;
      
      const parsedData = parseInvoiceText(text);



      if (parsedData.error) {
         setParseError(parsedData.error);
         setStage('upload');
         return;
      }

      setResultData(parsedData);
      setStage('download');
    } catch (err) {
      console.error(err);
      setParseError("Hubo un error al extraer los datos con Inteligencia Artificial. Intentá de nuevo con mejor iluminación o foco.");
      setStage('upload');
    }
  };

  const resetFlow = () => {
    setStage('upload');
    setResultData(null);
    setProgress(0);
    setParseError(null);
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-white flex flex-col items-center justify-center p-4 selection:bg-blue-500/30 font-sans">
      
      <header className="fixed top-0 w-full py-4 px-6 flex justify-center z-10 glass-panel rounded-none border-t-0 border-l-0 border-r-0 border-b-white/5">
        <img 
          src="/logo.png" 
          alt="Avenida 24 hs Market's Logo" 
          className="h-24 md:h-32 w-auto object-contain mx-auto drop-shadow-[0_0_15px_rgba(29,78,216,0.6)] transform hover:scale-105 transition-transform duration-300" 
        />
      </header>

      <main className="w-full max-w-md pt-24 pb-10 flex flex-col items-center justify-center flex-grow">
        
        {stage === 'upload' && (
          <div className="w-full flex flex-col gap-4">
            {parseError && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl text-sm font-medium text-center shadow-lg shadow-red-500/5">
                <span className="block font-bold mb-1">Error de Extracción</span>
                {parseError}
              </div>
            )}
            <FileUpload onFileSubmit={handleFileSubmit} />
          </div>
        )}

        {stage === 'processing' && (
          <ProcessingLoader progress={progress} />
        )}

        {stage === 'download' && (
          <DownloadSection resultData={resultData} onReset={resetFlow} />
        )}

      </main>
    </div>
  );
}

export default App;
