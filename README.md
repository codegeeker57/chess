# Single-Player Chess Game

## Overview
This is a browser-based single-player chess game where you play against an AI opponent. The game features a clean, modern interface with a wooden-themed chessboard and multiple difficulty levels.

## Features
- Interactive chess board with drag-and-drop functionality
- Three AI difficulty levels: Easy, Medium, and Hard
- Move history tracking
- Game status updates
- Restart game option
- End-game detection with appropriate messages
- Responsive design

## How to Play
1. Open `chess.html` in a web browser
2. You play as White and the AI plays as Black
3. Select a difficulty level from the dropdown menu
4. Click or drag your pieces to make moves
5. The game will automatically detect check, checkmate, and stalemate conditions
6. Use the "Restart Game" button to start a new game at any time

## Difficulty Levels
- **Easy**: The AI makes random valid moves
- **Medium**: The AI prioritizes capturing pieces and controlling the center of the board
- **Hard**: The AI uses more advanced evaluation and looks ahead multiple moves

## Technical Implementation
- Pure JavaScript for game logic and AI
- CSS for styling and animations
- HTML5 for structure and drag-and-drop functionality
- No external libraries or frameworks required

## File Structure
- `chess.html` - Main HTML file with game structure
- `chess.css` - Styling for the chessboard and UI elements
- `chess.js` - Game logic, AI implementation, and event handlers

## Browser Compatibility
This game works best in modern browsers that support ES6+ JavaScript features and modern CSS.

## Future Improvements
- Two-player mode
- Time controls
- Opening book for the AI
- Save/load game functionality
- Sound effects
- Mobile-responsive design improvements

## License
Feel free to use and modify this code for personal and educational purposes.