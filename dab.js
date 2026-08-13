let boardSize = 5;
let boardContainer = document.querySelector('.boardContainer');

function createBoard() {
  let template = "";
  
  for (let i = 0; i <= boardSize; i++) {
    template += "10px"
    
    if (i !== boardSize) {
      template += " 1fr ";
    }
  }
  
  // board making in the process 
  let size = boardSize * 2 + 1;
  
  boardContainer.style.gridTemplateColumns = template;
  boardContainer.style.gridTemplateRows = template;
  
  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      // i && j even = dot
      // i odd && j even = vertical
      // i even && j odd = horizontal
      // i odd && j odd = box/cell
      
      let div = document.createElement('div');
      
      // dot
      if (i % 2 === 0 && j % 2 === 0) {
        div.classList.add('isDot');
        
        // vertical line
      } else if (i % 2 === 1 && j % 2 === 0) {
        div.classList.add('isLine');
        div.dataset.coord = `${i}-${j}`;
        div.dataset.type = "v";
        
        // horizontal line
      } else if (i % 2 === 0 && j % 2 === 1) {
        div.classList.add('isLine');
        div.dataset.coord = `${i}-${j}`;
        div.dataset.type = "h";
        
        // box/cell
      } else if (i % 2 === 1 && j % 2 === 1) {
        div.classList.add('isBox');
        div.dataset.coord = `${i}-${j}`;
      }
      
      boardContainer.appendChild(div);
    }
  }
  // end
}

createBoard();

/* >===× BRAIN OF THE GAME ×===< */
let gameState = {
  
  player1: {
    pboxes: new Set(),
    boxes: 0
  },
  
  player2: {
    pboxes: new Set(),
    boxes: 0
  },
  
  currTurn: "player1",
  lines: new Set(),
  boxes: new Set()
}

boardContainer.addEventListener('click', handleClick)

function handleClick(e) {
  
  // only if the line is clicked
  if (!e.target.classList.contains('isLine')) return;
  
  let coordinates = e.target.dataset.coord;
  let type = e.target.dataset.type;
  
  applyMove(coordinates, type);
  
}

let bg = document.querySelector(".mainBg");
let p1IndicationDiv = document.querySelector(".p1TurnIndication");
let p2IndicationDiv = document.querySelector(".p2TurnIndication");

function changeTurn() {
  gameState.currTurn = gameState.currTurn === "player1" ? "player2" : "player1";
  
  if (gameState.currTurn === "player1") {
    bg.style.backgroundColor = "#FF8080";
    p1IndicationDiv.classList.add('visible');
    p2IndicationDiv.classList.remove('visible');
    
  } else if (gameState.currTurn === "player2") {
    bg.style.backgroundColor = "#8093FF";
    p2IndicationDiv.classList.add('visible');
    p1IndicationDiv.classList.remove('visible');
  }
}

/* === GAME ACTIVITIES === */
function applyMove(coordinates, type) {
  
  // don't play already existing line
  if (alreadyHasLine(coordinates)) return;
  
  // update storage
  addLine(coordinates);
  
  // check box possibility after this line
  let complete = completedBox(coordinates, type);
  if (!complete) {
    changeTurn();
  } else {
    updateBoxes();
  }
  
  render();
  
  if (gameState.boxes.size === boardSize * boardSize) {
    setTimeout(winnerMenu, 1000);
  }
}

function alreadyHasLine(coordinates) {
  return gameState.lines.has(coordinates);
}

function addLine(coordinates) {
  gameState.lines.add(coordinates);
  // render in render function
}

let completed = [];

function completedBox(coordinates, type) {
  // coordination breakdown
  let [r, c] = coordinates.split("-");
  
  let row = Number(r);
  let col = Number(c);
  
  // vertical wall : col + 1 && col - 1
  // horizontal wall : row + 1 && row - 1
  if (type === "v") {
    
    let vNeighbour = vLineNeighbours(row, col);
    let leftBox = vNeighbour.left;
    let rightBox = vNeighbour.right;
    
    if (leftBox && checker(leftBox)) {
      completed.push(leftBox);
    }
    
    if (rightBox && checker(rightBox)) {
      completed.push(rightBox);
    }
    
  } else if (type === "h") {
    
    let hNeighbour = hLineNeighbours(row, col);
    let topBox = hNeighbour.top;
    let bottomBox = hNeighbour.bottom;
    
    if (topBox && checker(topBox)) {
      completed.push(topBox);
    }
    
    if (bottomBox && checker(bottomBox)) {
      completed.push(bottomBox);
    }
  }
  
  return completed.length > 0;
  // end
}

/* COMPLETED-BOX HELPERS */
function vLineNeighbours(r, c) {
  return {
    left: c - 1 >= 0 ? `${r}-${c - 1}` : null,
    right: c + 1 < boardSize * 2 ? `${r}-${c + 1}` : null
  };
}

function hLineNeighbours(r, c) {
  return {
    top: r - 1 >= 0 ? `${r - 1}-${c}` : null,
    bottom: r + 1 < boardSize * 2 ? `${r + 1}-${c}` : null
  };
}

function checker(coord) {
  // if (coord === null) return;
  if (gameState.boxes.has(coord)) return;
  
  let [row, col] = coord.split("-");
  let r = Number(row);
  let c = Number(col);
  
  if (gameState.lines.has(`${r+1}-${c}`) &&
    gameState.lines.has(`${r-1}-${c}`) &&
    gameState.lines.has(`${r}-${c+1}`) &&
    gameState.lines.has(`${r}-${c-1}`)) {
    
    console.log("Checking box:", coord);
    console.log(
      `${r+1}-${c}`,
      gameState.lines.has(`${r+1}-${c}`)
    );
    
    console.log(
      `${r-1}-${c}`,
      gameState.lines.has(`${r-1}-${c}`)
    );
    
    console.log(
      `${r}-${c+1}`,
      gameState.lines.has(`${r}-${c+1}`)
    );
    
    console.log(
      `${r}-${c-1}`,
      gameState.lines.has(`${r}-${c-1}`)
    );
    return true;
  }
  
  return false;
}

