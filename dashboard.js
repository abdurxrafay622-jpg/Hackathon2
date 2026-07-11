import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

// 1. Initialize Supabase
const supabaseUrl = 'https://eagapirlstbllderwtjx.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVhZ2FwaXJsc3RibGxkZXJ3dGp4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM3Nzc2MzAsImV4cCI6MjA5OTM1MzYzMH0.Y4D8okYDidkzFKdgKSI42edIy9FRC3Jpr1EFVb9zLA0';
const supabase = createClient(supabaseUrl, supabaseKey);

// --- AUTH CHECK ---
async function checkSession() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    window.location.replace('login.html');
  }
}
checkSession();

// --- ASSET REGISTRATION ---
const addAssetBtn = document.getElementById('addAssetBtn');
const messageText = document.getElementById('assetMessage');
const qrCodeContainer = document.getElementById('qrcode');

addAssetBtn.addEventListener('click', async () => {
  const assetNameInput = document.getElementById('assetName').value;
  const assetCategoryInput = document.getElementById('assetCategory').value;
  const assetLocationInput = document.getElementById('assetLocation').value;

  if (!assetNameInput) { alert("Please enter an asset name"); return; }

  const randomNum = Math.floor(10000 + Math.random() * 90000);
  const uniqueAssetCode = 'ASSET-' + randomNum;

  const { error } = await supabase.from('assets').insert([{ 
    asset_code: uniqueAssetCode,
    name: assetNameInput,
    category: assetCategoryInput,
    location: assetLocationInput,
    condition: 'Good', 
    status: 'Operational'
  }]);

  if (error) {
    messageText.textContent = 'Error saving asset: ' + error.message;
    return;
  }

  messageText.textContent = 'Asset saved! Code: ' + uniqueAssetCode;
  
  // Draw the QR Code
  qrCodeContainer.innerHTML = ''; 
  const baseUrl = window.location.origin;
  const publicUrl = `${baseUrl}/public.html?code=${uniqueAssetCode}`;
  
  new QRCode(qrCodeContainer, {
    text: publicUrl,
    width: 150,
    height: 150
  });
});

// --- TICKET MANAGEMENT ---
async function loadOpenTickets() {
    const ticketsListEl = document.getElementById('ticketsList');
    if (!ticketsListEl) return;

    const { data, error } = await supabase
        .from('tickets')
        .select('*')
        .eq('status', 'Open');

    if (error) {
        ticketsListEl.innerHTML = `<p style="color:red;">Error loading tickets: ${error.message}</p>`;
        return;
    }

    if (data.length === 0) {
        ticketsListEl.innerHTML = '<p>🎉 No open tickets!</p>';
        return;
    }

    ticketsListEl.innerHTML = '';
    data.forEach(ticket => {
        const ticketCard = document.createElement('div');
        ticketCard.style.cssText = 'border: 1px solid #ccc; padding: 15px; margin-bottom: 10px; border-radius: 5px;';
        
        ticketCard.innerHTML = `
            <h4>Asset Code: ${ticket.asset_code}</h4>
            <p><strong>Severity:</strong> ${ticket.severity}</p>
            <p><strong>Issue:</strong> ${ticket.description}</p>
        `;

        const resolveBtn = document.createElement('button');
        resolveBtn.textContent = 'Mark as Resolved';
        resolveBtn.style.backgroundColor = '#4CAF50';
        resolveBtn.style.color = 'white';
        resolveBtn.addEventListener('click', () => resolveTicket(ticket.id, ticket.asset_code));

        ticketCard.appendChild(resolveBtn);
        ticketsListEl.appendChild(ticketCard);
    });
}

async function resolveTicket(ticketId, assetCode) {
    const { error: tErr } = await supabase.from('tickets').update({ status: 'Resolved' }).eq('id', ticketId);
    const { error: aErr } = await supabase.from('assets').update({ status: 'Operational' }).eq('asset_code', assetCode);

    if (tErr || aErr) {
        alert('Error updating: ' + (tErr?.message || aErr?.message));
        return;
    }
    alert('Ticket resolved successfully!');
    loadOpenTickets();
}

// Initial call
loadOpenTickets();


const logoutBtn = document.getElementById('logoutBtn');

logoutBtn.addEventListener('click', async () => {
  const { error } = await supabase.auth.signOut();
  
  if (error) {
    alert("Error logging out: " + error.message);
  } else {
    // Redirect to login page after successful logout
    window.location.replace('login.html');
  }
});