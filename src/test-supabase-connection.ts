// Arquivo para testar a conexão com o Supabase
import { supabase } from './integrations/supabase/client';

async function testSupabaseConnection() {
  try {
    // Tenta fazer uma consulta simples para verificar a conexão
    const { data, error } = await supabase.from('_test_connection').select('*').limit(1);
    
    if (error) {
      console.error('Erro ao conectar com o Supabase:', error.message);
      return false;
    }
    
    console.log('Conexão com o Supabase estabelecida com sucesso!');
    console.log('Resposta:', data);
    return true;
  } catch (err) {
    console.error('Exceção ao tentar conectar com o Supabase:', err);
    return false;
  }
}

// Executa o teste
testSupabaseConnection();

export { testSupabaseConnection };