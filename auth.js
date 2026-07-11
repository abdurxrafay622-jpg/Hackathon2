import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

// Initialize Supabase (Get these from your Supabase Project Settings > API)
const supabaseUrl = 'https://eagapirlstbllderwtjx.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVhZ2FwaXJsc3RibGxkZXJ3dGp4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM3Nzc2MzAsImV4cCI6MjA5OTM1MzYzMH0.Y4D8okYDidkzFKdgKSI42edIy9FRC3Jpr1EFVb9zLA0';
const supabase = createClient(supabaseUrl, supabaseKey);

const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const messageText = document.getElementById('authMessage');

// --- SIGN UP FUNCTION ---
document.getElementById('signupBtn').addEventListener('click', async () => {
  const { data, error } = await supabase.auth.signUp({
    email: emailInput.value,
    password: passwordInput.value,
  });

  if (error) {
    messageText.textContent = 'Error: ' + error.message;
  } else {
    messageText.textContent = 'Account created successfully! You can now log in.';
  }
});

// --- LOG IN FUNCTION ---
document.getElementById('loginBtn').addEventListener('click', async () => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: emailInput.value,
    password: passwordInput.value,
  });

  if (error) {
    messageText.textContent = 'Error: ' + error.message;
  } else {
    // If successful, redirect them to the internal dashboard
    window.location.href = 'dashboard.html';
  }
});