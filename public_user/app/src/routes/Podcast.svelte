<script>
  import { onMount } from 'svelte';
  import { push } from 'svelte-spa-router';
  import { user, token, currentTrack } from '../stores.js';

  export let params = {};
  let podcast = null;
  let isFollowed = false;
  let ratingStats = { averageRating: 0, totalRatings: 0 };
  let userRating = 0;
  let reviewText = '';
  let ratingHoverValue = 0;
  let loading = true;
  let errorMsg = '';
  let showReviewForm = false;

  // React to parameter change
  $: {
    if (params.id) {
      loadPodcastData();
    }
  }

  async function loadPodcastData() {
    loading = true;
    errorMsg = '';
    const id = params.id;
    try {
      const res = await fetch(`http://localhost:4000/api/podcasts/${id}`);
      if (!res.ok) {
        throw new Error('Podcast not found');
      }
      podcast = await res.json();
      
      // Load interactive data if logged in
      if ($user && $token) {
        await Promise.all([
          loadFollowStatus(),
          loadRatingStats()
        ]);
      }
    } catch(err) {
      errorMsg = err.message;
    } finally {
      loading = false;
    }
  }

  async function loadFollowStatus() {
    try {
      const res = await fetch(`http://localhost:4000/api/podcasts/${podcast.id}/follow-status`, {
        headers: { 'Authorization': `Bearer ${$token}` }
      });
      const data = await res.json();
      isFollowed = data.followed;
    } catch(e){}
  }

  async function loadRatingStats() {
    try {
      const res = await fetch(`http://localhost:4000/api/podcasts/${podcast.id}/rating`, {
        headers: { 'Authorization': `Bearer ${$token}` }
      });
      const data = await res.json();
      ratingStats = {
        averageRating: data.averageRating || 0,
        totalRatings: data.totalRatings || 0
      };
      if (data.userRating) {
        userRating = data.userRating.rating;
        reviewText = data.userRating.review_text;
      }
    } catch(e){}
  }

  async function toggleFollow() {
    if (!$user || !$token) {
      push('/login');
      return;
    }
    try {
      const res = await fetch(`http://localhost:4000/api/podcasts/${podcast.id}/follow`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${$token}` }
      });
      const data = await res.json();
      isFollowed = data.followed;
    } catch(e){}
  }

  async function submitRating() {
    if (!$user || !$token) {
      push('/login');
      return;
    }
    if (userRating < 1 || userRating > 5) {
      alert('Please select a star rating first.');
      return;
    }
    try {
      const res = await fetch(`http://localhost:4000/api/podcasts/${podcast.id}/rate`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${$token}` 
        },
        body: JSON.stringify({ rating: userRating, reviewText })
      });
      if (res.ok) {
        showReviewForm = false;
        await loadRatingStats();
        alert('Thank you for rating this show!');
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to submit rating.');
      }
    } catch(e){
      alert('Network error submitting rating.');
    }
  }

  function playEpisode(ep) {
    // Add podcast details to the track object for Player view
    ep.podcast_title = podcast.title;
    ep.artwork = podcast.artwork;
    
    currentTrack.set(ep);
  }

  function playLatest() {
    if (podcast.episodes && podcast.episodes.length > 0) {
      playEpisode(podcast.episodes[0]);
    } else {
      alert('This show has no episodes available.');
    }
  }

  function formatDuration(sec) {
    if (!sec) return '00:00';
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    if (hrs > 0) {
      return `${hrs}h ${mins}m`;
    }
    return `${mins} min`;
  }
</script>

