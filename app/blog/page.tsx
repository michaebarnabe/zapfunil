import { getAllPosts } from '@/lib/blog'
import Link from 'next/link'
import { ArrowRight, BookOpen } from 'lucide-react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'

export const metadata = {
  title: 'Blog SEO IntelLead | Tráfego, Vendas e Analytics para WhatsApp',
  description: 'Aprenda estratégias avançadas de marketing, tráfego pago e como aumentar suas vendas no WhatsApp utilizando Analytics.',
}

export default function BlogIndex() {
  const posts = getAllPosts()

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-grow bg-gray-50 pt-16 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-16 animate-fade-in">
          <div className="inline-flex items-center justify-center p-3 bg-brand-100 rounded-full mb-4">
            <BookOpen className="h-8 w-8 text-brand-600" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-4">
            IntelLead <span className="text-brand-600">Blog</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Insights, estratégias e tutoriais para escalar suas vendas e rastrear seus resultados no WhatsApp como um profissional.
          </p>
        </div>

        {posts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
            <p className="text-gray-500 text-lg">Nenhum artigo publicado ainda.</p>
            <p className="text-sm text-gray-400 mt-2">Adicione arquivos .md na pasta content/blog</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => (
              <Link href={`/blog/${post.metadata.slug}`} key={post.metadata.slug} className="group">
                <div className="bg-white rounded-3xl border border-gray-100 p-6 h-full flex flex-col hover:shadow-xl hover:border-brand-200 transition-all duration-300">
                  <div className="mb-4">
                    {post.metadata.category && (
                      <span className="inline-block px-3 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded-full mb-3 uppercase tracking-wider group-hover:bg-brand-100 group-hover:text-brand-700 transition-colors">
                        {post.metadata.category}
                      </span>
                    )}
                    <h2 className="text-xl font-bold text-gray-900 group-hover:text-brand-600 transition-colors line-clamp-2">
                      {post.metadata.title}
                    </h2>
                  </div>
                  <p className="text-gray-600 mb-6 flex-grow line-clamp-3">
                    {post.metadata.description}
                  </p>
                  <div className="mt-auto flex items-center text-brand-600 font-semibold text-sm group-hover:translate-x-1 transition-transform">
                    Ler artigo completo
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        </div>
      </main>

      <Footer />
    </div>
  )
}
