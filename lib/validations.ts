import { z } from 'zod'

// Schema de criação de usuário
export const schemaCadastro = z.object({
  nome: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(100),
  email: z.string().email('E-mail inválido'),
  senha: z.string()
    .min(6, 'Senha deve ter pelo menos 6 caracteres')
    .max(100),
  confirmarSenha: z.string(),
  nomeAgencia: z.string().min(2, 'Nome da Agência deve ter pelo menos 2 caracteres').max(100),
  siteUrl: z.string().url('URL inválida').or(z.literal('')),
  documentoResponsavel: z.string().min(11, 'Documento inválido. Informe CPF ou CNPJ.'),
}).refine((data) => data.senha === data.confirmarSenha, {
  message: 'As senhas não conferem',
  path: ['confirmarSenha'],
})

// Schema de login
export const schemaLogin = z.object({
  email: z.string().email('E-mail inválido'),
  senha: z.string().min(1, 'Informe a senha'),
})

// Schema de criação de link (objeto base sem o refinamento do sufixo)
export const schemaCriarLinkObject = z.object({
  nome_link: z.string()
    .min(2, 'Nome deve ter pelo menos 2 caracteres')
    .max(100, 'Nome muito longo'),
  slug: z.string()
    .min(2, 'Link deve ter pelo menos 2 caracteres')
    .max(50, 'Link muito longo')
    .regex(/^[a-z0-9-]+$/, 'Use apenas letras minúsculas, números e hífens'),
  numero_whatsapp: z.string()
    .min(10, 'Número inválido')
    .max(20, 'Número inválido')
    .regex(/^[\d\s()+.-]+$/, 'Número de telefone inválido'),
  mensagem: z.string()
    .min(5, 'Mensagem deve ter pelo menos 5 caracteres')
    .max(500, 'Mensagem muito longa (máx. 500 caracteres)'),
  categoria: z.string().max(50, 'Categoria muito longa').optional().default(''),
  pixel_meta_id: z.string().max(20).optional().default(''),
  pixel_meta_token: z.string().optional().default(''),
  pixel_google_id: z.string().max(20).optional().default(''),
  mensagem_contexto: z.boolean().optional().default(false),
  captura_leads: z.boolean().optional().default(false),
  custom_logo_url: z.string().url('URL inválida').or(z.literal('')).optional().default(''),
  custom_title: z.string().max(100).optional().default(''),
  custom_description: z.string().max(300).optional().default(''),
  custom_button_text: z.string().max(50).optional().default(''),
  custom_theme_color: z.string().regex(/^#([0-9A-Fa-f]{3}){1,2}$/i, 'Cor inválida (ex: #25D366)').or(z.literal('')).optional().default(''),
  cliente_id: z.string().uuid().or(z.literal('')).optional().nullable(),
})

// Schema completo com a validação de sufixo no domínio padrão
// Schema completo (se precisar de validação de sufixo no futuro, pode reativar)
export const schemaCriarLink = schemaCriarLinkObject

export type CadastroInput = z.infer<typeof schemaCadastro>
export type LoginInput = z.infer<typeof schemaLogin>
export type CriarLinkInput = z.infer<typeof schemaCriarLink>

// Schema de solicitação de recuperação
export const schemaRecuperar = z.object({
  email: z.string().email('E-mail inválido'),
})

// Schema de nova senha
export const schemaResetar = z.object({
  token: z.string().min(1, 'Token inválido'),
  senha: z.string()
    .min(6, 'Senha deve ter pelo menos 6 caracteres')
    .max(100),
  confirmarSenha: z.string(),
}).refine((data) => data.senha === data.confirmarSenha, {
  message: 'As senhas não conferem',
  path: ['confirmarSenha'],
})

export type RecuperarInput = z.infer<typeof schemaRecuperar>
export type ResetarInput = z.infer<typeof schemaResetar>
