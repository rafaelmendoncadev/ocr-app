import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FormData, FormProcessorProps, ValidationResult } from '../types';
import { validateForm, validateField } from '../utils/validators';

const FormContainer = styled.div`
  background-color: #ffffff;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 24px;
  margin-top: 24px;
`;

const FormTitle = styled.h3`
  color: #495057;
  margin-bottom: 24px;
  font-size: 20px;
  font-weight: 600;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

const Label = styled.label`
  font-weight: 500;
  color: #495057;
  margin-bottom: 4px;
  font-size: 14px;
`;

const Input = styled.input.withConfig({
  shouldForwardProp: (prop) => prop !== 'hasError',
})<{ hasError?: boolean }>`
  padding: 8px 12px;
  border: 1px solid ${props => props.hasError ? '#dc3545' : '#ced4da'};
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.3s ease, box-shadow 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: ${props => props.hasError ? '#dc3545' : '#007bff'};
    box-shadow: 0 0 0 0.2rem ${props => props.hasError ? 'rgba(220, 53, 69, 0.25)' : 'rgba(0, 123, 255, 0.25)'};
  }
  
  &::placeholder {
    color: #6c757d;
  }
`;

const TextArea = styled.textarea.withConfig({
  shouldForwardProp: (prop) => prop !== 'hasError',
})<{ hasError?: boolean }>`
  padding: 0.75rem;
  border: 1px solid ${props => props.hasError ? '#dc3545' : '#ced4da'};
  border-radius: 0.375rem;
  font-size: 1rem;
  transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
  width: 100%;
  min-height: 100px;
  resize: vertical;
  font-family: inherit;
  
  &:focus {
    outline: none;
    border-color: ${props => props.hasError ? '#dc3545' : '#007bff'};
    box-shadow: 0 0 0 0.2rem ${props => props.hasError ? 'rgba(220, 53, 69, 0.25)' : 'rgba(0, 123, 255, 0.25)'};
  }
  
  &:disabled {
    background-color: #e9ecef;
    opacity: 1;
  }
`;

const ErrorMessage = styled.div`
  color: #dc3545;
  font-size: 12px;
  margin-top: 4px;
`;

const SuccessMessage = styled.div`
  color: #28a745;
  font-size: 12px;
  margin-top: 4px;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
