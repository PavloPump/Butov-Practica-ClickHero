import React from 'react';
import ProgressBar from './ProgressBar';

function HeroStats({ strength, energy, heroHp, heroMaxHp, powerPerClick, level }) {
  return (
    <div style={{
      backgroundColor: '#e3f2fd',
      padding: '20px',
      borderRadius: '10px',
      border: '2px solid #2196f3'
    }}>
      <h2 style={{ color: '#1976d2', marginBottom: '15px' }}>Герой</h2>
      
      <div style={{ marginBottom: '10px', fontSize: '18px' }}>
        <span style={{ marginRight: '10px' }}>🎮</span>
        <span style={{ fontWeight: 'bold' }}>Уровень:</span> {level}
      </div>
      
      <div style={{ marginBottom: '15px' }}>
        <div style={{ marginBottom: '5px', fontSize: '16px', fontWeight: 'bold' }}>
          <span style={{ marginRight: '10px' }}>❤️</span>
          Здоровье:
        </div>
        <ProgressBar current={heroHp} max={heroMaxHp} color="health" height={25} />
      </div>
      
      <div style={{ marginBottom: '15px' }}>
        <div style={{ marginBottom: '5px', fontSize: '16px', fontWeight: 'bold' }}>
          <span style={{ marginRight: '10px' }}>⚡</span>
          Энергия:
        </div>
        <ProgressBar current={energy} max={10} color="energy" height={20} />
      </div>
      
      <div style={{ marginBottom: '10px', fontSize: '18px' }}>
        <span style={{ marginRight: '10px' }}>💪</span>
        <span style={{ fontWeight: 'bold' }}>Сила:</span> {strength}
      </div>
      
      <div style={{ fontSize: '18px' }}>
        <span style={{ marginRight: '10px' }}>⚔️</span>
        <span style={{ fontWeight: 'bold' }}>Урон за атаку:</span> {powerPerClick}
      </div>
    </div>
  );
}

export default HeroStats;