function updateBoxes() {
  
  completed.forEach(box => {
    gameState.boxes.add(box);
    gameState[gameState.currTurn].pboxes.add(box);
    gameState[gameState.currTurn].boxes++;
  });
  
  completed = [];
}

let p1ScoreDiv = document.querySelectorAll('.p1Score');
let p2ScoreDiv = document.querySelectorAll('.p2Score');
let markedBoxDiv = document.querySelector('.boxMarked');

function render() {
  gameState.lines.forEach(line => {
    let [r, c] = line.split("-");
    let row = Number(r);
    let col = Number(c);
    
    // vertical
    if (row % 2 === 1 && col % 2 === 0) {
      document.querySelector(`[data-coord='${row}-${col}']`).classList.add('drawnLine', 'hLineAnimClass');
      
      // horizontal
    } else if (row % 2 === 0 && col % 2 === 1) {
      document.querySelector(`[data-coord='${row}-${col}']`).classList.add('drawnLine', 'vLineAnimClass');
    }
  });
  
  gameState.player1.pboxes.forEach(box => {
    let [r, c] = box.split("-");
    let row = Number(r);
    let col = Number(c);
    document.querySelector(`[data-coord='${row}-${col}']`).classList.add('drawnBox', 'p1boxes');
  });
  
  gameState.player2.pboxes.forEach(box => {
    let [r, c] = box.split("-");
    let row = Number(r);
    let col = Number(c);
    document.querySelector(`[data-coord='${row}-${col}']`).classList.add('drawnBox', 'p2boxes');
  });
  
  updateScore();
}

function updateScore() {
  p1ScoreDiv.forEach(div => {
    div.textContent = gameState.player1.boxes;
  });
  
  p2ScoreDiv.forEach(div => {
    div.textContent = gameState.player2.boxes;
  });
  
  markedBoxDiv.textContent = gameState.boxes.size;
}

let winBg = document.querySelector(".winnerBg");

/* >=== WIN MOMENT FUNCTIONS ===< */
function winnerMenu() {
  let winner;
  
  if (gameState.player1.boxes > gameState.player2.boxes) {
    winner = 0;
  } else {
    winner = 1;
  }
  
  // do work
  winBg.style.display = "block";
  
  setTimeout(() => {
    displayWinner(winner);
  }, 700);
}

let clrBall = document.querySelectorAll('.clrBall');
let winnerPlate = document.querySelectorAll('.winnerPlate');
let elements = document.querySelectorAll('.init');
let winnerPopUpDiv = document.querySelector('.winnerPopup');

function displayWinner(pInd) {
  winBg.style.opacity = "1";
  
  setTimeout(() => {
    winnerPlate[pInd].textContent = "Winner!";
    winnerPopUpDiv.style.opacity = "1";
    
    setTimeout(() => {
      elements.forEach(el => {
        el.classList.add('final');
      });
    }, 500);
  }, 1000);
}

/* >+=== RESET GAME MOMENT ===+<*/
let loadingScreen = document.querySelector('.loadingScreen');

function resetGame() {
  loadingScreen.style.display = "block";
  setTimeout(domReverse, 200);
}

function domReverse() {
  loadingScreen.style.opacity = "1";
  
  setTimeout(() => {
    
    remover();
    
    gameState.player1.pboxes.clear();
    gameState.player2.pboxes.clear();
    
    gameState.player1.boxes = 0;
    gameState.player2.boxes = 0;
    
    gameState.currTurn = "player1";
    
    bg.style.backgroundColor = "#FF8080";
    p1IndicationDiv.classList.add('visible');
    p2IndicationDiv.classList.remove('visible');
    
    gameState.lines.clear();
    gameState.boxes.clear();
    
    updateScore();
    
    setTimeout(() => {
      loadingScreen.style.opacity = "0";
      setTimeout(() => {
        loadingScreen.style.display = "none";
      }, 500)
    }, 6000);
  }, 500);
}

function remover() {
  gameState.lines.forEach(line => {
    let [r, c] = line.split("-");
    let row = Number(r);
    let col = Number(c);
    
    // vertical
    if (row % 2 === 1 && col % 2 === 0) {
      document.querySelector(`[data-coord='${row}-${col}']`).classList.remove('drawnLine', 'hLineAnimClass');
      
      // horizontal
    } else if (row % 2 === 0 && col % 2 === 1) {
      document.querySelector(`[data-coord='${row}-${col}']`).classList.remove('drawnLine', 'vLineAnimClass');
    }
  });
  
  gameState.player1.pboxes.forEach(box => {
    let [r, c] = box.split("-");
    let row = Number(r);
    let col = Number(c);
    document.querySelector(`[data-coord='${row}-${col}']`).classList.remove('drawnBox', 'p1boxes');
  });
  
  gameState.player2.pboxes.forEach(box => {
    let [r, c] = box.split("-");
    let row = Number(r);
    let col = Number(c);
    document.querySelector(`[data-coord='${row}-${col}']`).classList.remove('drawnBox', 'p2boxes');
  });
  
  winBg.style.opacity = '0';
  winBg.style.display = 'none';
  
  winnerPopUpDiv.style.opacity = '0';
}

let resetBtn = document.querySelector('.replay');
resetBtn.addEventListener('click', resetGame);