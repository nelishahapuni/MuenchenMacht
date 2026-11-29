// A grid of image-upload tiles for the organizer forms.
//
// Each tile starts as a placeholder; clicking it opens the device file picker,
// and the chosen image replaces the placeholder in place. There is no URL
// option - images come from the organizer's device only. The files are held in
// memory as data URLs until the form is submitted; api.js decides what happens
// to them then (written to disk by the server, or kept in the browser).
import { escapeHtml } from './utils.js';
import { PLACEHOLDERS } from './labels.js';

const MAX_BYTES = 4 * 1024 * 1024;        // 4 MB per image - plenty for a card
const ACCEPT = 'image/*';

const readAsDataUrl = (file) => new Promise((resolve, reject) => {
  const fr = new FileReader();
  fr.onload = () => resolve(fr.result);
  fr.onerror = () => reject(new Error('Could not read that file.'));
  fr.readAsDataURL(file);
});

/**
 * Mounts the uploader into `container`.
 *
 * @param container  the element to fill with tiles
 * @param onChange   called whenever the set of uploaded images changes
 * @param slots      how many tiles to show (default 6)
 * @returns { count, getImages } - getImages() is the dense list of data URLs,
 *          in tile order, of the tiles that hold an image.
 */
export function createImageUploader(container, { onChange = () => {}, slots = 6 } = {}) {
  if (!container) return { count: () => 0, getImages: () => [] };

  // One entry per tile; null until an image is chosen. Sparse by position so a
  // tile keeps its place, but getImages() collapses the gaps.
  const state = new Array(slots).fill(null);

  container.classList.add('image-upload');
  container.innerHTML = state.map((_, i) => tileMarkup(i)).join('');

  function tileMarkup(i) {
    const entry = state[i];
    const placeholder = PLACEHOLDERS[i % PLACEHOLDERS.length][0];
    if (!entry) {
      return `
        <div class="image-tile is-empty" data-tile="${i}">
          <img class="image-tile__bg" src="${escapeHtml(placeholder)}" alt="" aria-hidden="true">
          <label class="image-tile__drop">
            <input type="file" accept="${ACCEPT}" data-input="${i}" hidden>
            <span class="image-tile__plus" aria-hidden="true">+</span>
            <span class="image-tile__text">Upload image</span>
          </label>
          <p class="image-tile__err" data-tile-err="${i}" role="alert"></p>
        </div>`;
    }
    return `
      <div class="image-tile is-filled" data-tile="${i}">
        <img class="image-tile__preview" src="${entry.dataUrl}" alt="Selected image ${i + 1}">
        <div class="image-tile__bar">
          <label class="image-tile__btn">
            Replace
            <input type="file" accept="${ACCEPT}" data-input="${i}" hidden>
          </label>
          <button type="button" class="image-tile__btn image-tile__btn--remove" data-remove="${i}">Remove</button>
        </div>
      </div>`;
  }

  function rerenderTile(i) {
    const node = container.querySelector(`[data-tile="${i}"]`);
    if (node) node.outerHTML = tileMarkup(i);
  }

  async function handleFile(i, file) {
    const errSlot = container.querySelector(`[data-tile-err="${i}"]`);
    const fail = (msg) => { if (errSlot) errSlot.textContent = msg; };

    if (!file) return;
    if (!file.type.startsWith('image/')) return fail('That file is not an image.');
    if (file.size > MAX_BYTES) return fail('That image is larger than 4 MB.');

    try {
      const dataUrl = await readAsDataUrl(file);
      state[i] = { dataUrl, type: file.type, filename: file.name };
      rerenderTile(i);
      onChange();
    } catch (err) {
      fail(err.message);
    }
  }

  // One set of delegated listeners for every tile, including tiles re-rendered
  // after an upload (outerHTML replacement keeps them inside the container).
  container.addEventListener('change', (e) => {
    const input = e.target.closest('input[type="file"]');
    if (!input) return;
    const i = Number(input.dataset.input);
    handleFile(i, input.files?.[0]);
    input.value = '';     // let the same file be re-picked after a remove
  });

  container.addEventListener('click', (e) => {
    const remove = e.target.closest('[data-remove]');
    if (!remove) return;
    state[Number(remove.dataset.remove)] = null;
    rerenderTile(Number(remove.dataset.remove));
    onChange();
  });

  return {
    count: () => state.filter(Boolean).length,
    getImages: () => state.filter(Boolean).map(e => e.dataUrl)
  };
}
