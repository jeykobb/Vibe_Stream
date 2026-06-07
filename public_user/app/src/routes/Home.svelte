<script>
  import { onMount } from 'svelte';
  import { push } from 'svelte-spa-router';
  import { user, token, currentTrack } from '../stores.js';

  let podcasts = [];
  let categories = [];
  let featuredPodcast = null;
  let isFollowed = false;
  let errorMsg = '';

  onMount(async () => {
    try {
      const res = await fetch('http://localhost:4000/api/podcasts');
      podcasts = await res.json();
      
      const catRes = await fetch('http://localhost:4000/api/categories');
      categories = await catRes.json();
      
      if (podcasts.length > 0) {
        // Find featured podcast
        featuredPodcast = podcasts.find(p => p.featured === 1) || podcasts[0];
        
        // Fetch its follow status if logged in
        if ($user && $token) {
          checkFollowStatus(featuredPodcast.id);
        }
      }
    } catch (e) {
      errorMsg = 'Failed to load podcast directory catalog.';
    }
  });

  async function checkFollowStatus(id) {
    try {
      const res = await fetch(`http://localhost:4000/api/podcasts/${id}/follow-status`, {
        headers: { 'Authorization': `Bearer ${$token}` }
      });
      const data = await res.json();
      isFollowed = data.followed;
    } catch(e){}
  }

  async function toggleFollow() {
    if (!$user || !$token) {
      push('/login');
      return;
    }
    try {
      const res = await fetch(`http://localhost:4000/api/podcasts/${featuredPodcast.id}/follow`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${$token}` }
      });
      const data = await res.json();
      isFollowed = data.followed;
    } catch(e){}
  }

  async function playLatestFeatured() {
    if (!featuredPodcast) return;
    try {
      // Fetch full details including episodes
      const res = await fetch(`http://localhost:4000/api/podcasts/${featuredPodcast.id}`);
      const fullPod = await res.json();
      if (fullPod.episodes && fullPod.episodes.length > 0) {
        // Play the newest episode
        const latestEp = fullPod.episodes[0];
        // Ensure episode object contains artwork/podcast titles for player UI
        latestEp.podcast_title = fullPod.title;
        latestEp.artwork = fullPod.artwork;
        
        currentTrack.set(latestEp);
      } else {
        alert('This show has no episodes available to play.');
      }
    } catch(e) {
      alert('Failed to retrieve show episodes.');
    }
  }

  // Predefined color schemes for category cards matching Spotify's vibe
  const categoryGradients = {
    'Technology': 'linear-gradient(135deg, #283c86 0%, #4a1240 100%)',
    'Business': 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
    'Society': 'linear-gradient(135deg, #1f4068 0%, #162447 100%)',
    'Philosophy': 'linear-gradient(135deg, #30475e 0%, #f05454 100%)',
    'Science': 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
    'Default': 'linear-gradient(135deg, #1f1f1f 0%, #3a3a3a 100%)'
  };

  function getGradient(cat) {
    return categoryGradients[cat] || categoryGradients['Default'];
  }
</script>

<div class="home-container">
  {#if errorMsg}
    <div class="auth-error-banner" style="margin: 2rem;">{errorMsg}</div>
  {/if}

  <!-- Podcast of the Week Hero Banner -->
  {#if featuredPodcast}
    <div class="hero-banner" style="background-image: linear-gradient(to right, rgba(0,0,0,0.95) 30%, rgba(0,0,0,0.5) 100%), url({featuredPodcast.artwork});">
      <div class="hero-content">
        <span class="hero-tag">PODCAST OF THE WEEK</span>
        <h1 class="hero-title">{featuredPodcast.title}</h1>
        <p class="hero-description">{featuredPodcast.description}</p>
        <div class="hero-actions">
          <button class="btn-primary" on:click={playLatestFeatured}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            Play Latest
          </button>
          <button class="btn-secondary" on:click={toggleFollow}>
            {#if isFollowed}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
              Following
            {:else}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
              Follow Show
            {/if}
          </button>
        </div>
      </div>
    </div>
  {/if}

  <div class="dashboard-body">
    <!-- Trending Carousel -->
    <section class="section">
      <h2 class="title-lg">Trending Now</h2>
      <div class="card-grid">
        {#each podcasts.slice(0, 4) as p}
          <div class="podcast-card" on:click={() => push(`/podcast/${p.id}`)}>
            <img class="podcast-card-img" src={p.artwork} alt={p.title} />
            <div class="podcast-card-title">{p.title}</div>
            <div class="podcast-card-desc">{p.description}</div>
          </div>
        {:else}
          <p class="empty-text">No trending podcasts ingested yet.</p>
        {/each}
      </div>
    </section>

    <!-- Categories list -->
    <section class="section">
      <h2 class="title-lg">Browse Categories</h2>
      <div class="genre-grid">
        {#each categories as cat}
          <div class="genre-card" style="background: {getGradient(cat)};" on:click={() => push(`/category/${cat}`)}>
            <span>{cat}</span>
          </div>
        {:else}
          <p class="empty-text">No categories found.</p>
        {/each}
      </div>
    </section>
  </div>
</div>

<style>
  .home-container {
    display: flex;
    flex-direction: column;
    width: 100%;
  }

  .hero-banner {
    min-height: 350px;
    background-size: cover;
    background-position: center;
    display: flex;
    align-items: center;
    padding: 3rem;
    position: relative;
    border-bottom: 1px solid var(--border-subtle);
  }

  .hero-content {
    max-width: 600px;
    z-index: 2;
  }

  .hero-tag {
    font-size: 0.8rem;
    font-weight: 700;
    letter-spacing: 2px;
    color: var(--text-secondary);
    display: block;
    margin-bottom: 0.75rem;
  }

  .hero-title {
    font-size: 3rem;
    font-weight: 800;
    letter-spacing: -1.5px;
    line-height: 1.1;
    margin-bottom: 1rem;
    color: #fff;
    text-shadow: 0 4px 12px rgba(0,0,0,0.5);
  }

  .hero-description {
    font-size: 1.05rem;
    color: var(--text-secondary);
    line-height: 1.5;
    margin-bottom: 1.75rem;
    text-shadow: 0 2px 6px rgba(0,0,0,0.5);
  }

  .hero-actions {
    display: flex;
    gap: 1rem;
  }

  .dashboard-body {
    padding: 2rem;
  }

  .section {
    margin-bottom: 2.5rem;
  }

  .empty-text {
    font-size: 0.95rem;
    color: var(--text-muted);
  }
</style>
