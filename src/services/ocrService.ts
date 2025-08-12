import { createWorker, Worker, PSM, OEM } from 'tesseract.js';
import { OCRResult, FormData } from '../types';
import { extractDataFromText } from '../utils/dataExtractor';

class OCRService {
  private worker: Worker | null = null;
  private isInitialized = false;

  /**
   * Inicializa o worker do Tesseract.js
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      this.worker = await createWorker('por+eng', 1, {
        logger: (m: any) => console.log(m), // Log do progresso
        errorHandler: (err: any) => console.error('OCR Error:', err)
      });

      // Configurações otimizadas para documentos
      await this.worker.setParameters({
        tessedit_pageseg_mode: PSM.AUTO_OSD, // Automatic page segmentation with OSD
        tessedit_ocr_engine_mode: OEM.LSTM_ONLY, // Neural nets LSTM engine only
        tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,;:!?@#$%&*()[]{}/-+=_|\\"\'\n ÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜÝàáâãäåçèéêëìíîïñòóôõöùúûüý'
      });

      this.isInitialized = true;
      console.log('OCR Service initialized successfully');
    } catch (error) {
      console.error('Failed to initialize OCR service:', error);
      throw new Error('Falha ao inicializar o serviço de OCR');
    }
  }

  async processImage(imageFile: File): Promise<OCRResult> {
    if (!this.worker || !this.isInitialized) {
      await this.initialize();
    }

    if (!this.worker) {
      throw new Error('OCR worker não está disponível');
    }

    try {
      console.log('Starting OCR processing...');
      
      const { data } = await this.worker.recognize(imageFile);
      
      const result: OCRResult = {
        text: data.text,
        confidence: data.confidence,
        extractedData: extractDataFromText(data.text)
      };

      console.log('OCR processing completed:', {
        confidence: result.confidence,
        textLength: result.text.length,
        extractedFields: Object.keys(result.extractedData).length
      });

      return result;
    } catch (error) {
      console.error('OCR processing failed:', error);
      throw new Error('Falha no processamento da imagem');
    }
  }

  async processImageWithRegion(
    imageFile: File, 
    rectangle: { left: number; top: number; width: number; height: number }
  ): Promise<OCRResult> {
    if (!this.worker || !this.isInitialized) {
      await this.initialize();
    }

    if (!this.worker) {
      throw new Error('OCR worker não está disponível');
    }

    try {
      const { data } = await this.worker.recognize(imageFile, {
        rectangle
      });
      
      const result: OCRResult = {
        text: data.text,
        confidence: data.confidence,
        extractedData: extractDataFromText(data.text)
      };

      return result;
    } catch (error) {
      console.error('OCR region processing failed:', error);
      throw new Error('Falha no processamento da região da imagem');
    }
  }

  async terminate(): Promise<void> {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
      this.isInitialized = false;
      console.log('OCR Service terminated');
    }
  }

  getStatus(): { isInitialized: boolean; hasWorker: boolean } {
    return {
      isInitialized: this.isInitialized,
      hasWorker: this.worker !== null
    };
  }
}

// Singleton instance
export const ocrService = new OCRService();
export default ocrService;