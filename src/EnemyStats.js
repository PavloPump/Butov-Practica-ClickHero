import React from 'react';
import ProgressBar from './ProgressBar';

function EnemyStats({ enemyHp, enemyType, level }) {
  const getEnemyDamage = () => {
    const baseDamage = enemyType.baseDamage * (1 + (level - 1) * 0.3);
    return Math.max(1, Math.floor(baseDamage));
  };
  
  const getEnemyMaxHp = () => {
    return Math.floor(enemyType.baseHp * (1 + (level - 1) * 0.5));
  };
  return (
    <div style={{
      backgroundColor: '#ffebee',
      padding: '20px',
      borderRadius: '10px',
      border: '2px solid #f44336'
    }}>
      <h2 style={{ color: '#d32f2f', marginBottom: '15px' }}>Враг</h2>
      
      <div style={{ marginBottom: '15px', fontSize: '20px', fontWeight: 'bold' }}>
        {enemyType.name}
      </div>
      
      <div style={{ marginBottom: '15px' }}>
        <div style={{ marginBottom: '5px', fontSize: '16px', fontWeight: 'bold' }}>
          <span style={{ marginRight: '10px' }}>❤️</span>
          Здоровье:
        </div>
        <ProgressBar current={enemyHp} max={getEnemyMaxHp()} color="enemy" height={25} />
      </div>
      
      <div style={{ marginBottom: '10px', fontSize: '18px' }}>
        <span style={{ marginRight: '10px' }}>⚔️</span>
        <span style={{ fontWeight: 'bold' }}>Урон:</span> {getEnemyDamage()}
      </div>
      
      <div style={{ fontSize: '18px' }}>
        <span style={{ marginRight: '10px' }}>💥</span>
        <span style={{ fontWeight: 'bold' }}>Крит. шанс:</span> {Math.floor(enemyType.critChance * 100)}%
      </div>
    </div>
  );
}

export default EnemyStats;
