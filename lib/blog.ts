import fs from 'fs'
import path from 'path'

const BLOG_DIR = path.join(process.cwd(), 'content', 'blog')

export interface BlogPostMetadata {
  title: string
  slug: string
  description: string
  keyword: string
  intent: string
  category: string
}

export interface BlogPost {
  metadata: BlogPostMetadata
  publicContent: string
  faqRaw: string
  ctaRaw: string
  schemaJsonLd: string | null
  imagePrompt: string | null
  rawContent: string
}

export function getAllSlugs(): string[] {
  if (!fs.existsSync(BLOG_DIR)) return []
  
  const files = fs.readdirSync(BLOG_DIR)
  return files
    .filter(file => file.endsWith('.md'))
    .map(file => file.replace(/\.md$/, ''))
}

export function getBlogPost(slug: string): BlogPost | null {
  const filePath = path.join(BLOG_DIR, `${slug}.md`)
  
  if (!fs.existsSync(filePath)) {
    return null
  }
  
  const rawContent = fs.readFileSync(filePath, 'utf-8')
  
  // Custom Parser baseado nas seções da IA
  // Vamos separar usando RegExp que busque por "## NOME DA SESSAO"
  
  const extractSection = (header: string, nextHeaderRegex?: RegExp) => {
    const startIdx = rawContent.indexOf(header)
    if (startIdx === -1) return ''
    
    const contentStart = startIdx + header.length
    
    // Encontrar o próximo "## " ou o final do arquivo
    let endIdx = -1
    
    if (nextHeaderRegex) {
      const match = rawContent.slice(contentStart).match(nextHeaderRegex)
      if (match && match.index !== undefined) {
        endIdx = contentStart + match.index
      }
    } else {
      // Se não especificar regex, pega até o próximo "## "
      const nextH2 = rawContent.slice(contentStart).search(/\n## [A-Z]/)
      if (nextH2 !== -1) {
        endIdx = contentStart + nextH2
      }
    }
    
    if (endIdx === -1) {
      return rawContent.slice(contentStart).trim()
    }
    
    return rawContent.slice(contentStart, endIdx).trim()
  }

  const metadadosRaw = extractSection('## METADADOS INTERNOS')
  const publicContentRaw = extractSection('## CONTEÚDO PÚBLICO')
  const faqRaw = extractSection('## FAQ')
  const ctaRaw = extractSection('## CTA')
  const instrucoesRaw = extractSection('## INSTRUÇÕES DE PUBLICAÇÃO')

  // Extrair metadados das linhas "* Chave: Valor"
  const metadata: Partial<BlogPostMetadata> = {}
  
  const metaLines = metadadosRaw.split('\n')
  for (const line of metaLines) {
    if (line.trim().startsWith('*')) {
      const cleanLine = line.replace(/^\*\s*/, '')
      const [key, ...valueArr] = cleanLine.split(':')
      if (key && valueArr.length > 0) {
        const val = valueArr.join(':').trim()
        const k = key.toLowerCase().trim()
        
        if (k.includes('título') || k.includes('title')) metadata.title = val
        if (k.includes('slug')) metadata.slug = val.replace(/^\//, '') // remover barra inicial se houver
        if (k.includes('description') || k.includes('descrição')) metadata.description = val
        if (k.includes('palavra-chave') || k.includes('keyword')) metadata.keyword = val
        if (k.includes('intenção') || k.includes('intent')) metadata.intent = val
        if (k.includes('categoria') || k.includes('category')) metadata.category = val
      }
    }
  }

  // Garantir que o slug do metadata coincida ou use o nome do arquivo
  metadata.slug = metadata.slug || slug
  metadata.title = metadata.title || slug.replace(/-/g, ' ')
  metadata.description = metadata.description || ''

  // Extrair Schema JSON-LD de dentro das instruções
  let schemaJsonLd = null
  const schemaStart = instrucoesRaw.indexOf('```json')
  if (schemaStart !== -1) {
    const schemaEnd = instrucoesRaw.indexOf('```', schemaStart + 7)
    if (schemaEnd !== -1) {
      schemaJsonLd = instrucoesRaw.slice(schemaStart + 7, schemaEnd).trim()
    }
  }

  return {
    metadata: metadata as BlogPostMetadata,
    publicContent: publicContentRaw,
    faqRaw,
    ctaRaw,
    schemaJsonLd,
    imagePrompt: null,
    rawContent
  }
}

export function getAllPosts(): BlogPost[] {
  const slugs = getAllSlugs()
  const posts = slugs.map(slug => getBlogPost(slug)).filter(Boolean) as BlogPost[]
  return posts
}
