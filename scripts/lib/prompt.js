/**
 * Entrada interactiva para los scripts de administración.
 *
 * - En una terminal real, la contraseña se escribe sin mostrarla (cada tecla
 *   se reemplaza por un asterisco) y se restauran los modos de la terminal.
 * - Cuando la entrada viene por una tubería (pruebas automatizadas), se leen
 *   líneas completas sin intentar ocultarlas.
 *
 * No depende de paquetes externos.
 */

import readline from 'node:readline';

function createPipePrompt() {
  const rl = readline.createInterface({
    input: process.stdin,
    crlfDelay: Infinity,
  });

  const lines = [];
  const waiters = [];
  let closed = false;

  rl.on('line', (line) => {
    const waiter = waiters.shift();
    if (waiter) waiter.resolve(line);
    else lines.push(line);
  });

  rl.on('close', () => {
    closed = true;
    while (waiters.length > 0) {
      waiters.shift().reject(new Error('Se cerró la entrada antes de completar la respuesta.'));
    }
  });

  function nextLine() {
    return new Promise((resolve, reject) => {
      if (lines.length > 0) {
        resolve(lines.shift());
        return;
      }
      if (closed) {
        reject(new Error('Se cerró la entrada antes de completar la respuesta.'));
        return;
      }
      waiters.push({ resolve, reject });
    });
  }

  return {
    async ask(question) {
      process.stdout.write(question);
      return nextLine();
    },
    async askHidden(question) {
      process.stdout.write(question);
      return nextLine();
    },
    close() {
      rl.close();
    },
  };
}

function createTtyPrompt() {
  readline.emitKeypressEvents(process.stdin);

  function readLine(question, { hidden }) {
    return new Promise((resolve, reject) => {
      process.stdout.write(question);
      process.stdin.setRawMode(true);
      process.stdin.resume();
      process.stdin.setEncoding('utf8');

      let value = '';
      let settled = false;

      const cleanup = () => {
        process.stdin.off('keypress', onKeypress);
        process.stdin.off('end', onEnd);
        process.stdin.off('error', onError);
        process.stdin.setRawMode(false);
        process.stdin.pause();
      };

      const finish = (error, result) => {
        if (settled) return;
        settled = true;
        cleanup();
        process.stdout.write('\n');
        if (error) reject(error);
        else resolve(result);
      };

      const onEnd = () => finish(new Error('Se cerró la entrada antes de completar la respuesta.'));
      const onError = () => finish(new Error('No se pudo leer la entrada de la terminal.'));

      const onKeypress = (str, key) => {
        if (key?.ctrl && key.name === 'c') {
          finish(new Error('Operación cancelada.'));
          return;
        }

        if (key?.name === 'return' || key?.name === 'enter') {
          finish(null, value);
          return;
        }

        if (key?.name === 'backspace') {
          if (value.length > 0) {
            const chars = Array.from(value);
            chars.pop();
            value = chars.join('');
            process.stdout.write('\b \b');
          }
          return;
        }

        // Ignorar flechas, tabulación, escape y atajos con Ctrl o Alt.
        if (!str || key?.ctrl || key?.meta) return;
        if (key?.name && key.name.length > 1) return;

        for (const char of str) {
          if (char < ' ') continue;
          value += char;
          process.stdout.write(hidden ? '*' : char);
        }
      };

      process.stdin.on('keypress', onKeypress);
      process.stdin.once('end', onEnd);
      process.stdin.once('error', onError);
    });
  }

  return {
    ask(question) {
      return readLine(question, { hidden: false });
    },
    askHidden(question) {
      return readLine(question, { hidden: true });
    },
    close() {
      process.stdin.pause();
    },
  };
}

/** Crea el lector de entrada adecuado para la terminal actual. */
export function createPrompt() {
  return process.stdin.isTTY ? createTtyPrompt() : createPipePrompt();
}
