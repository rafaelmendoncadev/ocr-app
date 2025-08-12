import React, { useState, useCallback } from 'react';
import styled, { createGlobalStyle } from 'styled-components';
import { FormData, OCRResult } from './types';
import { useOCR } from './hooks/useOCR';
import { useLocalStorage } from './hooks/useLocalStorage';
import ImageUpload from './components/ImageUpload';
import FormProcessor from './components/FormProcessor';
import DataTable from './components/DataTable';
import ExportTools from './components/ExportTools';

// Estilos globais
const GlobalStyle = createGlobalStyle`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }
  
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
      'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
      sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    background-color: #f8f9fa;
    color: #495057;
    line-height: 1.6;
  }
  
  code {
    font-family: source-code-pro, Menlo, Monaco, Consolas, 'Courier New',
      monospace;
  }
`;

const AppContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
`;

const Header = styled.header`
  background-color: #ffffff;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  text-align: center;
`;

const Title = styled.h1`
  color: #495057;
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const Subtitle = styled.p`
  color: #6c757d;
  font-size: 16px;
  margin-bottom: 16px;
`;

const StatusBadge = styled.div<{ status: 'ready' | 'processing' | 'error' }>`
  display: inline-block;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  
  ${props => {
    switch (props.status) {
      case 'ready':
        return `
          background-color: #d4edda;
          color: #155724;
          border: 1px solid #c3e6cb;
        `;
      case 'processing':
        return `
          background-color: #fff3cd;
          color: #856404;
          border: 1px solid #ffeaa7;
        `;
      case 'error':
        return `
          background-color: #f8d7da;
          color: #721c24;
          border: 1px solid #f5c6cb;
        `;
    }
  }}
`;

const MainContent = styled.main`
  max-width: 1200px;
  margin: 0 auto;
`;

const TabContainer = styled.div`
  background-color: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  margin-bottom: 24px;
`;

const TabHeader = styled.div`
  display: flex;
  background-color: #f8f9fa;
  border-bottom: 1px solid #dee2e6;
`;

const TabButton = styled.button.withConfig({
  shouldForwardProp: (prop) => prop !== 'active',
})<{ active: boolean }>`
  flex: 1;
  padding: 16px 24px;
  border: none;
  background-color: ${props => props.active ? '#ffffff' : 'transparent'};
  color: ${props => props.active ? '#495057' : '#6c757d'};
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  border-bottom: 3px solid ${props => props.active ? '#007bff' : 'transparent'};
  
  &:hover {
    background-color: ${props => props.active ? '#ffffff' : '#e9ecef'};
    color: #495057;
  }
`;

const TabContent = styled.div`
  padding: 24px;
`;

const ErrorAlert = styled.div`
  background-color: #f8d7da;
  color: #721c24;
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #f5c6cb;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  gap: 12px;
`;

