
        const board = document.getElementById('chessboard');
        const status = document.getElementById('status');
        const moveList = document.getElementById('move-list');
        const restartBtn = document.getElementById('restart');
        const difficultySelect = document.getElementById('difficulty');
        const gameOverModal = document.getElementById('game-over-modal');
        const gameOverTitle = document.getElementById('game-over-title');
        const gameOverMessage = document.getElementById('game-over-message');
        const gameOverRestart = document.getElementById('game-over-restart');
        const gameOverDifficulty = document.getElementById('game-over-difficulty');
        let gameBoard = [];
        let selectedPiece = null;
        let validMoves = [];
        let turn = 'white';
        let gameOver = false;
        let moveHistory = [];
        let difficulty = 'easy';

        // Piece symbols (Unicode)
        const pieces = {
            'wp': '♙', 'wr': '♖', 'wn': '♘', 'wb': '♗', 'wq': '♕', 'wk': '♔',
            'bp': '♟', 'br': '♜', 'bn': '♞', 'bb': '♝', 'bq': '♛', 'bk': '♚'
        };
        
        // Piece values for evaluation
        const pieceValues = {
            'p': 1, 'n': 3, 'b': 3, 'r': 5, 'q': 9, 'k': 100
        };

        // Center squares for Medium level
        const centerSquares = [
            { row: 3, col: 3 }, // d5
            { row: 3, col: 4 }, // e5
            { row: 4, col: 3 }, // d4
            { row: 4, col: 4 }  // e4
        ];

        // Initialize board
        function initBoard() {
            gameBoard = [
                ['br', 'bn', 'bb', 'bq', 'bk', 'bb', 'bn', 'br'],
                ['bp', 'bp', 'bp', 'bp', 'bp', 'bp', 'bp', 'bp'],
                ['', '', '', '', '', '', '', ''],
                ['', '', '', '', '', '', '', ''],
                ['', '', '', '', '', '', '', ''],
                ['', '', '', '', '', '', '', ''],
                ['wp', 'wp', 'wp', 'wp', 'wp', 'wp', 'wp', 'wp'],
                ['wr', 'wn', 'wb', 'wq', 'wk', 'wb', 'wn', 'wr']
            ];
            moveHistory = [];
            renderBoard();
            updateMoveHistory();
            turn = 'white';
            gameOver = false;
            status.textContent = 'Your turn (White)';
            gameOverModal.style.display = 'none';
        }

        // Render board
        function renderBoard() {
            board.innerHTML = '';
            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    const square = document.createElement('div');
                    square.classList.add('square', (row + col) % 2 === 0 ? 'light' : 'dark');
                    square.dataset.row = row;
                    square.dataset.col = col;
                    const piece = gameBoard[row][col];
                    if (piece) {
                        const pieceDiv = document.createElement('div');
                        pieceDiv.classList.add('piece');
                        pieceDiv.textContent = pieces[piece];
                        square.appendChild(pieceDiv);
                    }
                    board.appendChild(square);
                }
            }
            addEventListeners();
        }

        // Add drag and drop event listeners
        function addEventListeners() {
            const squares = document.querySelectorAll('.square');
            squares.forEach(square => {
                square.addEventListener('dragover', (e) => e.preventDefault());
                square.addEventListener('drop', handleDrop);
                square.addEventListener('click', handleClick);
            });
            const pieces = document.querySelectorAll('.piece');
            pieces.forEach(piece => {
                piece.draggable = true;
                piece.addEventListener('dragstart', handleDragStart);
            });
        }

        // Handle drag start
        function handleDragStart(e) {
            if (gameOver || turn !== 'white') return;
            const piece = e.target;
            const square = piece.parentElement;
            const row = parseInt(square.dataset.row);
            const col = parseInt(square.dataset.col);
            const pieceType = gameBoard[row][col];
            if (pieceType && pieceType.startsWith('w')) {
                selectedPiece = { row, col, piece: pieceType };
                validMoves = getValidMoves(row, col, pieceType);
                highlightValidMoves(validMoves);
                e.dataTransfer.setData('text/plain', `${row},${col}`);
            }
        }

        // Handle drop
        function handleDrop(e) {
            e.preventDefault();
            if (!selectedPiece || turn !== 'white' || gameOver) return;
            const square = e.target.closest('.square');
            const toRow = parseInt(square.dataset.row);
            const toCol = parseInt(square.dataset.col);
            if (isValidMove(toRow, toCol, validMoves)) {
                const moveNotation = getMoveNotation(selectedPiece.piece, selectedPiece.row, selectedPiece.col, toRow, toCol);
                movePiece(selectedPiece.row, selectedPiece.col, toRow, toCol);
                moveHistory.push(`White: ${moveNotation}`);
                updateMoveHistory();
                clearHighlights();
                selectedPiece = null;
                validMoves = [];
                turn = 'black';
                status.textContent = "AI's turn (Black)";
                setTimeout(makeAIMove, 500);
            }
        }

        // Handle click (alternative to drag)
        function handleClick(e) {
            if (gameOver) return;
            const square = e.target.closest('.square');
            const row = parseInt(square.dataset.row);
            const col = parseInt(square.dataset.col);
            if (selectedPiece && isValidMove(row, col, validMoves)) {
                const moveNotation = getMoveNotation(selectedPiece.piece, selectedPiece.row, selectedPiece.col, row, col);
                movePiece(selectedPiece.row, selectedPiece.col, row, col);
                moveHistory.push(`White: ${moveNotation}`);
                updateMoveHistory();
                clearHighlights();
                selectedPiece = null;
                validMoves = [];
                if (turn === 'white') {
                    turn = 'black';
                    status.textContent = "AI's turn (Black)";
                    setTimeout(makeAIMove, 500);
                }
            } else if (gameBoard[row][col] && gameBoard[row][col].startsWith(turn[0])) {
                clearHighlights();
                selectedPiece = { row, col, piece: gameBoard[row][col] };
                validMoves = getValidMoves(row, col, selectedPiece.piece);
                highlightValidMoves(validMoves);
            } else {
                clearHighlights();
                selectedPiece = null;
                validMoves = [];
            }
        }

        // Get move notation (simplified)
        function getMoveNotation(piece, fromRow, fromCol, toRow, toCol) {
            const pieceMap = { 'p': '', 'r': 'R', 'n': 'N', 'b': 'B', 'q': 'Q', 'k': 'K' };
            const colMap = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
            const pieceType = pieceMap[piece[1]];
            const toPos = `${colMap[toCol]}${8 - toRow}`;
            return `${pieceType}${toPos}`;
        }

        // Highlight valid moves
        function highlightValidMoves(moves) {
            moves.forEach(move => {
                const square = document.querySelector(`[data-row="${move.row}"][data-col="${move.col}"]`);
                square.classList.add('highlight');
            });
        }

        // Clear highlights
        function clearHighlights() {
            document.querySelectorAll('.highlight, .ai-move').forEach(square => {
                square.classList.remove('highlight', 'ai-move');
            });
        }

        // Check if move is valid
        function isValidMove(row, col, validMoves) {
            return validMoves.some(move => move.row === row && move.col === col);
        }

        // Move piece
        function movePiece(fromRow, fromCol, toRow, toCol) {
            gameBoard[toRow][toCol] = gameBoard[fromRow][fromCol];
            gameBoard[fromRow][fromCol] = '';
            renderBoard();
            checkGameState();
        }

        // Update move history
        function updateMoveHistory() {
            moveList.innerHTML = '';
            moveHistory.forEach(move => {
                const p = document.createElement('p');
                p.textContent = move;
                moveList.appendChild(p);
            });
            moveList.scrollTop = moveList.scrollHeight;
        }

        // Get valid moves for a piece
        function getValidMoves(row, col, piece) {
            const moves = [];
            const type = piece[1];
            const color = piece[0];

            if (type === 'p') {
                const direction = color === 'w' ? -1 : 1;
                const startRow = color === 'w' ? 6 : 1;
                if (isEmpty(row + direction, col)) {
                    moves.push({ row: row + direction, col });
                    if (row === startRow && isEmpty(row + 2 * direction, col)) {
                        moves.push({ row: row + 2 * direction, col });
                    }
                }
                if (isOpponent(row + direction, col - 1, color)) {
                    moves.push({ row: row + direction, col: col - 1 });
                }
                if (isOpponent(row + direction, col + 1, color)) {
                    moves.push({ row: row + direction, col: col + 1 });
                }
            } else if (type === 'r') {
                addLineMoves(moves, row, col, color, [0, 1]);
                addLineMoves(moves, row, col, color, [0, -1]);
                addLineMoves(moves, row, col, color, [1, 0]);
                addLineMoves(moves, row, col, color, [-1, 0]);
            } else if (type === 'n') {
                const knightMoves = [
                    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
                    [1, -2], [1, 2], [2, -1], [2, 1]
                ];
                knightMoves.forEach(([dr, dc]) => {
                    const r = row + dr;
                    const c = col + dc;
                    if (isValidSquare(r, c) && (!gameBoard[r][c] || isOpponent(r, c, color))) {
                        moves.push({ row: r, col: c });
                    }
                });
            } else if (type === 'b') {
                addLineMoves(moves, row, col, color, [1, 1]);
                addLineMoves(moves, row, col, color, [1, -1]);
                addLineMoves(moves, row, col, color, [-1, 1]);
                addLineMoves(moves, row, col, color, [-1, -1]);
            } else if (type === 'q') {
                addLineMoves(moves, row, col, color, [0, 1]);
                addLineMoves(moves, row, col, color, [0, -1]);
                addLineMoves(moves, row, col, color, [1, 0]);
                addLineMoves(moves, row, col, color, [-1, 0]);
                addLineMoves(moves, row, col, color, [1, 1]);
                addLineMoves(moves, row, col, color, [1, -1]);
                addLineMoves(moves, row, col, color, [-1, 1]);
                addLineMoves(moves, row, col, color, [-1, -1]);
            } else if (type === 'k') {
                const kingMoves = [
                    [-1, -1], [-1, 0], [-1, 1],
                    [0, -1], [0, 1],
                    [1, -1], [1, 0], [1, 1]
                ];
                kingMoves.forEach(([dr, dc]) => {
                    const r = row + dr;
                    const c = col + dc;
                    if (isValidSquare(r, c) && (!gameBoard[r][c] || isOpponent(r, c, color))) {
                        moves.push({ row: r, col: c });
                    }
                });
            }

            return moves;
        }

        // Add moves in a direction (for rook, bishop, queen)
        function addLineMoves(moves, row, col, color, [dr, dc]) {
            let r = row + dr;
            let c = col + dc;
            while (isValidSquare(r, c)) {
                if (!gameBoard[r][c]) {
                    moves.push({ row: r, col: c });
                } else if (isOpponent(r, c, color)) {
                    moves.push({ row: r, col: c });
                    break;
                } else {
                    break;
                }
                r += dr;
                c += dc;
            }
        }

        // Check if square is valid
        function isValidSquare(row, col) {
            return row >= 0 && row < 8 && col >= 0 && col < 8;
        }

        // Check if square is empty
        function isEmpty(row, col) {
            return isValidSquare(row, col) && !gameBoard[row][col];
        }

        // Check if square has opponent piece
        function isOpponent(row, col, color) {
            return isValidSquare(row, col) && gameBoard[row][col] && gameBoard[row][col][0] !== color;
        }

        // Evaluate board position
        function evaluateBoard(board) {
            let score = 0;
            let blackKingSafety = 0;
            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    const piece = board[row][col];
                    if (piece) {
                        const value = pieceValues[piece[1]] || 0;
                        if (piece[0] === 'b') {
                            score += value;
                            if (piece === 'bk') {
                                // Penalize king exposure
                                if (row < 7 && col > 0 && col < 7) blackKingSafety -= 2;
                            }
                        } else {
                            score -= value;
                        }
                        // Bonus for center control
                        if (centerSquares.some(square => square.row === row && square.col === col)) {
                            score += piece[0] === 'b' ? 0.5 : -0.5;
                        }
                    }
                }
            }
            return score + blackKingSafety;
        }

        // Simulate move for evaluation
        function simulateMove(board, fromRow, fromCol, toRow, toCol) {
            const newBoard = board.map(row => [...row]);
            newBoard[toRow][toCol] = newBoard[fromRow][fromCol];
            newBoard[fromRow][fromCol] = '';
            return newBoard;
        }

        // Minimax for Hard level
        function minimax(board, depth, isMaximizing) {
            if (depth === 0) {
                return evaluateBoard(board);
            }
            const moves = [];
            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    if (board[row][col] && board[row][col].startsWith(isMaximizing ? 'b' : 'w')) {
                        const pieceMoves = getValidMoves(row, col, board[row][col]);
                        pieceMoves.forEach(move => {
                            moves.push({ fromRow: row, fromCol: col, toRow: move.row, toCol: move.col });
                        });
                    }
                }
            }
            if (isMaximizing) {
                let maxEval = -Infinity;
                for (const move of moves) {
                    const newBoard = simulateMove(board, move.fromRow, move.fromCol, move.toRow, move.toCol);
                    const eval = minimax(newBoard, depth - 1, false);
                    maxEval = Math.max(maxEval, eval);
                }
                return maxEval;
            } else {
                let minEval = Infinity;
                for (const move of moves) {
                    const newBoard = simulateMove(board, move.fromRow, move.fromCol, move.toRow, move.toCol);
                    const eval = minimax(newBoard, depth - 1, true);
                    minEval = Math.min(minEval, eval);
                }
                return minEval;
            }
        }

        // AI move logic
        function makeAIMove() {
            if (gameOver) return;
            const allMoves = [];
            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    if (gameBoard[row][col] && gameBoard[row][col].startsWith('b')) {
                        const moves = getValidMoves(row, col, gameBoard[row][col]);
                        moves.forEach(move => {
                            allMoves.push({ fromRow: row, fromCol: col, toRow: move.row, toCol: move.col });
                        });
                    }
                }
            }
            if (allMoves.length === 0) {
                gameOver = true;
                showGameOver(true); // White wins
                return;
            }

            let selectedMove;
            if (difficulty === 'easy') {
                // Easy: Random move
                selectedMove = allMoves[Math.floor(Math.random() * allMoves.length)];
            } else if (difficulty === 'medium') {
                // Medium: Prioritize captures and center control
                const captureMoves = allMoves.filter(move => gameBoard[move.toRow][move.toCol]);
                const centerMoves = allMoves.filter(move =>
                    centerSquares.some(square => square.row === move.toRow && square.col === move.toCol)
                );
                if (captureMoves.length > 0) {
                    // Choose highest-value capture
                    selectedMove = captureMoves.reduce((best, move) => {
                        const capturedPiece = gameBoard[move.toRow][move.toCol];
                        const bestPiece = gameBoard[best.toRow][best.toCol];
                        return pieceValues[capturedPiece[1]] > pieceValues[bestPiece[1]] ? move : best;
                    }, captureMoves[0]);
                } else if (centerMoves.length > 0) {
                    selectedMove = centerMoves[Math.floor(Math.random() * centerMoves.length)];
                } else {
                    selectedMove = allMoves[Math.floor(Math.random() * allMoves.length)];
                }
            } else if (difficulty === 'hard') {
                // Hard: Minimax with depth 2
                let bestEval = -Infinity;
                let bestMove = null;
                for (const move of allMoves) {
                    const newBoard = simulateMove(gameBoard, move.fromRow, move.fromCol, move.toRow, move.toCol);
                    const eval = minimax(newBoard, 1, false);
                    if (eval > bestEval) {
                        bestEval = eval;
                        bestMove = move;
                    }
                }
                selectedMove = bestMove;
            }

            const moveNotation = getMoveNotation(gameBoard[selectedMove.fromRow][selectedMove.fromCol], selectedMove.fromRow, selectedMove.fromCol, selectedMove.toRow, selectedMove.toCol);
            movePiece(selectedMove.fromRow, selectedMove.fromCol, selectedMove.toRow, selectedMove.toCol);
            moveHistory.push(`Black: ${moveNotation}`);
            updateMoveHistory();
            // Highlight AI's move
            const fromSquare = document.querySelector(`[data-row="${selectedMove.fromRow}"][data-col="${selectedMove.fromCol}"]`);
            const toSquare = document.querySelector(`[data-row="${selectedMove.toRow}"][data-col="${selectedMove.toCol}"]`);
            if (fromSquare && toSquare) {
                fromSquare.classList.add('ai-move');
                toSquare.classList.add('ai-move');
                setTimeout(() => {
                    fromSquare.classList.remove('ai-move');
                    toSquare.classList.remove('ai-move');
                }, 1000);
            }
            turn = 'white';
            status.textContent = 'Your turn (White)';
        }

        // Check game state
        function checkGameState() {
            let whiteKing = false;
            let blackKing = false;
            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    if (gameBoard[row][col] === 'wk') whiteKing = true;
                    if (gameBoard[row][col] === 'bk') blackKing = true;
                }
            }
            if (!whiteKing) {
                gameOver = true;
                showGameOver(false); // Black wins
            } else if (!blackKing) {
                gameOver = true;
                showGameOver(true); // White wins
            }
        }

        // Show game over modal
        function showGameOver(didWhiteWin) {
            gameOverModal.style.display = 'flex';
            if (didWhiteWin) {
                gameOverTitle.textContent = 'You Won!';
                gameOverMessage.textContent = `Congratulations, you defeated the AI on ${difficulty} mode!`;
            } else {
                gameOverTitle.textContent = 'You Lost!';
                gameOverMessage.textContent = `Better luck next time! Try again on ${difficulty} mode.`;
            }
        }

        // Update difficulty
        difficultySelect.addEventListener('change', () => {
            difficulty = difficultySelect.value;
            status.textContent = `Difficulty set to ${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}. Your turn (White)`;
        });

        // Restart game
        restartBtn.addEventListener('click', initBoard);
        gameOverRestart.addEventListener('click', initBoard);
        gameOverDifficulty.addEventListener('click', () => {
            gameOverModal.style.display = 'none';
            status.textContent = `Select a new difficulty. Your turn (White)`;
        });

        // Start game
        initBoard();
    