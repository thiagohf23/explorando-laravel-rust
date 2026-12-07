/**
 * Ponto de entrada React + Inertia.js (lado do navegador).
 *
 * Como a ponte Rust <-> React funciona:
 * 1. Na primeira requisição HTML (`GET /`), o Rust envia `resources/views/app.html` com um JSON
 *    embutido contendo `{ component: "Store/Index", props: { ... } }`.
 * 2. `createInertiaApp()` resolve dinamicamente o componente correspondente em `resources/js/pages/*.tsx`.
 * 3. Nas navegações seguintes (`<Link>` ou `router.post`), o servidor Rust devolve somente JSON e o
 *    React atualiza a tela sem recarregar a página inteira.
 */
import '../css/app.css';
import { createInertiaApp, router } from '@inertiajs/react';

import { registerPwaServiceWorker } from './lib/pwa';

// Registra `public/sw.js` para habilitar cache offline e instalação PWA.
registerPwaServiceWorker();

void createInertiaApp({
    serverHead: true,
    progress: {
        color: '#F53003',
    },
});

// Em desenvolvimento (`laravel dev`), recarrega props Inertia quando o binário Rust recompila.
if (import.meta.env.DEV && typeof document !== 'undefined') {
    document.addEventListener('laravel:restarted', (event) => {
        event.preventDefault();
        router.reload();
    });
}
