import Stripe from 'stripe'

if (!process.env.STRIPE_SECRET_KEY) {
  // Não trava o build, apenas avisa no console
  console.warn('AVISO: STRIPE_SECRET_KEY não configurada.')
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2026-04-22.dahlia' as any, 
})
