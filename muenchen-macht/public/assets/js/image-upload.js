// The single image-upload tile used by the organizer forms.
//
// The tile starts empty - a light coral panel with the upload symbol on it;
// clicking it opens the device file picker, and the chosen image replaces the
// panel in place. There is no URL option - the image comes from the
// organizer's device only. The file is held in memory as a data URL until the
// form is submitted; api.js decides what happens to it then (written to disk
// by the server, or kept in the browser).

const MAX_BYTES = 4 * 1024 * 1024;        // 4 MB - plenty for a card
const ACCEPT = 'image/*';
const SYMBOL = '/assets/img/upload-symbol.svg';

const readAsDataUrl = (file) => new Promise((resolve, reject) => {
  const fr = new FileReader();
  fr.onload = () => resolve(fr.result);
  fr.onerror = () => reject(new Error('Could not read that file.'));
  fr.readAsDataURL(file);
});

/**
 * Mounts the uploader into `container`.
 *
 * @param container  the element to fill with the tile
 * @param onChange   called whenever the uploaded image changes
 * @returns { hasImage, getImage } - getImage() is the data URL, or null.
 */
export function createImageUploader(container, { onChange = () => {} } = {}) {
  if (!container) return { hasImage: () => false, getImage: () => null };

  // The one upload slot; null until an image is chosen.
  let entry = null;

  container.classList.add('image-upload');
  render();

  function tileMarkup() {
    if (!entry) {
      return `
        <div class="image-tile is-empty" data-tile>
          <label class="image-tile__drop">
            <input type="file" accept="${ACCEPT}" data-input hidden>
            <img class="image-tile__symbol" src="${SYMBOL}" alt="" aria-hidden="true">
            <span class="image-tile__text">Select image for upload</span>
          </label>
          <p class="image-tile__err" data-tile-err role="alert"></p>
        </div>`;
    }
    return `
      <div class="image-tile is-filled" data-tile>
        <img class="image-tile__preview" src="${entry.dataUrl}" alt="Selected image">
        <div class="image-tile__bar">
          <label class="image-tile__btn">
            Replace
            <input type="file" accept="${ACCEPT}" data-input hidden>
          </label>
          <button type="button" class="image-tile__btn image-tile__btn--remove" data-remove>Remove</button>
        </div>
      </div>`;
  }

  function render() {
    container.innerHTML = tileMarkup();
  }

  async function handleFile(file) {
    const errSlot = container.querySelector('[data-tile-err]');
    const fail = (msg) => { if (errSlot) errSlot.textContent = msg; };

    if (!file) return;
    if (!file.type.startsWith('image/')) return fail('That file is not an image.');
    if (file.size > MAX_BYTES) return fail('That image is larger than 4 MB.');

    try {
      const dataUrl = await readAsDataUrl(file);
      entry = { dataUrl, type: file.type, filename: file.name };
      render();
      onChange();
    } catch (err) {
      fail(err.message);
    }
  }

  // Delegated listeners, so they survive the re-render after an upload.
  container.addEventListener('change', (e) => {
    const input = e.target.closest('input[type="file"]');
    if (!input) return;
    handleFile(input.files?.[0]);
    input.value = '';     // let the same file be re-picked after a remove
  });

  container.addEventListener('click', (e) => {
    if (!e.target.closest('[data-remove]')) return;
    entry = null;
    render();
    onChange();
  });

  return {
    hasImage: () => !!entry,
    getImage: () => entry?.dataUrl || null
  };
}