const LoadingSpinner = styled.div`
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #007bff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

type TabType = 'upload' | 'data' | 'export';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('upload');
  const [currentFormData, setCurrentFormData] = useState<FormData | null>(null);
  const [formData, setFormData] = useState<FormData>({
    id: '',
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
    observacoes: ''
  });
  
  // Hooks personalizados
  const {
    isInitialized,
    isProcessing,
    ocrResult,
    error: ocrError,
    progress,
    processImage,
    clearResult
  } = useOCR();
  
  const {
    records: savedData,
    isLoading: isStorageLoading,
    error: storageError,
    saveRecord,
    updateRecord,
    deleteRecord,
    clearAllRecords,
    exportToJSON,
    exportToCSV,
    importFromJSON
  } = useLocalStorage();

  // O OCR é inicializado automaticamente pelo hook

  // Handlers
  const handleImageUpload = useCallback(async (file: File) => {
    try {
      await processImage(file);
      // Muda para a aba de dados após o processamento
      setActiveTab('data');
    } catch (error) {
      console.error('Erro ao processar imagem:', error);
    }
  }, [processImage]);

  const handleSaveForm = useCallback(async (formData: FormData) => {
    try {
      await saveRecord(formData);
      setCurrentFormData(null);
      clearResult();
      // Muda para a aba de dados salvos
      setActiveTab('data');
    } catch (error) {
      console.error('Erro ao salvar dados:', error);
    }
  }, [saveRecord, clearResult]);

  const handleClearForm = useCallback(() => {
    setCurrentFormData(null);
    clearResult();
  }, [clearResult]);

  const handleEditRecord = useCallback((data: FormData) => {
    setCurrentFormData(data);
    setActiveTab('upload');
  }, []);

  const handleDeleteRecord = useCallback(async (id: string) => {
    try {
      await deleteRecord(id);
    } catch (error) {
      console.error('Erro ao deletar registro:', error);
    }
  }, [deleteRecord]);

  const handleViewRecord = useCallback((index: number) => {
    const record = savedData[index];
    if (record) {
      setCurrentFormData(record);
      setActiveTab('upload');
    }
  }, [savedData]);

  const handleImportData = useCallback(async (data: FormData[]) => {
    try {
      const jsonString = JSON.stringify({ data, exportDate: new Date().toISOString() });
      await importFromJSON(jsonString);
    } catch (error) {
      console.error('Erro ao importar dados:', error);
    }
  }, [importFromJSON]);

  // Status do sistema
  const getSystemStatus = (): 'ready' | 'processing' | 'error' => {
    if (ocrError || storageError) return 'error';
    if (isProcessing || isStorageLoading) return 'processing';
    if (isInitialized) return 'ready';
    return 'processing';
  };

  const getStatusText = () => {
    const status = getSystemStatus();
    switch (status) {
      case 'ready': return '✅ Sistema Pronto';
      case 'processing': return '⏳ Processando...';
      case 'error': return '❌ Erro no Sistema';
    }
  };

  return (
    <>
      <GlobalStyle />
      <AppContainer>
        <Header>
          <Title>🔍 Sistema OCR Inteligente</Title>
          <Subtitle>
            Extraia dados de documentos automaticamente usando tecnologia de reconhecimento óptico de caracteres
          </Subtitle>
          <StatusBadge status={getSystemStatus()}>
            {isProcessing && <LoadingSpinner />}
            {getStatusText()}
          </StatusBadge>
        </Header>

        <MainContent>
          {(ocrError || storageError) && (
            <ErrorAlert>
              ⚠️ <strong>Erro:</strong> {ocrError || storageError}
            </ErrorAlert>
          )}

          <TabContainer>
            <TabHeader>
              <TabButton 
                active={activeTab === 'upload'} 
                onClick={() => setActiveTab('upload')}
              >
                📷 Processar Documento
              </TabButton>
              <TabButton 
                active={activeTab === 'data'} 
                onClick={() => setActiveTab('data')}
              >
                📊 Dados Salvos ({savedData.length})
              </TabButton>
              <TabButton 
                active={activeTab === 'export'} 
                onClick={() => setActiveTab('export')}
              >
                📤 Exportar/Importar
              </TabButton>
            </TabHeader>

            <TabContent>
              {activeTab === 'upload' && (
                <>
                  <ImageUpload
                    onImageUpload={handleImageUpload}
                    isProcessing={isProcessing}
                    progress={progress}
                    error={ocrError}
                  />
                  
                  {(ocrResult || currentFormData) && (
                    <FormProcessor
                      formData={currentFormData || formData}
                      extractedData={ocrResult?.extractedData || {}}
                      onSave={handleSaveForm}
                      onClear={handleClearForm}
                      isLoading={isStorageLoading}
                      onChange={(data) => setFormData(prev => ({ ...prev, ...data }))}
                      validationErrors={[]}
                    />
                  )}
                </>
              )}

              {activeTab === 'data' && (
                <DataTable
                  data={savedData}
                  onEdit={handleEditRecord}
                  onDelete={handleDeleteRecord}
                  onView={handleViewRecord}
                />
              )}

              {activeTab === 'export' && (
                <ExportTools
                  data={savedData}
                  onImport={handleImportData}
                />
              )}
            </TabContent>
          </TabContainer>
        </MainContent>
      </AppContainer>
    </>
  );
}

export default App;
