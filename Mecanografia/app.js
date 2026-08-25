/**
 * ==========================================================================
 * TYPEMASTER PRO - MOTOR PRINCIPAL DE MECANOGRAFÍA INTERACTIVA (VANILLA JS ES6+)
 * ==========================================================================
 * Arquitectura modular con:
 * 1. AudioEngine (Web Audio API sintetizado)
 * 2. Database (Lecciones, Niveles 1-15 y Párrafos en ES y EN)
 * 3. KeyboardEngine (Layouts QWERTY ES / US y mapa ergonómico de dedos)
 * 4. MetricsCalculator (WPM, CPM, Precisión y Tiempos)
 * 5. StorageService (Persistencia completa en LocalStorage)
 * 6. AppController & UI Engine (Manejo de eventos, HUD y renderizado)
 */

'use strict';

/* ==========================================================================
   1. MOTOR DE AUDIO (WEB AUDIO API SINTETIZADO)
   ========================================================================== */
class AudioEngine {
    constructor() {
        this.ctx = null;
        this.isMuted = false;
        this.volume = 0.5;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                this.ctx = new AudioContext();
                this.initialized = true;
            }
        } catch (e) {
            console.warn('Web Audio API no soportado o bloqueado:', e);
        }
    }

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playKeyCorrect() {
        if (this.isMuted) return;
        this.init();
        this.resume();
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // Tono sutil y seco (Click mecánico nítido)
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(120, this.ctx.currentTime + 0.04);

        gain.gain.setValueAtTime(this.volume * 0.15, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.04);
    }

    playKeyError() {
        if (this.isMuted) return;
        this.init();
        this.resume();
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // Tono grave disonante (Thud de error suave)
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, this.ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(90, this.ctx.currentTime + 0.08);

        gain.gain.setValueAtTime(this.volume * 0.25, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.08);
    }

    playLevelVictory() {
        if (this.isMuted) return;
        this.init();
        this.resume();
        if (!this.ctx) return;

        // Arpegio triunfal sintetizado (Do - Mi - Sol - Do Mayor)
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            const startTime = this.ctx.currentTime + idx * 0.1;
            const duration = 0.25;

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, startTime);

            gain.gain.setValueAtTime(this.volume * 0.3, startTime);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(startTime);
            osc.stop(startTime + duration);
        });
    }

    playLevelFail() {
        if (this.isMuted) return;
        this.init();
        this.resume();
        if (!this.ctx) return;

        const notes = [300, 240, 180];
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            const startTime = this.ctx.currentTime + idx * 0.12;
            const duration = 0.2;

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, startTime);

            gain.gain.setValueAtTime(this.volume * 0.25, startTime);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(startTime);
            osc.stop(startTime + duration);
        });
    }
}

/* ==========================================================================
   2. BASE DE DATOS LINGÜÍSTICA Y EJERCICIOS (ESPAÑOL & ENGLISH)
   ========================================================================== */
