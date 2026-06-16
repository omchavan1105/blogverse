/* ============================================================
   BlogVerse — Admin Dashboard Logic (Phase 6)
   ============================================================ */

(function () {
  'use strict';

  function showToast(message, type) {
    type = type || 'info';
    var container = document.getElementById('toastContainer');
    if (!container) return;

    var toast = document.createElement('div');
    toast.className = 'toast toast-' + type;
    toast.style.cssText =
      'pointer-events:auto;min-width:280px;max-width:400px;padding:16px 20px;border-radius:12px;' +
      'font-family:"Inter",sans-serif;font-size:0.95rem;color:#fff;display:flex;align-items:center;gap:10px;' +
      'box-shadow:0 8px 32px rgba(0,0,0,0.35);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);' +
      'transform:translateX(120%);opacity:0;transition:transform 0.4s cubic-bezier(.22,1,.36,1),opacity 0.4s ease;';

    var bgMap = {
      success: 'linear-gradient(135deg,rgba(16,185,129,0.92),rgba(5,150,105,0.92))',
      error: 'linear-gradient(135deg,rgba(239,68,68,0.92),rgba(185,28,28,0.92))'
    };
    toast.style.background = bgMap[type] || bgMap.error;

    var msgSpan = document.createElement('span');
    msgSpan.textContent = message;
    toast.appendChild(msgSpan);
    container.appendChild(toast);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        toast.style.transform = 'translateX(0)';
        toast.style.opacity = '1';
      });
    });

    setTimeout(() => {
      toast.style.transform = 'translateX(120%)';
      toast.style.opacity = '0';
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 450);
    }, 3000);
  }

  function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  async function loadDashboard() {
    try {
      const [users, blogs] = await Promise.all([
        window.blogAPI.getAllUsers(),
        window.blogAPI.getBlogs()
      ]);

      document.getElementById('totalUsers').textContent = users.length;
      document.getElementById('totalBlogs').textContent = blogs.length;

      const usersTbody = document.querySelector('#usersTable tbody');
      usersTbody.innerHTML = users.map(user => `
        <tr>
          <td>${user.username}</td>
          <td>${user.email}</td>
          <td><span style="padding:4px 8px;border-radius:4px;background:${user.role === 'admin' ? 'rgba(108,99,255,0.2)' : 'rgba(255,255,255,0.1)'};color:${user.role === 'admin' ? '#6c63ff' : '#f0f0f5'};font-size:0.8rem;">${user.role}</span></td>
          <td>${formatDate(user.createdAt)}</td>
          <td>
            ${user.role !== 'admin' ? `<button class="action-btn" onclick="adminDeleteUser('${user.id}')">Delete</button>` : ''}
          </td>
        </tr>
      `).join('');

      const blogsTbody = document.querySelector('#blogsTable tbody');
      blogsTbody.innerHTML = blogs.map(blog => `
        <tr>
          <td><a href="blog.html?id=${blog.id}" style="color:#f0f0f5;text-decoration:none;">${blog.title}</a></td>
          <td>${blog.author}</td>
          <td>${blog.category}</td>
          <td>${formatDate(blog.createdAt)}</td>
          <td>
            <button class="action-btn" onclick="adminDeleteBlog('${blog.id}')">Delete</button>
          </td>
        </tr>
      `).join('');

    } catch (error) {
      showToast('Error loading dashboard data: ' + error, 'error');
    }
  }

  window.adminDeleteUser = async function(id) {
    if (confirm('Are you sure you want to delete this user?')) {
      try {
        await window.blogAPI.deleteUser(id);
        showToast('User deleted successfully', 'success');
        loadDashboard();
      } catch (error) {
        showToast(error, 'error');
      }
    }
  };

  window.adminDeleteBlog = async function(id) {
    if (confirm('Are you sure you want to delete this blog?')) {
      try {
        await window.blogAPI.deleteBlog(id);
        showToast('Blog deleted successfully', 'success');
        loadDashboard();
      } catch (error) {
        showToast(error, 'error');
      }
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    const user = window.blogAPI.getCurrentUser();
    if (!user || user.role !== 'admin') {
      showToast('Access Denied. Admins only.', 'error');
      setTimeout(() => { window.location.href = 'index.html'; }, 1500);
      return;
    }
    loadDashboard();
  });

})();
