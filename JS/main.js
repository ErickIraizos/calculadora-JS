// Variables globales
let salida = '0';
let sub_salida = '';
let cambios = false;
let memoria = 0;
let historial = [];
let modoCientifico = true;
let temaOscuro = false;
let ultimoResultado = 0;

// Constantes matemáticas
const PI = Math.PI;
const E = Math.E;

// Inicialización cuando se carga el DOM
document.addEventListener('DOMContentLoaded', function() {
    actualizarSalida();
    cargarHistorial();
    configurarEventListeners();
    configurarTeclado();
    configurarTabs();
    configurarModos();
});

// Configurar event listeners para todos los botones
function configurarEventListeners() {
    // Botones de memoria
    document.getElementById('mc').addEventListener('click', memoriaLimpiar);
    document.getElementById('mr').addEventListener('click', memoriaRecuperar);
    document.getElementById('mPlus').addEventListener('click', memoriaSumar);
    document.getElementById('mMinus').addEventListener('click', memoriaRestar);
    
    // Botones de control
    document.getElementById('clear').addEventListener('click', limpiar);
    document.getElementById('delete').addEventListener('click', borrar);
    document.getElementById('result').addEventListener('click', calcular);
    
    // Botones adicionales
    document.getElementById('historyBtn').addEventListener('click', toggleHistorial);
    document.getElementById('closeHistory').addEventListener('click', toggleHistorial);
    document.getElementById('clearHistory').addEventListener('click', limpiarHistorial);
    document.getElementById('copyResult').addEventListener('click', copiarResultado);
    
    // Botones de utilidad
    document.getElementById('btnUndo').addEventListener('click', deshacer);
    document.getElementById('btnRedo').addEventListener('click', rehacer);
    document.getElementById('btnClearAll').addEventListener('click', limpiarTodo);
    document.getElementById('btnSettings').addEventListener('click', mostrarConfiguracion);
}

// Configurar tabs de navegación
function configurarTabs() {
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            cambiarTab(tab.id);
        });
    });
}

// Configurar controles de modo
function configurarModos() {
    const btnRAD = document.getElementById('btnRAD');
    const btnGRAD = document.getElementById('btnGRAD');
    
    btnRAD.addEventListener('click', () => {
        btnRAD.classList.add('active');
        btnGRAD.classList.remove('active');
        modoCientifico = true;
    });
    
    btnGRAD.addEventListener('click', () => {
        btnGRAD.classList.add('active');
        btnRAD.classList.remove('active');
        modoCientifico = false;
    });
}

// Configurar teclado
function configurarTeclado() {
    document.addEventListener('keydown', function(event) {
        const key = event.key;
        
        if (key >= '0' && key <= '9') {
            digitos(parseInt(key));
        } else if (key === '.') {
            digitos('.');
        } else if (key === '+' || key === '-' || key === '*' || key === '/') {
            digitos(key);
        } else if (key === 'Enter') {
            calcular();
        } else if (key === 'Escape') {
            limpiar();
        } else if (key === 'Backspace') {
            borrar();
        } else if (key === '%') {
            funciones('percent');
        } else if (key === '^') {
            funciones('pow');
        }
    });
}

// Función para agregar dígitos y operadores
function digitos(entrada) {
    if (cambios) {
        salida = '';
        cambios = false;
    }
    
    // Validar entrada
    if (typeof entrada === 'string') {
        if (entrada === '.' && salida.includes('.')) return;
        if (['+', '-', '*', '/', '(', ')', ','].includes(entrada)) {
            if (['+', '-', '*', '/'].includes(entrada) && 
                ['+', '-', '*', '/'].includes(salida.slice(-1))) {
                salida = salida.slice(0, -1) + entrada;
            } else {
                salida += entrada;
            }
        } else {
            salida += entrada;
        }
    } else {
        if (salida === '0') {
            salida = entrada.toString();
        } else {
            salida += entrada;
        }
    }
    
    actualizarSalida();
}