const DATA_STORE = {
    es: {
        lessons: [
            {
                id: 'l1',
                title: '1. Fila Guía Base (ASDF JKLÑ)',
                text: 'asdf jklñ asdf jklñ fdsa ñlkj asdf jklñ fads ñalk fa sa da fa ja ka la ña'
            },
            {
                id: 'l2',
                title: '2. Extensión Fila Guía (G y H)',
                text: 'fg hj gf jh asdfg hjklñ gash fadh jags ñagh falla gata hada gala saga hojas'
            },
            {
                id: 'l3',
                title: '3. Fila Superior (QWERTY UIOP)',
                text: 'que rio tio pie pipa queso trigo puerto equipo pero puro raya yugo playa topo'
            },
            {
                id: 'l4',
                title: '4. Fila Inferior (ZXCVB NM)',
                text: 'zona vaso caja barco mano nave mapa cuna zanja bomba viento monte campo vino'
            },
            {
                id: 'l5',
                title: '5. Mayúsculas y Tecla Shift',
                text: 'Madrid Barcelona Lima Bogota Santiago Paris Londres Roma Tokio Berlin Buenos Aires'
            },
            {
                id: 'l6',
                title: '6. Tildes y Acentos en Español',
                text: 'árbol canción música rápido fácil corazón café código país camión azúcar límite'
            },
            {
                id: 'l7',
                title: '7. Fila de Números (1 al 0)',
                text: '12 34 56 78 90 2026 1984 100 250 1492 1024 365 24 7 42 999 8080 3000'
            },
            {
                id: 'l8',
                title: '8. Signos de Puntuación y Símbolos',
                text: '¿Cómo estás? ¡Excelente trabajo! (Hola), [mundo]: "precisión" y \'velocidad\'; 100% éxito.'
            }
        ],
        levels: [
            {
                id: 1,
                name: 'Iniciación en Fila Guía',
                desc: 'Practica la memoria muscular de las teclas centrales.',
                text: 'las alas de la sala caen al lado de la casa de sal',
                minWpm: 18,
                minAcc: 90,
                timeLimit: 30
            },
            {
                id: 2,
                name: 'Palabras Cortas Cotidianas',
                desc: 'Escribe términos básicos con soltura y sin pausas.',
                text: 'el sol sale por la loma y da luz al gran lago azul',
                minWpm: 22,
                minAcc: 92,
                timeLimit: 35
            },
            {
                id: 3,
                name: 'Expansión de Vocabulario',
                desc: 'Integra toda la fila central y superior sin mirar el teclado.',
                text: 'un gato negro pasea por el tejado de piedra gris del parque',
                minWpm: 26,
                minAcc: 92,
                timeLimit: 40
            },
            {
                id: 4,
                name: 'Fluidez y Coordinación',
                desc: 'Aumenta el ritmo manteniendo una precisión impecable.',
                text: 'cada mañana el panadero hornea pan fresco y crujiente para todos',
                minWpm: 30,
                minAcc: 93,
                timeLimit: 40
            },
            {
                id: 5,
                name: 'Primer Desafío con Mayúsculas',
                desc: 'Coordina la tecla Shift con ambas manos según el carácter.',
                text: 'Carlos y Elena viajaron desde Valencia hasta Sevilla en tren',
                minWpm: 34,
                minAcc: 94,
                timeLimit: 45
            },
            {
                id: 6,
                name: 'Precisión con Acentos',
                desc: 'Domina la tecla de tilde antes de pulsar la vocal.',
                text: 'el éxito auténtico requiere práctica constante y mucha dedicación diaria',
                minWpm: 36,
                minAcc: 94,
                timeLimit: 45
            },
            {
                id: 7,
                name: 'Puntuación y Comas',
                desc: 'Aprende a pausar la escritura con comas y puntos.',
                text: 'ayer compramos manzanas, peras, uvas y fresas; todo estaba muy fresco.',
                minWpm: 38,
                minAcc: 95,
                timeLimit: 45
            },
            {
                id: 8,
                name: 'Cifras y Datos',
                desc: 'Alterna entre letras y la fila numérica superior.',
                text: 'en el año 2026 se registraron 150 nuevos avances en 24 países diferentes.',
                minWpm: 40,
                minAcc: 95,
                timeLimit: 50
            },
            {
                id: 9,
                name: 'Oraciones Complejas',
                desc: 'Estructuras gramaticales largas con múltiples cláusulas.',
                text: 'la tecnología moderna transforma la forma en que nos comunicamos y aprendemos día a día.',
                minWpm: 44,
                minAcc: 95,
                timeLimit: 50
            },
            {
                id: 10,
                name: 'Preguntas y Exclamaciones',
                desc: 'Uso de signos dobles propios del idioma español (¿? ¡!).',
                text: '¿Sabías que la constancia supera al talento? ¡Nunca te rindas jamás!',
                minWpm: 48,
                minAcc: 96,
                timeLimit: 50
            },
            {
                id: 11,
                name: 'Redacción Literaria',
                desc: 'Párrafos continuos con léxico enriquecido.',
                text: 'en un rincón sereno de la biblioteca, los libros guardan secretos de antiguos exploradores.',
                minWpm: 52,
                minAcc: 96,
                timeLimit: 55
            },
            {
                id: 12,
                name: 'Velocidad de Programador',
                desc: 'Símbolos técnicos combinados con palabras clave.',
                text: 'const total = calcularResultado(datos, 100); if (total >= 95) { return true; }',
                minWpm: 55,
                minAcc: 96,
                timeLimit: 55
            },
            {
                id: 13,
                name: 'Resistencia y Fluidez Alta',
                desc: 'Mantén más de 60 WPM en un texto extenso.',
                text: 'la arquitectura de sistemas modernos exige un equilibrio perfecto entre rendimiento, seguridad y experiencia de usuario.',
                minWpm: 60,
                minAcc: 97,
                timeLimit: 60
            },
            {
                id: 14,
                name: 'Prueba de Maestría Avanzada',
                desc: 'Texto denso con mayúsculas, signos y ritmo acelerado.',
                text: 'El filósofo afirmó: "El conocimiento no es suficiente; debemos aplicarlo con sabiduría y rigor."',
                minWpm: 65,
                minAcc: 97,
                timeLimit: 60
            },
            {
                id: 15,
                name: 'Gran Maestro TypeMaster',
                desc: 'El desafío definitivo: velocidad pura, puntuación compleja y cero margen de error.',
                text: '¡Felicidades por llegar hasta aquí! En 2026, dominar el teclado con más de 70 WPM y 98% de precisión te convierte en un auténtico maestro digital.',
                minWpm: 70,
                minAcc: 98,
                timeLimit: 65
            }
        ],
        paragraphs: [
            'La mecanografía táctil es una habilidad fundamental que optimiza la productividad personal y disminuye el cansancio mental al escribir en ordenadores.',
            'El método de escritura al tacto consiste en memorizar la posición física de cada tecla para no tener que mirar el teclado mientras redactas.',
            'Cuando los diez dedos se colocan en su posición base correspondiente, la velocidad de redacción aumenta de forma exponencial.',
            'La práctica deliberada de tan solo quince minutos diarios puede duplicar la velocidad en palabras por minuto en pocas semanas.',
            'La clave para una digitación veloz reside en la relajación muscular de las manos y en el ritmo constante de las pulsaciones.',
            'Los programadores, escritores y analistas de datos se benefician enormemente al escribir código o documentos sin interrumpir su flujo de pensamiento.',
            'En el año 2026, la comunicación escrita representa más del 80% de nuestras interacciones digitales en el entorno profesional.',
            'Aprender a escribir correctamente previene lesiones por esfuerzo repetitivo en muñecas y tendones, cuidando tu salud ergonómica.'
        ]
    },
    en: {
        lessons: [
            {
                id: 'l1',
                title: '1. Home Row Basics (ASDF JKL;)',
                text: 'asdf jkl; asdf jkl; fdsa ;lkj asdf jkl; fads ;alk fa sa da fa ja ka la ;a'
            },
            {
                id: 'l2',
                title: '2. Home Row Extension (G and H)',
                text: 'fg hj gf jh asdfg hjkl; gash fadh jags flash glad half glass flag salad dash'
            },
            {
                id: 'l3',
                title: '3. Top Row Letters (QWERTY UIOP)',
                text: 'quit wire tree pore port quiet water write power report equip party trust route'
            },
            {
                id: 'l4',
                title: '4. Bottom Row Letters (ZXCVB NM)',
                text: 'zone view calm burn moon mind next maze camp vine zero cover boat zinc'
            },
            {
                id: 'l5',
                title: '5. Capital Letters and Shift Key',
                text: 'London NewYork Tokyo Paris Berlin Sydney Toronto Dublin Madrid Boston Chicago'
            },
            {
                id: 'l6',
                title: '6. Common Contractions and Quotes',
                text: "don't can't it's they're we've you'll 'focus' and \"speed\" always lead to victory"
            },
            {
                id: 'l7',
                title: '7. Number Row (1 through 0)',
                text: '12 34 56 78 90 2026 1984 100 250 1492 1024 365 24 7 42 999 8080 3000'
            },
            {
                id: 'l8',
                title: '8. Punctuation & Complex Symbols',
                text: 'How are you? Great work! (Hello), [world]: #test $100 & 50% discount; + - = * / !'
            }
        ],
        levels: [
            {
                id: 1,
                name: 'Home Row Foundation',
                desc: 'Build fundamental muscle memory with core middle row keys.',
                text: 'a salad flask falls as all lads ask for a glass of salsa',
                minWpm: 20,
                minAcc: 90,
                timeLimit: 30
            },
            {
                id: 2,
                name: 'Short Common Words',
                desc: 'Type brief everyday words smoothly without pausing.',
                text: 'the quick brown fox jumped high over the calm lake water',
                minWpm: 24,
                minAcc: 92,
                timeLimit: 35
            },
            {
                id: 3,
                name: 'Top Row Mastery',
                desc: 'Incorporate upper row keys with continuous finger balance.',
                text: 'we were quite eager to write pure poetry in the quiet woods',
                minWpm: 28,
                minAcc: 92,
                timeLimit: 40
            },
            {
                id: 4,
                name: 'Full Lower & Upper Rhythm',
                desc: 'Move across all three letter rows seamlessly.',
                text: 'many brave visitors came back to examine the ancient silver coin',
                minWpm: 32,
                minAcc: 93,
                timeLimit: 40
            },
            {
                id: 5,
                name: 'Shift Key Precision',
                desc: 'Coordinate capital letters between both left and right hands.',
                text: 'Alice and Bob traveled from New York to San Francisco by train',
                minWpm: 36,
                minAcc: 94,
                timeLimit: 45
            },
            {
                id: 6,
                name: 'Apostrophes & Contractions',
                desc: 'Handle frequent English apostrophes and punctuation marks.',
                text: "it's obvious that you shouldn't worry when they've done their best",
                minWpm: 40,
                minAcc: 94,
                timeLimit: 45
            },
            {
                id: 7,
                name: 'Commas and Clauses',
                desc: 'Structure your cadence around pauses and commas.',
                text: 'early in the morning, before anyone woke up, birds sang in the trees.',
                minWpm: 42,
                minAcc: 95,
                timeLimit: 45
            },
            {
                id: 8,
                name: 'Numbers and Statistics',
                desc: 'Reach up to the number row accurately without looking.',
                text: 'in 2026, over 450 engineers produced 99 percent uptime across 12 regions.',
                minWpm: 45,
                minAcc: 95,
                timeLimit: 50
            },
            {
                id: 9,
                name: 'Flow State Development',
                desc: 'Maintain high typing velocity on compound sentences.',
                text: 'modern software architecture requires great harmony between speed and clarity.',
                minWpm: 48,
                minAcc: 95,
                timeLimit: 50
            },
            {
                id: 10,
                name: 'Questions and Exclamations',
                desc: 'Combine question marks, exclamation points and capitals.',
                text: 'Did you know that consistent practice beats raw talent? Never give up!',
                minWpm: 52,
                minAcc: 96,
                timeLimit: 50
            },
            {
                id: 11,
                name: 'Literary Narrative',
                desc: 'Continuous narrative with rich descriptive vocabulary.',
                text: 'the distant horizon sparkled under the golden rays of the setting sun.',
                minWpm: 56,
                minAcc: 96,
                timeLimit: 55
            },
            {
                id: 12,
                name: 'Code and Technical Syntax',
                desc: 'Symbols and code patterns for programmers.',
                text: 'const result = processQueue(items, 250); if (result.isValid) { return true; }',
                minWpm: 60,
                minAcc: 96,
                timeLimit: 55
            },
            {
                id: 13,
                name: 'High Speed Endurance',
                desc: 'Sustain over 65 WPM across an extended paragraph.',
                text: 'building responsive applications that deliver instantaneous visual feedback is essential for modern web experiences.',
                minWpm: 65,
                minAcc: 97,
                timeLimit: 60
            },
            {
                id: 14,
                name: 'Mastery & Punctuation',
                desc: 'Quotes, semi-colons and complex syntax at high speed.',
                text: 'The scientist noted: "Insight without execution is merely an illusion; action creates reality."',
                minWpm: 70,
                minAcc: 97,
                timeLimit: 60
            },
            {
                id: 15,
                name: 'Grand Master TypeMaster',
                desc: 'The ultimate typing benchmark: supreme speed, zero error tolerance and full mastery.',
                text: 'Congratulations on reaching the summit! Typing over 75 WPM with 98% accuracy in 2026 proves your elite keyboard mastery.',
                minWpm: 75,
                minAcc: 98,
                timeLimit: 65
            }
        ],
        paragraphs: [
            'Touch typing is the ability to type without looking at the keys by trusting muscle memory and finger positioning.',
            'When you place your fingers on the home row keys, every other key is within easy reach of a dedicated finger.',
            'Practicing typing for just fifteen minutes a day can dramatically increase your words per minute in a matter of weeks.',
            'Software developers and creative writers gain a competitive edge when their fingers can keep up with their thoughts.',
            'Good typing ergonomics not only increases your speed but also protects your hands from repetitive strain injuries.',
            'Modern web development relies heavily on intuitive user interfaces and rapid feedback loops that inspire confidence.',
            'In the fast-paced digital world of 2026, high typing speed and accuracy are crucial professional superpowers.',
            'Focusing on accuracy first is the secret to building high speed, as speed is simply the natural consequence of zero hesitation.'
        ]
    }
};

/* ==========================================================================
   3. DISTRIBUCIÓN DE TECLADO Y MAPA DE DEDOS (ES & US)
   ========================================================================== */