<div class="podcast-detail-container">
  {#if loading}
    <p class="loading-state">Loading show details...</p>
  {:else if errorMsg}
    <div class="auth-error-banner" style="margin:2rem;">{errorMsg}</div>
    <button class="btn-secondary" style="margin-left:2rem;" on:click={() => push('/')}>Back to Home</button>
  {:else if podcast}
    <!-- Detail Hero -->
    <div class="podcast-hero">
      <img src={podcast.artwork} alt={podcast.title} class="podcast-hero-art" />
      <div class="podcast-hero-info">
        <span class="category-badge">{podcast.category}</span>
        <h1 class="podcast-title-lg">{podcast.title}</h1>
        <p class="podcast-desc-text">{podcast.description}</p>
        
        <!-- Ratings stars summary -->
        <div class="rating-summary">
          <div class="stars">
            {#each Array(5) as _, i}
              <svg 
                width="16" 
                height="16" 
                viewBox="0 0 24 24" 
                fill={i < Math.round(ratingStats.averageRating) ? 'currentColor' : 'none'} 
                stroke="currentColor" 
                stroke-width="2" 
                class="star-icon"
              >
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
            {/each}
          </div>
          <span class="rating-text">
            {ratingStats.averageRating} ({ratingStats.totalRatings} ratings)
          </span>
        </div>

        <div class="podcast-actions">
          <button class="btn-primary" on:click={playLatest}>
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

          {#if $user}
            <button class="btn-secondary" on:click={() => showReviewForm = !showReviewForm}>
              Rate Show
            </button>
          {/if}
        </div>
      </div>
    </div>

    <!-- Rating / Review Form Overlay or expander -->
    {#if showReviewForm}
      <div class="review-form-panel">
        <h3 class="title-md">Submit Your Rating</h3>
        <div class="interactive-stars">
          {#each Array(5) as _, i}
            <button 
              type="button" 
              class="star-btn"
              on:click={() => userRating = i + 1}
              on:mouseenter={() => ratingHoverValue = i + 1}
              on:mouseleave={() => ratingHoverValue = 0}
            >
              <svg 
                width="28" 
                height="28" 
                viewBox="0 0 24 24" 
                fill={i < (ratingHoverValue || userRating) ? 'currentColor' : 'none'} 
                stroke="currentColor" 
                stroke-width="1.5"
                class="star-large"
              >
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
            </button>
          {/each}
        </div>
        <div class="auth-field" style="margin-top:1rem;">
          <label class="auth-label" for="review">Your Review (Optional)</label>
          <textarea 
            id="review"
            rows="3"
            placeholder="Write your review or thoughts about the show here..."
            bind:value={reviewText}
            class="review-textarea"
          ></textarea>
        </div>
        <div style="display:flex;gap:0.75rem;margin-top:1rem;">
          <button class="btn-primary" on:click={submitRating}>Submit</button>
          <button class="btn-secondary" on:click={() => showReviewForm = false}>Cancel</button>
        </div>
      </div>
    {/if}

    <!-- Episodes Grid/List -->
    <div class="episodes-section">
      <h2 class="title-lg">Episodes ({podcast.episodes ? podcast.episodes.length : 0})</h2>
      <div class="episodes-list">
        {#if podcast.episodes && podcast.episodes.length > 0}
          {#each podcast.episodes as ep, i}
            <div class="episode-row">
              <div class="episode-index">{i + 1}</div>
              <div class="episode-details">
                <h4 class="episode-title">{ep.title}</h4>
                <p class="episode-desc">{ep.description}</p>
                <div class="episode-meta">
                  <span>Published {ep.published_at}</span>
                  <span class="meta-dot">&bull;</span>
                  <span>{formatDuration(ep.duration)}</span>
                </div>
              </div>
              <button class="play-episode-btn" on:click={() => playEpisode(ep)}>
                <!-- Play Triangle Icon -->
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              </button>
            </div>
          {/each}
        {:else}
          <p class="empty-text">No episodes are published for this podcast.</p>
        {/if}
      </div>
    </div>
  {/if}
</div>

<style>
  .podcast-detail-container {
    padding: 2rem;
  }

  .loading-state {
    font-size: 0.95rem;
    color: var(--text-muted);
  }

  .podcast-hero {
    display: flex;
    gap: 2.5rem;
    margin-bottom: 3rem;
    align-items: flex-start;
  }

  @media (max-width: 768px) {
    .podcast-hero {
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 1.5rem;
    }
  }

  .podcast-hero-art {
    width: 200px;
    height: 200px;
    border-radius: 12px;
    object-fit: cover;
    background-color: #222;
    box-shadow: 0 10px 25px rgba(0,0,0,0.4);
    flex-shrink: 0;
  }

  .podcast-hero-info {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .category-badge {
    font-size: 0.75rem;
    font-weight: 700;
    color: var(--text-secondary);
    letter-spacing: 1px;
    text-transform: uppercase;
  }

  .podcast-title-lg {
    font-size: 2.5rem;
    font-weight: 800;
    letter-spacing: -1px;
    color: #fff;
    line-height: 1.1;
  }

  .podcast-desc-text {
    font-size: 1rem;
    color: var(--text-secondary);
    line-height: 1.5;
    max-width: 700px;
  }

  .rating-summary {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .stars {
    display: flex;
    color: #ffd700;
  }

  .rating-text {
    font-size: 0.9rem;
    color: var(--text-secondary);
    font-weight: 500;
  }

  .podcast-actions {
    display: flex;
    gap: 0.75rem;
    margin-top: 1rem;
  }

  /* Review Form */
  .review-form-panel {
    background-color: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: 12px;
    padding: 1.5rem;
    margin-bottom: 2.5rem;
    max-width: 600px;
  }

  .interactive-stars {
    display: flex;
    gap: 0.5rem;
    color: #ffd700;
    margin-bottom: 1rem;
  }

  .star-btn {
    padding: 0;
    color: #ffd700;
  }

  .star-large:hover {
    transform: scale(1.1);
  }

  .review-textarea {
    background-color: #111;
    color: #fff;
    border: 1px solid var(--border-subtle);
    border-radius: 6px;
    padding: 0.75rem;
    width: 100%;
    outline: none;
    font-family: inherit;
    resize: vertical;
  }

  .review-textarea:focus {
    border-color: var(--border-focus);
  }

  /* Episodes List */
  .episodes-section {
    border-top: 1px solid var(--border-subtle);
    padding-top: 2rem;
  }

  .episodes-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-top: 1.5rem;
  }

  .episode-row {
    display: flex;
    align-items: center;
    padding: 1.25rem 1.5rem;
    background-color: #0d0d0d;
    border: 1px solid var(--border-subtle);
    border-radius: 8px;
    transition: var(--transition-smooth);
    gap: 1.5rem;
  }

  .episode-row:hover {
    background-color: #141414;
    border-color: var(--border-focus);
  }

  .episode-index {
    font-size: 1rem;
    color: var(--text-muted);
    font-weight: 600;
    width: 24px;
    text-align: center;
  }

  .episode-details {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .episode-title {
    font-size: 1.05rem;
    font-weight: 600;
    color: #fff;
  }

  .episode-desc {
    font-size: 0.88rem;
    color: var(--text-secondary);
    line-height: 1.4;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .episode-meta {
    font-size: 0.8rem;
    color: var(--text-muted);
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-top: 0.25rem;
  }

  .meta-dot {
    font-weight: bold;
  }

  .play-episode-btn {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background-color: var(--accent-light);
    color: #000;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-shadow: 0 4px 10px rgba(0,0,0,0.3);
  }

  .play-episode-btn:hover {
    background-color: var(--accent-white);
    transform: scale(1.05);
  }

  .empty-text {
    font-size: 0.95rem;
    color: var(--text-muted);
  }
</style>
