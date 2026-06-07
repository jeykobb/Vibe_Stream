<script>
  import { onMount } from 'svelte';
  import { push } from 'svelte-spa-router';

  let searchQuery = '';
  let searchResults = [];
  let trendingTags = ['Technology', 'Business', 'Design', 'Ambient'];
  let categories = [];
  let isSearching = false;

  onMount(async () => {
    try {
      const catRes = await fetch('http://localhost:4000/api/categories');
      categories = await catRes.json();
    } catch(e){}
  });

  // Watch for search query changes and trigger fetch
  $: {
    if (searchQuery.trim().length > 0) {
      performSearch(searchQuery);
    } else {
      searchResults = [];
    }
  }

  async function performSearch(query) {
    isSearching = true;
    try {
      const res = await fetch(`http://localhost:4000/api/podcasts?q=${encodeURIComponent(query)}`);
      searchResults = await res.json();
    } catch(e) {
      console.error(e);
    } finally {
      isSearching = false;
    }
  }

  function handleTagClick(tag) {
    searchQuery = tag;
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

<div class="search-container">
  <!-- Search Bar Header -->
  <header class="search-header">
    <div class="search-input-wrapper">
      <svg class="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg>
      <input 
        type="text" 
        placeholder="Search artists, podcasts, categories..." 
        bind:value={searchQuery}
        class="search-input-field"
      />
      <div class="search-shortcut">CMD K</div>
    </div>
    
    <!-- Trending tags bar -->
    <div class="trending-tags-row">
      <span class="trending-label">Trending:</span>
      {#each trendingTags as tag}
        <button class="tag-pill" on:click={() => handleTagClick(tag)}>{tag}</button>
      {/each}
    </div>
  </header>

  <div class="search-body">
    {#if searchQuery.trim().length > 0}
      <!-- Search Results display -->
      {#if isSearching}
        <p class="status-text">Searching database...</p>
      {:else if searchResults.length > 0}
        <div class="results-layout">
          <!-- Split pane top result if match is good -->
          <div class="top-result-pane">
            <h2 class="title-lg">Top Result</h2>
            <div class="top-result-card" on:click={() => push(`/podcast/${searchResults[0].id}`)}>
              <img src={searchResults[0].artwork} alt="art" class="top-result-img" />
              <div class="top-result-details">
                <h3 class="top-result-title">{searchResults[0].title}</h3>
                <span class="top-result-badge">PODCAST</span>
                <p class="top-result-desc">{searchResults[0].description}</p>
              </div>
            </div>
          </div>
          
          <!-- Remaining matches list -->
          <div class="all-results-pane">
            <h2 class="title-lg">All Matches</h2>
            <div class="results-list">
              {#each searchResults.slice(1) as p}
                <div class="result-list-item" on:click={() => push(`/podcast/${p.id}`)}>
                  <img src={p.artwork} alt="art" class="result-item-img" />
                  <div class="result-item-info">
                    <span class="result-item-title">{p.title}</span>
                    <span class="result-item-category">{p.category}</span>
                  </div>
                </div>
              {/each}
            </div>
          </div>
        </div>

        <!-- Full grid of search results -->
        <section class="section" style="margin-top:2.5rem;">
          <h2 class="title-lg">All Matching Shows</h2>
          <div class="card-grid">
            {#each searchResults as p}
              <div class="podcast-card" on:click={() => push(`/podcast/${p.id}`)}>
                <img class="podcast-card-img" src={p.artwork} alt={p.title} />
                <div class="podcast-card-title">{p.title}</div>
                <div class="podcast-card-desc">{p.description}</div>
              </div>
            {/each}
          </div>
        </section>
      {:else}
        <p class="status-text">No podcasts or artists matching "{searchQuery}" found.</p>
      {/if}
    {:else}
      <!-- Initial view: Browse Genres -->
      <section class="section">
        <h2 class="title-lg">Browse Genres</h2>
        <div class="genre-grid">
          {#each categories as cat}
            <div class="genre-card" style="background: {getGradient(cat)};" on:click={() => push(`/category/${cat}`)}>
              <span>{cat}</span>
            </div>
          {:else}
            <p class="status-text">No genres available.</p>
          {/each}
        </div>
      </section>
    {/if}
  </div>
</div>

<style>
  .search-container {
    padding: 2rem;
  }

  .search-header {
    margin-bottom: 2.5rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .search-input-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    max-width: 600px;
  }

  .search-icon {
    position: absolute;
    left: 1.25rem;
    color: var(--text-secondary);
  }

  .search-input-field {
    padding: 1rem 3.5rem 1rem 3rem;
    font-size: 1.1rem;
    background-color: #121212;
    border-radius: 50px;
    border: 1px solid var(--border-subtle);
  }

  .search-input-field:focus {
    border-color: var(--border-focus);
    background-color: #1a1a1a;
  }

  .search-shortcut {
    position: absolute;
    right: 1.25rem;
    background-color: #222;
    color: var(--text-muted);
    font-size: 0.75rem;
    padding: 0.25rem 0.5rem;
    border-radius: 4px;
    font-family: monospace;
    pointer-events: none;
    border: 1px solid #333;
  }

  .trending-tags-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-wrap: wrap;
    font-size: 0.9rem;
  }

  .trending-label {
    color: var(--text-secondary);
    font-weight: 500;
  }

  .tag-pill {
    background-color: #151515;
    border: 1px solid var(--border-subtle);
    padding: 0.4rem 1rem;
    border-radius: 20px;
    font-size: 0.85rem;
  }

  .tag-pill:hover {
    background-color: #222;
    border-color: var(--border-focus);
  }

  .status-text {
    font-size: 0.95rem;
    color: var(--text-muted);
  }

  /* Results layout grids */
  .results-layout {
    display: grid;
    grid-template-columns: 2fr 3fr;
    gap: 2rem;
    margin-bottom: 2rem;
  }

  @media (max-width: 900px) {
    .results-layout {
      grid-template-columns: 1fr;
    }
  }

  .top-result-card {
    background-color: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: 12px;
    padding: 2rem;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    transition: var(--transition-smooth);
    height: 100%;
  }

  .top-result-card:hover {
    background-color: var(--bg-card-hover);
    transform: translateY(-2px);
  }

  .top-result-img {
    width: 120px;
    height: 120px;
    border-radius: 12px;
    object-fit: cover;
    background-color: #222;
    box-shadow: 0 8px 16px rgba(0,0,0,0.5);
  }

  .top-result-title {
    font-size: 2rem;
    font-weight: 800;
    letter-spacing: -1px;
    color: #fff;
  }

  .top-result-badge {
    display: inline-block;
    font-size: 0.7rem;
    font-weight: 700;
    background-color: #222;
    padding: 0.25rem 0.6rem;
    border-radius: 20px;
    letter-spacing: 1px;
    margin-top: 0.5rem;
    border: 1px solid #333;
  }

  .top-result-desc {
    font-size: 0.9rem;
    color: var(--text-secondary);
    line-height: 1.5;
    margin-top: 1rem;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .results-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .result-list-item {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.75rem;
    background-color: #121212;
    border-radius: 8px;
    cursor: pointer;
    transition: var(--transition-smooth);
    border: 1px solid transparent;
  }

  .result-list-item:hover {
    background-color: #181818;
    border-color: var(--border-subtle);
  }

  .result-item-img {
    width: 50px;
    height: 50px;
    border-radius: 6px;
    object-fit: cover;
  }

  .result-item-info {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .result-item-title {
    font-weight: 600;
    font-size: 0.95rem;
  }

  .result-item-category {
    font-size: 0.8rem;
    color: var(--text-secondary);
  }
</style>