const KEYBOARD_LAYOUTS = {
    es: [
        // Fila 1: Números y símbolos
        [
            { key: 'º', shiftKey: 'ª', code: 'Backquote', finger: 'l-pinky' },
            { key: '1', shiftKey: '!', code: 'Digit1', finger: 'l-pinky' },
            { key: '2', shiftKey: '"', code: 'Digit2', finger: 'l-ring' },
            { key: '3', shiftKey: '·', code: 'Digit3', finger: 'l-middle' },
            { key: '4', shiftKey: '$', code: 'Digit4', finger: 'l-index' },
            { key: '5', shiftKey: '%', code: 'Digit5', finger: 'l-index' },
            { key: '6', shiftKey: '&', code: 'Digit6', finger: 'r-index' },
            { key: '7', shiftKey: '/', code: 'Digit7', finger: 'r-index' },
            { key: '8', shiftKey: '(', code: 'Digit8', finger: 'r-middle' },
            { key: '9', shiftKey: ')', code: 'Digit9', finger: 'r-ring' },
            { key: '0', shiftKey: '=', code: 'Digit0', finger: 'r-pinky' },
            { key: '\'', shiftKey: '?', code: 'Minus', finger: 'r-pinky' },
            { key: '¡', shiftKey: '¿', code: 'Equal', finger: 'r-pinky' },
            { key: 'Backspace', label: 'Borrar', code: 'Backspace', finger: 'r-pinky', classMod: 'typemaster-key--backspace' }
        ],
        // Fila 2: QWERTY Superior
        [
            { key: 'Tab', label: 'Tab', code: 'Tab', finger: 'l-pinky', classMod: 'typemaster-key--tab' },
            { key: 'q', shiftKey: 'Q', code: 'KeyQ', finger: 'l-pinky' },
            { key: 'w', shiftKey: 'W', code: 'KeyW', finger: 'l-ring' },
            { key: 'e', shiftKey: 'E', code: 'KeyE', finger: 'l-middle' },
            { key: 'r', shiftKey: 'R', code: 'KeyR', finger: 'l-index' },
            { key: 't', shiftKey: 'T', code: 'KeyT', finger: 'l-index' },
            { key: 'y', shiftKey: 'Y', code: 'KeyY', finger: 'r-index' },
            { key: 'u', shiftKey: 'U', code: 'KeyU', finger: 'r-index' },
            { key: 'i', shiftKey: 'I', code: 'KeyI', finger: 'r-middle' },
            { key: 'o', shiftKey: 'O', code: 'KeyO', finger: 'r-ring' },
            { key: 'p', shiftKey: 'P', code: 'KeyP', finger: 'r-pinky' },
            { key: '`', shiftKey: '^', code: 'BracketLeft', finger: 'r-pinky' },
            { key: '+', shiftKey: '*', code: 'BracketRight', finger: 'r-pinky' }
        ],
        // Fila 3: Fila Guía
        [
            { key: 'Caps', label: 'Bloq Mayús', code: 'CapsLock', finger: 'l-pinky', classMod: 'typemaster-key--caps' },
            { key: 'a', shiftKey: 'A', code: 'KeyA', finger: 'l-pinky' },
            { key: 's', shiftKey: 'S', code: 'KeyS', finger: 'l-ring' },
            { key: 'd', shiftKey: 'D', code: 'KeyD', finger: 'l-middle' },
            { key: 'f', shiftKey: 'F', code: 'KeyF', finger: 'l-index' },
            { key: 'g', shiftKey: 'G', code: 'KeyG', finger: 'l-index' },
            { key: 'h', shiftKey: 'H', code: 'KeyH', finger: 'r-index' },
            { key: 'j', shiftKey: 'J', code: 'KeyJ', finger: 'r-index' },
            { key: 'k', shiftKey: 'K', code: 'KeyK', finger: 'r-middle' },
            { key: 'l', shiftKey: 'L', code: 'KeyL', finger: 'r-ring' },
            { key: 'ñ', shiftKey: 'Ñ', code: 'Semicolon', finger: 'r-pinky' },
            { key: '´', shiftKey: '¨', code: 'Quote', finger: 'r-pinky' },
            { key: 'ç', shiftKey: 'Ç', code: 'Backslash', finger: 'r-pinky' },
            { key: 'Enter', label: 'Intro', code: 'Enter', finger: 'r-pinky', classMod: 'typemaster-key--enter' }
        ],
        // Fila 4: Fila Inferior
        [
            { key: 'Shift', label: 'Mayús', code: 'ShiftLeft', finger: 'l-pinky', classMod: 'typemaster-key--shift' },
            { key: '<', shiftKey: '>', code: 'IntlBackslash', finger: 'l-pinky' },
            { key: 'z', shiftKey: 'Z', code: 'KeyZ', finger: 'l-pinky' },
            { key: 'x', shiftKey: 'X', code: 'KeyX', finger: 'l-ring' },
            { key: 'c', shiftKey: 'C', code: 'KeyC', finger: 'l-middle' },
            { key: 'v', shiftKey: 'V', code: 'KeyV', finger: 'l-index' },
            { key: 'b', shiftKey: 'B', code: 'KeyB', finger: 'l-index' },
            { key: 'n', shiftKey: 'N', code: 'KeyN', finger: 'r-index' },
            { key: 'm', shiftKey: 'M', code: 'KeyM', finger: 'r-index' },
            { key: ',', shiftKey: ';', code: 'Comma', finger: 'r-middle' },
            { key: '.', shiftKey: ':', code: 'Period', finger: 'r-ring' },
            { key: '-', shiftKey: '_', code: 'Slash', finger: 'r-pinky' },
            { key: 'Shift', label: 'Mayús', code: 'ShiftRight', finger: 'r-pinky', classMod: 'typemaster-key--shift' }
        ],
        // Fila 5: Espaciador
        [
            { key: 'Ctrl', label: 'Ctrl', code: 'ControlLeft', finger: 'l-pinky', classMod: 'typemaster-key--ctrl' },
            { key: 'Alt', label: 'Alt', code: 'AltLeft', finger: 'thumb', classMod: 'typemaster-key--alt' },
            { key: ' ', label: 'Espacio', code: 'Space', finger: 'thumb', classMod: 'typemaster-key--space' },
            { key: 'AltGr', label: 'AltGr', code: 'AltRight', finger: 'thumb', classMod: 'typemaster-key--alt' },
            { key: 'Ctrl', label: 'Ctrl', code: 'ControlRight', finger: 'r-pinky', classMod: 'typemaster-key--ctrl' }
        ]
    ],
    us: [
        // Row 1
        [
            { key: '`', shiftKey: '~', code: 'Backquote', finger: 'l-pinky' },
            { key: '1', shiftKey: '!', code: 'Digit1', finger: 'l-pinky' },
            { key: '2', shiftKey: '@', code: 'Digit2', finger: 'l-ring' },
            { key: '3', shiftKey: '#', code: 'Digit3', finger: 'l-middle' },
            { key: '4', shiftKey: '$', code: 'Digit4', finger: 'l-index' },
            { key: '5', shiftKey: '%', code: 'Digit5', finger: 'l-index' },
            { key: '6', shiftKey: '^', code: 'Digit6', finger: 'r-index' },
            { key: '7', shiftKey: '&', code: 'Digit7', finger: 'r-index' },
            { key: '8', shiftKey: '*', code: 'Digit8', finger: 'r-middle' },
            { key: '9', shiftKey: '(', code: 'Digit9', finger: 'r-ring' },
            { key: '0', shiftKey: ')', code: 'Digit0', finger: 'r-pinky' },
            { key: '-', shiftKey: '_', code: 'Minus', finger: 'r-pinky' },
            { key: '=', shiftKey: '+', code: 'Equal', finger: 'r-pinky' },
            { key: 'Backspace', label: 'Backspace', code: 'Backspace', finger: 'r-pinky', classMod: 'typemaster-key--backspace' }
        ],
        // Row 2
        [
            { key: 'Tab', label: 'Tab', code: 'Tab', finger: 'l-pinky', classMod: 'typemaster-key--tab' },
            { key: 'q', shiftKey: 'Q', code: 'KeyQ', finger: 'l-pinky' },
            { key: 'w', shiftKey: 'W', code: 'KeyW', finger: 'l-ring' },
            { key: 'e', shiftKey: 'E', code: 'KeyE', finger: 'l-middle' },
            { key: 'r', shiftKey: 'R', code: 'KeyR', finger: 'l-index' },
            { key: 't', shiftKey: 'T', code: 'KeyT', finger: 'l-index' },
            { key: 'y', shiftKey: 'Y', code: 'KeyY', finger: 'r-index' },
            { key: 'u', shiftKey: 'U', code: 'KeyU', finger: 'r-index' },
            { key: 'i', shiftKey: 'I', code: 'KeyI', finger: 'r-middle' },
            { key: 'o', shiftKey: 'O', code: 'KeyO', finger: 'r-ring' },
            { key: 'p', shiftKey: 'P', code: 'KeyP', finger: 'r-pinky' },
            { key: '[', shiftKey: '{', code: 'BracketLeft', finger: 'r-pinky' },
            { key: ']', shiftKey: '}', code: 'BracketRight', finger: 'r-pinky' },
            { key: '\\', shiftKey: '|', code: 'Backslash', finger: 'r-pinky' }
        ],
        // Row 3
        [
            { key: 'Caps', label: 'Caps Lock', code: 'CapsLock', finger: 'l-pinky', classMod: 'typemaster-key--caps' },
            { key: 'a', shiftKey: 'A', code: 'KeyA', finger: 'l-pinky' },
            { key: 's', shiftKey: 'S', code: 'KeyS', finger: 'l-ring' },
            { key: 'd', shiftKey: 'D', code: 'KeyD', finger: 'l-middle' },
            { key: 'f', shiftKey: 'F', code: 'KeyF', finger: 'l-index' },
            { key: 'g', shiftKey: 'G', code: 'KeyG', finger: 'l-index' },
            { key: 'h', shiftKey: 'H', code: 'KeyH', finger: 'r-index' },
            { key: 'j', shiftKey: 'J', code: 'KeyJ', finger: 'r-index' },
            { key: 'k', shiftKey: 'K', code: 'KeyK', finger: 'r-middle' },
            { key: 'l', shiftKey: 'L', code: 'KeyL', finger: 'r-ring' },
            { key: ';', shiftKey: ':', code: 'Semicolon', finger: 'r-pinky' },
            { key: '\'', shiftKey: '"', code: 'Quote', finger: 'r-pinky' },
            { key: 'Enter', label: 'Enter', code: 'Enter', finger: 'r-pinky', classMod: 'typemaster-key--enter' }
        ],
        // Row 4
        [
            { key: 'Shift', label: 'Shift', code: 'ShiftLeft', finger: 'l-pinky', classMod: 'typemaster-key--shift' },
            { key: 'z', shiftKey: 'Z', code: 'KeyZ', finger: 'l-pinky' },
            { key: 'x', shiftKey: 'X', code: 'KeyX', finger: 'l-ring' },
            { key: 'c', shiftKey: 'C', code: 'KeyC', finger: 'l-middle' },
            { key: 'v', shiftKey: 'V', code: 'KeyV', finger: 'l-index' },
            { key: 'b', shiftKey: 'B', code: 'KeyB', finger: 'l-index' },
            { key: 'n', shiftKey: 'N', code: 'KeyN', finger: 'r-index' },
            { key: 'm', shiftKey: 'M', code: 'KeyM', finger: 'r-index' },
            { key: ',', shiftKey: '<', code: 'Comma', finger: 'r-middle' },
            { key: '.', shiftKey: '>', code: 'Period', finger: 'r-ring' },
            { key: '/', shiftKey: '?', code: 'Slash', finger: 'r-pinky' },
            { key: 'Shift', label: 'Shift', code: 'ShiftRight', finger: 'r-pinky', classMod: 'typemaster-key--shift' }
        ],
        // Row 5
        [
            { key: 'Ctrl', label: 'Ctrl', code: 'ControlLeft', finger: 'l-pinky', classMod: 'typemaster-key--ctrl' },
            { key: 'Alt', label: 'Alt', code: 'AltLeft', finger: 'thumb', classMod: 'typemaster-key--alt' },
            { key: ' ', label: 'Space', code: 'Space', finger: 'thumb', classMod: 'typemaster-key--space' },
            { key: 'Alt', label: 'Alt', code: 'AltRight', finger: 'thumb', classMod: 'typemaster-key--alt' },
            { key: 'Ctrl', label: 'Ctrl', code: 'ControlRight', finger: 'r-pinky', classMod: 'typemaster-key--ctrl' }
        ]
    ]
};

