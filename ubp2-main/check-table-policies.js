const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const envFile = fs.readFileSync('.env.local', 'utf8');
const envVars = {};
envFile.split('\n').forEach(line => {
  const [key, ...valueParts] = line.split('=');
  if (key && valueParts.length) {
    envVars[key.trim()] = valueParts.join('=').trim();
  }
});

const supabaseUrl = envVars.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = envVars.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkPolicies() {
  console.log('🔍 Checking table and policies...\n');
  
  
  const { data: policies, error: policyError } = await supabase
    .from('pg_policies')
    .select('*')
    .eq('tablename', 'contact_submissions');
  
  if (policyError) {
    console.log('Cannot query policies (this is normal), trying different approach...\n');
  } else {
    console.log('Policies found:', policies);
  }
  
  
  const anonSupabase = createClient(supabaseUrl, envVars.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'none');
  const { data: anonData, error: anonError } = await anonSupabase
    .from('contact_submissions')
    .select('count');
  
  console.log('Anon access:', anonError ? 'BLOCKED ✅ (RLS working)' : 'ALLOWED ❌');
  
  
  console.log('\nTrying service role access...');
  const { data, error } = await supabase
    .from('contact_submissions')
    .select('*')
    .limit(1);
  
  if (error) {
    console.error('❌ Service role SELECT error:', error.message);
    console.log('\n📋 The table exists but service role cannot access it.');
    console.log('\nPlease run this SQL in Supabase Dashboard:');
    console.log('\nALTER TABLE contact_submissions DISABLE ROW LEVEL SECURITY;');
    console.log('\nThis will temporarily disable RLS to test if that\'s the issue.\n');
  } else {
    console.log('✅ Service role can SELECT! Rows:', data.length);
  }
}

checkPolicies();
