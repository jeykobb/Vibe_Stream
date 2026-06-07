<script>
  import { push } from 'svelte-spa-router';
  import { token } from '../stores.js';

  let email = '';
  let password = '';
  let errorMsg = '';
  let showPassword = false;

  async function handleLogin() {
    errorMsg = '';
    if (!email || !password) {
      errorMsg = 'Please enter both email and password.';
      return;
    }

    try {
      const res = await fetch('http://localhost:4000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to authenticate');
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
  <!-- Left visual pane: Mixing console simulation -->
  <div class="auth-visual-pane">
    <!-- Overlay/Decorative SVG for Mixing Console -->
    <svg style="position: absolute; top: 10%; left: 10%; width: 80%; height: 60%; opacity: 0.15; z-index: 1;" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Grid Lines -->
      <path d="M 0 50 L 400 50 M 0 100 L 400 100 M 0 150 L 400 150 M 0 200 L 400 200 M 0 250 L 400 250 M 0 300 L 400 300 M 0 350 L 400 350" stroke="#fff" stroke-width="1"/>
      <path d="M 50 0 L 50 400 M 100 0 L 100 400 M 150 0 L 150 400 M 200 0 L 200 400 M 250 0 L 250 400 M 300 0 L 300 400 M 350 0 L 350 400" stroke="#fff" stroke-width="0.5"/>
      <!-- Knobs and Faders -->
      <circle cx="50" cy="80" r="10" fill="#333" stroke="#fff" stroke-width="1.5"/>
      <circle cx="150" cy="80" r="10" fill="#333" stroke="#fff" stroke-width="1.5"/>
      <circle cx="250" cy="80" r="10" fill="#333" stroke="#fff" stroke-width="1.5"/>
      <circle cx="350" cy="80" r="10" fill="#333" stroke="#fff" stroke-width="1.5"/>
      
      <circle cx="50" cy="130" r="10" fill="#333" stroke="#fff" stroke-width="1.5"/>
      <circle cx="150" cy="130" r="10" fill="#333" stroke="#fff" stroke-width="1.5"/>
      <circle cx="250" cy="130" r="10" fill="#333" stroke="#fff" stroke-width="1.5"/>
      
      <!-- Fader tracks -->
      <rect x="48" y="180" width="4" height="150" rx="2" fill="#222"/>
      <rect x="148" y="180" width="4" height="150" rx="2" fill="#222"/>
      <rect x="248" y="180" width="4" height="150" rx="2" fill="#222"/>
      <rect x="348" y="180" width="4" height="150" rx="2" fill="#222"/>
      
      <!-- Fader knobs -->
      <rect x="40" y="220" width="20" height="12" rx="2" fill="#e0e0e0"/>
      <rect x="140" y="280" width="20" height="12" rx="2" fill="#e0e0e0"/>
      <rect x="240" y="190" width="20" height="12" rx="2" fill="#e0e0e0"/>
      <rect x="340" y="250" width="20" height="12" rx="2" fill="#e0e0e0"/>
    </svg>
    <div class="auth-visual-content">
      <span class="auth-visual-tag">ENGINEERED FOR SOUND</span>
    </div>
  </div>

  <!-- Right Form Pane -->
  <div class="auth-form-pane">
    <div class="auth-form-header">
      <h2 class="auth-form-title">VibeStream</h2>
      <p class="auth-form-subtitle">Sign in to access your premium audio dashboard.</p>
    </div>

    {#if errorMsg}
      <div class="auth-error-banner">
        {errorMsg}
      </div>
    {/if}

    <form on:submit|preventDefault={handleLogin}>
      <div class="auth-field">
        <label class="auth-label" for="email">Email Address</label>
        <input 
          id="email" 
          type="email" 
          placeholder="name@example.com" 
          bind:value={email}
        />
      </div>

      <div class="auth-field">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <label class="auth-label" for="password">Password</label>
          <a href="#/login" style="font-size:0.8rem;color:var(--text-secondary);" on:click|preventDefault={() => alert('Password reset is not configured.')}>Forgot Password?</a>
        </div>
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
      </div>

      <button type="submit" class="btn-primary" style="width:100%;margin-top:1rem;height:48px;">
        Sign In &rarr;
      </button>
    </form>

    <div class="auth-footer">
      <p>Don't have an account? <a href="#/signup">Create one</a></p>
    </div>
  </div>
</div>
