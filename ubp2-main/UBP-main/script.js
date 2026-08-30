/*
  UBP Profile Demo
  - Stores profile: twitterHandle -> solAddress in localStorage (demo)
  - Connects Phantom wallet
  - Resolves ubp:twitter/@handle to stored address and sends SOL via Phantom
  - Twitter OAuth integration ready
  - Mainnet/Devnet switching
*/

const STORAGE_KEY = 'ubp_profiles_v1';
const BACKEND_URL = 'http://localhost:3001'; // Backend API URL

const connectionConfig = {
  devnet: { url: 'https://api.devnet.solana.com', label: 'Devnet' },
  mainnet: { url: 'https://api.mainnet-beta.solana.com', label: 'Mainnet' }
};

// Start with mainnet for production-ready experience
let currentNetwork = 'mainnet'; // Change to 'devnet' for testing
let connection = new solanaWeb3.Connection(connectionConfig[currentNetwork].url, 'confirmed');
let phantomProvider = null;
let userPubkey = null;
let twitterUser = null;

// helpers
function readProfiles(){
  try{ return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); }catch(e){return {};}
}
function writeProfiles(obj){ localStorage.setItem(STORAGE_KEY, JSON.stringify(obj)); }
function niceAddr(a){ return a ? (a.slice(0,4) + '…' + a.slice(-4)) : '-'; }
function log(msg){ const p=document.getElementById('log'); p.innerText = (new Date().toLocaleTimeString()) + ' — ' + msg + '\n\n' + p.innerText; }

// UI wiring
document.getElementById('connectPhantom').addEventListener('click', async ()=>{
  if(!window.solana || !window.solana.isPhantom){
    alert('Phantom Wallet not found. Please install Phantom extension and refresh the page.');
    return;
  }
  try{
    const resp = await window.solana.connect();
    phantomProvider = window.solana;
    userPubkey = resp.publicKey.toString();
    document.getElementById('walletNotice').innerHTML = `<strong>Connected:</strong> ${niceAddr(userPubkey)} <span class="small">(${connectionConfig[currentNetwork].label})</span>`;
    document.getElementById('sendBtn').disabled = false;
    log('Phantom connected: ' + userPubkey);
  }catch(e){ console.error(e); alert('Connection cancelled or failed.'); }
});

document.getElementById('claimProfile').addEventListener('click', async ()=>{
  const handleRaw = document.getElementById('twitterHandle').value.trim();
  if(!handleRaw) return alert('Enter a twitter handle (e.g. @kishan).');
  if(!phantomProvider || !userPubkey) return alert('Connect Phantom first to link your wallet.');

  const handle = handleRaw.startsWith('@') ? handleRaw.slice(1) : handleRaw;
  const profiles = readProfiles();
  profiles[handle.toLowerCase()] = { address: userPubkey, network: currentNetwork, claimedAt: new Date().toISOString() };
  writeProfiles(profiles);
  renderProfiles();
  log('Profile claimed: @' + handle + ' → ' + userPubkey);
  alert('Profile claimed locally: @' + handle);
});

function renderProfiles(){
  const box = document.getElementById('profiles');
  box.innerHTML = '';
  const profiles = readProfiles();
  const keys = Object.keys(profiles);
  if(keys.length === 0){
    box.innerHTML = '<div class="muted">No profiles yet — claim one above.</div>';
    return;
  }
  keys.forEach(k=>{
    const p = profiles[k];
    const div = document.createElement('div'); div.className = 'profile-item';
    div.innerHTML = `
      <div class="profile-info">
        <strong>@${k}</strong>
        <div class="small">${niceAddr(p.address)} • ${p.network}</div>
      </div>
      <div class="profile-actions">
        <button onclick="copyAddr('${p.address}')" class="secondary">Copy</button>
        <button onclick="deleteProfile('${k}')" class="danger">×</button>
      </div>`;
    box.appendChild(div);
  });
}

window.copyAddr = function(a){
  navigator.clipboard.writeText(a);
  alert('Address copied to clipboard');
}

window.deleteProfile = function(handle){
  if(!confirm('Delete profile @' + handle + ' ?')) return;
  const profiles = readProfiles(); delete profiles[handle]; writeProfiles(profiles); renderProfiles();
  log('Profile deleted: @' + handle);
}

// resolve ubp:twitter/@handle-like strings
function resolveUBPLink(s){
  s = s.trim();
  // acceptable variants:
  // ubp:twitter/@handle
  // ubp:twitter/handle
  // @handle
  if(!s) return null;
  if(s.startsWith('ubp:')){
    const parts = s.split(':')[1].split('/');
    // expected [twitter, @handle] or [twitter, handle]
    if(parts.length >= 2 && parts[0].toLowerCase() === 'twitter'){
      let handle = parts[1];
      if(handle.startsWith('@')) handle = handle.slice(1);
      return handle.toLowerCase();
    }
  } else if(s.startsWith('@')){
    return s.slice(1).toLowerCase();
  }
  return null;
}

