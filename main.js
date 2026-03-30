import { initGalaxyBg } from './galaxyBg.js';
import { initIridescenceBg } from './iridescentBg.js';
import { initTimer } from './timer.js';

const translations = [
  { text: "Te amo Luceleste", class: "" },
  { text: "I love you Luceleste", class: "" },
  { text: "Je t'aime Luceleste", class: "" },
  { text: "Ti amo Luceleste", class: "" },
  { text: "Ich liebe dich Luceleste", class: "" },
  { text: "Eu te amo Luceleste", class: "" },
  { text: "사랑해 루셀레스테", class: "" },
  { text: "愛してる ルクレステ", class: "font-jp" }
];

let currentIndex = 0;
const container = document.getElementById('blur-text-container');
const petalsContainer = document.getElementById('petals-container');
const leavesCanopy = document.getElementById('leaves-canopy');

/**
 * Blur Text Logic: Splits text into words and characters
 * to apply sequential reveal animations.
 */
function showText(index) {
  const item = translations[index];
  container.innerHTML = '';
  
  // Dividir por palabras para mantener estructura
  const words = item.text.split(' ');
  
  words.forEach((word) => {
    const wordSpan = document.createElement('span');
    wordSpan.className = 'blur-word';
    
    // Dividir en caracteres para el efecto de blur individual
    const chars = Array.from(word);
    chars.forEach((char, charIdx) => {
      const charSpan = document.createElement('span');
      charSpan.textContent = char;
      charSpan.className = `blur-char ${item.class}`;
      
      // Delay secuencial basado en la posición del caracter
      charSpan.style.transitionDelay = `${charIdx * 50}ms`;
      wordSpan.appendChild(charSpan);
      
      // Activar revelado en el siguiente frame
      requestAnimationFrame(() => {
        charSpan.classList.add('visible');
      });
    });
    
    container.appendChild(wordSpan);
  });
}

/**
 * Ciclo de rotación de idiomas con animación de salida por letras
 */
function rotateText() {
  const currentChars = document.querySelectorAll('.blur-char');
  
  // Animación de salida (desaparece gradualmente)
  currentChars.forEach((char, i) => {
    setTimeout(() => {
      char.classList.remove('visible');
      char.style.filter = 'blur(12px)';
      char.style.opacity = '0';
      char.style.transform = 'translateY(-20px)';
    }, i * 30);
  });
  
  // Cambiar al siguiente idioma después de que la animación termine
  setTimeout(() => {
    currentIndex = (currentIndex + 1) % translations.length;
    showText(currentIndex);
  }, 1500);
}

/**
 * Inicializar hojas estáticas en el árbol
 */
function initTreeLeaves() {
  const numLeaves = 80; // Número inicial de hojas
  for (let i = 0; i < numLeaves; i++) {
    const leaf = document.createElement('div');
    leaf.className = 'static-leaf';
    
    // Distribución en la copa del árbol (aprox)
    // El árbol real ocupa el centro-arriba del contenedor
    const startX = 25 + Math.random() * 50; // 25% a 75% del ancho
    const startY = 15 + Math.random() * 45; // 15% a 60% del alto
    
    leaf.style.left = `${startX}%`;
    leaf.style.top = `${startY}%`;
    
    const scale = 0.5 + Math.random() * 0.7;
    const rotation = Math.random() * 360;
    leaf.style.transform = `scale(${scale}) rotate(${rotation}deg)`;
    // Añadimos datos de inicialización para cuando caiga
    leaf.dataset.scale = scale;
    leaf.dataset.rotation = rotation;
    
    leavesCanopy.appendChild(leaf);
  }
}

/**
 * Petal Spawning System: Hace caer una hoja existente
 */
function dropLeaf() {
  const leaves = leavesCanopy.children;
  if (leaves.length === 0) {
    // Si el árbol se quedó sin hojas, lo volvemos a llenar para hacer un bucle
    initTreeLeaves();
    return;
  }
  
  // Seleccionar una hoja aleatoria para caer
  const randomIndex = Math.floor(Math.random() * leaves.length);
  const targetLeaf = leaves[randomIndex];
  
  // Extraer propiedades actuales
  const startX = targetLeaf.style.left;
  const startY = targetLeaf.style.top;
  const scale = targetLeaf.dataset.scale;
  const initialRotation = parseFloat(targetLeaf.dataset.rotation);
  
  // Eliminar la estática
  targetLeaf.remove();
  
  // Crear la hoja que cae
  const petal = document.createElement('div');
  petal.className = 'petal';
  petal.style.left = startX;
  petal.style.top = startY;
  
  const duration = 5000 + Math.random() * 4000;
  const horizontalSway = -120 + Math.random() * 240; // Movimiento horizontal (vaivén más amplio en versión grande)
  
  petalsContainer.appendChild(petal);
  
  // Animación de caída
  const anim = petal.animate([
    { transform: `translate(0, 0) rotate(${initialRotation}deg) scale(${scale})`, opacity: 0.9 },
    { opacity: 0.9, offset: 0.1 },
    { opacity: 0.7, offset: 0.8 },
    { transform: `translate(${horizontalSway}px, 800px) rotate(${initialRotation + 180 + Math.random() * 360}deg) scale(${scale * 0.8})`, opacity: 0 }
  ], {
    duration: duration,
    easing: 'cubic-bezier(0.37, 0, 0.63, 1)'
  });
  
  // Limpiar el DOM al terminar la animación
  anim.onfinish = () => petal.remove();
}

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
  // Inicializar hojas
  initTreeLeaves();
  
  // Primer texto
  showText(0);
  
  // Intervalo de cambio de texto
  setInterval(rotateText, 6500);
  
  // Generador de caída de hojas (cae una cada ~800ms)
  setInterval(dropLeaf, 800); 

  // Initialize scrolling sections logic
  initTimer('galaxy-section');
  initGalaxyBg('galaxy-canvas-container', {
    focal: [0.5, 0.5],
    transparent: true,
    starSpeed: 0.8
  });
  initIridescenceBg('iridescence-canvas-container', {
    color: [1, 0.8, 0.9], // Slightly pinkish iridescent
    speed: 0.8,
    amplitude: 0.15
  });
});
