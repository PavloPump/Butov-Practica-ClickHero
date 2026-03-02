import React from 'react';

function Controls({ onAttack, onRest, onRestart, energy, isGameOver, isAutoMode, toggleAutoMode, attackSpeed, onSpeedChange }) {
  return (
    <div style={{
      backgroundColor: '#f3e5f5',
      padding: '20px',
      borderRadius: '10px',
      border: '2px solid #9c27b0',
      marginBottom: '20px'
    }}>
      <h2 style={{ color: '#7b1fa2', marginBottom: '15px' }}>Управление</h2>
      
      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
        <button
          onClick={onAttack}
          disabled={isGameOver || energy <= 0 || isAutoMode}
          style={{
            padding: '12px 24px',
            fontSize: '16px',
            fontWeight: 'bold',
            backgroundColor: energy > 0 && !isGameOver && !isAutoMode ? '#4caf50' : '#cccccc',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: energy > 0 && !isGameOver && !isAutoMode ? 'pointer' : 'not-allowed',
            transition: 'background-color 0.3s'
          }}
        >
          ⚔️ Атаковать
        </button>
        
        <button
          onClick={toggleAutoMode}
          disabled={isGameOver}
          style={{
            padding: '12px 24px',
            fontSize: '16px',
            fontWeight: 'bold',
            backgroundColor: !isGameOver ? (isAutoMode ? '#ff9800' : '#2196f3') : '#cccccc',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: !isGameOver ? 'pointer' : 'not-allowed',
            transition: 'background-color 0.3s'
          }}
        >
          {isAutoMode ? '⏸️ Пауза' : '▶️ Старт'}
        </button>
        
        <button
          onClick={onRest}
          disabled={isGameOver || isAutoMode}
          style={{
            padding: '12px 24px',
            fontSize: '16px',
            fontWeight: 'bold',
            backgroundColor: !isGameOver && !isAutoMode ? '#2196f3' : '#cccccc',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: !isGameOver && !isAutoMode ? 'pointer' : 'not-allowed',
            transition: 'background-color 0.3s'
          }}
        >
          🛌 Отдохнуть
        </button>
        
        {isGameOver && (
          <button
            onClick={onRestart}
            style={{
              padding: '12px 24px',
              fontSize: '16px',
              fontWeight: 'bold',
              backgroundColor: '#ff9800',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              transition: 'background-color 0.3s'
            }}
          >
            🔄 Начать заново
          </button>
        )}
      </div>
      
      {energy === 0 && !isGameOver && (
        <div style={{
          textAlign: 'center',
          marginTop: '10px',
          color: '#d32f2f',
          fontWeight: 'bold'
        }}>
          Нет энергии. Нужно отдохнуть
        </div>
      )}
      
      {/* Регулятор скорости атаки */}
      <div style={{ marginTop: '15px' }}>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#7b1fa2' }}>
          ⚡ Скорость атаки: {attackSpeed}мс
        </label>
        <input
          type="range"
          min="500"
          max="5000"
          step="100"
          value={attackSpeed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          disabled={isGameOver}
          style={{
            width: '100%',
            height: '8px',
            borderRadius: '5px',
            background: '#ddd',
            outline: 'none',
            cursor: isGameOver ? 'not-allowed' : 'pointer'
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#666', marginTop: '5px' }}>
          <span>Быстро (0.5с)</span>
          <span>Медленно (5с)</span>
        </div>
      </div>
    </div>
  );
}

export default Controls;
