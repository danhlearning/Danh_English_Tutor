/* Choose the targets for a new vocabulary round. */
(() => {
  'use strict';
  const make = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const control = (text, action) => {
    const button = make('button', text);
    button.type = 'button';
    button.addEventListener('click', action);
    return button;
  };
  const searchKey = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
  let nextId = 0;

  function button({words, max = Infinity, onStart}) {
    const trigger = control('Chọn từ luyện tập', () => {
      const bank = typeof words === 'function' ? words() : words;
      if (!bank.length) return;
      window.DanhAnswerSpeech?.stop();
      const draft = new Set();
      let limit = 60;
      const dialog = make('dialog', null, 'danh-word-picker');
      const title = make('h2', 'Chọn từ luyện tập');
      title.id = 'danh-word-picker-' + ++nextId;
      title.tabIndex = -1;
      dialog.setAttribute('aria-labelledby', title.id);
      const search = make('input');
      search.type = 'search';
      search.autocomplete = 'off';
      search.placeholder = 'Nhập từ hoặc nghĩa';
      const searchLabel = make('label', 'Tìm từ tiếng Anh hoặc tiếng Việt');
      searchLabel.append(search);
      const list = make('div', null, 'danh-word-options');
      const status = make('p');
      status.setAttribute('role', 'status');
      const start = control('Luyện từ đã chọn', () => {
        if (!draft.size) return;
        dialog.close();
        onStart([...draft]);
      });
      start.className = 'danh-word-start';
      const bulk = make('div', null, 'danh-word-actions');
      const footer = make('div', null, 'danh-word-actions');
      footer.append(start, control('Hủy', () => dialog.close()));
      const inputs = new Map();
      function update() {
        status.textContent = max < bank.length ? `Đã chọn ${draft.size}/${max} từ` : `Đã chọn ${draft.size} từ`;
        start.disabled = !draft.size;
        for (const [word, input] of inputs) {
          input.checked = draft.has(word);
          input.disabled = !input.checked && draft.size >= max;
        }
      }
      function render() {
        const query = searchKey(search.value.trim());
        list.replaceChildren();
        inputs.clear();
        const matches = bank.filter(word => searchKey(`${word.term || word.name} ${word.meaning || ''}`).includes(query));
        for (const word of matches.slice(0, limit)) {
          const label = make('label');
          const check = make('input');
          check.type = 'checkbox';
          const text = make('span');
          text.append(make('strong', word.term || word.name), make('small', word.meaning));
          check.addEventListener('change', () => { if (check.checked) draft.add(word); else draft.delete(word); update(); });
          label.append(check, text);
          list.append(label);
          inputs.set(word, check);
        }
        if (!matches.length) list.append(make('p', 'Không tìm thấy từ phù hợp.'));
        if (matches.length > limit) list.append(control('Xem thêm từ', () => {
          const nextWord = matches[limit];
          limit += 60;
          render();
          inputs.get(nextWord)?.focus();
        }));
        update();
      }
      if (bank.length <= max) bulk.append(control('Chọn tất cả', () => { bank.forEach(word => draft.add(word)); update(); }));
      bulk.append(control('Bỏ chọn hết', () => { draft.clear(); update(); }));
      search.addEventListener('input', () => { limit = 60; render(); });
      dialog.append(title, searchLabel, bulk, list, status, footer);
      dialog.addEventListener('close', () => dialog.remove(), {once:true});
      document.body.append(dialog);
      render();
      dialog.showModal();
      title.focus();
    });
    trigger.className = 'danh-word-pick';
    trigger.dataset.wordPicker = '';
    trigger.setAttribute('aria-haspopup', 'dialog');
    return trigger;
  }
  window.DanhWordPicker = {button};
})();
