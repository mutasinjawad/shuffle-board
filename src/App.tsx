import React, { useState, useRef, useEffect } from 'react';

interface Card {
  id: string;
  content: string;
  width: number;
  height: number;
  color: string;
  column: 'left' | 'right';
  originalIndex: number;
}

interface DragState {
  isDragging: boolean;
  draggedCard: Card | null;
  mousePosition: { x: number; y: number };
  dragOffset: { x: number; y: number };
  highlightPosition: number | null;
  highlightColumn: 'left' | 'right' | null;
}

const COLORS = [
  'bg-red-300', 'bg-red-500', 'bg-red-700',
  'bg-orange-300', 'bg-orange-400','bg-orange-500', 'bg-orange-700',
  'bg-amber-300', 'bg-amber-400', 'bg-amber-500', 'bg-amber-700',
  'bg-yellow-300', 'bg-yellow-400', 'bg-yellow-500', 'bg-yellow-700',
  'bg-lime-300', 'bg-lime-400', 'bg-lime-500', 'bg-lime-700',
  'bg-green-300', 'bg-green-400', 'bg-green-500', 'bg-green-700',
  'bg-emerald-400', 'bg-emerald-300', 'bg-emerald-500', 'bg-emerald-700',
  'bg-teal-300', 'bg-teal-500', 'bg-teal-700',
  'bg-cyan-300', 'bg-cyan-400', 'bg-cyan-500', 'bg-cyan-700',
  'bg-sky-300', 'bg-sky-400', 'bg-sky-500', 'bg-sky-700',
  'bg-blue-300', 'bg-blue-400', 'bg-blue-500', 'bg-blue-700',
  'bg-indigo-300', 'bg-indigo-400', 'bg-indigo-500', 'bg-indigo-700',
  'bg-violet-300', 'bg-violet-400', 'bg-violet-500', 'bg-violet-700',
  'bg-purple-300', 'bg-purple-400', 'bg-purple-500', 'bg-purple-700',
  'bg-fuchsia-300','bg-fuchsia-400', 'bg-fuchsia-500', 'bg-fuchsia-700',
  'bg-pink-300', 'bg-pink-400', 'bg-pink-500', 'bg-pink-700',
  'bg-rose-300', 'bg-rose-400', 'bg-rose-500', 'bg-rose-700',
];

