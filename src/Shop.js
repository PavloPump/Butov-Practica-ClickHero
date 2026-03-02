import React from 'react';

function Shop({ improvements, onBuy, strength, isGameOver, level, getImprovementCost }) {
  return (
    <div style={{
      backgroundColor: '#e8f5e8',
      padding: '20px',
      borderRadius: '10px',
      border: '2px solid #4caf50'
    }}>
      <h2 style={{ color: '#2e7d32', marginBottom: '15px' }}>Магазин улучшений</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
        {improvements.map(improvement => (
          <div
            key={improvement.id}
            style={{
              backgroundColor: 'white',
              padding: '15px',
              borderRadius: '8px',
              border: '1px solid #ddd',
              textAlign: 'center'
            }}
          >
            <div style={{ fontSize: '32px', marginBottom: '10px' }}>
              {improvement.icon}
            </div>
            
            <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>
              {improvement.name}
            </div>
            
            <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>
              Стоимость: {getImprovementCost(improvement.cost)} 💪 (уровень {level})
            </div>
            
            <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>
              {improvement.type === 'heal' ? 'Лечение:' : 'Бонус:'} +{improvement.bonus} {improvement.type === 'heal' ? '❤️' : '⚔️'}
            </div>
            
            <button
              onClick={() => onBuy(improvement)}
              disabled={isGameOver || strength < getImprovementCost(improvement.cost)}
              style={{
                padding: '8px 16px',
                fontSize: '14px',
                fontWeight: 'bold',
                backgroundColor: strength >= getImprovementCost(improvement.cost) && !isGameOver ? '#4caf50' : '#cccccc',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: strength >= getImprovementCost(improvement.cost) && !isGameOver ? 'pointer' : 'not-allowed',
                transition: 'background-color 0.3s'
              }}
            >
              Купить
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Shop;
