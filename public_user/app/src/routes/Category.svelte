<script>
  import { onMount } from 'svelte';
  import { push } from 'svelte-spa-router';

  export let params = {};
  let categoryName = '';
  let podcasts = [];
  let categories = [];
  let activeFilter = 'popular'; // 'popular' | 'newest' | 'top_rated'
  let loading = true;

  // Watch for route parameter updates (Svelte reactive block)
  $: {
    if (params.slug) {
      categoryName = decodeURIComponent(params.slug);
      loadPodcasts();
    }
  }

  async function loadPodcasts() {
    loading = true;
    try {
      if (categoryName === 'all') {
        const catRes = await fetch('http://localhost:4000/api/categories');
        categories = await catRes.json();
      } else {
        const url = `http://localhost:4000/api/podcasts?category=${encodeURIComponent(categoryName)}`;
        const res = await fetch(url);
        podcasts = await res.json();
      }
    } catch(e) {
      console.error(e);
    } finally {
      loading = false;
    }
  }

  // Reactive sorting logic based on filter
  $: sortedPodcasts = (() => {
    let result = [...podcasts];
    if (activeFilter === 'newest') {
      // Sort by local SQLite ID descending
      return result.sort((a, b) => b.id - a.id);
    } else if (activeFilter === 'top_rated') {
      // Mock ratings or sort featured first
      return result.sort((a, b) => b.featured - a.featured);
    } else {
      // Popular (default order)
      return result;
    }
  })();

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

<div class="category-page">
  {#if categoryName === 'all'}
    <!-- Categories List View -->
    <header class="category-header">
      <h1 class="title-xl">Browse All Categories</h1>
    </header>
    
    <div class="category-body">
      <div class="genre-grid">
        {#each categories as cat}
          <div class="genre-card" style="background: {getGradient(cat)};" on:click={() => push(`/category/${cat}`)}>
            <span>{cat}</span>
          </div>
        {:else}
          <p class="empty-text">No categories found.</p>
        {/each}
      </div>
    </div>
  {:else}
    <!-- Category Detail View -->
    <header class="category-detail-header">
      <button class="back-btn" on:click={() => push('/category/all')}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" x2="5" y1="12" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
        Back to categories
      </button>
      
      <div class="header-main">
        <span class="category-tag">GENRE</span>
        <h1 class="title-xl">{categoryName}</h1>
      </div>

      <!-- Filters segment -->
      <div class="filter-bar">
        <button 
          class="filter-tab" 
          class:active={activeFilter === 'popular'}
          on:click={() => activeFilter = 'popular'}
        >
          Popular
        </button>
        <button 
          class="filter-tab" 
          class:active={activeFilter === 'newest'}
          on:click={() => activeFilter = 'newest'}
        >
          Newest
        </button>
        <button 
          class="filter-tab" 
          class:active={activeFilter === 'top_rated'}
          on:click={() => activeFilter = 'top_rated'}
        >
          Top Rated
        </button>
      </div>
    </header>

    <div class="category-body">
      {#if loading}
        <p class="loading-text">Loading catalog…</p>
      {:else}
        <div class="card-grid">
          {#each sortedPodcasts as p}
            <div class="podcast-card" on:click={() => push(`/podcast/${p.id}`)}>
              <img class="podcast-card-img" src={p.artwork} alt={p.title} />
              <div class="podcast-card-title">{p.title}</div>
              <div class="podcast-card-desc">{p.description}</div>
            </div>
          {:else}
            <p class="empty-text">No podcasts found in this category.</p>
          {/each}
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .category-page {
    padding: 2rem;
  }

  .category-header {
    margin-bottom: 2rem;
  }

  .category-detail-header {
    margin-bottom: 2.5rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .back-btn {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--text-secondary);
    font-size: 0.9rem;
    font-weight: 500;
  }

  .back-btn:hover {
    color: var(--text-primary);
  }

  .header-main {
    margin-top: 0.5rem;
  }

  .category-tag {
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 1.5px;
    color: var(--text-secondary);
    display: block;
    margin-bottom: 0.25rem;
  }

  .filter-bar {
    display: flex;
    gap: 0.75rem;
    border-bottom: 1px solid var(--border-subtle);
    padding-bottom: 0.75rem;
  }

  .filter-tab {
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--text-secondary);
    padding: 0.4rem 0.8rem;
    border-radius: 6px;
  }

  .filter-tab:hover {
    color: var(--text-primary);
    background-color: rgba(255, 255, 255, 0.05);
  }

  .filter-tab.active {
    color: #000;
    background-color: var(--accent-light);
  }

  .loading-text, .empty-text {
    font-size: 0.95rem;
    color: var(--text-muted);
  }
</style>
