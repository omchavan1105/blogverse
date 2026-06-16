/* ============================================================
   BlogVerse — Auth Logic (Phase 5)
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

  document.addEventListener('DOMContentLoaded', function () {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    if (loginForm) {
      loginForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const btn = document.getElementById('loginBtn');
        
        try {
          btn.disabled = true;
          btn.textContent = 'Logging in...';
          await window.blogAPI.login(email, password);
          showToast('Login successful!', 'success');
          setTimeout(() => { window.location.href = 'index.html'; }, 1000);
        } catch (error) {
          showToast(error, 'error');
          btn.disabled = false;
          btn.textContent = 'Login';
        }
      });
    }

    if (registerForm) {
      registerForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const btn = document.getElementById('registerBtn');
        
        try {
          btn.disabled = true;
          btn.textContent = 'Registering...';
          await window.blogAPI.register(username, email, password);
          showToast('Registration successful!', 'success');
          setTimeout(() => { window.location.href = 'index.html'; }, 1000);
        } catch (error) {
          showToast(error, 'error');
          btn.disabled = false;
          btn.textContent = 'Register';
        }
      });
    }
  });

})();
