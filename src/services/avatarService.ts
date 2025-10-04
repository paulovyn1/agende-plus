import { supabase } from '@/integrations/supabase/client';

// Configurações de segurança para upload de avatars
const AVATAR_CONFIG = {
  maxSizeBytes: 5 * 1024 * 1024, // 5MB
  allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  maxDimensions: { width: 1024, height: 1024 },
  quality: 0.8,
  bucketName: 'avatars'
};

export interface AvatarUploadResult {
  success: boolean;
  url?: string;
  error?: string;
}

export interface AvatarValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Valida se o arquivo é adequado para upload como avatar
 */
export function validateAvatarFile(file: File): AvatarValidationResult {
  // Verificar tipo de arquivo
  if (!AVATAR_CONFIG.allowedTypes.includes(file.type)) {
    return {
      isValid: false,
      error: 'Formato não suportado. Use JPEG, PNG ou WebP.'
    };
  }

  // Verificar tamanho do arquivo
  if (file.size > AVATAR_CONFIG.maxSizeBytes) {
    const maxSizeMB = AVATAR_CONFIG.maxSizeBytes / (1024 * 1024);
    return {
      isValid: false,
      error: `Arquivo muito grande. Tamanho máximo: ${maxSizeMB}MB.`
    };
  }

  // Verificar se é realmente uma imagem
  if (!file.type.startsWith('image/')) {
    return {
      isValid: false,
      error: 'Arquivo deve ser uma imagem válida.'
    };
  }

  return { isValid: true };
}

/**
 * Redimensiona uma imagem mantendo a proporção
 */
export function resizeImage(file: File, maxWidth: number, maxHeight: number, quality: number = 0.8): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      // Calcular novas dimensões mantendo proporção
      let { width, height } = img;
      
      if (width > height) {
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }
      }

      // Configurar canvas
      canvas.width = width;
      canvas.height = height;

      // Desenhar imagem redimensionada
      ctx?.drawImage(img, 0, 0, width, height);

      // Converter para blob
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Erro ao processar imagem'));
          }
        },
        file.type,
        quality
      );
    };

    img.onerror = () => reject(new Error('Erro ao carregar imagem'));
    img.src = URL.createObjectURL(file);
  });
}

/**
 * Gera um nome único para o arquivo de avatar
 */
function generateAvatarFileName(userId: string, originalName: string): string {
  const timestamp = Date.now();
  const extension = originalName.split('.').pop()?.toLowerCase() || 'jpg';
  return `${userId}/avatar_${timestamp}.${extension}`;
}

/**
 * Remove avatar anterior do usuário
 */
async function removeOldAvatar(userId: string): Promise<void> {
  try {
    // Listar arquivos do usuário
    const { data: files } = await supabase.storage
      .from(AVATAR_CONFIG.bucketName)
      .list(userId);

    if (files && files.length > 0) {
      // Remover todos os avatars antigos
      const filePaths = files.map(file => `${userId}/${file.name}`);
      await supabase.storage
        .from(AVATAR_CONFIG.bucketName)
        .remove(filePaths);
    }
  } catch (error) {
    console.warn('Erro ao remover avatar anterior:', error);
    // Não falhar o upload por causa disso
  }
}

/**
 * Faz upload do avatar para o Supabase Storage
 */
export async function uploadAvatar(file: File): Promise<AvatarUploadResult> {
  try {
    // Verificar se usuário está autenticado
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return {
        success: false,
        error: 'Usuário não autenticado'
      };
    }

    // Validar arquivo
    const validation = validateAvatarFile(file);
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.error
      };
    }

    // Redimensionar imagem se necessário
    let processedFile: Blob = file;
    try {
      processedFile = await resizeImage(
        file,
        AVATAR_CONFIG.maxDimensions.width,
        AVATAR_CONFIG.maxDimensions.height,
        AVATAR_CONFIG.quality
      );
    } catch (resizeError) {
      console.warn('Erro ao redimensionar imagem, usando original:', resizeError);
      processedFile = file;
    }

    // Remover avatar anterior
    await removeOldAvatar(user.id);

    // Gerar nome do arquivo
    const fileName = generateAvatarFileName(user.id, file.name);

    // Fazer upload
    const { data, error } = await supabase.storage
      .from(AVATAR_CONFIG.bucketName)
      .upload(fileName, processedFile, {
        cacheControl: '3600',
        upsert: true
      });

    if (error) {
      return {
        success: false,
        error: `Erro no upload: ${error.message}`
      };
    }

    // Obter URL pública
    const { data: { publicUrl } } = supabase.storage
      .from(AVATAR_CONFIG.bucketName)
      .getPublicUrl(fileName);

    return {
      success: true,
      url: publicUrl
    };

  } catch (error) {
    console.error('Erro no upload do avatar:', error);
    return {
      success: false,
      error: 'Erro interno no upload'
    };
  }
}

/**
 * Remove o avatar atual do usuário
 */
export async function removeAvatar(): Promise<AvatarUploadResult> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return {
        success: false,
        error: 'Usuário não autenticado'
      };
    }

    await removeOldAvatar(user.id);

    return {
      success: true
    };

  } catch (error) {
    console.error('Erro ao remover avatar:', error);
    return {
      success: false,
      error: 'Erro ao remover avatar'
    };
  }
}

/**
 * Obtém a URL do avatar atual do usuário
 */
export async function getCurrentAvatarUrl(): Promise<string | null> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    // Listar arquivos do usuário
    const { data: files } = await supabase.storage
      .from(AVATAR_CONFIG.bucketName)
      .list(user.id);

    if (!files || files.length === 0) return null;

    // Pegar o arquivo mais recente
    const latestFile = files.sort((a, b) => 
      new Date(b.updated_at || b.created_at).getTime() - 
      new Date(a.updated_at || a.created_at).getTime()
    )[0];

    const { data: { publicUrl } } = supabase.storage
      .from(AVATAR_CONFIG.bucketName)
      .getPublicUrl(`${user.id}/${latestFile.name}`);

    return publicUrl;

  } catch (error) {
    console.error('Erro ao obter URL do avatar:', error);
    return null;
  }
}