import { useState, useEffect, useCallback } from 'react';
import { FormData } from '../types';

interface UseLocalStorageReturn {
  records: FormData[];
  saveRecord: (record: FormData) => void;
  updateRecord: (id: string, record: FormData) => void;
  deleteRecord: (id: string) => void;
  clearAllRecords: () => void;
  exportToJSON: () => string;
  exportToCSV: () => string;
  importFromJSON: (jsonData: string) => boolean;
  getRecordById: (id: string) => FormData | undefined;
  isLoading: boolean;
  error: string | null;
}

const STORAGE_KEY = 'ocr_form_records';
const STORAGE_VERSION = '1.0';

interface StorageData {
  version: string;
  records: FormData[];
  lastUpdated: string;
}

export function useLocalStorage(): UseLocalStorageReturn {
  const [records, setRecords] = useState<FormData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Carrega dados do localStorage na inicialização
  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = useCallback(() => {
    try {
      setIsLoading(true);
      setError(null);
      
      const storedData = localStorage.getItem(STORAGE_KEY);
      
      if (!storedData) {
        setRecords([]);
        return;
      }

      const parsedData: StorageData = JSON.parse(storedData);
      
      // Verifica versão para compatibilidade
      if (parsedData.version !== STORAGE_VERSION) {
        console.warn('Storage version mismatch, migrating data...');
        // Aqui poderia haver lógica de migração se necessário
      }

      // Valida estrutura dos dados
      if (!Array.isArray(parsedData.records)) {
        throw new Error('Dados corrompidos no localStorage');
      }

      // Converte datas de string para Date se necessário
      const processedRecords = parsedData.records.map(record => ({
        ...record,
        createdAt: record.createdAt ? new Date(record.createdAt) : new Date(),
        updatedAt: record.updatedAt ? new Date(record.updatedAt) : new Date()
      }));

      setRecords(processedRecords);
      
    } catch (err) {
      console.error('Error loading records from localStorage:', err);
      setError('Erro ao carregar dados salvos');
      setRecords([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const saveToStorage = useCallback((newRecords: FormData[]) => {
    try {
      const storageData: StorageData = {
        version: STORAGE_VERSION,
        records: newRecords,
        lastUpdated: new Date().toISOString()
      };
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(storageData));
      setError(null);
    } catch (err) {
      console.error('Error saving to localStorage:', err);
      setError('Erro ao salvar dados');
      throw err;
    }
  }, []);

  const generateId = useCallback(() => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  const createEmptyRecord = useCallback((): FormData => ({
    id: generateId(),
    nome: '',
    cpf: '',
    rg: '',
    email: '',
    telefone: '',
    cep: '',
    endereco: '',
    bairro: '',
    cidade: '',
    estado: '',
    profissao: '',
    dataNascimento: '',
    observacoes: '',
    createdAt: new Date(),
    updatedAt: new Date()
  }), [generateId]);

  const saveRecord = useCallback((record: FormData) => {
    try {
      const newRecord: FormData = {
        ...record,
        id: record.id || generateId(),
        createdAt: record.createdAt || new Date(),
        updatedAt: new Date()
      };

      const updatedRecords = [...records, newRecord];
      setRecords(updatedRecords);
      saveToStorage(updatedRecords);
      
    } catch (err) {
      console.error('Error saving record:', err);
      setError('Erro ao salvar registro');
    }
  }, [records, generateId, saveToStorage]);

  const updateRecord = useCallback((id: string, updatedRecord: FormData) => {
    try {
      const updatedRecords = records.map(record => 
        record.id === id 
          ? { ...updatedRecord, id, updatedAt: new Date() }
          : record
      );
      
      setRecords(updatedRecords);
      saveToStorage(updatedRecords);
      
    } catch (err) {
      console.error('Error updating record:', err);
      setError('Erro ao atualizar registro');
    }
  }, [records, saveToStorage]);

  const deleteRecord = useCallback((id: string) => {
    try {
      const updatedRecords = records.filter(record => record.id !== id);
      setRecords(updatedRecords);
      saveToStorage(updatedRecords);
      
    } catch (err) {
      console.error('Error deleting record:', err);
      setError('Erro ao excluir registro');
    }
  }, [records, saveToStorage]);

  const clearAllRecords = useCallback(() => {
    try {
      setRecords([]);
      localStorage.removeItem(STORAGE_KEY);
      setError(null);
      
    } catch (err) {
      console.error('Error clearing records:', err);
      setError('Erro ao limpar registros');
    }
  }, []);

  const exportToJSON = useCallback(() => {
    try {
      const exportData = {
        exportDate: new Date().toISOString(),
        version: STORAGE_VERSION,
        totalRecords: records.length,
        records: records
      };
      
      return JSON.stringify(exportData, null, 2);
    } catch (err) {
      console.error('Error exporting to JSON:', err);
      setError('Erro ao exportar para JSON');
      return '';
    }
  }, [records]);

  const exportToCSV = useCallback(() => {
    try {
      if (records.length === 0) {
        return 'Nenhum registro para exportar';
      }

      // Cabeçalhos CSV
      const headers = [
        'ID', 'Nome', 'CPF', 'RG', 'Email', 'Telefone', 'CEP', 
        'Endereço', 'Bairro', 'Cidade', 'Estado', 'Profissão', 
        'Data Nascimento', 'Observações', 'Criado em', 'Atualizado em'
      ];

      // Converte registros para CSV
      const csvRows = records.map(record => [
        record.id || '',
        record.nome || '',
        record.cpf || '',
        record.rg || '',
        record.email || '',
        record.telefone || '',
        record.cep || '',
        record.endereco || '',
        record.bairro || '',
        record.cidade || '',
        record.estado || '',
        record.profissao || '',
        record.dataNascimento || '',
        record.observacoes || '',
        record.createdAt ? record.createdAt.toLocaleString() : '',
        record.updatedAt ? record.updatedAt.toLocaleString() : ''
      ]);

      // Escapa aspas duplas e adiciona aspas quando necessário
      const escapeCsvValue = (value: string) => {
        if (value.includes(',') || value.includes('"') || value.includes('\n')) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      };

      const csvContent = [
        headers.join(','),
        ...csvRows.map(row => row.map(escapeCsvValue).join(','))
      ].join('\n');

      return csvContent;
      
    } catch (err) {
      console.error('Error exporting to CSV:', err);
      setError('Erro ao exportar para CSV');
      return '';
    }
  }, [records]);

  const importFromJSON = useCallback((jsonData: string): boolean => {
    try {
      const importedData = JSON.parse(jsonData);
      
      // Valida estrutura dos dados importados
      if (!importedData.records || !Array.isArray(importedData.records)) {
        setError('Formato de arquivo inválido');
        return false;
      }

      // Processa registros importados
      const processedRecords = importedData.records.map((record: any) => ({
        ...record,
        id: record.id || generateId(),
        createdAt: record.createdAt ? new Date(record.createdAt) : new Date(),
        updatedAt: new Date()
      }));

      setRecords(processedRecords);
      saveToStorage(processedRecords);
      setError(null);
      
      return true;
      
    } catch (err) {
      console.error('Error importing JSON:', err);
      setError('Erro ao importar dados JSON');
      return false;
    }
  }, [generateId, saveToStorage]);

  const getRecordById = useCallback((id: string): FormData | undefined => {
    return records.find(record => record.id === id);
  }, [records]);

  return {
    records,
    saveRecord,
    updateRecord,
    deleteRecord,
    clearAllRecords,
    exportToJSON,
    exportToCSV,
    importFromJSON,
    getRecordById,
    isLoading,
    error
  };
}