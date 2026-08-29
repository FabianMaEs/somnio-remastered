// Cálculo astronómico aproximado de la fase lunar para cualquier fecha
export function getMoonPhase(dateInput) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  
  // Algoritmo de Conway para fase lunar
  let year = date.getUTCFullYear();
  let month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();

  if (month < 3) {
    year--;
    month += 12;
  }

  let c = 365.25 * year;
  let e = 30.6 * month;
  let jd = c + e + day - 694039.09; // Días julianos desde el 1 de enero de 1900
  jd /= 29.5305882; // Ciclo sinódico lunar
  let phaseNumber = jd - Math.floor(jd); // 0.0 a 1.0

  let index = Math.floor(phaseNumber * 8 + 0.5) % 8;

  const phases = [
    { name: 'Luna Nueva', icon: '🌑', code: 'new', desc: 'Comienzo de ciclo, introspección profunda' },
    { name: 'Creciente Cóncava', icon: '🌒', code: 'waxing_crescent', desc: 'Intenciones y creatividad' },
    { name: 'Cuarto Creciente', icon: '🌓', code: 'first_quarter', desc: 'Fuerza, acción y superación de retos' },
    { name: 'Creciente Gibosa', icon: '🌔', code: 'waxing_gibbous', desc: 'Refinamiento y alta lucidez' },
    { name: 'Luna Llena', icon: '🌕', code: 'full', desc: 'Emociones intensas, sueños vívidos' },
    { name: 'Menguante Gibosa', icon: '🌖', code: 'waning_gibbous', desc: 'Gratitud y revelaciones' },
    { name: 'Cuarto Menguante', icon: '🌗', code: 'last_quarter', desc: 'Liberación y soltar patrones' },
    { name: 'Menguante Cóncava', icon: '🌘', code: 'waning_crescent', desc: 'Sanación, descanso profundo y calma' }
  ];

  return {
    ...phases[index],
    phaseNumber: Math.round(phaseNumber * 100) / 100
  };
}
