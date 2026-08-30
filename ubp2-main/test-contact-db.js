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

async function testContactForm() {
  console.log('🔍 Testing contact_submissions table...\n');
  
  
  console.log('Testing INSERT...');
  const testData = {
    order_id: 'TEST_' + Date.now(),
    order_amount: '$50',
    message: 'Test - checking if permissions are fixed',
  };
  
  const { data, error } = await supabase
    .from('contact_submissions')
    .insert([testData])
    .select();
  
  if (error) {
    console.error('❌ INSERT Error:', error.message);
    console.log('\n⚠️  Run the SQL in Supabase Dashboard first!\n');
    return;
  }
  
  console.log('✅ Success! Contact form database is working!');
  console.log('   Order ID:', data[0].order_id);
  console.log('   Amount:', data[0].order_amount);
  console.log('   Message:', data[0].message);
  console.log('\n🎉 You can now submit contact forms from the AI Assistant!\n');
}

testContactForm();
