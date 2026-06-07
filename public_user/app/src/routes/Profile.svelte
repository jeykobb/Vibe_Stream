<script>
  import { onMount } from 'svelte';
  import { push } from 'svelte-spa-router';
  import { user, token } from '../stores.js';

  let profileData = null;
  let activeTab = 'history'; // 'history' | 'bookmarks' | 'reviews'
  let loading = true;

  onMount(async () => {
    if (!$token) {
      loading = false;
      return;
    }

    try {
      const res = await fetch('http://localhost:4000/api/profile', {
        headers: { 'Authorization': `Bearer ${$token}` }
      });
      if (res.ok) {
        profileData = await res.json();
      } else {
        // Token might be expired
        token.set(null);
      }
    } catch (e) {
      console.error(e);
    } finally {
      loading = false;
    }
  });
</script>

<div class="profile-container">
  {#if loading}
    <p class="loading-text">Loading your profile data...</p>
  {:else if !$user}
    <!-- Access Denied / Prompt to Login -->
    <div class="access-denied-panel">
      <div class="lock-icon">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
      </div>
      <h2 class="title-lg">Access Profile Dashboard</h2>
      <p class="denied-desc">Login to sync your listening stats, bookmark shows, and review episodes.</p>
      <button class="btn-primary" on:click={() => push('/login')}>
        Sign In &rarr;
      </button>
    </div>
  {:else if profileData}
    <!-- Authorized Dashboard View -->
    <header class="profile-header">
      <div class="profile-meta-info">
        <div class="profile-avatar">
          {($user.full_name || 'U').substring(0, 1).toUpperCase()}
        </div>
        <div class="profile-user-titles">
          <span class="profile-label">USER PROFILE</span>
          <h1 class="title-xl" style="margin-bottom: 0.25rem;">{$user.full_name}</h1>
          <span class="profile-email">{$user.email}</span>
        </div>
      </div>
    </header>

    <!-- Stats row dashboard metrics -->
    <section class="stats-row">
      <div class="stat-card">
        <span class="stat-value">{profileData.stats.hoursListened}h</span>
        <span class="stat-label">Hours Listened</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{profileData.stats.following}</span>
        <span class="stat-label">Saved Shows</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{profileData.stats.reviews}</span>
        <span class="stat-label">Reviews Submitted</span>
      </div>
    </section>

    <!-- Content Tabs selection bar -->
    <div class="profile-tabs-bar">
      <button 
        class="tab-btn" 
        class:active={activeTab === 'history'}
        on:click={() => activeTab = 'history'}
      >
        Listening History
      </button>
      <button 
        class="tab-btn" 
        class:active={activeTab === 'bookmarks'}
        on:click={() => activeTab = 'bookmarks'}
      >
        Saved Shows ({profileData.bookmarks.length})
      </button>
      <button 
        class="tab-btn" 
        class:active={activeTab === 'reviews'}
        on:click={() => activeTab = 'reviews'}
      >
        My Reviews ({profileData.reviews.length})
      </button>
    </div>

    <!-- Active Tab details block -->
    <div class="tab-content-body">
      {#if activeTab === 'history'}
        <div class="history-list">
          {#each profileData.history as item}
            <div class="history-row" on:click={() => push(`/podcast/${item.podcast_id}`)}>
              <img src={item.artwork} alt="art" class="history-art" />
              <div class="history-details">
                <span class="history-ep-title">{item.episode_title}</span>
                <span class="history-show-title">{item.podcast_title}</span>
              </div>
              <span class="history-timestamp">{new Date(item.listened_at).toLocaleDateString()}</span>
            </div>
          {:else}
            <p class="empty-text">No recently played episodes found. Start streaming!</p>
          {/each}
        </div>
      {:else if activeTab === 'bookmarks'}
        <div class="card-grid">
          {#each profileData.bookmarks as p}
            <div class="podcast-card" on:click={() => push(`/podcast/${p.id}`)}>
              <img class="podcast-card-img" src={p.artwork} alt={p.title} />
              <div class="podcast-card-title">{p.title}</div>
              <div class="podcast-card-desc">{p.description}</div>
            </div>
          {:else}
            <p class="empty-text">No followed podcasts. Go discover some!</p>
          {/each}
        </div>
      {:else if activeTab === 'reviews'}
        <div class="reviews-list">
          {#each profileData.reviews as item}
            <div class="profile-review-card" on:click={() => push(`/podcast/${item.podcast_id}`)}>
              <div class="review-header">
                <span class="review-podcast-title">{item.podcast_title}</span>
                <div class="review-stars">
                  {#each Array(5) as _, i}
                    <svg 
                      width="14" 
                      height="14" 
                      viewBox="0 0 24 24" 
                      fill={i < item.rating ? 'currentColor' : 'none'} 
                      stroke="currentColor" 
                      class="review-star-icon"
                    >
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                    </svg>
                  {/each}
                </div>
              </div>
              {#if item.review_text}
                <p class="review-comment">"{item.review_text}"</p>
              {/if}
              <span class="review-date">{new Date(item.created_at).toLocaleDateString()}</span>
            </div>
          {:else}
            <p class="empty-text">You haven't submitted any reviews yet.</p>
          {/each}
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .profile-container {
    padding: 2rem;
  }

  .loading-text, .empty-text {
    font-size: 0.95rem;
    color: var(--text-muted);
  }

  /* Access Denied layout */
  .access-denied-panel {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 400px;
    text-align: center;
    gap: 1.25rem;
    background-color: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: 16px;
    padding: 3rem;
    max-width: 500px;
    margin: 4rem auto;
  }

  .lock-icon {
    color: var(--text-secondary);
  }

  .denied-desc {
    font-size: 0.95rem;
    color: var(--text-secondary);
    line-height: 1.5;
  }

  /* Header user details */
  .profile-header {
    margin-bottom: 2.5rem;
  }

  .profile-meta-info {
    display: flex;
    align-items: center;
    gap: 1.5rem;
  }

  .profile-avatar {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    background-color: #333;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
    color: #fff;
    font-size: 2.2rem;
    border: 2px solid var(--border-focus);
    box-shadow: 0 4px 15px rgba(0,0,0,0.3);
  }

  .profile-user-titles {
    display: flex;
    flex-direction: column;
  }

  .profile-label {
    font-size: 0.75rem;
    font-weight: 700;
    color: var(--text-secondary);
    letter-spacing: 1.5px;
  }

  .profile-email {
    font-size: 0.95rem;
    color: var(--text-muted);
  }

  /* Dashboard Metrics Stats Cards */
  .stats-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 1.25rem;
    margin-bottom: 3rem;
  }

  .stat-card {
    background-color: #0b0b0b;
    border: 1px solid var(--border-subtle);
    border-radius: 10px;
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .stat-value {
    font-size: 2.2rem;
    font-weight: 800;
    color: #fff;
    letter-spacing: -1px;
  }

  .stat-label {
    font-size: 0.82rem;
    font-weight: 500;
    color: var(--text-secondary);
  }

  /* Tab select buttons bar */
  .profile-tabs-bar {
    display: flex;
    gap: 1.5rem;
    border-bottom: 1px solid var(--border-subtle);
    margin-bottom: 1.75rem;
  }

  .tab-btn {
    font-size: 0.95rem;
    font-weight: 600;
    color: var(--text-secondary);
    padding: 0.75rem 0.25rem;
    border-bottom: 2px solid transparent;
    border-radius: 0;
  }

  .tab-btn:hover {
    color: #fff;
  }

  .tab-btn.active {
    color: #fff;
    border-bottom-color: var(--accent-white);
  }

  /* History list items */
  .history-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .history-row {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.75rem 1rem;
    background-color: #0d0d0d;
    border-radius: 8px;
    border: 1px solid transparent;
    cursor: pointer;
    transition: var(--transition-smooth);
  }

  .history-row:hover {
    background-color: #141414;
    border-color: var(--border-subtle);
  }

  .history-art {
    width: 44px;
    height: 44px;
    border-radius: 4px;
    object-fit: cover;
  }

  .history-details {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    overflow: hidden;
  }

  .history-ep-title {
    font-weight: 600;
    font-size: 0.95rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .history-show-title {
    font-size: 0.8rem;
    color: var(--text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .history-timestamp {
    font-size: 0.8rem;
    color: var(--text-muted);
  }

  /* Reviews listing layout */
  .reviews-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1.25rem;
  }

  .profile-review-card {
    background-color: #0b0b0b;
    border: 1px solid var(--border-subtle);
    border-radius: 8px;
    padding: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    cursor: pointer;
    transition: var(--transition-smooth);
  }

  .profile-review-card:hover {
    border-color: var(--border-focus);
    background-color: #111;
  }

  .review-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .review-podcast-title {
    font-weight: 600;
    font-size: 0.95rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .review-stars {
    display: flex;
    color: #ffd700;
    flex-shrink: 0;
  }

  .review-comment {
    font-size: 0.88rem;
    color: var(--text-secondary);
    line-height: 1.4;
    font-style: italic;
  }

  .review-date {
    font-size: 0.78rem;
    color: var(--text-muted);
    margin-top: auto;
  }
</style>