// Función para funciones científicas
function funciones(tipo) {
    let resultado;
    
    try {
        switch (tipo) {
            case 'sqrt':
                resultado = Math.sqrt(parseFloat(salida));
                break;
            case 'pow':
                resultado = Math.pow(parseFloat(salida), 2);
                break;
            case 'power':
                sub_salida = salida + '^';
                salida = '';
                actualizarSalida();
                return;
            case 'nthroot':
                sub_salida = salida + '^(1/';
                salida = '';
                actualizarSalida();
                return;
            case 'abs':
                resultado = Math.abs(parseFloat(salida));
                break;
            case 'sin':
                resultado = Math.sin(parseFloat(salida) * (modoCientifico ? 1 : Math.PI / 200));
                break;
            case 'cos':
                resultado = Math.cos(parseFloat(salida) * (modoCientifico ? 1 : Math.PI / 200));
                break;
            case 'tan':
                resultado = Math.tan(parseFloat(salida) * (modoCientifico ? 1 : Math.PI / 200));
                break;
            case 'pi':
                resultado = PI;
                break;
            case 'percent':
                resultado = parseFloat(salida) / 100;
                break;
            case 'fraction':
                sub_salida = salida + '/';
                salida = '';
                actualizarSalida();
                return;
            case 'ans':
                resultado = ultimoResultado;
                break;
            default:
                return;
        }
        
        if (isFinite(resultado)) {
            salida = resultado.toString();
            cambios = true;
            actualizarSalida();
        } else {
            mostrarError('Resultado no válido');
        }
    } catch (error) {
        mostrarError('Error en función');
    }
}

// Función para calcular
function calcular() {
    try {
        if (salida === '') return;
        
        let expresion = salida;
        
        // Reemplazar símbolos matemáticos
        expresion = expresion.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
        
        // Validar expresión
        if (!validarExpresion(expresion)) {
            mostrarError('Expresión inválida');
            return;
        }
        
        // Calcular resultado
        let resultado = eval(expresion);
        
        if (isFinite(resultado)) {
            // Agregar al historial
            agregarHistorial(salida, resultado);
            
            // Actualizar pantalla
            ultimoResultado = resultado;
            sub_salida = salida + ' = ' + formatearNumero(resultado);
            salida = resultado.toString();
            cambios = true;
            
            actualizarSalida();
        } else {
            mostrarError('Resultado no válido');
        }
    } catch (error) {
        mostrarError('Error en el cálculo');
    }
}

// Validar expresión matemática
function validarExpresion(expresion) {
    // Solo permitir caracteres válidos
    const caracteresValidos = /^[0-9+\-*/().,^% ]+$/;
    if (!caracteresValidos.test(expresion)) return false;
    
    // Verificar paréntesis balanceados
    let parentesis = 0;
    for (let char of expresion) {
        if (char === '(') parentesis++;
        if (char === ')') parentesis--;
        if (parentesis < 0) return false;
    }
    return parentesis === 0;
}

// Formatear número para mostrar
function formatearNumero(numero) {
    if (Number.isInteger(numero)) {
        return numero.toString();
    }
    return parseFloat(numero.toFixed(8)).toString();
}

// Limpiar pantalla
function limpiar() {
    salida = '0';
    sub_salida = '';
    cambios = false;
    actualizarSalida();
}

// Limpiar todo
function limpiarTodo() {
    limpiar();
    limpiarHistorial();
    memoria = 0;
    actualizarIndicadorMemoria();
}

// Borrar último carácter
function borrar() {
    if (salida.length > 1) {
        salida = salida.slice(0, -1);
    } else {
        salida = '0';
    }
    actualizarSalida();
}

// Funciones de memoria
function memoriaLimpiar() {
    memoria = 0;
    actualizarIndicadorMemoria();
    mostrarNotificacion('Memoria limpiada');
}

function memoriaRecuperar() {
    salida = memoria.toString();
    cambios = true;
    actualizarSalida();
    mostrarNotificacion('Memoria recuperada');
}

