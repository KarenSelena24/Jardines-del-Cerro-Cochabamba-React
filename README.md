# Jardines del Cerro

SPA construida con React 19 y Vite. No requiere dependencias de enrutamiento: la navegación utiliza la History API y rutas hash para funcionar en hosting estático.

## Desarrollo

Requiere una versión de Node.js compatible con Vite 8.

```sh
npm install
npm run dev
npm run lint
npm run build
npm run preview
```

## Rutas y despliegue

Las rutas internas usan URLs como `/#/habitaciones`, `/#/restaurante`, `/#/actividades` y `/#/contacto`. Se pueden abrir o recargar directamente en hosting estático porque el fragmento no se envía al servidor. También se aceptan las rutas limpias y antiguas, como `/habitaciones` y `/paginas/a-habitaciones.html`.

El formulario valida los datos y prepara un correo a `reservas@jardinesdelcerro.com` en la aplicación de correo del visitante. No hay una API de reservas configurada; el visitante debe confirmar el envío en su aplicación.

El desarrollo local usa la raíz (`/`). El workflow `.github/workflows/deploy.yml` configura automáticamente el prefijo del repositorio y publica en GitHub Pages al subir cambios a `main`. En la configuración del repositorio, Pages debe usar `GitHub Actions` como fuente.

Si otro hosting debe admitir recargas de rutas limpias, configura allí un fallback a `index.html`, después de las reglas de APIs y archivos estáticos. Las rutas hash no necesitan ese fallback.
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
