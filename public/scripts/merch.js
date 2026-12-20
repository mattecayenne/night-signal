for (const purchase of document.querySelectorAll('[data-merch-purchase]')) {
  if (!(purchase instanceof HTMLElement)) continue;
  const select = purchase.querySelector('[data-merch-size]');
  const buy = purchase.querySelector('[data-merch-buy]');
  const status = purchase.querySelector('[data-merch-status]');
  if (!(select instanceof HTMLSelectElement) || !(buy instanceof HTMLAnchorElement) || !(status instanceof HTMLElement)) continue;

  const update = () => {
    const selected = select.selectedOptions[0];
    const url = selected?.dataset.checkout;
    if (url) {
      buy.href = url;
      buy.setAttribute('aria-label', `Buy ${purchase.dataset.productName}, size ${selected.value}`);
    } else {
      buy.removeAttribute('href');
    }
    buy.hidden = !url;
    status.hidden = Boolean(url);
  };

  select.addEventListener('change', update);
  window.addEventListener('pageshow', update);
  update();
  select.disabled = false;
}
