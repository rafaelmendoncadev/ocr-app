import React, { useState } from 'react';
import styled from 'styled-components';
import { FormData, ExportToolsProps } from '../types';

const ExportContainer = styled.div`
  background-color: #ffffff;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 24px;
  margin-top: 24px;
`;

const ExportTitle = styled.h3`
  color: #495057;
  margin-bottom: 24px;
  font-size: 20px;
  font-weight: 600;
`;

const ExportGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
`;

const ExportCard = styled.div`
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: #007bff;
    box-shadow: 0 2px 8px rgba(0, 123, 255, 0.15);
  }
`;

const ExportIcon = styled.div`
  font-size: 48px;
  margin-bottom: 12px;
`;

const ExportCardTitle = styled.h4`
  color: #495057;
  margin-bottom: 8px;
  font-size: 16px;
  font-weight: 600;
`;

const ExportDescription = styled.p`
  color: #6c757d;
  font-size: 14px;
  margin-bottom: 16px;
  line-height: 1.4;
`;

const Button = styled.button<{ variant?: 'primary' | 'secondary' | 'success' | 'info' }>`
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 100%;
  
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
      case 'info':
        return `
          background-color: #17a2b8;
          color: white;
          &:hover { background-color: #138496; }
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

const ImportSection = styled.div`
  border-top: 1px solid #dee2e6;
  padding-top: 24px;
  margin-top: 24px;
`;

const ImportTitle = styled.h4`
  color: #495057;
  margin-bottom: 16px;
  font-size: 18px;
  font-weight: 600;
`;

const FileInput = styled.input`
  margin-bottom: 12px;
  padding: 8px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  width: 100%;
  font-size: 14px;
  
  &:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
  }
`;

const StatusMessage = styled.div<{ type: 'success' | 'error' | 'info' }>`
  padding: 12px;
  border-radius: 4px;
  margin-top: 16px;
  font-size: 14px;
  
  ${props => {
    switch (props.type) {
      case 'success':
        return `
          background-color: #d4edda;
          color: #155724;
          border: 1px solid #c3e6cb;
        `;
      case 'error':
        return `
          background-color: #f8d7da;
          color: #721c24;
          border: 1px solid #f5c6cb;
        `;
      case 'info':
        return `
          background-color: #d1ecf1;
          color: #0c5460;
          border: 1px solid #bee5eb;
        `;
    }
  }}
`;

const StatsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
`;

const StatCard = styled.div`
  background-color: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 16px;
  text-align: center;
`;

const StatNumber = styled.div`
  font-size: 24px;
  font-weight: 700;
  color: #007bff;
  margin-bottom: 4px;
`;

const StatLabel = styled.div`
  font-size: 12px;
  color: #6c757d;
  text-transform: uppercase;
  font-weight: 500;
`;

