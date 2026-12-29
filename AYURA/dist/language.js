// Only a fresh visit to the default homepage uses the saved choice.
try {
  if (location.pathname === '/' && !location.hash && !document.referrer.startsWith(location.origin + '/') &&
      performance.getEntriesByType('navigation')[0]?.type === 'navigate' &&
      localStorage.getItem('ayura-language') === 'si') location.replace('/si/' + location.search)
} catch {}
