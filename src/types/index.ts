// Tipos para os dados do formulário
export interface FormData {
  id?: string;
  nome: string;
  cpf: string;
  rg: string;
  email: string;
  telefone: string;
  cep: string;
  endereco: string;
  bairro: string;
  cidade: string;
  estado: string;
  profissao: string;
  dataNascimento: string;
  observacoes: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Tipos para o OCR
export interface OCRResult {
  text: string;
  confidence: number;
  extractedData: Partial<FormData>;
}

// Tipos para validação
export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: Partial<Record<keyof FormData, string>>;
}

// Tipos para o estado da aplicação
export interface AppState {
  formData: FormData;
  isProcessing: boolean;
  ocrResult: OCRResult | null;
  validationErrors: ValidationError[];
  savedRecords: FormData[];
}

// Tipos para componentes
export interface ImageUploadProps {
  onImageUpload: (file: File) => void;
  isProcessing: boolean;
}

export interface FormProcessorProps {
  formData: FormData;
  extractedData: Partial<FormData> & { confidence?: Record<string, number> };
  onSave: (data: FormData) => void;
  onClear: () => void;
  isLoading: boolean;
  onChange: (data: Partial<FormData>) => void;
  validationErrors: ValidationError[];
}

export interface DataTableProps {
  data: FormData[];
  onEdit?: (data: FormData) => void;
  onDelete?: (id: string) => void;
  onView?: (index: number) => void;
}

export interface ExportToolsProps {
  data: FormData[];
  onImport: (data: FormData[]) => void;
  onDelete?: (index: number) => void;
}