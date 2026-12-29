// Mouse and keyboard input: the pointer in stage coordinates, held buttons and keys for
// charging and sweeping, and one-shot edges for curl, confirmation and restarts.

export function createInput(target, toVirtual) {
  const state = {
    pointer: { x: 640, y: 360 },
    down: false,
    downEdge: false,
    upEdge: false,
    space: false,
    spinLeftEdge: false,
    spinRightEdge: false,
    confirmEdge: false,
  };

  function setPointer(event) {
    const p = toVirtual(event.clientX, event.clientY);
    state.pointer.x = p.x;
    state.pointer.y = p.y;
  }

  target.addEventListener('pointermove', setPointer);
  target.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    setPointer(event);
    state.down = true;
    state.downEdge = true;
  });
  window.addEventListener('pointerup', (event) => {
    if (event.button !== 0) return;
    state.down = false;
    state.upEdge = true;
  });
  window.addEventListener('blur', () => {
    state.down = false;
    state.space = false;
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.code === 'Space') {
      state.space = true;
      state.confirmEdge = true;
      event.preventDefault();
    } else if (event.code === 'Enter') {
      state.confirmEdge = true;
    } else if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
      state.spinLeftEdge = true;
    } else if (event.code === 'ArrowRight' || event.code === 'KeyD') {
      state.spinRightEdge = true;
    }
  });
  window.addEventListener('keyup', (event) => {
    if (event.code === 'Space') state.space = false;
  });

  return state;
}
