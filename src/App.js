import React, { useState, useEffect, useRef } from 'react';
import HeroStats from './HeroStats';
import EnemyStats from './EnemyStats';
import Controls from './Controls';
import Shop from './Shop';
import ProgressBar from './ProgressBar';

//  Товары в магазине с характеристиками
// id - уникальный идентификатор
// name - название предмета
// cost - базовая стоимость в силе
// bonus - бонус от предмета (урон или лечение)
// icon - иконка для отображения
// type - тип предмета (weapon - оружие, heal - лечение)
const improvements = [
  { id: 1, name: 'Меч', cost: 3, bonus: 1, icon: '⚔️', type: 'weapon' },
  { id: 2, name: 'Топор', cost: 8, bonus: 3, icon: '🪓', type: 'weapon' },
  { id: 3, name: 'Артефакт', cost: 15, bonus: 5, icon: '💎', type: 'weapon' },
  { id: 4, name: 'Зелье лечения', cost: 5, bonus: 15, icon: '🧪', type: 'heal' }
];

// Типы врагов с базовыми характеристиками
// name - название и иконка врага
// baseHp - базовое здоровье на 1 уровне
// baseDamage - базовый урон на 1 уровне
// critChance - шанс критического удара (0.1 = 10%)
const enemyTypes = [
  { name: '👹 Монстр', baseHp: 30, baseDamage: 1, critChance: 0.1 },
  { name: '👺 Демон', baseHp: 40, baseDamage: 2, critChance: 0.15 },
  { name: '👻 Призрак', baseHp: 25, baseDamage: 1.5, critChance: 0.2 },
  { name: '🧟 Зомби', baseHp: 50, baseDamage: 1.8, critChance: 0.05 },
  { name: '🦇 Вампир', baseHp: 35, baseDamage: 2.5, critChance: 0.25 }
];

