import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { ApiService } from '../../../services/api';
import { ScrollHeader } from '../../../components/scroll-header';
import { PageFooter } from '../../../components/PageFooter';

const EditarClientePage: React.FC = () => {
  const router = useRouter();
  const { id } = router.query;

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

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
          <div className="mx-auto max-w-lg">
            <h1 className="text-3xl font-bold text-center mb-8">Editar Cliente</h1>
            <form onSubmit={handleSubmit} className="space-y-6">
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
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Telefone</Label>
                <Input id="phone" value={phone} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhone(e.target.value)} required />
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