document.getElementById('resolveBtn').addEventListener('click', ()=>{
  const inVal = document.getElementById('ubpInput').value.trim();
  const handle = resolveUBPLink(inVal);
  const box = document.getElementById('resolveBox');
  box.classList.remove('resolved');
  if(!handle){ 
    box.innerHTML = 'Invalid UBP format. Try: <code>ubp:twitter/@handle</code>'; 
    box.dataset.targetAddress = '';
    return; 
  }
  const p = readProfiles()[handle];
  if(!p){ 
    box.innerHTML = `@${handle} not found locally. Invite them to claim their UBP profile.`; 
    box.dataset.targetAddress = '';
    return; 
  }
  box.innerHTML = `<strong>@${handle}</strong> → ${p.address} <span class="small">(${p.network})</span>`;
  box.classList.add('resolved');
  box.dataset.targetAddress = p.address;
  log('Resolved ubp:twitter/@' + handle + ' → ' + p.address);
});

document.getElementById('loadExample').addEventListener('click', ()=>{
  document.getElementById('ubpInput').value = 'ubp:twitter/@alice';
});

// send SOL using Phantom (signed transaction)
document.getElementById('sendBtn').addEventListener('click', async ()=>{
  const target = document.getElementById('resolveBox').dataset.targetAddress;
  const amountSol = Number(document.getElementById('sendAmount').value);
  if(!target) return alert('Resolve a UBP handle first.');
  if(!amountSol || amountSol <= 0) return alert('Enter a valid amount of SOL.');
  if(!phantomProvider || !userPubkey) return alert('Connect Phantom first.');

  try{
    log(`Preparing transfer: ${amountSol} SOL → ${target} on ${connectionConfig[currentNetwork].label}`);
    // create transfer tx
    const fromPubkey = new solanaWeb3.PublicKey(userPubkey);
    const toPubkey = new solanaWeb3.PublicKey(target);
    const lamports = Math.round(amountSol * 1e9);
    const tx = new solanaWeb3.Transaction().add(
      solanaWeb3.SystemProgram.transfer({ fromPubkey, toPubkey, lamports })
    );
    tx.feePayer = fromPubkey;
    const { blockhash } = await connection.getRecentBlockhash();
    tx.recentBlockhash = blockhash;

    // sign with Phantom
    log('Requesting Phantom signature...');
    const signed = await phantomProvider.signTransaction(tx); // returns signed transaction
    const raw = signed.serialize();
    const txid = await connection.sendRawTransaction(raw);
    log('Submitted tx: ' + txid);
    setTimeout(async ()=> {
      await connection.confirmTransaction(txid, 'confirmed');
      log('Transaction confirmed: ' + txid);
      alert('Send complete. TX: ' + txid);
    }, 1000);
  }catch(err){
    console.error(err);
    alert('Transaction failed: ' + (err.message||String(err)));
    log('Error: ' + (err.message||String(err)));
  }
});

// network switch
document.getElementById('switchNet').addEventListener('click', ()=>{
  if(currentNetwork === 'devnet'){
    if(!confirm('Switch to MAINNET?\n\nThis will send REAL SOL with real value!\n\nProceed only if you understand the risk.')) return;
    currentNetwork = 'mainnet';
    document.getElementById('switchNet').innerHTML = 'Use Devnet';
  } else {
    currentNetwork = 'devnet';
    document.getElementById('switchNet').innerHTML = 'Use Mainnet';
  }
  connection = new solanaWeb3.Connection(connectionConfig[currentNetwork].url, 'confirmed');
  const walletStatus = phantomProvider ? `Connected: ${niceAddr(userPubkey)} • ` : 'Not connected • ';
  document.getElementById('walletNotice').innerHTML = walletStatus + `<strong>${connectionConfig[currentNetwork].label}</strong>`;
  log('Switched network to ' + connectionConfig[currentNetwork].label);
});

// Twitter OAuth Integration
async function authenticateWithTwitter() {
  try {
    const response = await fetch(`${BACKEND_URL}/auth/twitter`);
    const data = await response.json();
    localStorage.setItem('twitter_oauth_state', data.state);
    window.location.href = data.url;
  } catch (error) {
    console.error('Twitter auth failed:', error);
    alert('Twitter authentication unavailable. Backend server not running.');
  }
}

// Handle Twitter OAuth callback
async function handleTwitterCallback() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('code');
  const state = params.get('state');
  const savedState = localStorage.getItem('twitter_oauth_state');

  if (code && state === savedState) {
    try {
      const response = await fetch(`${BACKEND_URL}/auth/twitter/callback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      });
      
      const data = await response.json();
      
      if (data.success) {
        twitterUser = data.user;
        document.getElementById('twitterHandle').value = '@' + twitterUser.username;
        alert(`Twitter authenticated: @${twitterUser.username}`);
      }
      
      localStorage.removeItem('twitter_oauth_state');
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch (error) {
      console.error('Callback handling failed:', error);
    }
  }
}

// Enhanced profile registration with backend sync
async function syncProfileToBackend(handle, address, network) {
  try {
    await fetch(`${BACKEND_URL}/profile/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ handle, address, network })
    });
  } catch (error) {
    console.warn('Backend sync failed (using local storage only):', error);
  }
}

// Add Twitter OAuth button functionality (optional enhancement)
window.authenticateTwitter = authenticateWithTwitter;

// Check for OAuth callback on page load
if (window.location.search.includes('code=')) {
  handleTwitterCallback();
}

// Update initial network display
document.getElementById('switchNet').innerHTML = currentNetwork === 'mainnet' ? 'Use Devnet' : 'Use Mainnet';

// initial render
renderProfiles();
log('Demo loaded — using ' + connectionConfig[currentNetwork].label + ' (Production Ready)');
