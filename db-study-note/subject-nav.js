"use strict";

// Keep the index snapshot on its history entry, even for repeated back/forward.
function setupSubjectSwitch(nav) {
  const groups = () => [...document.querySelectorAll("main details")];
  const key = group => group.id || group.querySelector("summary").textContent;
  function remember(href) {
    const subjectReturn = href ? {
      y: window.scrollY, href,
      groups: groups().map(group => [key(group), group.open])
    } : null;
    history.replaceState({...history.state, subjectReturn}, "");
  }
  document.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (nav.contains(link)) remember(link.href);
    else if (history.state?.subjectReturn) remember(null); // Let normal lesson returns take precedence.
  });
  window.addEventListener("pagehide", () => {
    if (history.state?.subjectReturn) remember(history.state.subjectReturn.href);
  });
  return function restoreSubjectSwitch() {
    const saved = history.state?.subjectReturn;
    if (!saved) return false;
    groups().forEach((group, i) => {
      const entry = saved.groups[i];
      if (entry && entry[0] === key(group)) group.open = entry[1];
    });
    requestAnimationFrame(() => {
      [...nav.querySelectorAll("a")].find(a => a.href === saved.href)?.focus({preventScroll:true});
      window.scrollTo(0, saved.y);
    });
    return true;
  };
}
