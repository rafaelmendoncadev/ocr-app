import { FormData, ValidationError, ValidationResult } from '../types';

/**
 * Valida CPF usando algoritmo oficial
 */
export function validateCPF(cpf: string): boolean {
  if (!cpf) return false;
  
  // Remove formatação
  const numbers = cpf.replace(/\D/g, '');
  
  // Verifica se tem 11 dígitos
  if (numbers.length !== 11) return false;
  
  // Verifica se todos os dígitos são iguais
  if (/^(\d)\1{10}$/.test(numbers)) return false;
  
  // Valida primeiro dígito verificador
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(numbers[i]) * (10 - i);
  }
  let remainder = sum % 11;
  let digit1 = remainder < 2 ? 0 : 11 - remainder;
  
  if (parseInt(numbers[9]) !== digit1) return false;
  
  // Valida segundo dígito verificador
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(numbers[i]) * (11 - i);
  }
  remainder = sum % 11;
  let digit2 = remainder < 2 ? 0 : 11 - remainder;
  
  return parseInt(numbers[10]) === digit2;
}

/**
 * Valida email usando regex RFC compliant
 */
export function validateEmail(email: string): boolean {
  if (!email) return false;
  
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  return emailRegex.test(email);
}

/**
 * Valida telefone brasileiro
 */
export function validatePhone(phone: string): boolean {
  if (!phone) return false;
  
  const numbers = phone.replace(/\D/g, '');
  
  // Telefone fixo: 10 dígitos (XX) XXXX-XXXX
  // Celular: 11 dígitos (XX) 9XXXX-XXXX
  return numbers.length === 10 || numbers.length === 11;
}

/**
 * Valida CEP brasileiro
 */
export function validateCEP(cep: string): boolean {
  if (!cep) return false;
  
  const numbers = cep.replace(/\D/g, '');
  return numbers.length === 8 && /^[0-9]{8}$/.test(numbers);
}

/**
 * Valida RG
 */
export function validateRG(rg: string): boolean {
  if (!rg) return false;
  
  const cleaned = rg.replace(/[^0-9xX]/g, '');
  return cleaned.length >= 7 && cleaned.length <= 9;
}

/**
 * Valida data no formato DD/MM/AAAA
 */
export function validateDate(date: string): boolean {
  if (!date) return false;
  
  const dateRegex = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
  const match = date.match(dateRegex);
  
  if (!match) return false;
  
  const [, day, month, year] = match;
  const dayNum = parseInt(day);
  const monthNum = parseInt(month);
  const yearNum = parseInt(year);
  
  // Verifica ranges básicos
  if (dayNum < 1 || dayNum > 31) return false;
  if (monthNum < 1 || monthNum > 12) return false;
  if (yearNum < 1900 || yearNum > new Date().getFullYear()) return false;
  
  // Verifica se a data é válida
  const dateObj = new Date(yearNum, monthNum - 1, dayNum);
  return dateObj.getDate() === dayNum && 
         dateObj.getMonth() === monthNum - 1 && 
         dateObj.getFullYear() === yearNum;
}

/**
 * Valida nome (mínimo 2 palavras, apenas letras e espaços)
 */
export function validateName(name: string): boolean {
  if (!name) return false;
  
  const nameRegex = /^[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][a-záàâãéêíóôõúç]+(?:\s+[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][a-záàâãéêíóôõúç]+)+$/;
  return nameRegex.test(name.trim()) && name.trim().split(' ').length >= 2;
}

/**
 * Valida se o campo não está vazio
 */
export function validateRequired(value: string): boolean {
  return value !== undefined && value !== null && value.trim().length > 0;
}

/**
 * Valida comprimento mínimo
 */
export function validateMinLength(value: string, minLength: number): boolean {
  return Boolean(value && value.trim().length >= minLength);
}

/**
 * Valida comprimento máximo
 */
export function validateMaxLength(value: string, maxLength: number): boolean {
  return !value || value.trim().length <= maxLength;
}

/**
 * Valida formulário completo
 */
export function validateForm(data: FormData): ValidationResult {
  const errors: ValidationError[] = [];

  // Nome é obrigatório
  if (!validateRequired(data.nome)) {
    errors.push({ field: 'nome', message: 'Nome é obrigatório' });
  } else if (!validateMinLength(data.nome, 2)) {
    errors.push({ field: 'nome', message: 'Nome deve ter pelo menos 2 caracteres' });
  }

  // CPF deve ser válido se fornecido
  if (data.cpf && !validateCPF(data.cpf)) {
    errors.push({ field: 'cpf', message: 'CPF inválido' });
  }

  // RG deve ser válido se fornecido
  if (data.rg && !validateRG(data.rg)) {
    errors.push({ field: 'rg', message: 'RG inválido' });
  }

  // Email deve ser válido se fornecido
  if (data.email && !validateEmail(data.email)) {
    errors.push({ field: 'email', message: 'Email inválido' });
  }

  // Telefone deve ser válido se fornecido
  if (data.telefone && !validatePhone(data.telefone)) {
    errors.push({ field: 'telefone', message: 'Telefone inválido' });
  }

  // CEP deve ser válido se fornecido
  if (data.cep && !validateCEP(data.cep)) {
    errors.push({ field: 'cep', message: 'CEP inválido' });
  }

  // Data de nascimento deve ser válida se fornecida
  if (data.dataNascimento && !validateDate(data.dataNascimento)) {
    errors.push({ field: 'dataNascimento', message: 'Data de nascimento inválida' });
  }

  // Observações não podem ser muito longas
  if (data.observacoes && data.observacoes.length > 500) {
    errors.push({ field: 'observacoes', message: 'Observações devem ter no máximo 500 caracteres' });
  }

  const errorMap: Partial<Record<keyof FormData, string>> = {};
  errors.forEach(error => {
    errorMap[error.field as keyof FormData] = error.message;
  });

  return {
    isValid: errors.length === 0,
    errors: errorMap
  };
}

/**
 * Valida campo individual
 */
export function validateField(fieldName: keyof FormData, value: string): ValidationError | null {
  switch (fieldName) {
    case 'nome':
      if (!validateRequired(value)) {
        return { field: fieldName, message: 'Nome é obrigatório' };
      }
      if (!validateMinLength(value, 2)) {
        return { field: fieldName, message: 'Nome deve ter pelo menos 2 caracteres' };
      }
      if (!validateMaxLength(value, 100)) {
        return { field: fieldName, message: 'Nome deve ter no máximo 100 caracteres' };
      }
      break;
      
    case 'cpf':
      if (value && !validateCPF(value)) {
        return { field: fieldName, message: 'CPF inválido' };
      }
      break;
      
    case 'email':
      if (value && !validateEmail(value)) {
        return { field: fieldName, message: 'E-mail inválido' };
      }
      break;
      
    case 'telefone':
      if (value && !validatePhone(value)) {
        return { field: fieldName, message: 'Telefone inválido' };
      }
      break;
      
    case 'cep':
      if (value && !validateCEP(value)) {
        return { field: fieldName, message: 'CEP inválido' };
      }
      break;
      
    case 'dataNascimento':
      if (value && !validateDate(value)) {
        return { field: fieldName, message: 'Data de nascimento inválida' };
      }
      break;
      
    default:
      break;
  }
  
  return null;
}