/**
 * Redimensiona uma imagem mantendo a proporção
 * @param file - Arquivo de imagem
 * @param maxWidth - Largura máxima (padrão: 400px)
 * @param maxHeight - Altura máxima (padrão: 400px)
 * @param quality - Qualidade da compressão (padrão: 0.8)
 * @returns Promise com a imagem redimensionada em base64
 */
export const resizeImage = (
  file: File, 
  maxWidth: number = 400, 
  maxHeight: number = 400, 
  quality: number = 0.8
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      try {
        // Calcular dimensões mantendo proporção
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
        
        canvas.width = width;
        canvas.height = height;
        
        // Desenhar imagem redimensionada
        ctx?.drawImage(img, 0, 0, width, height);
        
        // Converter para base64 com qualidade reduzida
        const resizedBase64 = canvas.toDataURL('image/jpeg', quality);
        resolve(resizedBase64);
      } catch (error) {
        reject(error);
      }
    };
    
    img.onerror = () => {
      reject(new Error('Erro ao carregar a imagem'));
    };
    
    img.src = URL.createObjectURL(file);
  });
};

/**
 * Valida um arquivo de imagem
 * @param file - Arquivo a ser validado
 * @param maxSizeInMB - Tamanho máximo em MB (padrão: 5MB)
 * @returns Objeto com resultado da validação
 */
export const validateImageFile = (
  file: File, 
  maxSizeInMB: number = 5
): { isValid: boolean; error?: string } => {
  // Validar tamanho do arquivo
  if (file.size > maxSizeInMB * 1024 * 1024) {
    return {
      isValid: false,
      error: `Arquivo muito grande. Tamanho máximo: ${maxSizeInMB}MB`
    };
  }

  // Validar tipo do arquivo
  if (!file.type.startsWith("image/")) {
    return {
      isValid: false,
      error: "Por favor, selecione apenas arquivos de imagem"
    };
  }

  return { isValid: true };
};

/**
 * Processa upload de imagem com validação e redimensionamento
 * @param file - Arquivo de imagem
 * @param options - Opções de processamento
 * @returns Promise com a imagem processada ou erro
 */
export const processImageUpload = async (
  file: File,
  options: {
    maxWidth?: number;
    maxHeight?: number;
    quality?: number;
    maxSizeInMB?: number;
  } = {}
): Promise<{ success: boolean; data?: string; error?: string }> => {
  try {
    // Validar arquivo
    const validation = validateImageFile(file, options.maxSizeInMB);
    if (!validation.isValid) {
      return { success: false, error: validation.error };
    }

    // Redimensionar imagem
    const resizedImage = await resizeImage(
      file,
      options.maxWidth,
      options.maxHeight,
      options.quality
    );

    return { success: true, data: resizedImage };
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Erro ao processar a imagem'
    };
  }
}; 