function App() {
  // Основные состояния игры
  const [strength, setStrength] = useState(0);        // Сила (валюта для покупок)
  const [energy, setEnergy] = useState(10);            // Текущая энергия для атак
  const [powerPerClick, setPowerPerClick] = useState(2); // Урон героя за атаку
  const [heroHp, setHeroHp] = useState(50);            // Текущее здоровье героя
  const [enemyHp, setEnemyHp] = useState(30);          // Текущее здоровье врага
  const [isGameOver, setIsGameOver] = useState(false); // Флаг окончания игры
  const [message, setMessage] = useState('');         // Сообщения для игрока
  const [level, setLevel] = useState(1);              // Текущий уровень игрока
  const [enemyType, setEnemyType] = useState(0);       // Тип текущего врага (индекс в массиве)
  const [enemiesKilled, setEnemiesKilled] = useState(0); // Счетчик убитых врагов
  
  // Новые состояния для автоматизации
  const [isAutoMode, setIsAutoMode] = useState(false); // Режим автоматического боя
  const [attackSpeed, setAttackSpeed] = useState(2000); // Скорость атаки в мс
  const [heroAttackProgress, setHeroAttackProgress] = useState(0); // Прогресс атаки героя
  // Состояние для отображения урона
  const [lastDamage, setLastDamage] = useState({ hero: 0, enemy: 0, show: false });
  const [enemyAttackProgress, setEnemyAttackProgress] = useState(0); // Прогресс атаки врага (устарело, но оставим для совместимости)
  const [enemies, setEnemies] = useState([]); // Массив врагов
  const [selectedEnemyIndex, setSelectedEnemyIndex] = useState(0); // Выбранный враг для атаки
  
  // Рефы для интервалов
  const heroAttackInterval = useRef(null);
  const enemyAttackInterval = useRef(null);

  // Функция спавна группы врагов
  const spawnEnemyGroup = () => {
    const groupSize = Math.min(1 + Math.floor(level / 2), 5); // От 1 до 5 врагов в зависимости от уровня
    const newEnemies = [];
    
    for (let i = 0; i < groupSize; i++) {
      const enemyTypeIndex = Math.floor(Math.random() * enemyTypes.length);
      const enemy = enemyTypes[enemyTypeIndex];
      const scaledHp = Math.floor(enemy.baseHp * (1 + (level - 1) * 0.5));
      
      newEnemies.push({
        id: Date.now() + i,
        type: enemyTypeIndex,
        hp: scaledHp,
        maxHp: scaledHp,
        name: enemy.name
      });
    }
    
    setEnemies(newEnemies);
    setSelectedEnemyIndex(0); // Выбираем первого врага по умолчанию
  };

  // Функция спавна нового врага (для совместимости)
  const spawnNewEnemy = () => {
    spawnEnemyGroup();
  };

  // Получение объекта текущего врага
  const getCurrentEnemy = () => {
    if (enemies.length === 0) return null;
    return enemyTypes[enemies[selectedEnemyIndex]?.type || 0];
  };

  // Получение текущего врага из массива
  const getSelectedEnemy = () => {
    if (enemies.length === 0 || selectedEnemyIndex >= enemies.length) return null;
    return enemies[selectedEnemyIndex];
  };

  // Расчет урона врага
  const getEnemyDamage = (enemyTypeIndex) => {
    const enemy = enemyTypes[enemyTypeIndex];
    // Базовый урон масштабируется: +30% за каждый уровень
    const baseDamage = enemy.baseDamage * (1 + (level - 1) * 0.3);
    // Проверка на критический удар с шансом врага
    const isCrit = Math.random() < enemy.critChance;
    // Критический удар удваивает урон
    const finalDamage = isCrit ? baseDamage * 2 : baseDamage;
    // По заданию урон делится на 0.1 (умножается на 10), но не меньше 1
    return Math.max(1, Math.floor(finalDamage / 0.1));
  };

  // Расчет максимального здоровья героя в зависимости от уровня
  const getHeroMaxHp = () => {
    // Базовое здоровье 50 + 10 за каждый уровень
    return 50 + (level - 1) * 10;
  };

  // Функция автоматической атаки героя
  const autoAttack = () => {
    if (isGameOver || energy <= 0 || enemies.length === 0) return;
    
    const selectedEnemy = getSelectedEnemy();
    if (!selectedEnemy) return;
    
    // Атакуем выбранного врага
    const newEnemyHp = Math.max(0, selectedEnemy.hp - powerPerClick);
    
    // Обновляем массив врагов
    const updatedEnemies = [...enemies];
    updatedEnemies[selectedEnemyIndex] = { ...selectedEnemy, hp: newEnemyHp };
    
    // Используем функциональную форму для актуальных значений
    setStrength(currentStrength => {
      const newStrength = currentStrength + powerPerClick;
      
      // Проверка победы по силе
      if (newStrength >= 100) {
        setIsGameOver(true);
        setMessage('Вы победили!');
      }
      
      return newStrength;
    });
    
    setEnergy(currentEnergy => currentEnergy - 1);
    
    // Обновляем врагов
    if (newEnemyHp <= 0) {
      // Враг убит - удаляем его из массива
      const newEnemies = updatedEnemies.filter((_, index) => index !== selectedEnemyIndex);
      
      setEnemies(newEnemies);
      setEnemiesKilled(current => current + 1);
      
      // Если враги закончились, спавним новую группу
      if (newEnemies.length === 0) {
        setLevel(currentLevel => {
          const newLevel = Math.floor((enemiesKilled + 1) / 1) + 1;
          return newLevel;
        });
        setMessage(`Все враги побеждены! Уровень: ${level}`);
        setTimeout(() => {
          setMessage('');
          spawnEnemyGroup();
        }, 2000);
      } else {
        // Выбираем нового врага, если текущий убит
        const newSelectedIndex = Math.min(selectedEnemyIndex, newEnemies.length - 1);
        setSelectedEnemyIndex(newSelectedIndex);
      }
    } else {
      setEnemies(updatedEnemies);
    }
  };
  
  // Функция атаки врагов (контратака)
  const performEnemyAttack = () => {
    if (isGameOver || enemies.length === 0) return;
    
    let totalDamage = 0;
    const damageDetails = [];
    
    enemies.forEach((enemy, index) => {
      const damage = getEnemyDamage(enemy.type);
      totalDamage += damage;
      damageDetails.push({
        enemyIndex: index,
        damage: damage,
        enemyName: enemy.name
      });
    });
    
    if (totalDamage > 0) {
      // Используем функциональную форму setHeroHp для получения актуального состояния
      setHeroHp(currentHeroHp => {
        const newHeroHp = Math.max(0, currentHeroHp - totalDamage);
        
        // Показываем урон в сообщении
        setMessage(`Враги нанесли ${totalDamage} урона!`);
        setTimeout(() => setMessage(''), 1500);
        
        if (newHeroHp <= 0) {
          setIsGameOver(true);
          setMessage('Герой пал в бою');
        }
        
        return newHeroHp;
      });
    }
  };
  
  // Устаревшая функция (для совместимости с автоматическим режимом)
  const autoEnemyAttack = performEnemyAttack;
  
  // Управление автоматическим режимом
  const toggleAutoMode = () => {
    setIsAutoMode(!isAutoMode);
  };
  
  // Изменение скорости атаки
  const handleSpeedChange = (newSpeed) => {
    setAttackSpeed(newSpeed);
  };
  
  // Эффекты для автоматического боя
  useEffect(() => {
    if (isAutoMode && !isGameOver && enemies.length > 0) {
      // Запускаем интервал атаки героя (только если есть энергия)
      heroAttackInterval.current = setInterval(() => {
        if (energy > 0) {
          autoAttack();
          // Контратака врагов сразу после атаки героя
          setTimeout(() => {
            if (!isGameOver && enemies.length > 0) {
              performEnemyAttack();
            }
          }, 500);
        }
      }, attackSpeed);
      
      // Общий прогресс-бар для времени атаки
      const progressInterval = setInterval(() => {
        setHeroAttackProgress(prev => {
          const newProgress = prev + (100 / (attackSpeed / 100));
          return newProgress >= 100 ? 0 : newProgress;
        });
      }, 100);
      
      return () => {
        clearInterval(heroAttackInterval.current);
        clearInterval(progressInterval);
      };
    } else {
      // Очищаем интервалы при выключении авто-режима
      if (heroAttackInterval.current) clearInterval(heroAttackInterval.current);
      if (enemyAttackInterval.current) clearInterval(enemyAttackInterval.current);
      setHeroAttackProgress(0);
      setEnemyAttackProgress(0);
    }
  }, [isAutoMode, isGameOver, energy, enemies, attackSpeed]);
  
  // Инициализация первой группы врагов
  useEffect(() => {
    if (enemies.length === 0 && !isGameOver) {
      spawnEnemyGroup();
    }
  }, []);
  const getImprovementCost = (baseCost) => {
    // Базовая стоимость умножается на текущий уровень
    return Math.floor(baseCost * level);
  };

  // Проверка условий победы
  const checkVictory = (newStrength) => {
    // Победа если набрано 100 силы
    if (newStrength >= 100) {
      setIsGameOver(true);
      setMessage('Вы победили!');
      return true;
    }
    return false;
  };

  // Обработка атаки героя (ручной режим)
  const handleAttack = () => {
    if (isGameOver || energy <= 0 || enemies.length === 0) return;
    
    const selectedEnemy = getSelectedEnemy();
    if (!selectedEnemy) return;
    
    // 1. Герой атакует выбранного врага
    const newEnemyHp = Math.max(0, selectedEnemy.hp - powerPerClick);
    const newStrength = strength + powerPerClick;
    const newEnergy = energy - 1;
    
    // Обновляем массив врагов
    const updatedEnemies = [...enemies];
    updatedEnemies[selectedEnemyIndex] = { ...selectedEnemy, hp: newEnemyHp };
    
    // Обновляем состояние героя
    setEnemies(updatedEnemies);
    setStrength(newStrength);
    setEnergy(newEnergy);
    
    // 2. Проверяем убит ли враг
    if (newEnemyHp <= 0) {
      // Враг убит - удаляем его из массива
      const newEnemies = updatedEnemies.filter((_, index) => index !== selectedEnemyIndex);
      const newEnemiesKilled = enemiesKilled + 1;
      
      setEnemies(newEnemies);
      setEnemiesKilled(newEnemiesKilled);
      
      // Если враги закончились, спавним новую группу
      if (newEnemies.length === 0) {
        const newLevel = Math.floor(newEnemiesKilled / 1) + 1;
        setLevel(newLevel);
        setMessage(`Все враги побеждены! Уровень: ${newLevel}`);
        setTimeout(() => {
          setMessage('');
          spawnEnemyGroup();
        }, 2000);
        return; // Не даём врагам атаковать если группа побеждена
      } else {
        // Выбираем нового врага, если текущий убит
        const newSelectedIndex = Math.min(selectedEnemyIndex, newEnemies.length - 1);
        setSelectedEnemyIndex(newSelectedIndex);
      }
    }
    
    // 3. Проверка победы по силе
    if (newStrength >= 100) {
      setIsGameOver(true);
      setMessage('Вы победили!');
      return;
    }
    
    // 4. Враги контратакуют (если герой не победил и не убил последнего врага)
    // Контратака происходит с небольшой задержкой для визуального эффекта
    setTimeout(() => {
      if (!isGameOver && enemies.length > 0) {
        performEnemyAttack();
      }
    }, 300);
  };

  // Восстановление энергии
  const handleRest = () => {
    if (isGameOver) return;
    setEnergy(10); // Восстанавливаем энергию до максимума
    setMessage('Энергия восстановлена');
    setTimeout(() => setMessage(''), 2000); // Сообщение исчезает через 2 секунды
  };
//  Обработка покупки улучшений в магазине
  const handleBuyImprovement = (improvement) => {
    if (isGameOver) return; // Нельзя покупать в конце игры

    // Расчет реальной стоимости с учетом уровня
    const actualCost = getImprovementCost(improvement.cost);
    
    // Проверка достаточно ли силы для покупки
    if (strength >= actualCost) {
      // Списание силы
      setStrength(strength - actualCost);
      
      // Применение эффекта предмета в зависимости от типа
      if (improvement.type === 'heal') {
        // Лечение: добавляем здоровье, но не превышаем максимум
        const maxHp = getHeroMaxHp();
        const newHp = Math.min(maxHp, heroHp + improvement.bonus);
        setHeroHp(newHp);
        setMessage('Лечение применено');
      } else {
        // Оружие: увеличиваем урон за клик
        setPowerPerClick(powerPerClick + improvement.bonus);
        setMessage('Улучшение куплено');
      }
      
      setTimeout(() => setMessage(''), 2000);
    } else {
      // Недостаточно силы для покупки
      setMessage('Недостаточно силы');
      setTimeout(() => setMessage(''), 2000);
    }
  };

  // Перезапуск игры
  const handleRestart = () => {
    // Сброс всех состояний к начальным значениям
    setStrength(0);
    setEnergy(10);
    setPowerPerClick(2);
    setHeroHp(50);
    setEnemyHp(30);
    setIsGameOver(false);
    setMessage('');
    setLevel(1);
    setEnemyType(0);
    setEnemiesKilled(0);
    
    // Новые состояния
    setIsAutoMode(false);
    setAttackSpeed(2000);
    setHeroAttackProgress(0);
    setEnemyAttackProgress(0);
    setEnemies([]);
    setSelectedEnemyIndex(0);
    setLastDamage({ hero: 0, enemy: 0, show: false });
    
    // Спавним первую группу врагов
    setTimeout(() => spawnEnemyGroup(), 100);
  };

  return (
    <div style={{ 
      fontFamily: 'Arial, sans-serif', 
      maxWidth: '800px', 
      margin: '0 auto', 
      padding: '20px',
      backgroundColor: '#f5f5f5',
      borderRadius: '10px'
    }}>
      <h1 style={{ textAlign: 'center', color: '#333' }}>Click Hero</h1>
      
      <div style={{
        textAlign: 'center',
        fontSize: '24px',
        fontWeight: 'bold',
        color: '#ff6b35',
        marginBottom: '20px',
        padding: '10px',
        backgroundColor: '#fff3e0',
        borderRadius: '8px',
        border: '2px solid #ff6b35'
      }}>
        🎮 Уровень: {level} | 👹 Убито врагов: {enemiesKilled}
      </div>
      
      <div style={{ marginBottom: '20px' }}>
        <div style={{ marginBottom: '10px', fontSize: '18px', fontWeight: 'bold', textAlign: 'center' }}>
          <span style={{ marginRight: '10px' }}>💪</span>
          Сила (валюта): {strength} / 100
        </div>
        <ProgressBar current={strength} max={100} color="energy" height={30} showText={false} />
      </div>
      
      {message && (
        <div style={{
          textAlign: 'center',
          padding: '10px',
          margin: '10px 0',
          backgroundColor: '#d4edda',
          color: '#155724',
          borderRadius: '5px',
          fontWeight: 'bold'
        }}>
          {message}
        </div>
      )}
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
        <HeroStats 
          strength={strength}
          energy={energy}
          heroHp={heroHp}
          heroMaxHp={getHeroMaxHp()}
          powerPerClick={powerPerClick}
          level={level}
        />
        <div>
          {/* Отображение группы врагов */}
          <div style={{ marginBottom: '15px' }}>
            <h3 style={{ color: '#d32f2f', marginBottom: '10px', textAlign: 'center' }}>Враги ({enemies.length})</h3>
            {enemies.map((enemy, index) => (
              <div 
                key={enemy.id}
                onClick={() => setSelectedEnemyIndex(index)}
                style={{
                  padding: '8px',
                  margin: '5px 0',
                  backgroundColor: index === selectedEnemyIndex ? '#ffebee' : '#f5f5f5',
                  border: index === selectedEnemyIndex ? '2px solid #d32f2f' : '1px solid #ddd',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <span>{enemy.name}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <ProgressBar current={enemy.hp} max={enemy.maxHp} color="enemy" height={20} showText={false} />
                  <span style={{ fontSize: '12px', fontWeight: 'bold' }}>
                    {enemy.hp}/{enemy.maxHp}
                  </span>
                </div>
              </div>
            ))}
          </div>
          
          {/* Общий прогресс-бар атак с визуальным улучшением */}
          {isAutoMode && (
            <div style={{
              backgroundColor: '#f5f5f5',
              padding: '10px',
              borderRadius: '8px',
              marginBottom: '15px'
            }}>
              <div style={{ 
                fontSize: '12px', 
                marginBottom: '8px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span>Следующая атака героя</span>
                <span style={{ fontWeight: 'bold', color: '#4caf50' }}>
                  {Math.round(heroAttackProgress)}%
                </span>
              </div>
              <ProgressBar 
                current={heroAttackProgress} 
                max={100} 
                color="hero" 
                height={20} 
                showText={false} 
              />
              <div style={{ 
                fontSize: '10px', 
                marginTop: '5px',
                color: '#666',
                textAlign: 'center'
              }}>
                Интервал: {(attackSpeed / 1000).toFixed(1)}с
              </div>
            </div>
          )}
          
          {/* Информация о текущей цели */}
          {enemies.length > 0 && (
            <div style={{
              backgroundColor: '#fff3e0',
              padding: '10px',
              borderRadius: '8px',
              marginBottom: '10px',
              border: '1px solid #ff9800'
            }}>
              <div style={{ fontSize: '12px', color: '#666', marginBottom: '5px' }}>
                🎯 Текущая цель:
              </div>
              <div style={{ fontWeight: 'bold', color: '#e65100' }}>
                {getSelectedEnemy()?.name}
              </div>
              <div style={{ fontSize: '12px', marginTop: '5px' }}>
                Урон героя: <span style={{ color: '#4caf50', fontWeight: 'bold' }}>{powerPerClick}</span>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <Controls 
        onAttack={handleAttack}
        onRest={handleRest}
        onRestart={handleRestart}
        energy={energy}
        isGameOver={isGameOver}
        isAutoMode={isAutoMode}
        toggleAutoMode={toggleAutoMode}
        attackSpeed={attackSpeed}
        onSpeedChange={handleSpeedChange}
      />
      
      <Shop 
        improvements={improvements}
        onBuy={handleBuyImprovement}
        strength={strength}
        isGameOver={isGameOver}
        level={level}
        getImprovementCost={getImprovementCost}
      />
    </div>
  );
}

export default App;
