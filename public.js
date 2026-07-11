import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

//  Remember to use your real credentials here
const supabaseUrl = 'https://eagapirlstbllderwtjx.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVhZ2FwaXJsc3RibGxkZXJ3dGp4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM3Nzc2MzAsImV4cCI6MjA5OTM1MzYzMH0.Y4D8okYDidkzFKdgKSI42edIy9FRC3Jpr1EFVb9zLA0';
const supabase = createClient(supabaseUrl, supabaseKey);

const urlParams = new URLSearchParams(window.location.search);
const scannedCode = urlParams.get('Code');

// HTML Elements for Displaying Asset Info
const nameEl = document.getElementById('displayName');
const codeEl = document.getElementById('displayCode');
const locationEl = document.getElementById('displayLocation');
const statusEl = document.getElementById('displayStatus');

// HTML Elements for the Reporting Form
const reportIssueBtn = document.getElementById('reportIssueBtn');
const reportFormContainer = document.getElementById('reportFormContainer');
const cancelReportBtn = document.getElementById('cancelReportBtn');
const submitTicketBtn = document.getElementById('submitTicketBtn');
const issueDescriptionInput = document.getElementById('issueDescription');
const issueSeverityInput = document.getElementById('issueSeverity');
const ticketMessage = document.getElementById('ticketMessage');

// 1. Fetch and show the asset details
async function loadAssetData() {
    if (!scannedCode) {
        nameEl.textContent = "Error: No asset scanned.";
        reportIssueBtn.style.display = 'none'; // Hide button if no asset
        return;
    }

    const { data, error } = await supabase
        .from('assets')
        .select('*')
        .eq('asset_code', scannedCode)
        .single();

    if (error) {
        console.error(error);
        nameEl.textContent = "Asset not found.";
        reportIssueBtn.style.display = 'none';
        return;
    }

    nameEl.textContent = data.name;
    codeEl.textContent = data.asset_code;
    locationEl.textContent = data.location;
    statusEl.textContent = data.status;
}

loadAssetData();

// 2. Form Visibility Controls
reportIssueBtn.addEventListener('click', () => {
    reportFormContainer.style.display = 'block'; // Show form
    reportIssueBtn.style.display = 'none';       // Hide main button
});

cancelReportBtn.addEventListener('click', () => {
    reportFormContainer.style.display = 'none';  // Hide form
    reportIssueBtn.style.display = 'block';      // Show main button
    ticketMessage.textContent = '';
});

// 3. Submit Ticket to Database
submitTicketBtn.addEventListener('click', async () => {
    const description = issueDescriptionInput.value.trim();
    const severity = issueSeverityInput.value;

    if (!description) {
        ticketMessage.style.color = 'red';
        ticketMessage.textContent = 'Please enter a description of the issue.';
        return;
    }

    // A. Insert the ticket into the tickets table
    const { error: ticketError } = await supabase
        .from('tickets')
        .insert([
            {
                asset_code: scannedCode,
                description: description,
                severity: severity,
                status: 'Open'
            }
        ]);

    if (ticketError) {
        ticketMessage.style.color = 'red';
        ticketMessage.textContent = 'Failed to submit ticket: ' + ticketError.message;
        return;
    }

    // B. Update the asset status in the assets table to 'Under Review'
    const { error: assetUpdateError } = await supabase
        .from('assets')
        .update({ status: 'Under Review' })
        .eq('asset_code', scannedCode);

    if (assetUpdateError) {
        console.error('Asset status failed to update:', assetUpdateError.message);
    }

    // C. Success UI Updates
    ticketMessage.style.color = 'green';
    ticketMessage.textContent = 'Ticket submitted successfully! Technicians have been notified.';
    
    // Refresh the status text displayed on screen
    statusEl.textContent = 'Under Review';
    
    // Clear inputs and hide the form
    issueDescriptionInput.value = '';
    setTimeout(() => {
        reportFormContainer.style.display = 'none';
        reportIssueBtn.style.display = 'block';
        ticketMessage.textContent = '';
    }, 3000); // Wait 3 seconds before hiding so they can read the success message
});