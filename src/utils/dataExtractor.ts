import { FormData } from '../types';

// Regex patterns melhoradas para extração de dados
const PATTERNS = {
  // Nome: busca por padrões comuns em documentos
  name: [
    /(?:nome[:\s]*|name[:\s]*|titular[:\s]*)([A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][a-záàâãéêíóôõúç]+(?:\s+[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][a-záàâãéêíóôõúç]+)*)/gi,
    /^([A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][a-záàâãéêíóôõúç]+(?:\s+[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][a-záàâãéêíóôõúç]+){1,4})$/gm
  ],
  
  // CPF: formatos com e sem pontuação
  cpf: [
    /(?:cpf[:\s]*|cadastro[:\s]*)?([0-9]{3}\.?[0-9]{3}\.?[0-9]{3}[-\.]?[0-9]{2})/gi
  ],
  
  // RG: diversos formatos
  rg: [
    /(?:rg[:\s]*|identidade[:\s]*)?([0-9]{1,2}\.?[0-9]{3}\.?[0-9]{3}[-\.]?[0-9xX]?)/gi,
    /(?:rg[:\s]*|identidade[:\s]*)?([0-9]{7,9}[-\.]?[0-9xX]?)/gi
  ],
  
  // Email: padrão RFC compliant
  email: [
    /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi
  ],
  
  // Telefone: diversos formatos brasileiros
  phone: [
    /(?:tel[:\s]*|telefone[:\s]*|celular[:\s]*|fone[:\s]*)?\(?([0-9]{2})\)?[\s-]?([0-9]{4,5})[\s-]?([0-9]{4})/gi,
    /(?:tel[:\s]*|telefone[:\s]*|celular[:\s]*|fone[:\s]*)?([0-9]{10,11})/gi
  ],
  
  // CEP: formato brasileiro
  cep: [
    /(?:cep[:\s]*)?([0-9]{5}[-\.]?[0-9]{3})/gi
  ],
  
  // Endereço: padrões comuns
  address: [
    /(?:endereço[:\s]*|rua[:\s]*|av[:\s]*|avenida[:\s]*|r\.[:\s]*|av\.[:\s]*)([^\n\r]{10,100})/gi,
    /(?:logradouro[:\s]*)([^\n\r]{10,100})/gi
  ],
  
  // Bairro
  neighborhood: [
    /(?:bairro[:\s]*|distrito[:\s]*)([A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][a-záàâãéêíóôõúç\s]+)/gi
  ],
  
  // Cidade
  city: [
    /(?:cidade[:\s]*|município[:\s]*)([A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][a-záàâãéêíóôõúç\s]+)/gi,
    /([A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][a-záàâãéêíóôõúç\s]+)\s*[-\/]\s*[A-Z]{2}/gi
  ],
  
  // Estado: siglas e nomes
  state: [
    /(?:estado[:\s]*|uf[:\s]*)?\b(AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)\b/gi,
    /(?:estado[:\s]*)([A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][a-záàâãéêíóôõúç\s]+)/gi
  ],
  
  // Profissão
  profession: [
    /(?:profissão[:\s]*|ocupação[:\s]*|cargo[:\s]*)([A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][a-záàâãéêíóôõúç\s]+)/gi
  ],
  
  // Data de nascimento: diversos formatos
  birthDate: [
    /(?:nascimento[:\s]*|nasc[:\s]*|data[:\s]*nasc[:\s]*)?([0-9]{1,2}[\/\-\.]?[0-9]{1,2}[\/\-\.]?[0-9]{2,4})/gi,
    /(?:nascimento[:\s]*|nasc[:\s]*)?([0-9]{1,2}\s+de\s+[a-záàâãéêíóôõúç]+\s+de\s+[0-9]{4})/gi
  ]
};

/**
 * Extrai dados estruturados do texto OCR
 */
