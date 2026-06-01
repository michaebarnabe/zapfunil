import { Metadata } from 'next'
import { getBlogPost, getAllSlugs } from '@/lib/blog'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { BlogFAQ } from '@/components/blog/BlogFAQ'
import { BlogCTA } from '@/components/blog/BlogCTA'

// Gerar rotas estáticas em build time para melhor performance
export async function generateStaticParams() {
  const slugs = getAllSlugs()
  return slugs.map((slug) => ({
    slug,
  }))
}

// Geração dinâmica de Metadata para SEO
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = getBlogPost(slug)

  if (!post) {
    return {
      title: 'Artigo não encontrado | IntelLead'
    }
  }

  return {
    title: `${post.metadata.title} | IntelLead`,
    description: post.metadata.description,
    keywords: post.metadata.keyword ? post.metadata.keyword.split(',').map(k => k.trim()) : undefined,
    openGraph: {
      title: post.metadata.title,
      description: post.metadata.description,
      type: 'article',
      url: `https://intellead.com.br/blog/${slug}`,
    },
    alternates: {
      canonical: `https://intellead.com.br/blog/${slug}`,
    }
  }
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = getBlogPost(slug)

  if (!post) {
    notFound()
  }

  return (
    <div className="bg-white min-h-screen pb-24">
      {/* Schema JSON-LD Injetado no HEAD para SEO */}
      {post.schemaJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: post.schemaJsonLd }}
        />
      )}

      {/* Hero Section Simplificado */}
      <div className="bg-gray-50 pt-24 pb-16 border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <Link href="/blog" className="inline-flex items-center text-sm font-medium text-brand-600 hover:text-brand-800 mb-8 transition-colors">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar para o Blog
          </Link>
          
          {post.metadata.category && (
            <div className="mb-4">
              <span className="inline-block px-3 py-1 bg-brand-100 text-brand-700 text-xs font-bold rounded-full uppercase tracking-wider">
                {post.metadata.category}
              </span>
            </div>
          )}
          
          <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight mb-6">
            {post.metadata.title}
          </h1>
          
          {post.metadata.description && (
            <p className="text-xl text-gray-600 leading-relaxed">
              {post.metadata.description}
            </p>
          )}
        </div>
      </div>

      {/* Conteúdo Principal */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 mt-12">
        <article className="prose prose-lg prose-brand max-w-none text-gray-700">
          <ReactMarkdown>
            {post.publicContent}
          </ReactMarkdown>
        </article>

        {/* FAQ Section */}
        {post.faqRaw && <BlogFAQ faqRaw={post.faqRaw} />}

        {/* CTA Section */}
        {post.ctaRaw ? (
          <div className="mt-16">
            {/* Se houver um CTA Raw da IA, podemos tentar renderizar, mas é melhor usar nosso CTA visual otimizado */}
            <BlogCTA />
          </div>
        ) : (
          <BlogCTA />
        )}
      </div>
    </div>
  )
}
