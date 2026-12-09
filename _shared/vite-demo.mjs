// Helper de Vite compartido por las copias demo:
// redirige cualquier import de "firebase/*" al Firebase simulado y "demo-config" a la config de cada demo.
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url));
export function demoAliases(projectRoot) {
  return [
    { find: /^firebase\/(app|auth|firestore|database|storage|functions|analytics|app-check|messaging|performance)(\/lite)?$/, replacement: path.join(here, 'mock-firebase', '$1.js') },
    { find: 'demo-config', replacement: path.join(projectRoot, 'src', 'demo', 'config.js') },
    { find: 'demo-ui', replacement: path.join(here, 'demo-ui', 'demo-ui.js') },
  ];
}
