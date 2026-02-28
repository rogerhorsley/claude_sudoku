class Sudoku {
    constructor() {
        this.board = [];
        this.solution = [];
        this.selectedCell = null;
        this.timer = 0;
        this.timerInterval = null;
        this.difficulty = 'medium';
        
        this.init();
    }
    
    init() {
        this.createBoard();
        this.attachEventListeners();
        this.newGame();
    }
    
    createBoard() {
        const gameBoard = document.getElementById('gameBoard');
        gameBoard.innerHTML = '';
        
        for (let i = 0; i < 81; i++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.index = i;
            cell.addEventListener('click', () => this.selectCell(i));
            gameBoard.appendChild(cell);
        }
    }
    
    attachEventListeners() {
        document.getElementById('newGame').addEventListener('click', () => this.newGame());
        document.getElementById('solve').addEventListener('click', () => this.solve());
        document.getElementById('hint').addEventListener('click', () => this.hint());
        document.getElementById('difficulty').addEventListener('change', (e) => {
            this.difficulty = e.target.value;
            document.getElementById('level').textContent = e.target.options[e.target.selectedIndex].text;
        });
        
        document.querySelectorAll('.num-btn').forEach(btn => {
            btn.addEventListener('click', () => this.setNumber(parseInt(btn.dataset.num)));
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key >= '0' && e.key <= '9') {
                this.setNumber(parseInt(e.key));
            }
        });
    }
    
    generateSolution() {
        this.solution = Array(9).fill(null).map(() => Array(9).fill(0));
        this.fillBoard(this.solution);
    }
    
    fillBoard(board) {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (board[row][col] === 0) {
                    const nums = this.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
                    for (let num of nums) {
                        if (this.isValid(board, row, col, num)) {
                            board[row][col] = num;
                            if (this.fillBoard(board)) return true;
                            board[row][col] = 0;
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    }
    
    shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
    
    isValid(board, row, col, num) {
        for (let x = 0; x < 9; x++) {
            if (board[row][x] === num) return false;
        }
        
        for (let x = 0; x < 9; x++) {
            if (board[x][col] === num) return false;
        }
        
        const startRow = row - row % 3;
        const startCol = col - col % 3;
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (board[i + startRow][j + startCol] === num) return false;
            }
        }
        
        return true;
    }
    
    createPuzzle() {
        this.board = this.solution.map(row => [...row]);
        
        const cellsToRemove = {
            easy: 30,
            medium: 45,
            hard: 55
        }[this.difficulty];
        
        let removed = 0;
        while (removed < cellsToRemove) {
            const row = Math.floor(Math.random() * 9);
            const col = Math.floor(Math.random() * 9);
            if (this.board[row][col] !== 0) {
                this.board[row][col] = 0;
                removed++;
            }
        }
    }
    
    newGame() {
        this.generateSolution();
        this.createPuzzle();
        this.render();
        this.startTimer();
        this.showMessage('');
    }
    
    render() {
        const cells = document.querySelectorAll('.cell');
        cells.forEach((cell, index) => {
            const row = Math.floor(index / 9);
            const col = index % 9;
            const value = this.board[row][col];
            
            cell.textContent = value || '';
            cell.className = 'cell';
            
            if (value !== 0) {
                cell.classList.add('fixed');
            }
        });
    }
    
    selectCell(index) {
        document.querySelectorAll('.cell').forEach(c => c.classList.remove('selected'));
        document.querySelectorAll('.cell')[index].classList.add('selected');
        this.selectedCell = index;
    }
    
    setNumber(num) {
        if (this.selectedCell === null) return;
        
        const row = Math.floor(this.selectedCell / 9);
        const col = this.selectedCell % 9;
        
        if (this.board[row][col] !== 0 && document.querySelectorAll('.cell')[this.selectedCell].classList.contains('fixed')) {
            return;
        }
        
        this.board[row][col] = num;
        document.querySelectorAll('.cell')[this.selectedCell].textContent = num || '';
        document.querySelectorAll('.cell')[this.selectedCell].classList.remove('fixed');
        
        this.validateMove(row, col, num);
        this.checkWin();
    }
    
    validateMove(row, col, num) {
        const cell = document.querySelectorAll('.cell')[this.selectedCell];
        cell.classList.remove('error', 'success');
        
        if (num !== 0 && num !== this.solution[row][col]) {
            cell.classList.add('error');
        } else if (num !== 0) {
            cell.classList.add('success');
        }
    }
    
    checkWin() {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (this.board[row][col] !== this.solution[row][col]) {
                    return;
                }
            }
        }
        
        this.stopTimer();
        this.showMessage(`🎉 Congratulations! You solved it in ${document.getElementById('timer').textContent}!`, 'win');
    }
    
    solve() {
        this.board = this.solution.map(row => [...row]);
        this.render();
        this.stopTimer();
        this.showMessage('Puzzle solved!', 'win');
    }
    
    hint() {
        if (this.selectedCell === null) {
            this.showMessage('Select a cell first!', 'error');
            return;
        }
        
        const row = Math.floor(this.selectedCell / 9);
        const col = this.selectedCell % 9;
        
        if (this.board[row][col] === this.solution[row][col]) {
            this.showMessage('This cell is already correct!', 'error');
            return;
        }
        
        this.board[row][col] = this.solution[row][col];
        document.querySelectorAll('.cell')[this.selectedCell].textContent = this.solution[row][col];
        document.querySelectorAll('.cell')[this.selectedCell].classList.add('fixed');
        this.checkWin();
    }
    
    startTimer() {
        this.stopTimer();
        this.timer = 0;
        this.updateTimer();
        this.timerInterval = setInterval(() => {
            this.timer++;
            this.updateTimer();
        }, 1000);
    }
    
    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
    
    updateTimer() {
        const minutes = Math.floor(this.timer / 60).toString().padStart(2, '0');
        const seconds = (this.timer % 60).toString().padStart(2, '0');
        document.getElementById('timer').textContent = `${minutes}:${seconds}`;
    }
    
    showMessage(text, type = '') {
        const msg = document.getElementById('message');
        msg.textContent = text;
        msg.className = type;
    }
}

// Start the game
document.addEventListener('DOMContentLoaded', () => {
    new Sudoku();
});
