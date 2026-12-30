try {
  document.documentElement.dataset.theme = localStorage.getItem('theme') || 'System'
} catch { document.documentElement.dataset.theme = 'System' }
