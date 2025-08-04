
const COLORS = ['red', 'blue', 'orange', 'black'];

function generateTiles() {
  const tiles = [];
  for (let set = 0; set < 2; set++) {
    for (let color of COLORS) {
      for (let num = 1; num <= 13; num++) {
        tiles.push({ color, number: num });
      }
    }
  }
  return shuffle(tiles);
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function dealTiles(tiles) {
  return tiles.splice(0, 14);
}

function displayTiles(tiles, containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = '';
  for (let tile of tiles) {
    const div = document.createElement('div');
    div.className = 'tile';
    div.style.color = tile.color;
    div.textContent = tile.number;
    div.draggable = true;
    div.dataset.color = tile.color;
    div.dataset.number = tile.number;
    div.addEventListener('dragstart', onDragStart);
    container.appendChild(div);
  }
}

function onDragStart(e) {
  e.dataTransfer.setData('text/plain', JSON.stringify({
    number: e.target.dataset.number,
    color: e.target.dataset.color
  }));
  e.dataTransfer.setData('source-id', e.target.parentElement.id);
  setTimeout(() => e.target.remove(), 0);
}

function enableDropZone(zoneId) {
  const zone = document.getElementById(zoneId);
  zone.addEventListener('dragover', e => e.preventDefault());
  zone.addEventListener('drop', e => {
    e.preventDefault();
    const data = JSON.parse(e.dataTransfer.getData('text/plain'));
    const div = document.createElement('div');
    div.className = 'tile';
    div.style.color = data.color;
    div.textContent = data.number;
    div.draggable = true;
    div.dataset.color = data.color;
    div.dataset.number = data.number;
    div.addEventListener('dragstart', onDragStart);
    
    if (zone.id === 'board') {
      let group = document.createElement('div');
      group.className = 'group';
      group.appendChild(div);
      zone.appendChild(group);
      checkBoardValidity();
      enableGroupButtons();
    } else {
      zone.appendChild(div);
    }
    
    if (zone.id === 'player-rack') {
      sortRack('color');  // ラックに戻ったら自動ソート（色基準）
    }
  });
}

function sortRack(mode = 'color') {
  const container = document.getElementById('player-rack');
  const tiles = Array.from(container.getElementsByClassName('tile')).map(div => ({
    number: parseInt(div.dataset.number),
    color: div.dataset.color
  }));
  if (mode === 'color') {
    tiles.sort((a, b) => a.color.localeCompare(b.color) || a.number - b.number);
  } else {
    tiles.sort((a, b) => a.number - b.number || a.color.localeCompare(b.color));
  }
  displayTiles(tiles, 'player-rack');
}

document.addEventListener('DOMContentLoaded', () => {
  const allTiles = generateTiles();
  const playerTiles = dealTiles(allTiles);
  displayTiles(playerTiles, 'player-rack');
  enableDropZone('board');
  enableDropZone('player-rack');

  // オートソートUIボタン
  const sortButtons = document.createElement('div');
  sortButtons.innerHTML = `
    <button onclick="sortRack('color')">色 → 数値で並べ替え</button>
    <button onclick="sortRack('number')">数値 → 色で並べ替え</button>
  `;
  document.body.insertBefore(sortButtons, document.getElementById('player-rack'));
});

function isValidSet(tiles) {
  if (tiles.length < 3) return false;
  const numbers = tiles.map(t => parseInt(t.dataset.number));
  const colors = tiles.map(t => t.dataset.color);

  const allSameNumber = numbers.every(n => n === numbers[0]);
  const allDifferentColor = new Set(colors).size === tiles.length;

  const allSameColor = colors.every(c => c === colors[0]);
  const sortedNumbers = numbers.slice().sort((a, b) => a - b);
  const isSequential = sortedNumbers.every((n, i) => i === 0 || n === sortedNumbers[i - 1] + 1);

  if (allSameNumber && allDifferentColor) return true;
  if (allSameColor && isSequential) return true;

  return false;
}

function checkBoardValidity() {
  const board = document.getElementById('board');
  const tiles = Array.from(board.getElementsByClassName('tile'));
  const resultBox = document.getElementById('result-box');
  if (isValidSet(tiles)) {
    resultBox.textContent = "✅ 合法なセットです";
    resultBox.style.color = "green";
  } else {
    resultBox.textContent = "❌ 不正なセットです";
    resultBox.style.color = "red";
  }
}

function isValidSet(tiles) {
  if (tiles.length < 3) return false;
  const numbers = tiles.map(t => parseInt(t.dataset.number));
  const colors = tiles.map(t => t.dataset.color);

  const allSameNumber = numbers.every(n => n === numbers[0]);
  const allDifferentColor = new Set(colors).size === tiles.length;

  const allSameColor = colors.every(c => c === colors[0]);
  const sortedNumbers = numbers.slice().sort((a, b) => a - b);
  const isSequential = sortedNumbers.every((n, i) => i === 0 || n === sortedNumbers[i - 1] + 1);

  if (allSameNumber && allDifferentColor) return true;
  if (allSameColor && isSequential) return true;

  return false;
}

function checkBoardValidity() {
  const groups = document.querySelectorAll('#board .group');
  const resultBox = document.getElementById('result-box');
  let allValid = true;
  if (groups.length === 0) {
    resultBox.textContent = "❌ セットがありません";
    resultBox.style.color = "red";
    return;
  }
  for (let group of groups) {
    const tiles = Array.from(group.getElementsByClassName('tile'));
    if (!isValidSet(tiles)) {
      allValid = false;
      break;
    }
  }
  if (allValid) {
    resultBox.textContent = "✅ 全セットが合法です";
    resultBox.style.color = "green";
  } else {
    resultBox.textContent = "❌ 不正なセットがあります";
    resultBox.style.color = "red";
  }
}

function addGroupControls(group) {
  const splitBtn = document.createElement('button');
  splitBtn.textContent = "分割";
  splitBtn.style.margin = "2px";
  splitBtn.onclick = () => {
    const tiles = Array.from(group.getElementsByClassName('tile'));
    const parent = group.parentElement;
    for (let tile of tiles) {
      let newGroup = document.createElement('div');
      newGroup.className = 'group';
      newGroup.appendChild(tile);
      addGroupControls(newGroup);
      parent.insertBefore(newGroup, group);
    }
    parent.removeChild(group);
    checkBoardValidity();
      enableGroupButtons();
  };

  const mergeBtn = document.createElement('button');
  mergeBtn.textContent = "結合モード";
  mergeBtn.style.margin = "2px";
  mergeBtn.onclick = () => {
    document.querySelectorAll('#board .group').forEach(g => g.classList.remove('merge-target'));
    group.classList.add('merge-target');
    document.querySelectorAll('#board .group').forEach(g => {
      if (g !== group) {
        g.onclick = () => {
          const target = document.querySelector('#board .group.merge-target');
          const tilesToMove = Array.from(g.getElementsByClassName('tile'));
          for (let tile of tilesToMove) {
            target.appendChild(tile);
          }
          g.remove();
          target.classList.remove('merge-target');
          document.querySelectorAll('#board .group').forEach(gr => gr.onclick = null);
          checkBoardValidity();
      enableGroupButtons();
        };
      }
    });
  };

  group.insertBefore(splitBtn, group.firstChild);
  group.insertBefore(mergeBtn, group.firstChild);
}

function enableGroupButtons() {
  document.querySelectorAll('#board .group').forEach(group => {
    if (!group.querySelector('button')) {
      addGroupControls(group);
    }
  });
}