`;

const Button = styled.button<{ variant?: 'primary' | 'secondary' | 'success' | 'danger' }>`
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  
  ${props => {
    switch (props.variant) {
      case 'primary':
        return `
          background-color: #007bff;
          color: white;
          &:hover { background-color: #0056b3; }
        `;
      case 'success':
        return `
          background-color: #28a745;
          color: white;
          &:hover { background-color: #1e7e34; }
        `;
      case 'danger':
        return `
          background-color: #dc3545;
          color: white;
          &:hover { background-color: #c82333; }
        `;
      default:
        return `
          background-color: #6c757d;
          color: white;
          &:hover { background-color: #545b62; }
        `;
    }
  }}
  
  &:disabled {
    background-color: #6c757d;
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

const ValidationSummary = styled.div<{ isValid: boolean }>`
  padding: 12px;
  border-radius: 4px;
  margin-bottom: 16px;
  border: 1px solid ${props => props.isValid ? '#28a745' : '#dc3545'};
  background-color: ${props => props.isValid ? '#d4edda' : '#f8d7da'};
  color: ${props => props.isValid ? '#155724' : '#721c24'};
`;

const ConfidenceIndicator = styled.div<{ confidence: number }>`
  display: inline-block;
  padding: 2px 6px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  margin-left: 8px;
  background-color: ${props => {
    if (props.confidence >= 0.8) return '#28a745';
    if (props.confidence >= 0.6) return '#ffc107';
    return '#dc3545';
  }};
  color: ${props => props.confidence >= 0.6 ? '#000' : '#fff'};
`;

export const FormProcessor: React.FC<FormProcessorProps> = ({
  extractedData,
  onSave,
  onClear,
  isLoading
}) => {
  const [formData, setFormData] = useState<FormData>({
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
  
  const [validation, setValidation] = useState<ValidationResult>({ isValid: true, errors: {} });
  const [fieldValidation, setFieldValidation] = useState<Partial<Record<keyof FormData, string>>>({});

  // Atualiza o formulário quando novos dados são extraídos
  useEffect(() => {
    if (extractedData) {
      setFormData(prev => ({
        ...prev,
        ...extractedData
      }));
    }
  }, [extractedData]);

  // Valida o formulário sempre que os dados mudam
  useEffect(() => {
    const result = validateForm(formData);
    setValidation(result);
  }, [formData]);

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Validação em tempo real do campo
    const fieldError = validateField(field, value);
    setFieldValidation(prev => ({
      ...prev,
      [field as keyof FormData]: fieldError || ''
    }));
  };

  const handleSave = () => {
    if (validation.isValid) {
      onSave(formData);
    }
  };

  const handleClear = () => {
    setFormData({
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
    setFieldValidation({});
    onClear();
  };

  const getFieldConfidence = (field: keyof FormData): number => {
    return extractedData?.confidence?.[field] || 0;
  };

  // Converte data do formato brasileiro (DD/MM/AAAA) para formato HTML date (AAAA-MM-DD)
  const convertDateToHTMLFormat = (dateStr: string): string => {
    if (!dateStr) return '';
    
    // Se já está no formato AAAA-MM-DD, retorna como está
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return dateStr;
    }
    
    // Converte do formato DD/MM/AAAA para AAAA-MM-DD
    const match = dateStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (match) {
      const [, day, month, year] = match;
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }
    
    return dateStr;
  };

  // Converte data do formato HTML date (AAAA-MM-DD) para formato brasileiro (DD/MM/AAAA)
  const convertDateToBrazilianFormat = (dateStr: string): string => {
    if (!dateStr) return '';
    
    // Se já está no formato DD/MM/AAAA, retorna como está
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateStr)) {
      return dateStr;
    }
    
    // Converte do formato AAAA-MM-DD para DD/MM/AAAA
    const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) {
      const [, year, month, day] = match;
      return `${parseInt(day)}/${parseInt(month)}/${year}`;
    }
    
    return dateStr;
  };

  const renderField = (
    field: keyof FormData,
    label: string,
    placeholder: string,
    type: string = 'text'
  ) => {
    const hasError = !!validation.errors[field as keyof FormData] || !!fieldValidation[field as keyof FormData];
    const errorMessage = validation.errors[field as keyof FormData] || fieldValidation[field as keyof FormData];
    const confidence = getFieldConfidence(field);
    
    // Valor para exibição no input
    let displayValue = formData[field] as string || '';
    if (type === 'date' && displayValue) {
      displayValue = convertDateToHTMLFormat(displayValue);
    }
    
    return (
      <FormGroup key={field}>
        <Label>
          {label}
          {confidence > 0 && (
            <ConfidenceIndicator confidence={confidence}>
              {Math.round(confidence * 100)}%
            </ConfidenceIndicator>
          )}
        </Label>
        {field === 'endereco' ? (
          <TextArea
            value={formData[field]}
            onChange={(e) => handleInputChange(field, e.target.value)}
            placeholder={placeholder}
            hasError={hasError}
          />
        ) : (
          <Input
            type={type}
            value={displayValue}
            onChange={(e) => {
              let value = e.target.value;
              // Se for campo de data, converte de volta para formato brasileiro
              if (type === 'date' && value) {
                value = convertDateToBrazilianFormat(value);
              }
              handleInputChange(field, value);
            }}
            placeholder={placeholder}
            hasError={hasError}
          />
        )}
        {hasError && <ErrorMessage>{errorMessage}</ErrorMessage>}
        {!hasError && confidence > 0.8 && (
          <SuccessMessage>✓ Campo extraído com alta confiança</SuccessMessage>
        )}
      </FormGroup>
    );
  };

  return (
    <FormContainer>
      <FormTitle>📋 Dados Extraídos do Documento</FormTitle>
      
      {extractedData && (
        <ValidationSummary isValid={validation.isValid}>
          {validation.isValid ? (
            <span>✅ Todos os campos estão válidos</span>
          ) : (
            <span>⚠️ {Object.keys(validation.errors).length} campo(s) com erro(s)</span>
          )}
          {extractedData.confidence && (
            <span style={{ marginLeft: '16px' }}>
              Confiança média: {Math.round(
                Object.values(extractedData.confidence)
                  .filter((val): val is number => typeof val === 'number')
                  .reduce((a, b) => a + b, 0) / 
                Object.values(extractedData.confidence).length * 100
              )}%
            </span>
          )}
        </ValidationSummary>
      )}
      
      <FormGrid>
        {renderField('nome', 'Nome Completo', 'Digite o nome completo')}
        {renderField('cpf', 'CPF', '000.000.000-00')}
        {renderField('rg', 'RG', '00.000.000-0')}
        {renderField('email', 'E-mail', 'exemplo@email.com', 'email')}
        {renderField('telefone', 'Telefone', '(00) 00000-0000', 'tel')}
        {renderField('dataNascimento', 'Data de Nascimento', 'DD/MM/AAAA', 'date')}
        {renderField('cep', 'CEP', '00000-000')}
        {renderField('endereco', 'Endereço Completo', 'Rua, número, complemento')}
        {renderField('bairro', 'Bairro', 'Nome do bairro')}
        {renderField('cidade', 'Cidade', 'Nome da cidade')}
        {renderField('estado', 'Estado', 'UF ou nome do estado')}
        {renderField('profissao', 'Profissão', 'Área de atuação')}
      </FormGrid>
      
      <ButtonGroup>
        <Button 
          variant="success" 
          onClick={handleSave}
          disabled={!validation.isValid || isLoading}
        >
          {isLoading ? '💾 Salvando...' : '💾 Salvar Dados'}
        </Button>
        
        <Button 
          variant="secondary" 
          onClick={handleClear}
          disabled={isLoading}
        >
          🗑️ Limpar Formulário
        </Button>
        
        <Button 
          variant="primary" 
          onClick={() => window.print()}
          disabled={isLoading}
        >
          🖨️ Imprimir
        </Button>
      </ButtonGroup>
    </FormContainer>
  );
};

export default FormProcessor;