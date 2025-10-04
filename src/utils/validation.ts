// Utilitários de validação para melhorar segurança e qualidade do código

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

// Validação de email
export const validateEmail = (email: string): ValidationResult => {
  const errors: string[] = [];
  
  if (!email) {
    errors.push('E-mail é obrigatório');
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      errors.push('E-mail deve ter um formato válido');
    }
    if (email.length > 254) {
      errors.push('E-mail não pode ter mais de 254 caracteres');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Validação de telefone brasileiro
export const validatePhone = (phone: string): ValidationResult => {
  const errors: string[] = [];
  
  if (!phone) {
    errors.push('Telefone é obrigatório');
  } else {
    // Remove caracteres não numéricos
    const cleanPhone = phone.replace(/\D/g, '');
    
    if (cleanPhone.length < 10 || cleanPhone.length > 11) {
      errors.push('Telefone deve ter 10 ou 11 dígitos');
    }
    
    // Verifica se é um número válido (não pode começar com 0 ou 1)
    if (cleanPhone.length >= 2 && (cleanPhone[0] === '0' || cleanPhone[0] === '1')) {
      errors.push('Telefone deve começar com um DDD válido');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Validação de senha
export const validatePassword = (password: string): ValidationResult => {
  const errors: string[] = [];
  
  if (!password) {
    errors.push('Senha é obrigatória');
  } else {
    if (password.length < 8) {
      errors.push('Senha deve ter pelo menos 8 caracteres');
    }
    if (password.length > 128) {
      errors.push('Senha não pode ter mais de 128 caracteres');
    }
    if (!/[a-z]/.test(password)) {
      errors.push('Senha deve conter pelo menos uma letra minúscula');
    }
    if (!/[A-Z]/.test(password)) {
      errors.push('Senha deve conter pelo menos uma letra maiúscula');
    }
    if (!/\d/.test(password)) {
      errors.push('Senha deve conter pelo menos um número');
    }
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('Senha deve conter pelo menos um caractere especial');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Validação de confirmação de senha
export const validatePasswordConfirmation = (password: string, confirmation: string): ValidationResult => {
  const errors: string[] = [];
  
  if (!confirmation) {
    errors.push('Confirmação de senha é obrigatória');
  } else if (password !== confirmation) {
    errors.push('Senhas não coincidem');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Validação de nome
export const validateName = (name: string): ValidationResult => {
  const errors: string[] = [];
  
  if (!name) {
    errors.push('Nome é obrigatório');
  } else {
    if (name.trim().length < 2) {
      errors.push('Nome deve ter pelo menos 2 caracteres');
    }
    if (name.length > 100) {
      errors.push('Nome não pode ter mais de 100 caracteres');
    }
    // Verifica se contém apenas letras, espaços e alguns caracteres especiais
    if (!/^[a-zA-ZÀ-ÿ\s'-]+$/.test(name)) {
      errors.push('Nome deve conter apenas letras, espaços, hífens e apostrofes');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Validação de role de usuário
export const validateUserRole = (role: string): ValidationResult => {
  const errors: string[] = [];
  const validRoles = ['owner', 'admin', 'user', 'viewer'];
  
  if (!role) {
    errors.push('Função é obrigatória');
  } else if (!validRoles.includes(role)) {
    errors.push('Função deve ser uma das seguintes: ' + validRoles.join(', '));
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Sanitização de strings para prevenir XSS
export const sanitizeString = (input: string): string => {
  if (!input) return '';
  
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .trim();
};

// Validação de URL
export const validateUrl = (url: string): ValidationResult => {
  const errors: string[] = [];
  
  if (!url) {
    errors.push('URL é obrigatória');
  } else {
    try {
      new URL(url);
      // Verifica se é HTTP ou HTTPS
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        errors.push('URL deve começar com http:// ou https://');
      }
    } catch {
      errors.push('URL deve ter um formato válido');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Validação de dados do perfil
export const validateProfile = (profile: {
  name: string;
  email: string;
  phone?: string;
  clinicName?: string;
  bio?: string;
}): ValidationResult => {
  const errors: string[] = [];
  
  const nameValidation = validateName(profile.name);
  if (!nameValidation.isValid) {
    errors.push(...nameValidation.errors);
  }
  
  const emailValidation = validateEmail(profile.email);
  if (!emailValidation.isValid) {
    errors.push(...emailValidation.errors);
  }
  
  if (profile.phone) {
    const phoneValidation = validatePhone(profile.phone);
    if (!phoneValidation.isValid) {
      errors.push(...phoneValidation.errors);
    }
  }
  
  if (profile.clinicName && profile.clinicName.length > 100) {
    errors.push('Nome da clínica não pode ter mais de 100 caracteres');
  }
  
  if (profile.bio && profile.bio.length > 500) {
    errors.push('Biografia não pode ter mais de 500 caracteres');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Validação de dados de convite de equipe
export const validateTeamInvite = (invite: {
  name: string;
  email: string;
  role: string;
}): ValidationResult => {
  const errors: string[] = [];
  
  const nameValidation = validateName(invite.name);
  if (!nameValidation.isValid) {
    errors.push(...nameValidation.errors);
  }
  
  const emailValidation = validateEmail(invite.email);
  if (!emailValidation.isValid) {
    errors.push(...emailValidation.errors);
  }
  
  const roleValidation = validateUserRole(invite.role);
  if (!roleValidation.isValid) {
    errors.push(...roleValidation.errors);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};