export function extractDataFromText(text: string): Partial<FormData> {
  const extractedData: Partial<FormData> = {};
  
  // Limpa o texto removendo caracteres especiais desnecessários
  const cleanText = text.replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
  
  // Extrai cada campo usando os padrões definidos
  Object.entries(PATTERNS).forEach(([field, patterns]) => {
    for (const pattern of patterns) {
      const matches = cleanText.match(pattern);
      if (matches && matches.length > 0) {
        let value = matches[0];
        
        // Remove prefixos comuns
        value = value.replace(/^(nome|cpf|rg|tel|telefone|celular|fone|cep|endereço|rua|av|avenida|bairro|cidade|estado|uf|profissão|ocupação|cargo|nascimento|nasc|data\s*nasc)[:\s]*/gi, '');
        
        // Aplica formatação específica por campo
        switch (field) {
          case 'name':
            (extractedData as any).nome = formatName(value);
            break;
          case 'cpf':
            extractedData.cpf = formatCPF(value);
            break;
          case 'rg':
            extractedData.rg = formatRG(value);
            break;
          case 'email':
            extractedData.email = value.toLowerCase().trim();
            break;
          case 'phone':
            (extractedData as any).telefone = formatPhone(value);
            break;
          case 'cep':
            extractedData.cep = formatCEP(value);
            break;
          case 'address':
            (extractedData as any).endereco = value.trim();
            break;
          case 'neighborhood':
            (extractedData as any).bairro = value.trim();
            break;
          case 'city':
            (extractedData as any).cidade = value.trim();
            break;
          case 'state':
            (extractedData as any).estado = value.trim();
            break;
          case 'profession':
            (extractedData as any).profissao = value.trim();
            break;
          case 'birthDate':
            (extractedData as any).dataNascimento = formatDate(value);
            break;
          default:
            (extractedData as any)[field] = value.trim();
        }
        break; // Para no primeiro match válido
      }
    }
  });
  
  return extractedData;
}

/**
 * Formata nome próprio
 */
function formatName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, l => l.toUpperCase())
    .replace(/\s+/g, ' ');
}

/**
 * Formata CPF
 */
function formatCPF(cpf: string): string {
  const numbers = cpf.replace(/\D/g, '');
  if (numbers.length === 11) {
    return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }
  return cpf;
}

/**
 * Formata RG
 */
function formatRG(rg: string): string {
  const cleaned = rg.replace(/[^0-9xX]/g, '');
  if (cleaned.length >= 7 && cleaned.length <= 9) {
    if (cleaned.length === 9) {
      return cleaned.replace(/(\d{2})(\d{3})(\d{3})(\d{1})/, '$1.$2.$3-$4');
    }
    return cleaned;
  }
  return rg;
}

/**
 * Formata telefone
 */
function formatPhone(phone: string): string {
  const numbers = phone.replace(/\D/g, '');
  if (numbers.length === 11) {
    return numbers.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  } else if (numbers.length === 10) {
    return numbers.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  }
  return phone;
}

/**
 * Formata CEP
 */
function formatCEP(cep: string): string {
  const numbers = cep.replace(/\D/g, '');
  if (numbers.length === 8) {
    return numbers.replace(/(\d{5})(\d{3})/, '$1-$2');
  }
  return cep;
}

/**
 * Formata data
 */
function formatDate(date: string): string {
  // Tenta diferentes formatos de data
  const datePatterns = [
    /^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})$/,
    /^(\d{1,2})\s+de\s+([a-záàâãéêíóôõúç]+)\s+de\s+(\d{4})$/i
  ];
  
  for (const pattern of datePatterns) {
    const match = date.match(pattern);
    if (match) {
      if (pattern === datePatterns[0]) {
        // Formato numérico
        let [, day, month, year] = match;
        if (year.length === 2) {
          year = parseInt(year) > 30 ? `19${year}` : `20${year}`;
        }
        return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
      } else {
        // Formato por extenso
        const months: { [key: string]: string } = {
          'janeiro': '01', 'fevereiro': '02', 'março': '03', 'abril': '04',
          'maio': '05', 'junho': '06', 'julho': '07', 'agosto': '08',
          'setembro': '09', 'outubro': '10', 'novembro': '11', 'dezembro': '12'
        };
        const [, day, monthName, year] = match;
        const month = months[monthName.toLowerCase()];
        if (month) {
          return `${day.padStart(2, '0')}/${month}/${year}`;
        }
      }
    }
  }
  
  return date;
}