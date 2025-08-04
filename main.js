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
    div.addEventListener('dragend', onDragEnd);
    container.appendChild(div);
  }
}

function onDragStart(e) {
  e.dataTransfer.setData('text/plain', JSON.stringify({
    number: e.target.dataset.number,
    color: e.target.dataset.color
  }));
  
const parent = e.target.parentElement;

// ✅ idが未設定なら自動で一意なidを設定
if (!parent.id) {
  parent.id = `group-${Math.random().toString(36).slice(2, 8)}`;
}

e.dataTransfer.setData('source-id', parent.id);


  e.target.classList.add('dragging');
}

function onDragEnd(e) {
  e.target.classList.remove('dragging');

  // 👇 親の group が空なら削除
  const parentGroup = e.target.parentElement;
  if (parentGroup.classList.contains('group') && parentGroup.children.length === 0) {
    parentGroup.remove();
  }

console.log("📦 Groups on board:", document.querySelectorAll('#board .group').length);

  checkBoardValidity();
}


function enableDropZone(zoneId) {
  const zone = document.getElementById(zoneId);
  zone.addEventListener('dragover', e => e.preventDefault());



zone.addEventListener('drop', e => {
  e.preventDefault();

  const sourceId = e.dataTransfer.getData('source-id');
  const data = JSON.parse(e.dataTransfer.getData('text/plain'));
  const dragged = document.querySelector(
    `#${sourceId} .tile[data-color="${data.color}"][data-number="${data.number}"]`
  );

  if (!dragged) return; // 安全確認

  const x = e.clientX;
  const y = e.clientY;

  if (zone.id === 'board') {
     const groups = Array.from(zone.querySelectorAll('.group'));
    let foundGroup = null;
    for (let g of groups) {
      const rect = g.getBoundingClientRect();
      if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
        foundGroup = g;
        break;
      }
    }


if (foundGroup) {
  console.log("✅ FOUND group → appending dragged tile to it");
  foundGroup.appendChild(dragged);

  // 👇 もし dragged の元親も group で、foundGroup ≠ 元親 なら結合
  const oldGroup = document.getElementById(sourceId);
  if (oldGroup !== foundGroup && oldGroup.classList.contains('group')) {
    while (oldGroup.firstChild) {
      foundGroup.appendChild(oldGroup.firstChild);
    }
    oldGroup.remove(); // 元の空group削除
  }

} else {
  console.log("🆕 NEW group being created for dropped tile");
  const newGroup = document.createElement('div');
  newGroup.className = 'group';
  newGroup.appendChild(dragged);
  zone.appendChild(newGroup);
}




    checkBoardValidity();
  } else {
    zone.appendChild(dragged);
    sortRack('color');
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

  const sortButtons = document.createElement('div');
  sortButtons.innerHTML = `
   <button onclick="sortRack('color')">Sort by Color → Num（色→数）</button>
<button onclick="sortRack('number')">Sort by Num → Color（数→色）</button>

  `;
  document.body.insertBefore(sortButtons, document.getElementById('player-rack'));
});

function isValidSet(tiles) {
  console.log(`👀 checking ${tiles.length} tiles`);
  if (tiles.length < 3) return false;

  if (tiles.length < 3) return false;
  const numbers = tiles.map(t => parseInt(t.dataset.number));
  const colors = tiles.map(t => t.dataset.color.trim().toLowerCase()); // ←ここ！

  const allSameNumber = numbers.every(n => n === numbers[0]);
  const allDifferentColor = new Set(colors).size === tiles.length;

  const allSameColor = colors.every(c => c === colors[0]);
  const sortedNumbers = numbers.slice().sort((a, b) => a - b);
  const isSequential = sortedNumbers.every((n, i) => i === 0 || n === sortedNumbers[i - 1] + 1);

  console.log("▶️ checking group:");
  console.log("  colors =", colors);
  console.log("  numbers =", numbers);
  console.log("  sorted =", sortedNumbers);
  console.log("  allSameColor:", allSameColor, "isSequential:", isSequential);

  if (allSameNumber && allDifferentColor) return true;
  if (allSameColor && isSequential) return true;

  return false;
}



function checkBoardValidity() {
  const groups = document.querySelectorAll('#board .group');
  const resultBox = document.getElementById('result-box');
  const board = document.getElementById('board');

  let allValid = true;

  if (groups.length === 0) {
    resultBox.textContent = "❌ No sets on board（セットなし）";
    resultBox.style.color = "red";
    board.style.borderColor = "black";
    return;
  }

  for (let group of groups) {
    const tiles = Array.from(group.getElementsByClassName('tile'));

    if (tiles.length < 3) {
      // 👇 3枚未満のセットは無視（エラーにも合格にもせず中立色）
      group.style.borderColor = "gray";
      allValid = false; 
      continue;
    }

    if (isValidSet(tiles)) {
      group.style.borderColor = "green";
    } else {
      group.style.borderColor = "red";
      allValid = false;
    }
  }

  if (allValid) {
    resultBox.textContent = "✅ All sets valid（合法です）";
    resultBox.style.color = "green";
    board.style.borderColor = "green";
  } else {
    resultBox.textContent = "❌ Invalid set(s)（不正あり）";
    resultBox.style.color = "red";
    board.style.borderColor = "red";
  }
}



function onPass() {
  alert("パスしました");
}

function onEnd() {
  alert("ターンを終了します");
}

function onReset() {
  location.reload(); // ページをリロードして初期状態に戻す
}
