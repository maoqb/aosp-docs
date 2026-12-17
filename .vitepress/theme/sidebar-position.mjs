// VitePress highlights the current route; scroll only its sidebar, not the document.
export async function positionActiveSidebar(doc, nextTick, isCurrent = () => true) {
  const sidebar = doc.querySelector('.VPSidebar')
  const active = sidebar?.querySelector('.VPSidebarItem.is-link.is-active > .item')
  if (!active || !isCurrent()) return

  // VitePress opens active branches by default. Reopen manually collapsed
  // ancestors as well (e.g. navigating between articles in the same folder).
  for (let node = active.parentElement?.parentElement; node && node !== sidebar; node = node.parentElement) {
    if (node.matches('.VPSidebarItem.collapsed')) {
      const caret = node.querySelector(':scope > .item > .caret')
      caret?.click()
    }
  }
  await nextTick()
  if (!isCurrent() || !active.isConnected || !active.getClientRects().length) return

  const viewport = sidebar.getBoundingClientRect()
  const row = active.getBoundingClientRect()
  sidebar.scrollTop += row.top - viewport.top - (sidebar.clientHeight - row.height) / 2
}
