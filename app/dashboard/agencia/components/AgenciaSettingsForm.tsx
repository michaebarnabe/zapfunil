'use client'

import { useState, useEffect } from 'react'
import { Card, CardBody } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { Settings, Globe, Palette, Image as ImageIcon } from 'lucide-react'
import { DomainSetupTutorial } from './DomainSetupTutorial'

export function AgenciaSettingsForm() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    nome_fantasia: '',
    slug_dominio: '',
    cor_primaria: '#25D366',
    logo_url: '',
    site_url: '',
    documento_responsavel: '',
    email_login: '',
    nova_senha: ''
  })

  useEffect(() => {
    fetch('/api/agencia')
      .then(res => res.json())
      .then(data => {
        if (data.agencia) {
          setFormData({
            nome_fantasia: data.agencia.nome_fantasia || '',
            slug_dominio: data.agencia.slug_dominio || '',
            cor_primaria: data.agencia.cor_primaria || '#25D366',
            logo_url: data.agencia.logo_url || '',
            site_url: data.agencia.site_url || '',
            documento_responsavel: data.agencia.documento_responsavel || '',
            email_login: data.usuario?.email || '',
            nova_senha: ''
          })
        }
      })
      .catch(() => toast.error('Erro ao carregar dados da agência'))
      .finally(() => setLoading(false))
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    
    try {
      const res = await fetch('/api/agencia', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      const data = await res.json()
      
      if (!res.ok) throw new Error(data.error || 'Erro ao salvar')
      
      toast.success('Configurações salvas com sucesso!')
      
      // Recarregar a página para aplicar o novo CSS primário da agência no próprio painel
      setTimeout(() => window.location.reload(), 1000)
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="animate-pulse h-64 bg-gray-100 rounded-xl"></div>

  return (
    <div className="space-y-6">
      <DomainSetupTutorial slugDominio={formData.slug_dominio} />

      <Card>
        <CardBody className="p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Settings className="h-5 w-5 text-primary" />
                Identidade Básica
              </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Nome Fantasia da Agência</label>
                <input
                  type="text"
                  name="nome_fantasia"
                  value={formData.nome_fantasia}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  placeholder="Ex: Agência XYZ"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1 flex items-center gap-2">
                  <Globe className="h-4 w-4" /> 
                  Domínio de Acesso (Slug)
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-gray-200 bg-gray-50 text-gray-500 text-sm">
                    https://
                  </span>
                  <input
                    type="text"
                    name="slug_dominio"
                    value={formData.slug_dominio}
                    onChange={handleChange}
                    className="flex-1 w-full px-4 py-2 border border-gray-200 rounded-none focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                    placeholder="sua-agencia"
                  />
                  <span className="inline-flex items-center px-3 rounded-r-lg border border-l-0 border-gray-200 bg-gray-50 text-gray-500 text-sm">
                    .intel-lead.com
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">É aqui que seus clientes acessarão o painel.</p>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">CNPJ ou CPF do Responsável</label>
                <input
                  type="text"
                  name="documento_responsavel"
                  value={formData.documento_responsavel}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  placeholder="00.000.000/0000-00"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Site Institucional</label>
                <input
                  type="url"
                  name="site_url"
                  value={formData.site_url}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  placeholder="https://sua-agencia.com.br"
                />
              </div>
            </div>
          </div>

          <hr className="border-gray-100" />

          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" />
              Acesso do Responsável
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">E-mail de Login</label>
                <input
                  type="email"
                  name="email_login"
                  value={formData.email_login}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all bg-gray-50 text-gray-500 cursor-not-allowed"
                  placeholder="Seu e-mail de acesso"
                  disabled
                  title="O e-mail de login não pode ser alterado por aqui."
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Nova Senha (Opcional)</label>
                <input
                  type="password"
                  name="nova_senha"
                  value={formData.nova_senha}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  placeholder="Deixe em branco para não alterar"
                />
              </div>
            </div>
          </div>

          <hr className="border-gray-100" />

          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Palette className="h-5 w-5 text-primary" />
              Aparência (White Label)
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1 flex items-center gap-2">
                  <ImageIcon className="h-4 w-4" />
                  URL da Logo
                </label>
                <input
                  type="url"
                  name="logo_url"
                  value={formData.logo_url}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  placeholder="https://exemplo.com/logo.png"
                />
                <p className="text-xs text-gray-500 mt-1">Use um link público da sua logomarca (PNG ou SVG transparente).</p>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Cor Primária (Hexadecimal)</label>
                <div className="flex gap-3">
                  <input
                    type="color"
                    name="cor_primaria"
                    value={formData.cor_primaria}
                    onChange={handleChange}
                    className="h-10 w-12 cursor-pointer border-0 p-0 rounded"
                  />
                  <input
                    type="text"
                    name="cor_primaria"
                    value={formData.cor_primaria}
                    onChange={handleChange}
                    className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all uppercase"
                    placeholder="#25D366"
                    pattern="^#([0-9A-Fa-f]{3}){1,2}$"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 flex justify-end">
            <Button 
              type="submit" 
              disabled={saving}
              className="bg-primary hover:bg-primary/90 text-white px-8"
            >
              {saving ? 'Salvando...' : 'Salvar Configurações'}
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
    </div>
  )
}