export const ExportTools: React.FC<ExportToolsProps> = ({
  data,
  onImport
}) => {
  const [status, setStatus] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const showStatus = (type: 'success' | 'error' | 'info', message: string) => {
    setStatus({ type, message });
    setTimeout(() => setStatus(null), 5000);
  };

  const exportToCSV = async () => {
    if (data.length === 0) {
      showStatus('error', 'Nenhum dado disponível para exportação.');
      return;
    }

    setIsExporting(true);
    
    try {
      // Cabeçalhos do CSV
      const headers = [
        'Nome', 'CPF', 'RG', 'E-mail', 'Telefone', 'CEP',
        'Endereço', 'Bairro', 'Cidade', 'Estado', 'Profissão', 'Data de Nascimento'
      ];
      
      // Converte os dados para CSV
      const csvContent = [
        headers.join(','),
        ...data.map((item: FormData) => [
          `"${item.nome}"`,
          `"${item.cpf}"`,
          `"${item.rg}"`,
          `"${item.email}"`,
          `"${item.telefone}"`,
          `"${item.cep}"`,
          `"${item.endereco}"`,
          `"${item.bairro}"`,
          `"${item.cidade}"`,
          `"${item.estado}"`,
          `"${item.profissao}"`,
          `"${item.dataNascimento}"`
        ].join(','))
      ].join('\n');
      
      // Cria e baixa o arquivo
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `dados_ocr_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      showStatus('success', `Arquivo CSV exportado com sucesso! ${data.length} registros exportados.`);
    } catch (error) {
      showStatus('error', 'Erro ao exportar arquivo CSV. Tente novamente.');
    } finally {
      setIsExporting(false);
    }
  };

  const exportToJSON = async () => {
    if (data.length === 0) {
      showStatus('error', 'Nenhum dado disponível para exportação.');
      return;
    }

    setIsExporting(true);
    
    try {
      const jsonData = {
        exportDate: new Date().toISOString(),
        totalRecords: data.length,
        data: data
      };
      
      const jsonContent = JSON.stringify(jsonData, null, 2);
      const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `dados_ocr_${new Date().toISOString().split('T')[0]}.json`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      showStatus('success', `Arquivo JSON exportado com sucesso! ${data.length} registros exportados.`);
    } catch (error) {
      showStatus('error', 'Erro ao exportar arquivo JSON. Tente novamente.');
    } finally {
      setIsExporting(false);
    }
  };

  const exportToPDF = async () => {
    if (data.length === 0) {
      showStatus('error', 'Nenhum dado disponível para exportação.');
      return;
    }

    setIsExporting(true);
    
    try {
      // Cria uma nova janela com os dados formatados para impressão
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        throw new Error('Popup bloqueado');
      }
      
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Relatório OCR - ${new Date().toLocaleDateString('pt-BR')}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #333; text-align: center; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; font-weight: bold; }
            tr:nth-child(even) { background-color: #f9f9f9; }
            .header { text-align: center; margin-bottom: 30px; }
            .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>📋 Relatório de Dados OCR</h1>
            <p>Gerado em: ${new Date().toLocaleString('pt-BR')}</p>
            <p>Total de registros: ${data.length}</p>
          </div>
          
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>CPF</th>
                <th>E-mail</th>
                <th>Telefone</th>
                <th>Cidade</th>
                <th>Profissão</th>
              </tr>
            </thead>
            <tbody>
              ${data.map((item: FormData) => `
                <tr>
                  <td>${item.nome}</td>
                  <td>${item.cpf}</td>
                  <td>${item.email}</td>
                  <td>${item.telefone}</td>
                  <td>${item.cidade}</td>
                  <td>${item.profissao}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          
          <div class="footer">
            <p>Relatório gerado automaticamente pelo Sistema OCR</p>
          </div>
        </body>
        </html>
      `;
      
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.focus();
      
      // Aguarda o carregamento e imprime
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
      
      showStatus('success', 'Relatório PDF gerado com sucesso!');
    } catch (error) {
      showStatus('error', 'Erro ao gerar relatório PDF. Verifique se popups estão habilitados.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportJSON = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const jsonData = JSON.parse(text);
      
      // Valida a estrutura do JSON
      if (!jsonData.data || !Array.isArray(jsonData.data)) {
        throw new Error('Formato de arquivo inválido');
      }
      
      onImport(jsonData.data);
      showStatus('success', `${jsonData.data.length} registros importados com sucesso!`);
    } catch (error) {
      showStatus('error', 'Erro ao importar arquivo. Verifique se o formato está correto.');
    }
    
    // Limpa o input
    event.target.value = '';
  };

  const getDataStats = () => {
    if (data.length === 0) return null;
    
    const completedFields = data.reduce((acc: number, item: FormData) => {
      return acc + Object.values(item).filter((value): value is string => typeof value === 'string' && value.trim() !== '').length;
    }, 0);
    
    const totalFields = data.length * Object.keys(data[0]).length;
    const completionRate = Math.round((completedFields / totalFields) * 100);
    
    return {
      total: data.length,
      completionRate,
      avgFieldsPerRecord: Math.round(completedFields / data.length)
    };
  };

  const stats = getDataStats();

  return (
    <ExportContainer>
      <ExportTitle>📤 Ferramentas de Exportação e Importação</ExportTitle>
      
      {stats && (
        <StatsContainer>
          <StatCard>
            <StatNumber>{stats.total}</StatNumber>
            <StatLabel>Total de Registros</StatLabel>
          </StatCard>
          <StatCard>
            <StatNumber>{stats.completionRate}%</StatNumber>
            <StatLabel>Taxa de Preenchimento</StatLabel>
          </StatCard>
          <StatCard>
            <StatNumber>{stats.avgFieldsPerRecord}</StatNumber>
            <StatLabel>Campos por Registro</StatLabel>
          </StatCard>
        </StatsContainer>
      )}
      
      <ExportGrid>
        <ExportCard>
          <ExportIcon>📊</ExportIcon>
          <ExportCardTitle>Exportar CSV</ExportCardTitle>
          <ExportDescription>
            Exporte todos os dados em formato CSV para análise em planilhas como Excel ou Google Sheets.
          </ExportDescription>
          <Button 
            variant="success" 
            onClick={exportToCSV}
            disabled={isExporting || data.length === 0}
          >
            {isExporting ? '⏳ Exportando...' : '📊 Baixar CSV'}
          </Button>
        </ExportCard>
        
        <ExportCard>
          <ExportIcon>📋</ExportIcon>
          <ExportCardTitle>Exportar JSON</ExportCardTitle>
          <ExportDescription>
            Exporte os dados em formato JSON para integração com outros sistemas ou backup completo.
          </ExportDescription>
          <Button 
            variant="info" 
            onClick={exportToJSON}
            disabled={isExporting || data.length === 0}
          >
            {isExporting ? '⏳ Exportando...' : '📋 Baixar JSON'}
          </Button>
        </ExportCard>
        
        <ExportCard>
          <ExportIcon>📄</ExportIcon>
          <ExportCardTitle>Gerar Relatório</ExportCardTitle>
          <ExportDescription>
            Gere um relatório em PDF formatado e pronto para impressão ou compartilhamento.
          </ExportDescription>
          <Button 
            variant="primary" 
            onClick={exportToPDF}
            disabled={isExporting || data.length === 0}
          >
            {isExporting ? '⏳ Gerando...' : '📄 Gerar PDF'}
          </Button>
        </ExportCard>
      </ExportGrid>
      
      <ImportSection>
        <ImportTitle>📥 Importar Dados</ImportTitle>
        <FileInput
          type="file"
          accept=".json"
          onChange={handleImportJSON}
          placeholder="Selecione um arquivo JSON para importar"
        />
        <Button variant="secondary" onClick={() => (document.querySelector('input[type="file"]') as HTMLInputElement)?.click()}>
          📁 Selecionar Arquivo JSON
        </Button>
      </ImportSection>
      
      {status && (
        <StatusMessage type={status.type}>
          {status.message}
        </StatusMessage>
      )}
    </ExportContainer>
  );
};

export default ExportTools;