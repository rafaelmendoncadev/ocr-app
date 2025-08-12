import { useState, useCallback, useEffect } from 'react';
import { OCRResult, FormData } from '../types';
import ocrService from '../services/ocrService';

interface UseOCRReturn {
  isProcessing: boolean;
  ocrResult: OCRResult | null;
  error: string | null;
  progress: number;
  processImage: (file: File) => Promise<void>;
  processImageWithRegion: (file: File, region: { left: number; top: number; width: number; height: number }) => Promise<void>;
  clearResult: () => void;
  isInitialized: boolean;
}

export function useOCR(): UseOCRReturn {
  const [isProcessing, setIsProcessing] = useState(false);
  const [ocrResult, setOcrResult] = useState<OCRResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [isInitialized, setIsInitialized] = useState(false);

  // Inicializa o serviço OCR quando o hook é montado
  useEffect(() => {
    const initializeOCR = async () => {
      try {
        await ocrService.initialize();
        setIsInitialized(true);
      } catch (err) {
        setError('Falha ao inicializar o serviço de OCR');
        console.error('OCR initialization failed:', err);
      }
    };

    initializeOCR();

    // Cleanup quando o componente é desmontado
    return () => {
      ocrService.terminate();
    };
  }, []);

  const processImage = useCallback(async (file: File) => {
    if (!file) {
      setError('Nenhum arquivo selecionado');
      return;
    }

    // Valida tipo de arquivo
    if (!file.type.startsWith('image/')) {
      setError('Por favor, selecione um arquivo de imagem válido');
      return;
    }

    // Valida tamanho do arquivo (máximo 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('Arquivo muito grande. Tamanho máximo: 10MB');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setProgress(0);
    setOcrResult(null);

    try {
      // Simula progresso durante o processamento
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + Math.random() * 10;
        });
      }, 200);

      const result = await ocrService.processImage(file);
      
      clearInterval(progressInterval);
      setProgress(100);
      setOcrResult(result);
      
      // Log para debugging
      console.log('OCR Result:', {
        confidence: result.confidence,
        textLength: result.text.length,
        extractedFields: Object.keys(result.extractedData).length
      });
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro no processamento da imagem');
      console.error('OCR processing error:', err);
    } finally {
      setIsProcessing(false);
      setProgress(0);
    }
  }, []);

  const processImageWithRegion = useCallback(async (
    file: File, 
    region: { left: number; top: number; width: number; height: number }
  ) => {
    if (!file) {
      setError('Nenhum arquivo selecionado');
      return;
    }

    if (!file.type.startsWith('image/')) {
      setError('Por favor, selecione um arquivo de imagem válido');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setProgress(0);
    setOcrResult(null);

    try {
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + Math.random() * 10;
        });
      }, 200);

      const result = await ocrService.processImageWithRegion(file, region);
      
      clearInterval(progressInterval);
      setProgress(100);
      setOcrResult(result);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro no processamento da região da imagem');
      console.error('OCR region processing error:', err);
    } finally {
      setIsProcessing(false);
      setProgress(0);
    }
  }, []);

  const clearResult = useCallback(() => {
    setOcrResult(null);
    setError(null);
    setProgress(0);
  }, []);

  return {
    isProcessing,
    ocrResult,
    error,
    progress,
    processImage,
    processImageWithRegion,
    clearResult,
    isInitialized
  };
}