// Language menu of the ranking pages: each option is that language's own address.
const menu = document.getElementById('lang');
menu?.addEventListener('change', () => { try { localStorage.setItem('lang', menu.selectedOptions[0].lang); } catch {} location.href = menu.value; });
