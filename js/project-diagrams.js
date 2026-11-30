/**
 * PROJECT-DIAGRAMS.JS - Interactive Animated Architecture Flow Diagrams
 * Sequential node pulsation, active step highlighting on hover/scroll.
 */

document.addEventListener('DOMContentLoaded', () => {
  const flowNodes = document.querySelectorAll('.flow-node');
  if (!flowNodes.length) return;

  flowNodes.forEach((node, idx) => {
    node.addEventListener('mouseenter', () => {
      flowNodes.forEach((n) => n.style.opacity = '0.5');
      node.style.opacity = '1';
      node.style.transform = 'translateY(-6px) scale(1.02)';
    });

    node.addEventListener('mouseleave', () => {
      flowNodes.forEach((n) => {
        n.style.opacity = '1';
        n.style.transform = '';
      });
    });
  });
});
