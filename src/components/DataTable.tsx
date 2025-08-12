import React, { useState, useMemo } from 'react';
import styled from 'styled-components';
import { FormData, DataTableProps } from '../types';

const TableContainer = styled.div`
  background-color: #ffffff;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 24px;
  margin-top: 24px;
  overflow-x: auto;
`;

const TableTitle = styled.h3`
  color: #495057;
  margin-bottom: 24px;
  font-size: 20px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const SearchContainer = styled.div`
  margin-bottom: 16px;
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
`;

const SearchInput = styled.input`
  padding: 8px 12px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 14px;
  min-width: 200px;
  
  &:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
  }
`;

const FilterSelect = styled.select`
  padding: 8px 12px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 14px;
  background-color: white;
  
  &:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
`;

const TableHeader = styled.th`
  background-color: #f8f9fa;
  padding: 12px 8px;
  text-align: left;
  font-weight: 600;
  color: #495057;
  border-bottom: 2px solid #dee2e6;
  cursor: pointer;
  user-select: none;
  position: relative;
  
  &:hover {
    background-color: #e9ecef;
  }
  
  &::after {
    content: '↕️';
    position: absolute;
    right: 4px;
    opacity: 0.5;
  }
`;

const TableRow = styled.tr`
  &:nth-child(even) {
    background-color: #f8f9fa;
  }
  
  &:hover {
    background-color: #e9ecef;
  }
