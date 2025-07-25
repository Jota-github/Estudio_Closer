import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Button } from '../../../src/components/ui/button';
import { Input } from '../../../src/components/ui/input';
import { Label } from '../../../src/components/ui/label';
import { ApiService } from '../../../src/services/api';
import { ScrollHeader } from '../../../src/components/scroll-header';
import { PageFooter } from '../../../src/components/PageFooter';
import { User, Upload } from 'lucide-react';

const EditarClientePage: React.FC = () => {
  const router = useRouter();
  const { id } = router.query;

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [instagram, setInstagram] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const resizeImage = (file: File, maxWidth: number = 400, maxHeight: number = 400, quality: number = 0.8): Promise<string> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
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
      };
      
      img.src = URL.createObjectURL(file);
    });
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validar tamanho do arquivo (5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("Arquivo muito grande. Tamanho máximo: 5MB");
        return;
      }

      // Validar tipo do arquivo
      if (!file.type.startsWith("image/")) {
        alert("Por favor, selecione apenas arquivos de imagem");
        return;
      }

      // Redimensionar imagem antes de salvar
      resizeImage(file).then((resizedImage) => {
        setSelectedImage(resizedImage);
      }).catch(() => {
        alert("Erro ao processar a imagem");
      });
    }
  };

  useEffect(() => {
    if (id) {
      const fetchClient = async () => {
        try {
          const client = await ApiService.getClientById(id as string);
          if (client) {
            setFirstName(client.firstName);
            setLastName(client.lastName);
            setEmail(client.email);
            setPhone(client.phone);
            setInstagram(client.instagram || '');
            setStreet(client.street || '');
            setCity(client.city || '');
            setState(client.state || '');
            setZipCode(client.zipCode || '');
            setSelectedImage(client.photoUrl || null);
          }
        } catch (error) {
          console.error('Erro ao buscar cliente:', error);
          alert('Cliente não encontrado.');
          router.push('/clientes');
        }
      };
      fetchClient();
    }
  }, [id, router]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      await ApiService.updateClient(id as string, {
        firstName,
        lastName,
        email,
        phone,
        instagram,
        photoUrl: selectedImage,
        street,
        city,
        state,
        zipCode,
      });
      alert('Cliente atualizado com sucesso!');
      router.push('/clientes');
    } catch (error) {
      console.error('Erro ao atualizar cliente:', error);
      alert('Erro ao atualizar cliente. Tente novamente.');
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollHeader />
      <main className="flex-1">
        <div className="container py-12">
          <div className="mx-auto max-w-4xl">
            <h1 className="text-3xl font-bold text-center mb-8">Editar Cliente</h1>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Foto do Cliente */}
                <div className="space-y-4">
                  <Label>Foto do Cliente</Label>
                  <div className="flex flex-col items-center space-y-4">
                    <div className="w-32 h-32 border-2 border-dashed border-border rounded-full flex items-center justify-center bg-muted overflow-hidden">
                      {selectedImage ? (
                        <img
                          src={selectedImage}
                          alt="Preview do cliente"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-12 h-12 text-muted-foreground" />
                      )}
                    </div>
                    <div className="w-full">
                      <Label htmlFor="foto" className="cursor-pointer">
                        <div className="flex items-center justify-center w-full p-3 border border-border rounded-md hover:bg-muted transition-colors">
                          <Upload className="w-4 h-4 mr-2" />
                          {selectedImage ? "Alterar Foto" : "Adicionar Foto"}
                        </div>
                        <Input id="foto" type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                      </Label>
                    </div>
                    <p className="text-xs text-muted-foreground text-center">
                      Formatos aceitos: JPG, PNG, GIF
                      <br />
                      Tamanho máximo: 5MB
                    </p>
                  </div>
                </div>

                {/* Informações do Cliente */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Nome</Label>
                  <Input id="firstName" value={firstName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFirstName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Sobrenome</Label>
                  <Input id="lastName" value={lastName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLastName(e.target.value)} required />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefone</Label>
                  <Input id="phone" value={phone} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhone(e.target.value)} required />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="instagram">Instagram (opcional)</Label>
                <Input id="instagram" value={instagram} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInstagram(e.target.value)} placeholder="@usuario" />
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Endereço</h3>
                <div className="space-y-2">
                  <Label htmlFor="street">Rua/Endereço</Label>
                  <Input id="street" value={street} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setStreet(e.target.value)} placeholder="Rua, número, complemento" />
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">Cidade</Label>
                    <Input id="city" value={city} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCity(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">Estado</Label>
                    <Input id="state" value={state} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setState(e.target.value)} placeholder="SP" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="zipCode">CEP</Label>
                    <Input id="zipCode" value={zipCode} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setZipCode(e.target.value)} placeholder="00000-000" />
                  </div>
                </div>
                </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => router.push('/clientes')}>
                  Cancelar
                </Button>
                <Button type="submit">
                  Salvar Alterações
                </Button>
              </div>
            </form>
          </div>
        </div>
      </main>
      <PageFooter />
    </div>
  );
};

export default EditarClientePage; 