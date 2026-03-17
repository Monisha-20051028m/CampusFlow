require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

console.log('[TEST] SUPABASE_URL:', process.env.SUPABASE_URL);
console.log('[TEST] SUPABASE_ANON_KEY exists:', !!process.env.SUPABASE_ANON_KEY);

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

console.log('[TEST] Testing Supabase connection...');

// Try a simple query
supabase
  .from('students')
  .select('*')
  .limit(1)
  .then(result => {
    console.log('[TEST] ✅ SUCCESS - Supabase is reachable!');
    console.log('[TEST] Response:', result);
    process.exit(0);
  })
  .catch(error => {
    console.error('[TEST] ❌ FAILED - Supabase error:', error.message);
    console.error('[TEST] Full error:', error);
    process.exit(1);
  });

// Timeout after 10 seconds
setTimeout(() => {
  console.error('[TEST] ❌ TIMEOUT - Supabase did not respond in 10 seconds');
  process.exit(1);
}, 10000);
