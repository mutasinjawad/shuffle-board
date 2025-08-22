# 🎴 Shuffle Board

This project is an interactive Trello/Notion-like board built with React (no Canvas or SVG). The goal is to allow users to drag cards between two columns with smooth visual effects and placement rules.

## 🚀 Features

- #### Two Columns
  - Each column starts with 4 cards.
  - Cards have a fixed width, but random height and color.
- #### Drag & Float
  - Click and drag a card → the card floats with your mouse.
  - The dragged card has 90% opacity.
- #### Dark Overlay Effect
  - While dragging, a dark layer covers the board.
  - A light circular area follows your mouse (revealing the card under it).
  - The dragged card and highlights appear above the dark layer; all other cards stay below.
- #### Drop Highlight
  - If you hover near a gap between two cards in the other column, a blue highlight appears.
  - The highlight smoothly animates to the size of the dragged card.
  - If you release the card while the highlight is active → the card drops into that spot.
  - If no highlight is active → the card returns to its original column.
- #### Column Rules
  - You can only move cards between columns, not within the same column.

## 🎮 How to Play

- **Pick a Card** → Click and drag any card in either column.  
- **Float & Move** → The card follows your mouse with a glowing light area.
- **Find a Spot** → Hover near gaps in the other column to see a blue highlight.
- **Drop the Card** → Release the mouse to place the card where the highlight is.
- **Return if Invalid** → If no highlight is active, the card snaps back to its original position.

## 🛠️ Tech Notes

- Built with React and plain HTML/CSS (or Tailwind).
- No external npm libraries were used.
- No Canvas or SVG – the board is built entirely with DOM elements and CSS effects.
