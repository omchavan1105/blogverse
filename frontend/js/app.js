/* ============================================================
   BlogVerse — Main Application Logic (Phase 2: REST APIs)
   ============================================================ */

(function () {
  'use strict';

  // ─────────────────────────────────────────────
  // 1. UTILITY FUNCTIONS
  // ─────────────────────────────────────────────

  function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  }

  function calculateReadTime(content) {
    if (!content || typeof content !== 'string') return '1 min read';
    const words = content.trim().split(/\s+/).length;
    const minutes = Math.max(1, Math.ceil(words / 200));
    return minutes + ' min read';
  }

  function showToast(message, type) {
    type = type || 'info';
    var container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.style.cssText =
        'position:fixed;top:24px;right:24px;z-index:10000;display:flex;flex-direction:column;gap:12px;pointer-events:none;';
      document.body.appendChild(container);
    }

    var toast = document.createElement('div');
    toast.className = 'toast toast-' + type;
    toast.style.cssText =
      'pointer-events:auto;min-width:280px;max-width:400px;padding:16px 20px;border-radius:12px;' +
      'font-family:"Inter",sans-serif;font-size:0.95rem;color:#fff;display:flex;align-items:center;gap:10px;' +
      'box-shadow:0 8px 32px rgba(0,0,0,0.35);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);' +
      'transform:translateX(120%);opacity:0;transition:transform 0.4s cubic-bezier(.22,1,.36,1),opacity 0.4s ease;';

    var bgMap = {
      success: 'linear-gradient(135deg,rgba(16,185,129,0.92),rgba(5,150,105,0.92))',
      error: 'linear-gradient(135deg,rgba(239,68,68,0.92),rgba(185,28,28,0.92))',
      info: 'linear-gradient(135deg,rgba(99,102,241,0.92),rgba(79,70,229,0.92))'
    };
    toast.style.background = bgMap[type] || bgMap.info;

    var iconMap = { success: '✓', error: '✕', info: 'ℹ' };
    var iconSpan = document.createElement('span');
    iconSpan.textContent = iconMap[type] || iconMap.info;
    iconSpan.style.cssText =
      'width:24px;height:24px;border-radius:50%;background:rgba(255,255,255,0.25);display:flex;' +
      'align-items:center;justify-content:center;font-weight:700;flex-shrink:0;font-size:0.85rem;';

    var msgSpan = document.createElement('span');
    msgSpan.textContent = message;

    toast.appendChild(iconSpan);
    toast.appendChild(msgSpan);
    container.appendChild(toast);

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        toast.style.transform = 'translateX(0)';
        toast.style.opacity = '1';
      });
    });

    setTimeout(function () {
      toast.style.transform = 'translateX(120%)';
      toast.style.opacity = '0';
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 450);
    }, 3000);
  }

  function truncateText(text, maxLength) {
    if (!text) return '';
    maxLength = maxLength || 150;
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).replace(/\s+\S*$/, '') + '...';
  }

  function escapeHtml(str) {
    if (!str) return '';
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  // ─────────────────────────────────────────────
  // 2. UI RENDERING FUNCTIONS
  // ─────────────────────────────────────────────

  var categoryGradients = {
    Technology: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    Travel: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    Lifestyle: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    Food: 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
    Health: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
    Finance: 'linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)',
    Education: 'linear-gradient(135deg, #fccb90 0%, #d57eeb 100%)',
    default: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%)'
  };

  var categoryIcons = {
    Technology: '💻',
    Travel: '✈️',
    Lifestyle: '🌟',
    Food: '🍕',
    Health: '💪',
    Finance: '💰',
    Education: '📚'
  };

  function renderBlogCard(blog) {
    var gradient = categoryGradients[blog.category] || categoryGradients.default;
    var icon = categoryIcons[blog.category] || '📝';
    var hasImage = blog.imageUrl && blog.imageUrl.trim() !== '';

    var imageSection;
    if (hasImage) {
      imageSection =
        '<div class="blog-card-image" style="background-image:url(\'' +
        escapeHtml(blog.imageUrl) +
        '\');background-size:cover;background-position:center;">' +
        '<div class="blog-card-image-overlay"></div></div>';
    } else {
      imageSection =
        '<div class="blog-card-image" style="background:' +
        gradient +
        ';display:flex;align-items:center;justify-content:center;">' +
        '<span style="font-size:3rem;filter:drop-shadow(0 2px 8px rgba(0,0,0,0.3));">' +
        icon +
        '</span></div>';
    }

    var tagsHtml = '';
    if (Array.isArray(blog.tags) && blog.tags.length > 0) {
      tagsHtml = '<div class="blog-card-tags">';
      blog.tags.slice(0, 3).forEach(function (tag) {
        if (tag.trim()) {
          tagsHtml += '<span class="blog-card-tag">#' + escapeHtml(tag.trim()) + '</span>';
        }
      });
      tagsHtml += '</div>';
    }

    return (
      '<div class="blog-card fadeIn" onclick="viewBlog(\'' + blog.id + '\')">' +
      imageSection +
      '<div class="blog-card-content">' +
      '<span class="blog-card-category">' + escapeHtml(blog.category || 'Uncategorized') + '</span>' +
      '<h3 class="blog-card-title">' + escapeHtml(blog.title || 'Untitled') + '</h3>' +
      '<p class="blog-card-excerpt">' + escapeHtml(truncateText(blog.content, 150)) + '</p>' +
      tagsHtml +
      '<div class="blog-card-meta">' +
      '<span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> ' +
      formatDate(blog.createdAt) +
      '</span>' +
      '<span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> ' +
      calculateReadTime(blog.content) +
      '</span>' +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }

  function renderBlogGrid(blogs) {
    var grid = document.getElementById('blogGrid');
    var emptyState = document.getElementById('emptyState');
    if (!grid) return;

    if (!blogs || blogs.length === 0) {
      grid.innerHTML = '';
      if (emptyState) emptyState.style.display = 'flex';
      updateBlogCount(0);
      return;
    }

    if (emptyState) emptyState.style.display = 'none';

    var html = '';
    blogs.forEach(function (blog) {
      html += renderBlogCard(blog);
    });
    grid.innerHTML = html;

    var cards = grid.querySelectorAll('.blog-card');
    cards.forEach(function (card, i) {
      card.style.animationDelay = (i * 0.08) + 's';
    });

    updateBlogCount(blogs.length);
  }

  function updateBlogCount(count) {
    var badge = document.getElementById('blogCount');
    if (badge) {
      badge.textContent = count + ' ' + (count === 1 ? 'Post' : 'Posts');
    }
  }

  function renderBlogDetail(blog) {
    if (!blog) {
      var main = document.querySelector('.blog-detail') || document.querySelector('main');
      if (main) {
        main.innerHTML =
          '<div style="text-align:center;padding:4rem 2rem;">' +
          '<h2 style="color:#e2e8f0;margin-bottom:1rem;">Blog Not Found</h2>' +
          '<p style="color:#94a3b8;margin-bottom:2rem;">The blog post you\'re looking for doesn\'t exist or has been removed.</p>' +
          '<a href="index.html" class="btn btn-primary">← Back to Home</a>' +
          '</div>';
      }
      return;
    }

    setText('blogTitle', blog.title);
    setText('blogCategory', blog.category || 'Uncategorized');
    setText('blogDate', formatDate(blog.createdAt));
    setText('blogReadTime', calculateReadTime(blog.content));
    setText('blogAuthor', blog.author || 'Anonymous');

    var contentEl = document.getElementById('blogContent');
    if (contentEl) {
      contentEl.innerHTML = formatContent(blog.content || '');
    }

    var heroEl = document.getElementById('blogHeroImage');
    if (heroEl) {
      if (blog.imageUrl && blog.imageUrl.trim()) {
        heroEl.style.backgroundImage = 'url(' + blog.imageUrl + ')';
        heroEl.style.display = 'block';
      } else {
        var gradient = categoryGradients[blog.category] || categoryGradients.default;
        heroEl.style.background = gradient;
        heroEl.style.display = 'block';
      }
    }

    var tagsContainer = document.getElementById('blogTags');
    if (tagsContainer && Array.isArray(blog.tags) && blog.tags.length > 0) {
      var tagsHtml = '';
      blog.tags.forEach(function (tag) {
        if (tag.trim()) {
          tagsHtml += '<span class="blog-tag">#' + escapeHtml(tag.trim()) + '</span>';
        }
      });
      tagsContainer.innerHTML = tagsHtml;
    }

    if (blog.updatedAt && blog.updatedAt !== blog.createdAt) {
      var updatedEl = document.getElementById('blogUpdatedDate');
      if (updatedEl) {
        updatedEl.textContent = 'Updated: ' + formatDate(blog.updatedAt);
        updatedEl.style.display = 'inline';
      }
    }
  }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text || '';
  }

  function formatContent(text) {
    if (!text) return '';
    return text
      .split(/\n\n+/)
      .map(function (para) {
        return '<p>' + escapeHtml(para.trim()).replace(/\n/g, '<br>') + '</p>';
      })
      .join('');
  }

  function getFieldValue(id) {
    var el = document.getElementById(id);
    return el ? el.value : '';
  }

  // ─────────────────────────────────────────────
  // 3. NAVIGATION FUNCTIONS
  // ─────────────────────────────────────────────

  window.viewBlog = function(id) {
    window.location.href = 'blog.html?id=' + encodeURIComponent(id);
  };

  window.editBlog = function(id) {
    window.location.href = 'edit.html?id=' + encodeURIComponent(id);
  };

  window.confirmDelete = async function(id) {
    if (window.confirm('Are you sure you want to delete this blog post? This action cannot be undone.')) {
      try {
        await window.blogAPI.deleteBlog(id);
        showToast('Blog post deleted successfully!', 'success');
        setTimeout(function () {
          window.location.href = 'index.html';
        }, 1000);
      } catch (error) {
        showToast('Failed to delete the blog post: ' + error, 'error');
      }
    }
  };

  // ─────────────────────────────────────────────
  // 4. PAGE-SPECIFIC INITIALIZATION
  // ─────────────────────────────────────────────

  function getCurrentPage() {
    var path = window.location.pathname.toLowerCase();
    if (path.indexOf('create.html') !== -1) return 'create';
    if (path.indexOf('edit.html') !== -1) return 'edit';
    if (path.indexOf('blog.html') !== -1) return 'blog';
    return 'index';
  }

  function getQueryParam(name) {
    var params = new URLSearchParams(window.location.search);
    return params.get(name);
  }

  // ── Index Page ────────────────────────────────
  async function initIndexPage() {
    try {
      const blogs = await window.blogAPI.getBlogs();
      renderBlogGrid(blogs);
    } catch (error) {
      showToast('Failed to load blogs.', 'error');
    }

    var searchInput = document.getElementById('searchInput');
    if (searchInput) {
      var debounceTimer;
      searchInput.addEventListener('input', function () {
        clearTimeout(debounceTimer);
        var query = searchInput.value;
        debounceTimer = setTimeout(async function () {
          try {
            const results = await window.blogAPI.searchBlogs(query);
            renderBlogGrid(results);

            var emptyState = document.getElementById('emptyState');
            if (results.length === 0 && query.trim()) {
              if (emptyState) {
                emptyState.style.display = 'flex';
                var emptyTitle = emptyState.querySelector('h3') || emptyState.querySelector('.empty-state-title');
                var emptyText = emptyState.querySelector('p') || emptyState.querySelector('.empty-state-text');
                if (emptyTitle) emptyTitle.textContent = 'No results found';
                if (emptyText) emptyText.textContent = 'Try a different search term or create a new post.';
              }
            }
          } catch (error) {
             showToast('Search failed.', 'error');
          }
        }, 250);
      });
    }

    var filterButtons = document.querySelectorAll('[data-category]');
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', async function () {
        filterButtons.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var category = btn.getAttribute('data-category');
        
        try {
          let blogs = await window.blogAPI.getBlogs();
          if (category !== 'All' && category) {
            blogs = blogs.filter(function (b) { return b.category === category; });
          }
          renderBlogGrid(blogs);
        } catch (err) {
          showToast('Failed to filter blogs.', 'error');
        }
      });
    });
  }

  // ── Create Page ───────────────────────────────
  function initCreatePage() {
    var form = document.getElementById('blogForm') || document.getElementById('createForm');
    if (!form) return;

    form.addEventListener('submit', async function (e) {
      e.preventDefault();

      var title = getFieldValue('blogTitle') || getFieldValue('title');
      var content = getFieldValue('blogContent') || getFieldValue('content');
      var category = getFieldValue('blogCategory') || getFieldValue('category');
      var tagsRaw = getFieldValue('blogTags') || getFieldValue('tags');
      var imageUrl = getFieldValue('blogImageUrl') || getFieldValue('imageUrl');
      var author = getFieldValue('blogAuthor') || getFieldValue('author');

      if (!title || !title.trim()) {
        showToast('Please enter a blog title.', 'error');
        return;
      }
      if (!content || !content.trim()) {
        showToast('Please enter blog content.', 'error');
        return;
      }

      var tags = tagsRaw
        ? tagsRaw.split(',').map(function (t) { return t.trim(); }).filter(Boolean)
        : [];

      var btn = form.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;

      try {
        await window.blogAPI.createBlog({
          title: title.trim(),
          content: content.trim(),
          category: category,
          tags: tags,
          imageUrl: imageUrl.trim(),
          author: author.trim() || 'Anonymous'
        });
        showToast('Blog post created successfully!', 'success');
        setTimeout(function () {
          window.location.href = 'index.html';
        }, 1000);
      } catch (error) {
        showToast('Failed to create blog post: ' + error, 'error');
        if (btn) btn.disabled = false;
      }
    });
  }

  // ── Edit Page ─────────────────────────────────
  async function initEditPage() {
    var id = getQueryParam('id');
    if (!id) {
      showToast('No blog ID provided.', 'error');
      setTimeout(function () { window.location.href = 'index.html'; }, 1500);
      return;
    }

    try {
      const blog = await window.blogAPI.getBlogById(id);
      
      var tEl = document.getElementById('blogTitle') || document.getElementById('title');
      var cEl = document.getElementById('blogContent') || document.getElementById('content');
      var catEl = document.getElementById('blogCategory') || document.getElementById('category');
      var tagEl = document.getElementById('blogTags') || document.getElementById('tags');
      var imgEl = document.getElementById('blogImageUrl') || document.getElementById('imageUrl');

      if (tEl) tEl.value = blog.title || '';
      if (cEl) cEl.value = blog.content || '';
      if (catEl) catEl.value = blog.category || 'Technology';
      if (imgEl) imgEl.value = blog.imageUrl || '';
      if (tagEl && Array.isArray(blog.tags)) {
        tagEl.value = blog.tags.join(', ');
      }

      var btnDelete = document.getElementById('btnDelete');
      if (btnDelete) {
        btnDelete.addEventListener('click', function () {
          window.confirmDelete(id);
        });
      }

      var form = document.getElementById('blogForm') || document.getElementById('editForm');
      if (form) {
        form.addEventListener('submit', async function (e) {
          e.preventDefault();

          var title = tEl ? tEl.value : '';
          var content = cEl ? cEl.value : '';
          var category = catEl ? catEl.value : '';
          var tagsRaw = tagEl ? tagEl.value : '';
          var imageUrl = imgEl ? imgEl.value : '';

          if (!title || !title.trim()) {
            showToast('Please enter a blog title.', 'error');
            return;
          }
          if (!content || !content.trim()) {
            showToast('Please enter blog content.', 'error');
            return;
          }

          var tags = tagsRaw
            ? tagsRaw.split(',').map(function (t) { return t.trim(); }).filter(Boolean)
            : [];

          var submitBtn = form.querySelector('button[type="submit"]');
          if (submitBtn) submitBtn.disabled = true;

          try {
            await window.blogAPI.updateBlog(id, {
              title: title.trim(),
              content: content.trim(),
              category: category,
              tags: tags,
              imageUrl: imageUrl.trim()
            });
            showToast('Blog post updated successfully!', 'success');
            setTimeout(function () {
              window.location.href = 'blog.html?id=' + encodeURIComponent(id);
            }, 1000);
          } catch (error) {
            showToast('Failed to update blog post: ' + error, 'error');
            if (submitBtn) submitBtn.disabled = false;
          }
        });
      }
    } catch (error) {
      showToast('Blog not found or could not be loaded.', 'error');
      setTimeout(function () { window.location.href = 'index.html'; }, 1500);
    }
  }

  // ── Blog Detail Page ──────────────────────────
  async function initBlogPage() {
    var id = getQueryParam('id');
    if (!id) {
      renderBlogDetail(null);
      return;
    }

    try {
      const blog = await window.blogAPI.getBlogById(id);
      renderBlogDetail(blog);
      
      var btnEdit = document.getElementById('btnEdit');
      if (btnEdit) {
        btnEdit.addEventListener('click', function () {
          window.editBlog(id);
        });
      }

      var btnDelete = document.getElementById('btnDelete');
      if (btnDelete) {
        btnDelete.addEventListener('click', function () {
          window.confirmDelete(id);
        });
      }
    } catch (error) {
      renderBlogDetail(null);
    }
  }

  // ─────────────────────────────────────────────
  // 5. MAIN INIT
  // ─────────────────────────────────────────────

  window.logoutUser = function() {
    window.blogAPI.logout();
    window.location.href = 'index.html';
  };

  function updateNav() {
    const user = window.blogAPI.getCurrentUser();
    const navLinks = document.querySelector('.nav-links');
    if (!navLinks) return;

    if (user) {
      // User is logged in
      const adminLink = user.role === 'admin' ? `<a href="admin.html" style="color:#f59e0b;">Dashboard</a>` : '';
      navLinks.innerHTML = `
        <a href="index.html">Home</a>
        <a href="create.html">Create</a>
        ${adminLink}
        <span style="color: #6c63ff; font-weight: 500; margin-left: 10px;">Hi, ${escapeHtml(user.username)}</span>
        <a href="#" onclick="logoutUser()" style="color: #ef4444;">Logout</a>
      `;
    } else {
      // User is not logged in
      navLinks.innerHTML = `
        <a href="index.html">Home</a>
        <a href="login.html">Login</a>
        <a href="register.html">Register</a>
      `;
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    updateNav();
    var page = getCurrentPage();

    switch (page) {
      case 'create':
        if (!window.blogAPI.getCurrentUser()) {
          showToast('Please login to create a post', 'error');
          setTimeout(() => { window.location.href = 'login.html'; }, 1000);
          return;
        }
        initCreatePage();
        break;
      case 'edit':
        if (!window.blogAPI.getCurrentUser()) {
          showToast('Please login to edit a post', 'error');
          setTimeout(() => { window.location.href = 'login.html'; }, 1000);
          return;
        }
        initEditPage();
        break;
      case 'blog':
        initBlogPage();
        break;
      case 'index':
      default:
        initIndexPage();
        break;
    }
  });
})();