const FINGER_NAMES = {
    es: {
        'l-pinky': 'Meñique Izquierdo',
        'l-ring': 'Anular Izquierdo',
        'l-middle': 'Medio Izquierdo',
        'l-index': 'Índice Izquierdo',
        'thumb': 'Pulgar (Espacio)',
        'r-index': 'Índice Derecho',
        'r-middle': 'Medio Derecho',
        'r-ring': 'Anular Derecho',
        'r-pinky': 'Meñique Derecho'
    },
    en: {
        'l-pinky': 'Left Pinky',
        'l-ring': 'Left Ring',
        'l-middle': 'Left Middle',
        'l-index': 'Left Index',
        'thumb': 'Thumb (Space)',
        'r-index': 'Right Index',
        'r-middle': 'Right Middle',
        'r-ring': 'Right Ring',
        'r-pinky': 'Right Pinky'
    }
};

/* ==========================================================================
   4. CÁLCULO DE MÉTRICAS Y EVALUACIÓN
   ========================================================================== */
class MetricsCalculator {
    /**
     * WPM = ((Caracteres Correctos / 5) / Tiempo en Minutos)
     */
    static calculateWPM(correctChars, elapsedSeconds) {
        if (elapsedSeconds <= 0 || correctChars <= 0) return 0;
        const minutes = elapsedSeconds / 60;
        const wpm = (correctChars / 5) / minutes;
        return Math.max(0, Math.round(wpm));
    }

    /**
     * CPM = Caracteres Correctos / Tiempo en Minutos
     */
    static calculateCPM(correctChars, elapsedSeconds) {
        if (elapsedSeconds <= 0 || correctChars <= 0) return 0;
        const minutes = elapsedSeconds / 60;
        return Math.max(0, Math.round(correctChars / minutes));
    }

    /**
     * Accuracy (%) = (Caracteres Correctos / Caracteres Totales Digitados) * 100
     */
    static calculateAccuracy(correctChars, totalTyped) {
        if (totalTyped <= 0) return 100;
        const acc = (correctChars / totalTyped) * 100;
        return Math.max(0, Math.min(100, Math.round(acc)));
    }

    /**
     * Rating en estrellas y categoría según WPM y precisión
     */
    static getRating(wpm, acc, lang = 'es') {
        let stars = '⭐';
        let title = lang === 'es' ? 'Principiante' : 'Novice';

        if (wpm >= 65 && acc >= 96) {
            stars = '⭐⭐⭐⭐⭐';
            title = lang === 'es' ? 'Maestro Legendario' : 'Legendary Master';
        } else if (wpm >= 50 && acc >= 94) {
            stars = '⭐⭐⭐⭐';
            title = lang === 'es' ? 'Profesional' : 'Professional';
        } else if (wpm >= 35 && acc >= 90) {
            stars = '⭐⭐⭐';
            title = lang === 'es' ? 'Avanzado' : 'Advanced';
        } else if (wpm >= 20 && acc >= 85) {
            stars = '⭐⭐';
            title = lang === 'es' ? 'Intermedio' : 'Intermediate';
        }

        return { stars, title, display: `${stars} ${title}` };
    }
}

/* ==========================================================================
   5. SERVICIO DE PERSISTENCIA (LOCALSTORAGE)
   ========================================================================== */
class StorageService {
    static STORAGE_KEY = 'typemaster_pro_v1';

    static getDefaultState() {
        return {
            lang: 'es',
            layout: 'es',
            soundMuted: false,
            soundVolume: 0.5,
            bestWpm: 0,
            avgAcc: 100,
            totalTestsCompleted: 0,
            totalTypedChars: 0,
            totalCorrectChars: 0,
            campaignProgress: {
                unlockedLevel: 1,
                levelStars: {} // { 1: 3, 2: 2, ... }
            }
        };
    }

    static load() {
        try {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            if (!raw) return this.getDefaultState();
            return { ...this.getDefaultState(), ...JSON.parse(raw) };
        } catch (e) {
            console.error('Error al cargar datos de LocalStorage:', e);
            return this.getDefaultState();
        }
    }

    static save(state) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(state));
        } catch (e) {
            console.error('Error al guardar datos en LocalStorage:', e);
        }
    }

    static reset() {
        try {
            localStorage.removeItem(this.STORAGE_KEY);
        } catch (e) {
            console.error('Error al resetear LocalStorage:', e);
        }
    }
}

/* ==========================================================================
   6. CONTROLADOR PRINCIPAL DE LA APLICACIÓN (APPER & UI ENGINE)
   ========================================================================== */
class TypeMasterApp {
    constructor() {
        this.audio = new AudioEngine();
        this.state = StorageService.load();

        // Modo actual: 'learning' | 'levels' | 'speedtest'
        this.currentMode = 'learning';

        // Estado del motor de mecanografía activo
        this.engine = {
            targetText: '',
            currentIndex: 0,
            correctCount: 0,
            errorCount: 0,
            totalTyped: 0,
            startTime: null,
            timerInterval: null,
            timeRemaining: 0,
            durationLimit: 30,
            isRunning: false,
            isFinished: false,
            activeLevel: null
        };

        // Cache de elementos del DOM
        this.dom = {};
    }

    init() {
        this.cacheDOM();
        this.applyStoredSettings();
        this.bindEvents();
        this.renderKeyboard();
        this.updateHUDStats();
        this.initLearningMode();
        this.renderLevelsGrid();
        this.initSpeedTestMode();
    }

