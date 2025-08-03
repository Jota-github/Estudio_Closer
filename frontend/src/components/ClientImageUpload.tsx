import React from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, User, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ClientImageUploadProps {
  selectedImage: string | null;
  onImageUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onImageClear?: () => void;
  isLoading?: boolean;
}

export const ClientImageUpload: React.FC<ClientImageUploadProps> = ({
  selectedImage,
  onImageUpload,
  onImageClear,
  isLoading = false,
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Foto do Cliente *</CardTitle>
        <CardDescription>
          Adicione uma foto para identificação do cliente.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center space-y-4">
        {/* Preview da Imagem */}
        <div className="relative w-32 h-32 border-2 border-dashed border-border rounded-full flex items-center justify-center bg-muted overflow-hidden">
          {selectedImage ? (
            <>
              <img
                src={selectedImage}
                alt="Preview do cliente"
                className="w-full h-full object-cover"
              />
              {onImageClear && (
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="absolute -top-2 -right-2 h-6 w-6 p-0 rounded-full"
                  onClick={onImageClear}
                  disabled={isLoading}
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
            </>
          ) : (
            <User className="w-12 h-12 text-muted-foreground" />
          )}
        </div>

        {/* Input de Upload */}
        <div className="w-full">
          <Label htmlFor="foto" className="cursor-pointer">
            <div className="flex items-center justify-center w-full p-3 border border-border rounded-md hover:bg-muted transition-colors">
              <Upload className="w-4 h-4 mr-2" />
              {selectedImage ? "Alterar Foto" : "Adicionar Foto"}
            </div>
            <Input
              id="foto"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onImageUpload}
              disabled={isLoading}
            />
          </Label>
        </div>

        {/* Informações do Upload */}
        <div className="text-center">
          <p className="text-xs text-muted-foreground">
            Formatos aceitos: JPG, PNG, GIF
            <br />
            Tamanho máximo: 5MB
          </p>
          {selectedImage && (
            <p className="text-xs text-green-600 mt-1">
              ✓ Imagem carregada com sucesso
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}; 