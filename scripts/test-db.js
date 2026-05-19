global.WebSocket = class {}; // Mock WebSocket to prevent Realtime constructor error

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Manually parse .env.local
const envPath = path.join(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf-8');
const env = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^\s*([\w.\-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    let value = match[2] ? match[2].trim() : '';
    if (value.startsWith('"') && value.endsWith('"')) {
      value = value.substring(1, value.length - 1);
    } else if (value.startsWith("'") && value.endsWith("'")) {
      value = value.substring(1, value.length - 1);
    }
    env[match[1]] = value;
  }
});

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Faltam variáveis de ambiente no .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function test() {
  console.log('Testando conexão com o Supabase...');
  
  // 1. Verificar tabela links
  const { data: link, error: errLink } = await supabase
    .from('links')
    .select('*')
    .limit(1);
    
  if (errLink) {
    console.error('Erro ao consultar links:', errLink);
  } else {
    console.log('Colunas de links:', link && link.length > 0 ? Object.keys(link[0]) : 'Nenhum link encontrado.');
  }

  // 2. Verificar tabela visitor_sessions
  const { data: sess, error: errSess } = await supabase
    .from('visitor_sessions')
    .select('*')
    .limit(1);
    
  if (errSess) {
    console.error('Erro ao consultar visitor_sessions:', errSess);
  } else {
    console.log('Colunas de visitor_sessions:', sess && sess.length > 0 ? Object.keys(sess[0]) : 'Nenhuma sessão encontrada.');
  }
}

test();
