import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import styled from 'styled-components';
import { ImageUploadProps } from '../types';

const DropzoneContainer = styled.div.withConfig({
  shouldForwardProp: (prop) => !['isDragActive', 'isProcessing'].includes(prop),
})<{ isDragActive: boolean; isProcessing: boolean }>`
  border: 2px dashed ${props => 
    props.isDragActive ? '#007bff' : 
    props.isProcessing ? '#28a745' : '#dee2e6'
  };
  border-radius: 8px;
  padding: 40px 20px;
  text-align: center;
  background-color: ${props => 
    props.isDragActive ? '#f8f9fa' : 
    props.isProcessing ? '#f8fff9' : '#ffffff'
  };
  transition: all 0.3s ease;
  cursor: ${props => props.isProcessing ? 'not-allowed' : 'pointer'};
  min-height: 200px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  
  &:hover {
    border-color: ${props => props.isProcessing ? '#28a745' : '#007bff'};
    background-color: ${props => props.isProcessing ? '#f8fff9' : '#f8f9fa'};
  }
`;

const UploadIcon = styled.div`
  font-size: 48px;
  color: #6c757d;
  margin-bottom: 16px;
`;

const UploadText = styled.div`
  font-size: 18px;
  font-weight: 500;
  color: #495057;
  margin-bottom: 8px;
`;

const UploadSubtext = styled.div`
  font-size: 14px;
  color: #6c757d;
  margin-bottom: 16px;
`;

const FileInfo = styled.div`
  background-color: #e9ecef;
  border-radius: 4px;
  padding: 8px 12px;
  margin-top: 16px;
  font-size: 14px;
  color: #495057;
`;

const ProgressBar = styled.div<{ progress: number }>`
  width: 100%;
  height: 8px;
  background-color: #e9ecef;
  border-radius: 4px;
  margin-top: 16px;
  overflow: hidden;
  
  &::after {
    content: '';
    display: block;
    height: 100%;
    width: ${props => props.progress}%;
    background-color: #007bff;
    transition: width 0.3s ease;
  }
`;

const ErrorMessage = styled.div`
  color: #dc3545;
  font-size: 14px;
  margin-top: 8px;
  padding: 8px;
  background-color: #f8d7da;
  border-radius: 4px;
  border: 1px solid #f5c6cb;
`;

const Button = styled.button`
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 8px 16px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.3s ease;
  
  &:hover {
    background-color: #0056b3;
  }
  
  &:disabled {
    background-color: #6c757d;
    cursor: not-allowed;
  }
`;

interface ImageUploadComponentProps extends ImageUploadProps {
  progress?: number;
  error?: string | null;
}

export const ImageUpload: React.FC<ImageUploadComponentProps> = ({
  onImageUpload,
  isProcessing,
  progress = 0,
  error
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setSelectedFile(file);
      
      // Cria preview da imagem
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      
      // Inicia o processamento OCR
      onImageUpload(file);
    }
  }, [onImageUpload]);

  const {
    getRootProps,
    getInputProps,
    isDragActive,
    isDragReject
  } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.bmp', '.webp']
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
    disabled: isProcessing
  });

  const clearSelection = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  const getUploadText = () => {
    if (isProcessing) {
      return 'Processando imagem...';
    }
    if (isDragActive) {
      return isDragReject ? 'Arquivo não suportado' : 'Solte a imagem aqui';
    }
    return 'Arraste uma imagem ou clique para selecionar';
  };

  const getUploadSubtext = () => {
    if (isProcessing) {
      return `Progresso: ${Math.round(progress)}%`;
    }
    return 'Formatos suportados: JPEG, PNG, GIF, BMP, WebP (máx. 10MB)';
  };

  return (
    <div>
      <DropzoneContainer
        {...getRootProps()}
        isDragActive={isDragActive}
        isProcessing={isProcessing}
      >
        <input {...getInputProps()} />
        
        <UploadIcon>
          {isProcessing ? '⏳' : isDragActive ? '📁' : '📷'}
        </UploadIcon>
        
        <UploadText>{getUploadText()}</UploadText>
        <UploadSubtext>{getUploadSubtext()}</UploadSubtext>
        
        {isProcessing && progress > 0 && (
          <ProgressBar progress={progress} />
        )}
        
        {selectedFile && !isProcessing && (
          <FileInfo>
            📄 {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
            <br />
            <Button onClick={clearSelection} style={{ marginTop: '8px' }}>
              Remover
            </Button>
          </FileInfo>
        )}
      </DropzoneContainer>
      
      {error && (
        <ErrorMessage>
          ❌ {error}
        </ErrorMessage>
      )}
      
      {previewUrl && (
        <div style={{ marginTop: '16px', textAlign: 'center' }}>
          <h4>Preview da Imagem:</h4>
          <img 
            src={previewUrl} 
            alt="Preview" 
            style={{ 
              maxWidth: '100%', 
              maxHeight: '300px', 
              border: '1px solid #dee2e6',
              borderRadius: '4px'
            }} 
          />
        </div>
      )}
    </div>
  );
};

export default ImageUpload;