export function initTimer(containerId) {
    const container = document.getElementById(containerId);
    const timeDisplay = document.getElementById('exact-timer');
    if (!container || !timeDisplay) return;

    // "La empece a conocer un 15 de agosto del 2025"
    // Usamos hora 00:00:00 del 15 de agosto de 2025
    const startDate = new Date('2025-08-15T00:00:00');

    function updateTimer() {
        const now = new Date();
        const diff = now - startDate; // miliseconds elapsed

        if (diff < 0) {
            timeDisplay.textContent = "El futuro aguarda...";
            return;
        }

        let totalSeconds = Math.floor(diff / 1000);
        let years = Math.floor(totalSeconds / (3600 * 24 * 365.25));
        let remainingSeconds = totalSeconds % Math.floor(3600 * 24 * 365.25);
        
        let days = Math.floor(remainingSeconds / (3600 * 24));
        remainingSeconds = remainingSeconds % (3600 * 24);
        
        let hours = Math.floor(remainingSeconds / 3600);
        remainingSeconds = remainingSeconds % 3600;
        
        let minutes = Math.floor(remainingSeconds / 60);
        let seconds = remainingSeconds % 60;

        // Formato con ceros a la izquierda
        const fHours = hours.toString().padStart(2, '0');
        const fMinutes = minutes.toString().padStart(2, '0');
        const fSeconds = seconds.toString().padStart(2, '0');

        let timeStrings = [];
        if (years > 0) timeStrings.push(`<b>${years}</b> ${years === 1 ? 'año' : 'años'}`);
        if (days > 0) timeStrings.push(`<b>${days}</b> ${days === 1 ? 'día' : 'días'}`);
        timeStrings.push(`<b>${fHours}</b> horas, <b>${fMinutes}</b> minutos y <b>${fSeconds}</b> segundos`);

        timeDisplay.innerHTML = timeStrings.join(', ');
    }

    // Actualizar cada segundo
    updateTimer();
    setInterval(updateTimer, 1000);
}
