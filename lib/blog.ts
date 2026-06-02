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
  
  const files = fs.readdirSync(BLOG_DIR).filter(file => file.endsWith('.md') || file.endsWith('.json'))
  const slugs: string[] = []
  
  for (const file of files) {
    const filePath = path.join(BLOG_DIR, file)
    let rawContent = fs.readFileSync(filePath, 'utf-8')
    
    if (file.endsWith('.json')) {
      try {
        const cleanJson = rawContent.replace(/```json/g, '').replace(/```/g, '').trim()
        const data = JSON.parse(cleanJson)
        const seoData = data.seo || data.seo_metadata || {}
        if (seoData.slug) slugs.push(seoData.slug)
      } catch (e) {
        console.error('Error parsing JSON blog:', file)
      }
    } else {
      const metadata = extractMetadata(rawContent, file.replace(/\.md$/, ''))
      slugs.push(metadata.slug)
    }
  }
  
  return slugs
}

function extractMetadata(rawContent: string, defaultSlug: string): BlogPostMetadata {
  const extractSection = (headerRegex: RegExp) => {
    const match = rawContent.match(headerRegex)
    if (!match) return ''
    
    const startIdx = match.index!
    const contentStart = startIdx + match[0].length
    
    const nextH = rawContent.slice(contentStart).search(/\n#+\s+[A-Z]/)
    let endIdx = -1
    if (nextH !== -1) {
      endIdx = contentStart + nextH
    }
    
    if (endIdx === -1) {
      return rawContent.slice(contentStart).trim()
    }
    return rawContent.slice(contentStart, endIdx).trim()
  }

  const metadadosRaw = extractSection(/#+\s+METADADOS INTERNOS/i)
  const metadata: Partial<BlogPostMetadata> = {}
  
  const metaLines = metadadosRaw.split('\n')
  for (let i = 0; i < metaLines.length; i++) {
    const line = metaLines[i].trim()
    if (!line) continue
    
    let key = ''
    let val = ''
    
    if (line.includes(':')) {
      const parts = line.replace(/^\*\s*/, '').split(':')
      key = parts[0].trim().toLowerCase()
      val = parts.slice(1).join(':').trim()
      
      if (!val && i + 1 < metaLines.length && !metaLines[i+1].includes(':')) {
        val = metaLines[i+1].trim()
      }
    }
    
    if (key && val) {
      if (key.includes('título') || key.includes('title')) metadata.title = val
      if (key.includes('slug')) metadata.slug = val.replace(/^\//, '')
      if (key.includes('description') || key.includes('descrição')) metadata.description = val
      if (key.includes('palavra-chave') || key.includes('keyword')) metadata.keyword = val
      if (key.includes('intenção') || key.includes('intent')) metadata.intent = val
      if (key.includes('categoria') || key.includes('category')) metadata.category = val
    }
  }

  if (!metadata.title) {
    const h1Match = rawContent.match(/^#\s+(.*)/m)
    if (h1Match) metadata.title = h1Match[1].trim()
  }

  metadata.slug = metadata.slug || defaultSlug
  metadata.title = metadata.title || defaultSlug.replace(/-/g, ' ')
  metadata.description = metadata.description || ''

  return metadata as BlogPostMetadata
}

export function getBlogPost(slug: string): BlogPost | null {
  if (!fs.existsSync(BLOG_DIR)) return null
  
  const files = fs.readdirSync(BLOG_DIR).filter(file => file.endsWith('.md') || file.endsWith('.json'))
  let targetFile = ''
  let targetRaw = ''
  let targetMeta = null
  let isJson = false
  let parsedJson: any = null

  for (const file of files) {
    const filePath = path.join(BLOG_DIR, file)
    const rawContent = fs.readFileSync(filePath, 'utf-8')
    
    if (file.endsWith('.json')) {
      try {
        const cleanJson = rawContent.replace(/```json/g, '').replace(/```/g, '').trim()
        const data = JSON.parse(cleanJson)
        const seoData = data.seo || data.seo_metadata || {}
        
        if (seoData.slug === slug) {
          targetFile = file
          targetRaw = rawContent
          isJson = true
          parsedJson = data
          
          targetMeta = {
            title: seoData.title || '',
            slug: seoData.slug || '',
            description: seoData.meta_description || '',
            keyword: seoData.primary_keyword || '',
            intent: seoData.search_intent || '',
            category: seoData.category || ''
          }
          break
        }
      } catch (e) {}
    } else {
      const meta = extractMetadata(rawContent, file.replace(/\.md$/, ''))
      if (meta.slug === slug) {
        targetFile = file
        targetRaw = rawContent
        targetMeta = meta
        break
      }
    }
  }

  if (!targetFile || !targetMeta) return null

  if (isJson && parsedJson) {
    const publishData = parsedJson.publish || parsedJson.public_content || {}
    let publicContent = `# ${publishData.h1 || targetMeta.title}\n\n`
    if (publishData.introduction) publicContent += `${publishData.introduction}\n\n`
    
    if (Array.isArray(publishData.sections)) {
      for (const sec of publishData.sections) {
        publicContent += `## ${sec.h2}\n${sec.content}\n\n`
      }
    }

    let faqRaw = ''
    let schemaJsonLd = null
    
    if (Array.isArray(parsedJson.faq) && parsedJson.faq.length > 0) {
      for (const q of parsedJson.faq) {
        faqRaw += `### ${q.question}\n${q.answer}\n\n`
      }
      
      schemaJsonLd = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": parsedJson.faq.map((q: any) => ({
          "@type": "Question",
          "name": q.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": q.answer
          }
        }))
      }, null, 2)
    }

    return {
      metadata: targetMeta as BlogPostMetadata,
      publicContent: publicContent.trim(),
      faqRaw: faqRaw.trim(),
      ctaRaw: '',
      schemaJsonLd,
      imagePrompt: parsedJson.internal?.image_prompt || null,
      rawContent: targetRaw
    }
  }

  // Fallback para Markdown Antigo
  const extractSection = (headerRegex: RegExp) => {
    const match = targetRaw.match(headerRegex)
    if (!match) return ''
    
    const startIdx = match.index!
    const contentStart = startIdx + match[0].length
    const nextH = targetRaw.slice(contentStart).search(/\n#+\s+[A-Z]/)
    
    if (nextH === -1) {
      return targetRaw.slice(contentStart).trim()
    }
    return targetRaw.slice(contentStart, contentStart + nextH).trim()
  }

  const publicContentRaw = extractSection(/#+\s+CONTEÚDO PÚBLICO/i)
  const faqRaw = extractSection(/#+\s+FAQ/i)
  const ctaRaw = extractSection(/#+\s+CTA/i)
  const instrucoesRaw = extractSection(/#+\s+INSTRUÇÕES DE PUBLICAÇÃO/i)

  let schemaJsonLd = null
  const schemaStart = targetRaw.indexOf('```json')
  if (schemaStart !== -1) {
    const schemaEnd = targetRaw.indexOf('```', schemaStart + 7)
    if (schemaEnd !== -1) {
      schemaJsonLd = targetRaw.slice(schemaStart + 7, schemaEnd).trim()
    }
  }
  
  let imagePrompt = null
  const imgMatch = targetRaw.match(/#+\s+IMAGEM DE CAPA([\s\S]*?)(?=\n#+|$)/i)
  if (imgMatch) {
    imagePrompt = imgMatch[1].replace(/Prompt:/i, '').trim()
  }

  let finalPublicContent = publicContentRaw
  if (!finalPublicContent) {
    const h1Match = targetRaw.match(/^#\s+.*$/m)
    if (h1Match) {
      const h1Start = h1Match.index!
      const nextHAfterH1 = targetRaw.slice(h1Start + h1Match[0].length).search(/\n#+\s+(FAQ|CTA|INSTRUÇÕES)/i)
      if (nextHAfterH1 !== -1) {
          finalPublicContent = targetRaw.slice(h1Start, h1Start + h1Match[0].length + nextHAfterH1).trim()
      } else {
          finalPublicContent = targetRaw.slice(h1Start).trim()
      }
    }
  }

  return {
    metadata: targetMeta as BlogPostMetadata,
    publicContent: finalPublicContent,
    faqRaw,
    ctaRaw,
    schemaJsonLd,
    imagePrompt,
    rawContent: targetRaw
  }
}

export function getAllPosts(): BlogPost[] {
  const slugs = getAllSlugs()
  const posts = slugs.map(slug => getBlogPost(slug)).filter(Boolean) as BlogPost[]
  return posts
}