    cacheDOM() {
        // Global
        this.dom.globalLangSelect = document.getElementById('global-lang-select');
        this.dom.globalLayoutSelect = document.getElementById('global-layout-select');
        this.dom.btnSoundToggle = document.getElementById('btn-sound-toggle');
        this.dom.iconSoundOn = this.dom.btnSoundToggle.querySelector('.typemaster-icon-sound-on');
        this.dom.iconSoundOff = this.dom.btnSoundToggle.querySelector('.typemaster-icon-sound-off');
        this.dom.btnOpenSettings = document.getElementById('btn-open-settings');

        // Global HUD
        this.dom.hudBestWpm = document.getElementById('hud-best-wpm');
        this.dom.hudCurrentLevel = document.getElementById('hud-current-level');
        this.dom.hudAvgAcc = document.getElementById('hud-avg-acc');

        // Tabs
        this.dom.tabLearning = document.getElementById('tab-learning');
        this.dom.tabLevels = document.getElementById('tab-levels');
        this.dom.tabSpeedtest = document.getElementById('tab-speedtest');
        this.dom.panelLearning = document.getElementById('panel-learning');
        this.dom.panelLevels = document.getElementById('panel-levels');
        this.dom.panelSpeedtest = document.getElementById('panel-speedtest');

        // Learning Mode DOM
        this.dom.learningSelect = document.getElementById('learning-lesson-select');
        this.dom.learningProgressBar = document.getElementById('learning-progressbar');
        this.dom.learningProgressText = document.getElementById('learning-progress-text');
        this.dom.learningTargetKey = document.getElementById('learning-target-key');
        this.dom.learningTargetFinger = document.getElementById('learning-target-finger');
        this.dom.learningFingerName = document.getElementById('learning-finger-name');
        this.dom.learningLiveAcc = document.getElementById('learning-live-acc');
        this.dom.learningLiveWpm = document.getElementById('learning-live-wpm');
        this.dom.learningScreenBox = document.getElementById('learning-screen-box');
        this.dom.learningTextDisplay = document.getElementById('learning-text-display');
        this.dom.btnLearningPrev = document.getElementById('btn-learning-prev');
        this.dom.btnLearningRestart = document.getElementById('btn-learning-restart');
        this.dom.btnLearningNext = document.getElementById('btn-learning-next');

        // Campaign Mode DOM
        this.dom.campaignStarsCount = document.getElementById('campaign-stars-count');
        this.dom.levelsGridContainer = document.getElementById('levels-grid-container');
        this.dom.levelArena = document.getElementById('level-arena');
        this.dom.arenaLevelNumber = document.getElementById('arena-level-number');
        this.dom.arenaLevelName = document.getElementById('arena-level-name');
        this.dom.arenaReqWpm = document.getElementById('arena-req-wpm');
        this.dom.arenaReqAcc = document.getElementById('arena-req-acc');
        this.dom.arenaReqTime = document.getElementById('arena-req-time');
        this.dom.btnCloseArena = document.getElementById('btn-close-arena');
        this.dom.arenaTimer = document.getElementById('arena-timer');
        this.dom.arenaWpm = document.getElementById('arena-wpm');
        this.dom.arenaAcc = document.getElementById('arena-acc');
        this.dom.arenaErrors = document.getElementById('arena-errors');
        this.dom.arenaScreenBox = document.getElementById('arena-screen-box');
        this.dom.arenaTextDisplay = document.getElementById('arena-text-display');
        this.dom.btnArenaRestart = document.getElementById('btn-arena-restart');

        // Speed Test DOM
        this.dom.speedtestDurationBtns = document.querySelectorAll('.typemaster-pill-btn');
        this.dom.togglePunctuation = document.getElementById('toggle-punctuation');
        this.dom.toggleNumbers = document.getElementById('toggle-numbers');
        this.dom.speedtestTimer = document.getElementById('speedtest-timer');
        this.dom.speedtestLiveWpm = document.getElementById('speedtest-live-wpm');
        this.dom.speedtestLiveCpm = document.getElementById('speedtest-live-cpm');
        this.dom.speedtestLiveAcc = document.getElementById('speedtest-live-acc');
        this.dom.speedtestLiveErrors = document.getElementById('speedtest-live-errors');
        this.dom.speedtestScreenBox = document.getElementById('speedtest-screen-box');
        this.dom.speedtestTextDisplay = document.getElementById('speedtest-text-display');
        this.dom.btnSpeedtestRestart = document.getElementById('btn-speedtest-restart');

        // Keyboard & Hands Visuals
        this.dom.virtualKeyboard = document.getElementById('virtual-keyboard');
        this.dom.currentLayoutBadge = document.getElementById('current-layout-badge');
        this.dom.handLeft = document.getElementById('hand-left');
        this.dom.handRight = document.getElementById('hand-right');
        this.dom.fingerElements = document.querySelectorAll('.typemaster-finger');

        // Modals & Toasts
        this.dom.modalResults = document.getElementById('modal-results');
        this.dom.modalStatusBadge = document.getElementById('modal-status-badge');
        this.dom.modalStatWpm = document.getElementById('modal-stat-wpm');
        this.dom.modalStatAcc = document.getElementById('modal-stat-acc');
        this.dom.modalStatCpm = document.getElementById('modal-stat-cpm');
        this.dom.modalStatChars = document.getElementById('modal-stat-chars');
        this.dom.modalStatErrors = document.getElementById('modal-stat-errors');
        this.dom.modalStatTime = document.getElementById('modal-stat-time');
        this.dom.modalStatRating = document.getElementById('modal-stat-rating');
        this.dom.modalLevelFeedback = document.getElementById('modal-level-feedback');
        this.dom.modalLevelMsg = document.getElementById('modal-level-msg');
        this.dom.btnModalClose = document.getElementById('btn-modal-close');
        this.dom.btnModalRetry = document.getElementById('btn-modal-retry');
        this.dom.btnModalNextLevel = document.getElementById('btn-modal-next-level');

        this.dom.modalSettings = document.getElementById('modal-settings');
        this.dom.btnCloseSettingsModal = document.getElementById('btn-close-settings-modal');
        this.dom.settingsVolume = document.getElementById('settings-volume');
        this.dom.btnResetData = document.getElementById('btn-reset-data');
        this.dom.btnSaveSettings = document.getElementById('btn-save-settings');
        this.dom.toastContainer = document.getElementById('toast-container');
    }

    applyStoredSettings() {
        this.dom.globalLangSelect.value = this.state.lang;
        this.dom.globalLayoutSelect.value = this.state.layout;
        this.audio.isMuted = this.state.soundMuted;
        this.audio.volume = this.state.soundVolume;
        this.dom.settingsVolume.value = this.state.soundVolume;
        this.updateSoundToggleUI();
        this.updateLayoutBadge();
    }

    updateSoundToggleUI() {
        if (this.audio.isMuted) {
            this.dom.iconSoundOn.classList.add('typemaster-hidden');
            this.dom.iconSoundOff.classList.remove('typemaster-hidden');
            this.dom.btnSoundToggle.title = this.state.lang === 'es' ? 'Sonido silenciado' : 'Sound muted';
        } else {
            this.dom.iconSoundOn.classList.remove('typemaster-hidden');
            this.dom.iconSoundOff.classList.add('typemaster-hidden');
            this.dom.btnSoundToggle.title = this.state.lang === 'es' ? 'Sonido activado' : 'Sound on';
        }
    }

    updateLayoutBadge() {
        const layoutText = this.state.layout === 'es' ? 'QWERTY (ES)' : 'QWERTY (US)';
        const prefix = this.state.lang === 'es' ? 'Distribución: ' : 'Layout: ';
        this.dom.currentLayoutBadge.textContent = `${prefix}${layoutText}`;
    }

    updateHUDStats() {
        this.dom.hudBestWpm.textContent = this.state.bestWpm;
        this.dom.hudCurrentLevel.textContent = `${this.state.campaignProgress.unlockedLevel} / 15`;
        this.dom.hudAvgAcc.textContent = `${this.state.avgAcc}%`;

        // Update campaign stars
        let totalStars = 0;
        Object.values(this.state.campaignProgress.levelStars).forEach(s => totalStars += s);
        this.dom.campaignStarsCount.textContent = `${totalStars} / 45`;
    }

