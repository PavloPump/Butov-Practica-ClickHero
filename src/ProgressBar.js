import React from 'react';

function ProgressBar({ current, max, color, height = 20, showText = true }) {
  const percentage = max > 0 ? (current / max) * 100 : 0;
  
  const getBarColor = () => {
    switch (color) {
      case 'health':
        return percentage > 60 ? '#4caf50' : percentage > 30 ? '#ff9800' : '#f44336';
      case 'energy':
        return '#2196f3';
      case 'enemy':
        return '#d32f2f';
      case 'hero':
        return '#4caf50';
      default:
        return '#666';
    }
  };

  return (
    <div style={{ marginBottom: '10px' }}>
      {showText && (
        <div style={{ marginBottom: '5px', fontSize: '14px', fontWeight: 'bold' }}>
          {current} / {max}
        </div>
      )}
      <div
        style={{
          width: '100%',
          height: `${height}px`,
          backgroundColor: '#e0e0e0',
          borderRadius: '10px',
          overflow: 'hidden',
          border: '1px solid #ccc'
        }}
      >
        <div
          style={{
            width: `${percentage}%`,
            height: '100%',
            backgroundColor: getBarColor(),
            transition: 'width 0.3s ease',
            borderRadius: '8px'
          }}
        />
      </div>
    </div>
  );
}

export default ProgressBar;
