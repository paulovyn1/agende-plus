import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Camera, Upload, X, User, Loader2 } from 'lucide-react';
import { uploadAvatar, removeAvatar, validateAvatarFile, type AvatarUploadResult } from '@/services/avatarService';
import { toast } from 'sonner';

interface AvatarUploadProps {
  currentAvatarUrl?: string | null;
  onAvatarChange?: (url: string | null) => void;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'w-16 h-16',
  md: 'w-24 h-24',
  lg: 'w-32 h-32'
};

const iconSizes = {
  sm: 16,
  md: 20,
  lg: 24
};

export function AvatarUpload({ 
  currentAvatarUrl, 
  onAvatarChange, 
  size = 'lg',
  className = '' 
}: AvatarUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentAvatarUrl || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Atualizar previewUrl quando currentAvatarUrl mudar
  useEffect(() => {
    setPreviewUrl(currentAvatarUrl || null);
  }, [currentAvatarUrl]);

  const handleFileSelect = useCallback(async (file: File) => {
    // Validar arquivo antes do upload
    const validation = validateAvatarFile(file);
    if (!validation.isValid) {
      toast.error(validation.error);
      return;
    }

    // Mostrar preview imediato
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setIsUploading(true);

    try {
      const result: AvatarUploadResult = await uploadAvatar(file);
      
      if (result.success && result.url) {
        setPreviewUrl(result.url);
        onAvatarChange?.(result.url);
        toast.success('Avatar atualizado com sucesso!');
      } else {
        // Reverter preview em caso de erro
        setPreviewUrl(currentAvatarUrl || null);
        toast.error(result.error || 'Erro ao fazer upload do avatar');
      }
    } catch (error) {
      setPreviewUrl(currentAvatarUrl || null);
      toast.error('Erro inesperado no upload');
      console.error('Erro no upload:', error);
    } finally {
      setIsUploading(false);
      // Limpar object URL para evitar memory leak
      URL.revokeObjectURL(objectUrl);
    }
  }, [currentAvatarUrl, onAvatarChange]);

  const handleFileInputChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
    // Limpar input para permitir selecionar o mesmo arquivo novamente
    event.target.value = '';
  }, [handleFileSelect]);

  const handleDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(false);

    const files = Array.from(event.dataTransfer.files);
    const imageFile = files.find(file => file.type.startsWith('image/'));
    
    if (imageFile) {
      handleFileSelect(imageFile);
    } else {
      toast.error('Por favor, selecione um arquivo de imagem');
    }
  }, [handleFileSelect]);

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleRemoveAvatar = useCallback(async () => {
    setIsUploading(true);
    
    try {
      const result = await removeAvatar();
      
      if (result.success) {
        setPreviewUrl(null);
        onAvatarChange?.(null);
        toast.success('Avatar removido com sucesso!');
      } else {
        toast.error(result.error || 'Erro ao remover avatar');
      }
    } catch (error) {
      toast.error('Erro inesperado ao remover avatar');
      console.error('Erro ao remover avatar:', error);
    } finally {
      setIsUploading(false);
    }
  }, [onAvatarChange]);

  const openFileDialog = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  return (
    <div className={`flex flex-col items-center space-y-4 ${className}`}>
      {/* Avatar Container */}
      <div
        className={`
          relative ${sizeClasses[size]} rounded-full overflow-hidden
          border-2 border-dashed border-gray-300 hover:border-blue-400
          transition-all duration-200 cursor-pointer group
          ${isDragOver ? 'border-blue-500 bg-blue-50' : ''}
          ${isUploading ? 'opacity-75' : ''}
        `}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={openFileDialog}
      >
        {/* Loading Overlay */}
        {isUploading && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-10">
            <Loader2 className="animate-spin text-white" size={iconSizes[size]} />
          </div>
        )}

        {/* Avatar Image ou Placeholder */}
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Avatar"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gray-100 flex items-center justify-center">
            <User className="text-gray-400" size={iconSizes[size]} />
          </div>
        )}

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center">
          <Camera className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" size={iconSizes[size]} />
        </div>

        {/* Remove Button */}
        {previewUrl && !isUploading && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleRemoveAvatar();
            }}
            className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 transition-colors duration-200 shadow-lg"
            title="Remover avatar"
          >
            <X size={12} />
          </button>
        )}
      </div>

      {/* Upload Instructions */}
      <div className="text-center">
        <button
          onClick={openFileDialog}
          disabled={isUploading}
          className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors duration-200 text-sm font-medium"
        >
          <Upload size={16} />
          <span>{isUploading ? 'Enviando...' : 'Escolher Foto'}</span>
        </button>
        
        <p className="text-xs text-gray-500 mt-2 max-w-xs">
          Arraste uma imagem ou clique para selecionar
          <br />
          Formatos: JPEG, PNG, WebP (máx. 5MB)
        </p>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        onChange={handleFileInputChange}
        className="hidden"
      />
    </div>
  );
}