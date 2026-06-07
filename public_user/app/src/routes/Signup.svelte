<script>
  import { push } from 'svelte-spa-router';
  import { token } from '../stores.js';

  let fullName = '';
  let email = '';
  let password = '';
  let errorMsg = '';
  let showPassword = false;

  async function handleSignup() {
    errorMsg = '';
    if (!fullName || !email || !password) {
      errorMsg = 'All fields are required.';
      return;
    }
    if (password.length < 12) {
      errorMsg = 'Password must be at least 12 characters.';
      return;
    }

    try {
      const res = await fetch('http://localhost:4000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }
      
      // Store token and redirect
      token.set(data.token);
      push('/');
    } catch (err) {
      errorMsg = err.message;
    }
  }
</script>

<div class="auth-page">
  <!-- Left visual pane: Beautiful sound wave simulation -->
  <div class="auth-visual-pane">
    <!-- SVG Soundwave -->
    <svg style="position: absolute; top: 15%; left: 5%; width: 90%; height: 60%; opacity: 0.25; z-index: 1;" viewBox="0 0 500 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Wave 1 (Center dense line) -->
      <path d="M 0 100 Q 25 20, 50 100 T 100 100 T 150 100 T 200 100 T 250 100 T 300 100 T 350 100 T 400 100 T 450 100 T 500 100" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
      <!-- Wave 2 (Echoing spikes in center) -->
      <path d="M 100 100 L 100 10 M 120 100 L 120 40 M 140 100 L 140 5 M 160 100 L 160 70 M 180 100 L 180 30 M 200 100 L 200 120 M 220 100 L 220 10 M 240 100 L 240 160 M 260 100 L 260 20 M 280 100 L 280 145 M 300 100 L 300 15 M 320 100 L 320 80 M 340 100 L 340 5" stroke="#fff" stroke-width="1.5" opacity="0.8"/>
      <!-- Wave 3 (Lower softer wave) -->
      <path d="M 0 100 Q 50 150, 100 100 T 200 100 T 300 100 T 400 100 T 500 100" stroke="#666" stroke-width="1" stroke-dasharray="2,2"/>
    </svg>
    <div class="auth-visual-content">
      <span class="auth-visual-tag">SYS.INIT // AUDIO_CORE_V2</span>
    </div>
  </div>

  <!-- Right Form Pane -->
  <div class="auth-form-pane">
    <div class="auth-form-header">
      <h2 class="auth-form-title">VibeStream</h2>
      <p class="auth-form-subtitle">Engineered for high-fidelity sound. Initialize your access.</p>
    </div>

    {#if errorMsg}
      <div class="auth-error-banner">
        {errorMsg}
      </div>
    {/if}

    <form on:submit|preventDefault={handleSignup}>
      <div class="auth-field">
        <label class="auth-label" for="fullName">Full Name</label>
        <input 
          id="fullName" 
          type="text" 
          placeholder="Enter your legal name" 
          bind:value={fullName}
        />
      </div>

      <div class="auth-field">
        <label class="auth-label" for="email">Email Address</label>
        <input 
          id="email" 
          type="email" 
          placeholder="name@domain.com" 
          bind:value={email}
        />
      </div>

      <div class="auth-field">
        <label class="auth-label" for="password">Password</label>
        <div class="auth-password-wrapper">
          <input 
            id="password" 
            type={showPassword ? 'text' : 'password'} 
            placeholder="••••••••" 
            value={password}
            on:input={e => password = e.target.value}
          />
          <button type="button" class="auth-password-toggle" on:click={() => showPassword = !showPassword}>
            {#if showPassword}
              <!-- Eye open icon -->
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
            {:else}
              <!-- Eye closed icon -->
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>
            {/if}
          </button>
        </div>
        <span class="auth-helper-text">Must be at least 12 characters.</span>
      </div>

      <button type="submit" class="btn-primary" style="width:100%;margin-top:1rem;height:48px;">
        CREATE ACCOUNT &rarr;
      </button>
    </form>

    <div class="auth-footer">
      <p>Already have an account? <a href="#/login">Sign in</a></p>
    </div>
  </div>
</div>