    bindEvents() {
        // Selector de idioma
        this.dom.globalLangSelect.addEventListener('change', (e) => {
            this.state.lang = e.target.value;
            StorageService.save(this.state);
            this.initLearningMode();
            this.renderLevelsGrid();
            this.initSpeedTestMode();
            this.updateLayoutBadge();
            this.showToast('🌐 ' + (this.state.lang === 'es' ? 'Idioma cambiado a Español' : 'Language switched to English'));
        });

        // Selector de distribución del teclado
        this.dom.globalLayoutSelect.addEventListener('change', (e) => {
            this.state.layout = e.target.value;
            StorageService.save(this.state);
            this.renderKeyboard();
            this.updateLayoutBadge();
            this.updateActiveKeyTarget();
        });

        // Audio toggle
        this.dom.btnSoundToggle.addEventListener('click', () => {
            this.audio.isMuted = !this.audio.isMuted;
            this.state.soundMuted = this.audio.isMuted;
            StorageService.save(this.state);
            this.updateSoundToggleUI();
        });

        // Modal de configuración
        this.dom.btnOpenSettings.addEventListener('click', () => this.openSettingsModal());
        this.dom.btnCloseSettingsModal.addEventListener('click', () => this.closeSettingsModal());
        this.dom.btnSaveSettings.addEventListener('click', () => this.closeSettingsModal());
        this.dom.settingsVolume.addEventListener('input', (e) => {
            this.audio.volume = parseFloat(e.target.value);
            this.state.soundVolume = this.audio.volume;
            StorageService.save(this.state);
        });

        this.dom.btnResetData.addEventListener('click', () => {
            const confirmMsg = this.state.lang === 'es'
                ? '¿Estás seguro de que deseas borrar todo tu progreso y récords?'
                : 'Are you sure you want to reset all your progress and high scores?';
            if (confirm(confirmMsg)) {
                StorageService.reset();
                this.state = StorageService.load();
                this.applyStoredSettings();
                this.updateHUDStats();
                this.initLearningMode();
                this.renderLevelsGrid();
                this.initSpeedTestMode();
                this.closeSettingsModal();
                this.showToast('🗑️ ' + (this.state.lang === 'es' ? 'Progreso restablecido' : 'Progress reset successfully'));
            }
        });

        // Navegación por pestañas (Modos)
        this.dom.tabLearning.addEventListener('click', () => this.switchMode('learning'));
        this.dom.tabLevels.addEventListener('click', () => this.switchMode('levels'));
        this.dom.tabSpeedtest.addEventListener('click', () => this.switchMode('speedtest'));

        // Eventos del Modo Aprendizaje
        this.dom.learningSelect.addEventListener('change', (e) => this.loadLesson(e.target.value));
        this.dom.btnLearningRestart.addEventListener('click', () => this.restartCurrentExercise());
        this.dom.btnLearningPrev.addEventListener('click', () => this.stepLesson(-1));
        this.dom.btnLearningNext.addEventListener('click', () => this.stepLesson(1));

        // Eventos del Modo Campaña / Arena
        this.dom.btnCloseArena.addEventListener('click', () => this.closeArena());
        this.dom.btnArenaRestart.addEventListener('click', () => this.restartCurrentExercise());

        // Eventos del Modo Speed Test
        this.dom.speedtestDurationBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.dom.speedtestDurationBtns.forEach(b => b.classList.remove('typemaster-pill-btn--active'));
                btn.classList.add('typemaster-pill-btn--active');
                this.engine.durationLimit = parseInt(btn.dataset.time, 10);
                this.initSpeedTestMode();
            });
        });

        this.dom.togglePunctuation.addEventListener('change', () => this.initSpeedTestMode());
        this.dom.toggleNumbers.addEventListener('change', () => this.initSpeedTestMode());
        this.dom.btnSpeedtestRestart.addEventListener('click', () => this.initSpeedTestMode());

        // Modales de resultados
        this.dom.btnModalClose.addEventListener('click', () => this.closeResultsModal());
        this.dom.btnModalRetry.addEventListener('click', () => {
            this.closeResultsModal();
            this.restartCurrentExercise();
        });
        this.dom.btnModalNextLevel.addEventListener('click', () => {
            this.closeResultsModal();
            if (this.engine.activeLevel && this.engine.activeLevel.id < 15) {
                const nextLvl = DATA_STORE[this.state.lang].levels.find(l => l.id === this.engine.activeLevel.id + 1);
                if (nextLvl) this.startLevelChallenge(nextLvl);
            }
        });

        // Detección global de teclado (Keydown & Keyup con baja latencia)
        window.addEventListener('keydown', (e) => this.handleKeyDown(e));
        window.addEventListener('keyup', (e) => this.handleKeyUp(e));

        // Autofocus en el área de texto al hacer click en las pantallas
        [this.dom.learningScreenBox, this.dom.arenaScreenBox, this.dom.speedtestScreenBox].forEach(box => {
            if (box) {
                box.addEventListener('click', () => {
                    box.focus();
                });
            }
        });
    }

    switchMode(mode) {
        this.stopTimer();
        this.currentMode = mode;

        // Tabs visually
        [this.dom.tabLearning, this.dom.tabLevels, this.dom.tabSpeedtest].forEach(t => {
            t.classList.remove('typemaster-nav__tab--active');
            t.setAttribute('aria-selected', 'false');
            t.setAttribute('tabindex', '-1');
        });

        // Panels
        [this.dom.panelLearning, this.dom.panelLevels, this.dom.panelSpeedtest].forEach(p => {
            p.classList.remove('typemaster-panel--active');
            p.setAttribute('hidden', 'true');
        });

        if (mode === 'learning') {
            this.dom.tabLearning.classList.add('typemaster-nav__tab--active');
            this.dom.tabLearning.setAttribute('aria-selected', 'true');
            this.dom.tabLearning.setAttribute('tabindex', '0');
            this.dom.panelLearning.classList.add('typemaster-panel--active');
            this.dom.panelLearning.removeAttribute('hidden');
            this.initLearningMode();
        } else if (mode === 'levels') {
            this.dom.tabLevels.classList.add('typemaster-nav__tab--active');
            this.dom.tabLevels.setAttribute('aria-selected', 'true');
            this.dom.tabLevels.setAttribute('tabindex', '0');
            this.dom.panelLevels.classList.add('typemaster-panel--active');
            this.dom.panelLevels.removeAttribute('hidden');
            this.renderLevelsGrid();
            this.closeArena();
        } else if (mode === 'speedtest') {
            this.dom.tabSpeedtest.classList.add('typemaster-nav__tab--active');
            this.dom.tabSpeedtest.setAttribute('aria-selected', 'true');
            this.dom.tabSpeedtest.setAttribute('tabindex', '0');
            this.dom.panelSpeedtest.classList.add('typemaster-panel--active');
            this.dom.panelSpeedtest.removeAttribute('hidden');
            this.initSpeedTestMode();
        }
    }

    /* ==========================================================================
       7. GESTIÓN DEL TECLADO VIRTUAL INTERACTIVO & GUÍA DE DEDOS
       ========================================================================== */
    renderKeyboard() {
        const layoutData = KEYBOARD_LAYOUTS[this.state.layout] || KEYBOARD_LAYOUTS.es;
        this.dom.virtualKeyboard.innerHTML = '';

        layoutData.forEach(row => {
            const rowEl = document.createElement('div');
            rowEl.className = 'typemaster-kb-row';

            row.forEach(keyData => {
                const keyEl = document.createElement('div');
                keyEl.className = `typemaster-key ${keyData.classMod || ''}`;
                keyEl.dataset.code = keyData.code;
                keyEl.dataset.key = keyData.key;
                keyEl.dataset.finger = keyData.finger;

                if (keyData.shiftKey) {
                    keyEl.dataset.shiftKey = keyData.shiftKey;
                }

                // Inner content
                if (keyData.shiftKey) {
                    keyEl.innerHTML = `
                        <span class="typemaster-key__sub">${this.escapeHTML(keyData.shiftKey)}</span>
                        <span class="typemaster-key__main">${this.escapeHTML(keyData.key)}</span>
                        <span class="typemaster-key__finger-indicator"></span>
                    `;
                } else {
                    const label = keyData.label || keyData.key;
                    keyEl.innerHTML = `
                        <span class="typemaster-key__main">${this.escapeHTML(label)}</span>
                        <span class="typemaster-key__finger-indicator"></span>
                    `;
                }

                rowEl.appendChild(keyEl);
            });

            this.dom.virtualKeyboard.appendChild(rowEl);
        });
    }

    updateActiveKeyTarget() {
        // Remover clases previas de objetivo
        const prevTargets = this.dom.virtualKeyboard.querySelectorAll('.typemaster-key--target');
        prevTargets.forEach(k => k.classList.remove('typemaster-key--target'));

        this.dom.fingerElements.forEach(f => f.classList.remove('typemaster-finger--active'));

        if (this.engine.isFinished || this.engine.currentIndex >= this.engine.targetText.length) {
            return;
        }

        const targetChar = this.engine.targetText[this.engine.currentIndex];
        if (!targetChar) return;

        // Buscar la tecla correspondiente en el teclado virtual
        const layoutData = KEYBOARD_LAYOUTS[this.state.layout] || KEYBOARD_LAYOUTS.es;
        let matchedKey = null;

        for (const row of layoutData) {
            for (const item of row) {
                if (item.key === targetChar.toLowerCase() ||
                    item.shiftKey === targetChar ||
                    (targetChar === ' ' && item.code === 'Space') ||
                    (item.key === targetChar)) {
                    matchedKey = item;
                    break;
                }
            }
            if (matchedKey) break;
        }

        // Si es una letra con tilde en español (á, é, í, ó, ú)
        const accentedMap = { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'Á': 'A', 'É': 'E', 'Í': 'I', 'Ó': 'O', 'Ú': 'U' };
        if (!matchedKey && accentedMap[targetChar]) {
            const baseChar = accentedMap[targetChar];
            matchedKey = { code: 'Key' + baseChar.toUpperCase(), finger: 'r-pinky' };
        }

        if (matchedKey) {
            const keyEl = this.dom.virtualKeyboard.querySelector(`.typemaster-key[data-code="${matchedKey.code}"]`);
            if (keyEl) {
                keyEl.classList.add('typemaster-key--target');
            }

            // Resaltar dedo en la guía de manos
            const fingerName = matchedKey.finger;
            if (fingerName) {
                const fingerEls = document.querySelectorAll(`.typemaster-finger[data-finger="${fingerName}"]`);
                fingerEls.forEach(f => f.classList.add('typemaster-finger--active'));

                // Actualizar HUD de Aprendizaje
                if (this.currentMode === 'learning') {
                    this.dom.learningTargetKey.textContent = targetChar === ' ' ? 'Espacio' : targetChar;
                    const fingerLabel = FINGER_NAMES[this.state.lang][fingerName] || fingerName;
                    this.dom.learningFingerName.textContent = fingerLabel;

                    const dot = this.dom.learningTargetFinger.querySelector('.typemaster-finger-dot');
                    if (dot) {
                        dot.style.background = `var(--finger-${fingerName})`;
                    }
                }
            }
        }
    }

    /* ==========================================================================
       8. MOTOR DE APRENDIZAJE GUIADO (MODO 1)
       ========================================================================== */
    initLearningMode() {
        const lessons = DATA_STORE[this.state.lang].lessons;
        this.dom.learningSelect.innerHTML = '';

        lessons.forEach(l => {
            const opt = document.createElement('option');
            opt.value = l.id;
            opt.textContent = l.title;
            this.dom.learningSelect.appendChild(opt);
        });

        this.loadLesson(lessons[0].id);
    }

    loadLesson(lessonId) {
        const lessons = DATA_STORE[this.state.lang].lessons;
        const lesson = lessons.find(l => l.id === lessonId) || lessons[0];
        this.dom.learningSelect.value = lesson.id;

        const currIdx = lessons.findIndex(l => l.id === lesson.id);
        this.dom.btnLearningPrev.disabled = currIdx === 0;
        this.dom.btnLearningNext.disabled = currIdx === lessons.length - 1;

        this.prepareTypingSession(lesson.text, this.dom.learningTextDisplay, this.dom.learningScreenBox);
    }

    stepLesson(offset) {
        const lessons = DATA_STORE[this.state.lang].lessons;
        const currentId = this.dom.learningSelect.value;
        const currIdx = lessons.findIndex(l => l.id === currentId);
        const nextIdx = currIdx + offset;

        if (nextIdx >= 0 && nextIdx < lessons.length) {
            this.loadLesson(lessons[nextIdx].id);
        }
    }

    /* ==========================================================================
       9. CAMPAÑA DE NIVELES GAMIFICADA (MODO 2)
       ========================================================================== */
    renderLevelsGrid() {
        const levels = DATA_STORE[this.state.lang].levels;
        const unlocked = this.state.campaignProgress.unlockedLevel || 1;
        const starsMap = this.state.campaignProgress.levelStars || {};

        this.dom.levelsGridContainer.innerHTML = '';

        levels.forEach(lvl => {
            const isUnlocked = lvl.id <= unlocked;
            const isCompleted = !!starsMap[lvl.id];
            const starCount = starsMap[lvl.id] || 0;
            const starsDisplay = '⭐'.repeat(starCount) || (isUnlocked ? '☆☆☆' : '🔒');

            const card = document.createElement('article');
            card.className = `typemaster-level-card ${!isUnlocked ? 'typemaster-level-card--locked' : ''} ${isCompleted ? 'typemaster-level-card--completed' : ''}`;
            card.setAttribute('role', 'listitem');
            card.tabIndex = isUnlocked ? 0 : -1;

            card.innerHTML = `
                <div class="typemaster-level-card__header">
                    <span class="typemaster-level-card__num">${this.state.lang === 'es' ? 'Nivel' : 'Level'} ${lvl.id}</span>
                    <span class="typemaster-level-card__stars">${starsDisplay}</span>
                </div>
                <h3 class="typemaster-level-card__name">${this.escapeHTML(lvl.name)}</h3>
                <p style="font-size: 0.75rem; color: var(--color-text-secondary); line-height: 1.2;">${this.escapeHTML(lvl.desc)}</p>
                <div class="typemaster-level-card__targets">
                    <span>${this.state.lang === 'es' ? 'Objetivo:' : 'Goal:'} <strong>${lvl.minWpm} WPM</strong></span>
                    <span>${this.state.lang === 'es' ? 'Precisión:' : 'Acc:'} <strong>${lvl.minAcc}%</strong></span>
                    <span>${this.state.lang === 'es' ? 'Tiempo:' : 'Time:'} <strong>${lvl.timeLimit}s</strong></span>
                </div>
            `;

            if (isUnlocked) {
                card.addEventListener('click', () => this.startLevelChallenge(lvl));
                card.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.startLevelChallenge(lvl);
                    }
                });
            }

            this.dom.levelsGridContainer.appendChild(card);
        });
    }

    startLevelChallenge(lvl) {
        this.engine.activeLevel = lvl;
        this.dom.levelArena.classList.remove('typemaster-hidden');

        this.dom.arenaLevelNumber.textContent = `${this.state.lang === 'es' ? 'Nivel' : 'Level'} ${lvl.id}`;
        this.dom.arenaLevelName.textContent = lvl.name;
        this.dom.arenaReqWpm.innerHTML = `🎯 ${this.state.lang === 'es' ? 'Mínimo' : 'Min'}: <strong>${lvl.minWpm} WPM</strong>`;
        this.dom.arenaReqAcc.innerHTML = `🛡️ ${this.state.lang === 'es' ? 'Precisión' : 'Acc'}: <strong>${lvl.minAcc}%</strong>`;
        this.dom.arenaReqTime.innerHTML = `⏱️ ${this.state.lang === 'es' ? 'Límite' : 'Limit'}: <strong>${lvl.timeLimit}s</strong>`;

        this.engine.durationLimit = lvl.timeLimit;
        this.engine.timeRemaining = lvl.timeLimit;
        this.dom.arenaTimer.textContent = `${lvl.timeLimit}s`;

        this.prepareTypingSession(lvl.text, this.dom.arenaTextDisplay, this.dom.arenaScreenBox);
        this.dom.levelArena.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    closeArena() {
        this.stopTimer();
        this.dom.levelArena.classList.add('typemaster-hidden');
        this.engine.activeLevel = null;
    }

    /* ==========================================================================
       10. TEST DE VELOCIDAD EN TIEMPO REAL (MODO 3)
       ========================================================================== */
    initSpeedTestMode() {
        const paragraphs = DATA_STORE[this.state.lang].paragraphs;
        const randomParagraph = paragraphs[Math.floor(Math.random() * paragraphs.length)];

        let finalText = randomParagraph;

        // Complejidad adicional opcional
        if (this.dom.toggleNumbers.checked) {
            const numbersSnippet = this.state.lang === 'es'
                ? ' Se contaron 450 pruebas en 2026.'
                : ' There were 450 tests in 2026.';
            finalText += numbersSnippet;
        }

        if (!this.dom.togglePunctuation.checked) {
            // Quitar comas, puntos y mayúsculas si el usuario desactiva puntuación
            finalText = finalText.replace(/[.,;:¿?¡!"'()]/g, '').toLowerCase();
        }

        this.engine.timeRemaining = this.engine.durationLimit;
        this.dom.speedtestTimer.textContent = this.engine.durationLimit;

        this.prepareTypingSession(finalText, this.dom.speedtestTextDisplay, this.dom.speedtestScreenBox);
    }

    /* ==========================================================================
       11. MOTOR DE MECANOGRAFÍA, RENDIMIENTO Y VALIDACIÓN EN VIVO
       ========================================================================== */
    prepareTypingSession(text, displayElement, containerElement) {
        this.stopTimer();

        this.engine.targetText = text.trim();
        this.engine.currentIndex = 0;
        this.engine.correctCount = 0;
        this.engine.errorCount = 0;
        this.engine.totalTyped = 0;
        this.engine.startTime = null;
        this.engine.isRunning = false;
        this.engine.isFinished = false;

        // Renderizado inicial de caracteres dentro de spans
        displayElement.innerHTML = '';
        const fragment = document.createDocumentFragment();

        for (let i = 0; i < this.engine.targetText.length; i++) {
            const span = document.createElement('span');
            span.className = 'typemaster-char typemaster-char--pending';
            span.textContent = this.engine.targetText[i];
            span.dataset.index = i;
            if (i === 0) {
                span.classList.add('typemaster-char--current');
            }
            fragment.appendChild(span);
        }

        displayElement.appendChild(fragment);
        containerElement.classList.remove('typemaster-screen-box--typing');

        this.updateLiveHUD();
        this.updateActiveKeyTarget();
        containerElement.focus();
    }

    handleKeyDown(e) {
        // Atajos globales
        if (e.key === 'Escape') {
            this.closeResultsModal();
            this.closeSettingsModal();
            if (this.currentMode === 'levels' && !this.dom.levelArena.classList.contains('typemaster-hidden')) {
                this.closeArena();
            }
            return;
        }

        if (e.key === 'Tab' && e.shiftKey === false) {
            // Permitir Tab+Enter para reiniciar
            return;
        }

        // Ignorar teclas modificadoras aisladas
        const ignoredKeys = ['Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'CapsLock', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'];
        if (ignoredKeys.includes(e.key)) {
            this.highlightPhysicalKey(e.code, true);
            return;
        }

        // Resaltar tecla física presionada
        this.highlightPhysicalKey(e.code, true);

        // Prevenir comportamientos por defecto que interfieren con la prueba (ej: scroll de barra espaciadora)
        if (e.key === ' ' || e.key === 'Backspace') {
            e.preventDefault();
        }

        if (this.engine.isFinished) return;

        // Iniciar cronómetro en la primera pulsación válida
        if (!this.engine.isRunning) {
            this.startSessionTimer();
        }

        const displayEl = this.getCurrentDisplayElement();
        const spans = displayEl.querySelectorAll('.typemaster-char');
        const currentSpan = spans[this.engine.currentIndex];

        if (!currentSpan) return;

        // Manejo de tecla Backspace (Corrección)
        if (e.key === 'Backspace') {
            if (this.engine.currentIndex > 0) {
                currentSpan.classList.remove('typemaster-char--current');

                this.engine.currentIndex--;
                const prevSpan = spans[this.engine.currentIndex];
                prevSpan.className = 'typemaster-char typemaster-char--pending typemaster-char--current';

                this.updateLiveHUD();
                this.updateActiveKeyTarget();
            }
            return;
        }

        // Validación de carácter único
        if (e.key.length === 1) {
            const expectedChar = this.engine.targetText[this.engine.currentIndex];
            const typedChar = e.key;

            this.engine.totalTyped++;

            if (typedChar === expectedChar) {
                this.engine.correctCount++;
                currentSpan.className = 'typemaster-char typemaster-char--correct';
                this.audio.playKeyCorrect();
            } else {
                this.engine.errorCount++;
                currentSpan.className = 'typemaster-char typemaster-char--incorrect';
                this.audio.playKeyError();
            }

            this.engine.currentIndex++;

            if (this.engine.currentIndex < this.engine.targetText.length) {
                spans[this.engine.currentIndex].classList.add('typemaster-char--current');
            } else {
                // Fin del texto completado
                this.finishSession();
            }

            this.updateLiveHUD();
            this.updateActiveKeyTarget();
        }
    }

    handleKeyUp(e) {
        this.highlightPhysicalKey(e.code, false);
    }

    highlightPhysicalKey(code, isPressed) {
        const keyEl = this.dom.virtualKeyboard.querySelector(`.typemaster-key[data-code="${code}"]`);
        if (keyEl) {
            if (isPressed) {
                keyEl.classList.add('typemaster-key--pressed');
            } else {
                keyEl.classList.remove('typemaster-key--pressed');
            }
        }
    }

    startSessionTimer() {
        this.engine.isRunning = true;
        this.engine.startTime = Date.now();

        const currentBox = this.getCurrentScreenBox();
        if (currentBox) {
            currentBox.classList.add('typemaster-screen-box--typing');
        }

        // Intervalo de cálculo en tiempo real cada 100ms
        this.engine.timerInterval = setInterval(() => {
            const elapsedSeconds = (Date.now() - this.engine.startTime) / 1000;

            if (this.currentMode === 'speedtest' || this.currentMode === 'levels') {
                const remaining = Math.max(0, Math.ceil(this.engine.durationLimit - elapsedSeconds));
                this.engine.timeRemaining = remaining;

                if (this.currentMode === 'speedtest') {
                    this.dom.speedtestTimer.textContent = remaining;
                } else if (this.currentMode === 'levels') {
                    this.dom.arenaTimer.textContent = `${remaining}s`;
                }

                if (remaining <= 0) {
                    this.finishSession();
                    return;
                }
            }

            this.updateLiveHUD();
        }, 100);
    }

    stopTimer() {
        if (this.engine.timerInterval) {
            clearInterval(this.engine.timerInterval);
            this.engine.timerInterval = null;
        }
        this.engine.isRunning = false;
    }

    updateLiveHUD() {
        const elapsed = this.engine.startTime ? (Date.now() - this.engine.startTime) / 1000 : 0;
        const wpm = MetricsCalculator.calculateWPM(this.engine.correctCount, elapsed);
        const cpm = MetricsCalculator.calculateCPM(this.engine.correctCount, elapsed);
        const acc = MetricsCalculator.calculateAccuracy(this.engine.correctCount, this.engine.totalTyped);

        if (this.currentMode === 'learning') {
            const progress = Math.round((this.engine.currentIndex / this.engine.targetText.length) * 100);
            this.dom.learningProgressBar.style.width = `${progress}%`;
            this.dom.learningProgressText.textContent = `${this.state.lang === 'es' ? 'Progreso' : 'Progress'}: ${progress}%`;
            this.dom.learningLiveAcc.textContent = `${acc}%`;
            this.dom.learningLiveWpm.textContent = `${wpm} WPM`;
        } else if (this.currentMode === 'levels') {
            this.dom.arenaWpm.textContent = wpm;
            this.dom.arenaAcc.textContent = `${acc}%`;
            this.dom.arenaErrors.textContent = this.engine.errorCount;
        } else if (this.currentMode === 'speedtest') {
            this.dom.speedtestLiveWpm.textContent = wpm;
            this.dom.speedtestLiveCpm.textContent = cpm;
            this.dom.speedtestLiveAcc.textContent = `${acc}%`;
            this.dom.speedtestLiveErrors.textContent = this.engine.errorCount;
        }
    }

    finishSession() {
        this.stopTimer();
        this.engine.isFinished = true;

        const elapsed = Math.max(1, (Date.now() - (this.engine.startTime || Date.now())) / 1000);
        const finalWpm = MetricsCalculator.calculateWPM(this.engine.correctCount, elapsed);
        const finalCpm = MetricsCalculator.calculateCPM(this.engine.correctCount, elapsed);
        const finalAcc = MetricsCalculator.calculateAccuracy(this.engine.correctCount, this.engine.totalTyped);
        const rating = MetricsCalculator.getRating(finalWpm, finalAcc, this.state.lang);

        // Actualizar estadísticas globales
        this.state.totalTestsCompleted++;
        this.state.totalTypedChars += this.engine.totalTyped;
        this.state.totalCorrectChars += this.engine.correctCount;
        this.state.avgAcc = MetricsCalculator.calculateAccuracy(this.state.totalCorrectChars, this.state.totalTypedChars);

        let newRecordAchieved = false;
        if (finalWpm > this.state.bestWpm) {
            this.state.bestWpm = finalWpm;
            newRecordAchieved = true;
        }

        // Evaluar resultado en Modo Campaña de Niveles
        let levelPassed = false;
        if (this.currentMode === 'levels' && this.engine.activeLevel) {
            const lvl = this.engine.activeLevel;
            if (finalWpm >= lvl.minWpm && finalAcc >= lvl.minAcc && this.engine.currentIndex >= this.engine.targetText.length) {
                levelPassed = true;
                this.audio.playLevelVictory();

                // Calcular estrellas obtenidas
                let starsAwarded = 1;
                if (finalWpm >= lvl.minWpm + 10 && finalAcc >= 98) starsAwarded = 3;
                else if (finalWpm >= lvl.minWpm + 5 && finalAcc >= 95) starsAwarded = 2;

                const currentStars = this.state.campaignProgress.levelStars[lvl.id] || 0;
                if (starsAwarded > currentStars) {
                    this.state.campaignProgress.levelStars[lvl.id] = starsAwarded;
                }

                // Desbloquear siguiente nivel
                if (lvl.id === this.state.campaignProgress.unlockedLevel && lvl.id < 15) {
                    this.state.campaignProgress.unlockedLevel = lvl.id + 1;
                    this.showToast(`🎉 ¡Nivel ${lvl.id + 1} Desbloqueado!`);
                }
            } else {
                this.audio.playLevelFail();
            }
        } else {
            // Sonido de victoria en Speed Test o Lección
            if (finalAcc >= 90) {
                this.audio.playLevelVictory();
            }
        }

        StorageService.save(this.state);
        this.updateHUDStats();

        if (newRecordAchieved) {
            this.showToast(`⚡ ¡Nuevo Récord Personal! ${finalWpm} WPM`);
        }

        // Mostrar Modal de Resultados
        this.openResultsModal({
            wpm: finalWpm,
            cpm: finalCpm,
            acc: finalAcc,
            correct: this.engine.correctCount,
            total: this.engine.targetText.length,
            errors: this.engine.errorCount,
            time: Math.round(elapsed),
            rating: rating.display,
            isLevel: this.currentMode === 'levels',
            levelPassed: levelPassed
        });
    }

    restartCurrentExercise() {
        if (this.currentMode === 'learning') {
            this.loadLesson(this.dom.learningSelect.value);
        } else if (this.currentMode === 'levels') {
            if (this.engine.activeLevel) {
                this.startLevelChallenge(this.engine.activeLevel);
            }
        } else if (this.currentMode === 'speedtest') {
            this.initSpeedTestMode();
        }
    }

    getCurrentDisplayElement() {
        if (this.currentMode === 'learning') return this.dom.learningTextDisplay;
        if (this.currentMode === 'levels') return this.dom.arenaTextDisplay;
        return this.dom.speedtestTextDisplay;
    }

    getCurrentScreenBox() {
        if (this.currentMode === 'learning') return this.dom.learningScreenBox;
        if (this.currentMode === 'levels') return this.dom.arenaScreenBox;
        return this.dom.speedtestScreenBox;
    }

    /* ==========================================================================
       12. MODALES Y NOTIFICACIONES TOAST
       ========================================================================== */
    openResultsModal(data) {
        this.dom.modalStatWpm.textContent = data.wpm;
        this.dom.modalStatAcc.textContent = `${data.acc}%`;
        this.dom.modalStatCpm.textContent = data.cpm;
        this.dom.modalStatChars.textContent = `${data.correct} / ${data.total}`;
        this.dom.modalStatErrors.textContent = data.errors;
        this.dom.modalStatTime.textContent = `${data.time}s`;
        this.dom.modalStatRating.textContent = data.rating;

        if (data.isLevel) {
            this.dom.modalLevelFeedback.classList.remove('typemaster-hidden');
            if (data.levelPassed) {
                this.dom.modalLevelFeedback.className = 'typemaster-level-feedback';
                this.dom.modalLevelMsg.textContent = this.state.lang === 'es'
                    ? '🎉 ¡Nivel Superado con Éxito!'
                    : '🎉 Level Successfully Cleared!';
                this.dom.btnModalNextLevel.classList.remove('typemaster-hidden');
            } else {
                this.dom.modalLevelFeedback.className = 'typemaster-level-feedback typemaster-level-feedback--fail';
                this.dom.modalLevelMsg.textContent = this.state.lang === 'es'
                    ? '❌ No has alcanzado los requisitos mínimos de WPM o Precisión.'
                    : '❌ You did not meet the minimum WPM or Accuracy targets.';
                this.dom.btnModalNextLevel.classList.add('typemaster-hidden');
            }
        } else {
            this.dom.modalLevelFeedback.classList.add('typemaster-hidden');
            this.dom.btnModalNextLevel.classList.add('typemaster-hidden');
        }

        this.dom.modalResults.classList.remove('typemaster-hidden');
    }

    closeResultsModal() {
        this.dom.modalResults.classList.add('typemaster-hidden');
        if (this.currentMode === 'levels') {
            this.renderLevelsGrid();
        }
    }

    openSettingsModal() {
        this.dom.modalSettings.classList.remove('typemaster-hidden');
    }

    closeSettingsModal() {
        this.dom.modalSettings.classList.add('typemaster-hidden');
    }

    showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'typemaster-toast';
        toast.innerHTML = `
            <span class="typemaster-toast__icon">🔔</span>
            <div class="typemaster-toast__details">
                <div class="typemaster-toast__title">TypeMaster Pro</div>
                <div class="typemaster-toast__msg">${this.escapeHTML(message)}</div>
            </div>
        `;
        this.dom.toastContainer.appendChild(toast);

        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 4000);
    }

    escapeHTML(str) {
        if (!str) return '';
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
}

/* ==========================================================================
   INICIALIZACIÓN AL CARGAR EL DOM
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    const app = new TypeMasterApp();
    app.init();
    window.__typemasterApp = app;
});
