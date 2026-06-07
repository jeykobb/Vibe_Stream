<script>
  import Router, { location, push } from 'svelte-spa-router';
  import Home from './routes/Home.svelte';
  import Podcast from './routes/Podcast.svelte';
  import Category from './routes/Category.svelte';
  import Search from './routes/Search.svelte';
  import Profile from './routes/Profile.svelte';
  import Login from './routes/Login.svelte';
  import Signup from './routes/Signup.svelte';
  
  import Player from './components/Player.svelte';
  import { user, token } from './stores.js';

  // Routes registration
  const routes = {
    '/': Home,
    '/podcast/:id': Podcast,
    '/category/:slug': Category,
    '/search': Search,
    '/profile': Profile,
    '/login': Login,
    '/signup': Signup
  };

  // Check if current route is auth-related
  $: isAuthPage = $location === '/login' || $location === '/signup';

  function handleSignOut() {
    token.set(null);
    push('/');
  }
</script>

<div class="app-container">
  {#if !isAuthPage}
    <!-- Navigation Sidebar -->
    <aside class="sidebar">
      <div class="sidebar-top">
        <a href="#/" class="sidebar-logo">
          <!-- Logo Icon -->
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
            <path d="M19 10v1a7 7 0 0 1-14 0v-1"/>
            <line x1="12" x2="12" y1="19" y2="22"/>
          </svg>
          VibeStream
        </a>
        
        <nav class="sidebar-menu">
          <a href="#/" class="sidebar-link" class:active={$location === '/'}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
            Home
          </a>
          <a href="#/search" class="sidebar-link" class:active={$location === '/search'}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg>
            Search
          </a>
          <a href="#/category/all" class="sidebar-link" class:active={$location.startsWith('/category')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
            Categories
          </a>
          <a href="#/profile" class="sidebar-link" class:active={$location === '/profile'}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            Profile
          </a>
        </nav>
      </div>

      <!-- Account Context area at sidebar bottom -->
      <div class="sidebar-user">
        {#if $user}
          <div class="user-info-badge">
            <div class="avatar-placeholder">
              {($user.full_name || 'U').substring(0, 1).toUpperCase()}
            </div>
            <div class="user-details">
              <span class="username">{$user.full_name}</span>
              <span class="user-role">{$user.role === 'admin' ? 'SYSTEM ADMIN' : 'PRO MEMBER'}</span>
            </div>
          </div>
          <button class="btn-secondary btn-sm" on:click={handleSignOut}>
            Sign Out
          </button>
        {:else}
          <a href="#/login" class="btn-primary">
            Sign In ->
          </a>
        {/if}
      </div>
    </aside>
  {/if}

  <!-- Main View Panel -->
  <main class="main-content" style={isAuthPage ? 'padding-bottom: 0px;' : ''}>
    <Router {routes} />
  </main>

  {#if !isAuthPage}
    <!-- Global Persistent Player -->
    <Player />
  {/if}
</div>

<style>
  .sidebar-top {
    display: flex;
    flex-direction: column;
    width: 100%;
  }

  .user-info-badge {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 0.5rem;
    padding: 0.5rem;
  }

  .avatar-placeholder {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background-color: #333;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    color: #fff;
    font-size: 0.9rem;
    border: 1px solid var(--border-focus);
  }

  .user-details {
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .username {
    font-size: 0.85rem;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .user-role {
    font-size: 0.7rem;
    color: var(--text-muted);
    font-weight: 700;
    letter-spacing: 0.5px;
  }

  .btn-sm {
    padding: 0.4rem 0.8rem;
    font-size: 0.8rem;
    width: 100%;
  }
</style>