function memoriaSumar() {
    if (salida !== '') {
        memoria += parseFloat(salida);
        actualizarIndicadorMemoria();
        mostrarNotificacion('Valor agregado a memoria');
    }
}

function memoriaRestar() {
    if (salida !== '') {
        memoria -= parseFloat(salida);
        actualizarIndicadorMemoria();
        mostrarNotificacion('Valor restado de memoria');
    }
}

function actualizarIndicadorMemoria() {
    const indicator = document.getElementById('memory-indicator');
    if (memoria !== 0) {
        indicator.style.opacity = '1';
        indicator.textContent = 'M: ' + formatearNumero(memoria);
    } else {
        indicator.style.opacity = '0.5';
        indicator.textContent = 'M';
    }
}

// Funciones de historial
function agregarHistorial(expresion, resultado) {
    const item = {
        expresion: expresion,
        resultado: resultado,
        timestamp: new Date().toLocaleTimeString()
    };
    
    historial.unshift(item);
    if (historial.length > 50) {
        historial.pop();
    }
    
    guardarHistorial();
    actualizarHistorial();
}

function actualizarHistorial() {
    const historyList = document.getElementById('historyList');
    historyList.innerHTML = '';
    
    historial.forEach((item, index) => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.innerHTML = `
            <div class="history-expression">${item.expresion}</div>
            <div class="history-result">${formatearNumero(item.resultado)}</div>
        `;
        
        historyItem.addEventListener('click', () => {
            salida = item.resultado.toString();
            cambios = true;
            actualizarSalida();
            toggleHistorial();
        });
        
        historyList.appendChild(historyItem);
    });
}

function toggleHistorial() {
    const panel = document.getElementById('historyPanel');
    panel.classList.toggle('active');
}

function limpiarHistorial() {
    historial = [];
    guardarHistorial();
    actualizarHistorial();
    mostrarNotificacion('Historial limpiado');
}

// Funciones de utilidad
function deshacer() {
    // Implementar lógica de deshacer
    mostrarNotificacion('Función deshacer no implementada');
}

function rehacer() {
    // Implementar lógica de rehacer
    mostrarNotificacion('Función rehacer no implementada');
}

function mostrarConfiguracion() {
    // Implementar panel de configuración
    mostrarNotificacion('Configuración no implementada');
}

function copiarResultado() {
    if (sub_salida.includes('=')) {
        const resultado = sub_salida.split('=')[1].trim();
        navigator.clipboard.writeText(resultado).then(() => {
            mostrarNotificacion('Resultado copiado');
        });
    } else {
        mostrarNotificacion('No hay resultado para copiar');
    }
}

// Funciones auxiliares
function cambiarTab(tabId) {
    // Implementar cambio de tabs
    console.log('Cambiando a tab:', tabId);
}

function actualizarSalida() {
    document.getElementById('screen').textContent = salida;
}

function mostrarError(mensaje) {
    mostrarNotificacion(mensaje, 'error');
}

function mostrarNotificacion(mensaje, tipo = 'info') {
    // Crear notificación temporal
    const notificacion = document.createElement('div');
    notificacion.className = `notificacion ${tipo}`;
    notificacion.textContent = mensaje;
    notificacion.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${tipo === 'error' ? '#dc3545' : '#28a745'};
        color: white;
        padding: 12px 20px;
        border-radius: 6px;
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(notificacion);
    
    setTimeout(() => {
        notificacion.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            document.body.removeChild(notificacion);
        }, 300);
    }, 3000);
}

// Persistencia
function guardarHistorial() {
    localStorage.setItem('calculadora_historial', JSON.stringify(historial));
}

function cargarHistorial() {
    const guardado = localStorage.getItem('calculadora_historial');
    if (guardado) {
        historial = JSON.parse(guardado);
        actualizarHistorial();
    }
}

// Agregar estilos CSS para notificaciones
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);