`;

const TableCell = styled.td`
  padding: 12px 8px;
  border-bottom: 1px solid #dee2e6;
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const ActionButton = styled.button<{ variant?: 'edit' | 'delete' | 'view' }>`
  padding: 4px 8px;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  margin-right: 4px;
  transition: all 0.3s ease;
  
  ${props => {
    switch (props.variant) {
      case 'edit':
        return `
          background-color: #ffc107;
          color: #000;
          &:hover { background-color: #e0a800; }
        `;
      case 'delete':
        return `
          background-color: #dc3545;
          color: white;
          &:hover { background-color: #c82333; }
        `;
      case 'view':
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
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #6c757d;
  font-size: 16px;
`;

const Pagination = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 16px;
  flex-wrap: wrap;
  gap: 12px;
`;

const PaginationInfo = styled.div`
  color: #6c757d;
  font-size: 14px;
`;

const PaginationControls = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const PaginationButton = styled.button.withConfig({
  shouldForwardProp: (prop) => prop !== 'active',
})<{ active?: boolean }>`
  padding: 6px 12px;
  border: 1px solid #dee2e6;
  background-color: ${props => props.active ? '#007bff' : '#ffffff'};
  color: ${props => props.active ? '#ffffff' : '#495057'};
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  
  &:hover {
    background-color: ${props => props.active ? '#0056b3' : '#f8f9fa'};
  }
  
  &:disabled {
    background-color: #f8f9fa;
    color: #6c757d;
    cursor: not-allowed;
  }
`;

type SortField = keyof FormData | 'createdAt';
type SortDirection = 'asc' | 'desc';

interface ExtendedFormData extends FormData {
  id: string;
  createdAt: Date;
}

export const DataTable: React.FC<DataTableProps> = ({
  data,
  onEdit,
  onDelete,
  onView
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterField, setFilterField] = useState<keyof FormData | 'all'>('all');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Converte os dados para incluir ID e data de criação
  const extendedData: ExtendedFormData[] = useMemo(() => {
    return data.map((item: FormData, index: number) => ({
      ...item,
      id: `record-${index + 1}`,
      createdAt: new Date() // Em uma aplicação real, isso viria do backend
    }));
  }, [data]);

  // Filtragem e busca
  const filteredData = useMemo(() => {
    return extendedData.filter(item => {
      const searchMatch = searchTerm === '' || 
        Object.values(item).some(value => 
          value.toString().toLowerCase().includes(searchTerm.toLowerCase())
        );
      
      const filterMatch = filterField === 'all' ||
        String(item[filterField] || '').toLowerCase().includes(searchTerm.toLowerCase());
      
      return searchMatch && (filterField === 'all' || filterMatch);
    });
  }, [extendedData, searchTerm, filterField]);

  // Ordenação
  const sortedData = useMemo(() => {
    return [...filteredData].sort((a, b) => {
      const aValue = a[sortField];
      const bValue = b[sortField];
      
      if ((aValue || '') < (bValue || '')) return sortDirection === 'asc' ? -1 : 1;
      if ((aValue || '') > (bValue || '')) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortField, sortDirection]);

  // Paginação
  const totalPages = Math.ceil(sortedData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = sortedData.slice(startIndex, startIndex + itemsPerPage);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const formatDate = (date: string | Date) => {
    const dateObj = date instanceof Date ? date : new Date(date);
    return dateObj.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const truncateText = (text: string, maxLength: number = 20) => {
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };

  if (data.length === 0) {
    return (
      <TableContainer>
        <TableTitle>📊 Registros Salvos</TableTitle>
        <EmptyState>
          📝 Nenhum registro encontrado.<br />
          Processe um documento para começar!
        </EmptyState>
      </TableContainer>
    );
  }

  return (
    <TableContainer>
      <TableTitle>
        📊 Registros Salvos
        <span style={{ fontSize: '14px', fontWeight: 'normal', color: '#6c757d' }}>
          {filteredData.length} de {data.length} registros
        </span>
      </TableTitle>
      
      <SearchContainer>
        <SearchInput
          type="text"
          placeholder="🔍 Buscar em todos os campos..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
        />
        
        <FilterSelect
          value={filterField}
          onChange={(e) => {
            setFilterField(e.target.value as keyof FormData | 'all');
            setCurrentPage(1);
          }}
        >
          <option value="all">Todos os campos</option>
          <option value="nome">Nome</option>
          <option value="cpf">CPF</option>
          <option value="email">E-mail</option>
          <option value="telefone">Telefone</option>
          <option value="cidade">Cidade</option>
          <option value="profissao">Profissão</option>
        </FilterSelect>
      </SearchContainer>
      
      <Table>
        <thead>
          <tr>
            <TableHeader onClick={() => handleSort('nome')}>Nome</TableHeader>
            <TableHeader onClick={() => handleSort('cpf')}>CPF</TableHeader>
            <TableHeader onClick={() => handleSort('email')}>E-mail</TableHeader>
            <TableHeader onClick={() => handleSort('telefone')}>Telefone</TableHeader>
            <TableHeader onClick={() => handleSort('cidade')}>Cidade</TableHeader>
            <TableHeader onClick={() => handleSort('profissao')}>Profissão</TableHeader>
            <TableHeader onClick={() => handleSort('createdAt')}>Data</TableHeader>
            <TableHeader>Ações</TableHeader>
          </tr>
        </thead>
        <tbody>
          {paginatedData.map((item, index) => (
            <TableRow key={item.id}>
              <TableCell title={item.nome}>{truncateText(item.nome)}</TableCell>
              <TableCell title={item.cpf}>{item.cpf}</TableCell>
              <TableCell title={item.email}>{truncateText(item.email)}</TableCell>
              <TableCell title={item.telefone}>{item.telefone}</TableCell>
              <TableCell title={item.cidade}>{truncateText(item.cidade)}</TableCell>
              <TableCell title={item.profissao}>{truncateText(item.profissao)}</TableCell>
              <TableCell>{formatDate(item.createdAt)}</TableCell>
              <TableCell>
                <ActionButton 
                  variant="view" 
                  onClick={() => onView?.(startIndex + index)}
                  title="Visualizar"
                >
                  👁️
                </ActionButton>
                <ActionButton 
                  variant="edit" 
                  onClick={() => onEdit?.({ ...item, createdAt: item.createdAt instanceof Date ? item.createdAt : new Date(item.createdAt) } as FormData)}
                  title="Editar"
                >
                  ✏️
                </ActionButton>
                <ActionButton 
                  variant="delete" 
                  onClick={() => {
                    if (window.confirm('Tem certeza que deseja excluir este registro?')) {
                      onDelete?.(item.id || '');
                    }
                  }}
                  title="Excluir"
                >
                  🗑️
                </ActionButton>
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>
      
      {totalPages > 1 && (
        <Pagination>
          <PaginationInfo>
            Mostrando {startIndex + 1} a {Math.min(startIndex + itemsPerPage, filteredData.length)} de {filteredData.length} registros
          </PaginationInfo>
          
          <PaginationControls>
            <PaginationButton
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
            >
              ⏮️
            </PaginationButton>
            
            <PaginationButton
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              ⏪
            </PaginationButton>
            
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const page = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
              return (
                <PaginationButton
                  key={page}
                  active={page === currentPage}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </PaginationButton>
              );
            })}
            
            <PaginationButton
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              ⏩
            </PaginationButton>
            
            <PaginationButton
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
            >
              ⏭️
            </PaginationButton>
          </PaginationControls>
        </Pagination>
      )}
    </TableContainer>
  );
};

export default DataTable;