function App() {
  const [cards, setCards] = useState<Card[]>([]);
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    draggedCard: null,
    mousePosition: { x: 0, y: 0 },
    dragOffset: { x: 0, y: 0 },
    highlightPosition: null,
    highlightColumn: null,
  });

  const leftCards = cards.filter(card => card.column === 'left').sort((a, b) => a.originalIndex - b.originalIndex);
  const rightCards = cards.filter(card => card.column === 'right').sort((a, b) => a.originalIndex - b.originalIndex);

  const boardRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (event: React.MouseEvent, card: Card) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const offsetX = event.clientX - rect.left;
    const offsetY = event.clientY - rect.top;

    setDragState({
      isDragging: true,
      draggedCard: card,
      mousePosition: { x: event.clientX, y: event.clientY },
      dragOffset: { x: offsetX, y: offsetY },
      highlightPosition: null,
      highlightColumn: null,
    });
  };

  const handleMouseMove = (event: React.MouseEvent) => {
    if (!dragState.isDragging || !dragState.draggedCard) return;

    const mouseX = event.clientX;
    const mouseY = event.clientY;

    setDragState(prev => ({...prev, mousePosition: { x: mouseX, y: mouseY }}));

    const boardRect = boardRef.current?.getBoundingClientRect();
    if (!boardRect) return;

    const targetColumn = dragState.draggedCard.column === 'left' ? 'right' : 'left';
    const columnCards = cards.filter(card => card.column === targetColumn && card.id !== dragState.draggedCard?.id);

    const leftColumnX = boardRect.left + 40;
    const rightColumnX = boardRect.left + boardRect.width / 2 + 20;
    
    const columnX = targetColumn === 'left' ? leftColumnX : rightColumnX;
    const columnWidth = (boardRect.width - 120) / 2;

    const isOverTargetColumn = mouseX >= columnX && mouseX <= columnX + columnWidth;

    if (isOverTargetColumn) {
      let dropIndex = 0;
      let found = false;

      for (let i = 0; i < columnCards.length; i++) {
        const cardElement = document.getElementById(`card-${columnCards[i].id}`);
        if (cardElement) {
          const cardRect = cardElement.getBoundingClientRect();
          const cardCenter = cardRect.top + cardRect.height / 2;
          
          if (mouseY < cardCenter) {
            dropIndex = i;
            found = true;
            break;
          }
        }
      }

      if (!found) {
        dropIndex = columnCards.length;
      }

      setDragState(prev => ({...prev, highlightPosition: dropIndex, highlightColumn: targetColumn}));
    } else {
      setDragState(prev => ({...prev, highlightPosition: null, highlightColumn: null}));
    }
  };

  const handleMouseUp = () => {
    if (!dragState.isDragging || !dragState.draggedCard) return;

    if (dragState.highlightPosition !== null && dragState.highlightColumn) {
      const draggedCard = dragState.draggedCard;
      const targetColumn = dragState.highlightColumn;
      const targetIndex = dragState.highlightPosition;

      setCards(prevCards => {
        const filteredCards = prevCards.filter(card => card.id !== draggedCard.id);
        
        const targetColumnCards = filteredCards.filter(card => card.column === targetColumn);
        const otherColumnCards = filteredCards.filter(card => card.column !== targetColumn);

        const newCard = { ...draggedCard, column: targetColumn };
        targetColumnCards.splice(targetIndex, 0, newCard);

        targetColumnCards.forEach((card, index) => {
          card.originalIndex = index;
        });

        return [...otherColumnCards, ...targetColumnCards];
      });
    }

    setDragState({
      isDragging: false,
      draggedCard: null,
      mousePosition: { x: 0, y: 0 },
      dragOffset: { x: 0, y: 0 },
      highlightPosition: null,
      highlightColumn: null,
    });
  };

  useEffect(() => {
    const initialCards: Card[] = [];
    
    // Left column cards
    for (let i = 0; i < 4; i++) {
      initialCards.push({
        id: `left-${i}`,
        content: `Left Card ${i + 1}`,
        height: Math.random() * 100 + 80,
        width: 600,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        column: 'left',
        originalIndex: i,
      });
    }

    // Right column cards
    for (let i = 0; i < 4; i++) {
      initialCards.push({
        id: `right-${i}`,
        content: `Right Card ${i + 1}`,
        height: Math.random() * 100 + 80,
        width: 600,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        column: 'right',
        originalIndex: i,
      });
    }

    setCards(initialCards);
  }, []);

  return (
    <div className="w-screen h-screen relative font-sans bg-gray-100 select-none flex items-center justify-center" ref={boardRef} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp}>
      {dragState.isDragging && (
        <div className="fixed top-0 left-0 bg-black w-screen h-screen opacity-70 z-50 pointer-events-none"
          style={{
            mask: `radial-gradient(circle 300px at ${dragState.mousePosition.x}px ${dragState.mousePosition.y}px, transparent 0%, transparent 70%, black 100%)`,
            WebkitMask: `radial-gradient(circle 300px at ${dragState.mousePosition.x}px ${dragState.mousePosition.y}px, transparent 0%, transparent 70%, black 100%)`,
          }}
        >
        </div>
      )}

      <div className="w-[1400px] flex gap-10 p-10 h-screen box-border items-start justify-center">
        <div className="flex-1 bg-gray-200 h-full rounded-lg p-5 relative">
          <h2 className="m-0 mb-5 text-center text-gray-700 text-xl font-semibold">Column 1</h2>
          <div className="flex flex-col gap-4 min-h-96">
            {leftCards.map((card, index) => (
              <div key={card.id}>
                {dragState.highlightColumn === 'left' && dragState.highlightPosition === index && (
                  <div className="w-full bg-blue-500 rounded-lg my-2 animate-expand-height z-15 relative opacity-30" style={{ height: `${dragState.draggedCard?.height}px`, width: `${dragState.draggedCard?.width}px` }} />
                )}

                <div id={`card-${card.id}`} className={`p-4 rounded-lg shadow-md cursor-grab text-white font-bold flex items-center justify-center transition-opacity duration-200 relative z-1 active:cursor-grabbing ${card.color} ${dragState.draggedCard?.id === card.id ? 'opacity-10' : 'opacity-100'}`} style={{ height: `${card.height}px`, width: `${card.width}px` }} onMouseDown={(e) => handleMouseDown(e, card)}>
                  {card.content}
                </div>
              </div>
            ))}
            
            {dragState.highlightColumn === 'left' && dragState.highlightPosition === leftCards.length && (
              <div 
                className="w-full bg-blue-500 rounded-lg my-2 animate-expand-height z-15 relative opacity-30"
                style={{ height: `${dragState.draggedCard?.height}px` }}
              />
            )}
          </div>
        </div>

        <div className="flex-1 bg-gray-200 rounded-lg p-5 relative h-full">
          <h2 className="m-0 mb-5 text-center text-gray-700 text-xl font-semibold">Column 2</h2>
          <div className="flex flex-col gap-4 min-h-96">
            {rightCards.map((card, index) => (
              <div key={card.id}>
                {dragState.highlightColumn === 'right' && dragState.highlightPosition === index && (
                  <div className="w-full bg-blue-500 rounded-lg my-2 animate-expand-height z-15 relative opacity-30" style={{ height: `${dragState.draggedCard?.height}px`, width: `${dragState.draggedCard?.width}px` }}/>
                )}
                
                <div id={`card-${card.id}`} className={`w-full p-4 rounded-lg shadow-md cursor-grab text-white font-bold flex items-center justify-center transition-opacity duration-200 relative z-1 active:cursor-grabbing ${card.color} ${dragState.draggedCard?.id === card.id ? 'opacity-10' : 'opacity-100'}`} style={{ height: `${card.height}px`, width: `${card.width}px` }} onMouseDown={(e) => handleMouseDown(e, card)}>
                  {card.content}
                </div>
              </div>
            ))}
            
            {dragState.highlightColumn === 'right' && dragState.highlightPosition === rightCards.length && (
              <div 
                className="w-full bg-blue-500 rounded-lg my-2 animate-expand-height z-15 relative opacity-30"
                style={{ height: `${dragState.draggedCard?.height}px` }}
              />
            )}
          </div>
        </div>
      </div>

      {dragState.isDragging && dragState.draggedCard && (
        <div
          className={`fixed p-4 rounded-lg shadow-2xl cursor-grabbing text-white font-bold flex items-center justify-center z-20 opacity-90 pointer-events-none box-border ${dragState.draggedCard.color}`}
          style={{
            left: `${dragState.mousePosition.x - dragState.dragOffset.x}px`,
            top: `${dragState.mousePosition.y - dragState.dragOffset.y}px`,
            height: `${dragState.draggedCard.height}px`,
            width: `${dragState.draggedCard.width}px`,
          }}
        >
          {dragState.draggedCard.content}
        </div>
      )}
    </div>
  );
}

export default App;
