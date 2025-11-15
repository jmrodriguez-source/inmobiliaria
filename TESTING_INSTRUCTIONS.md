# Instrucciones para Probar la Aplicación InmoGest

Este documento detalla las dos formas principales de probar la aplicación InmoGest.

---

## Opción 1: Modo de Desarrollo (Recomendado para pruebas y cambios rápidos)

Este modo le permite ver los cambios en el código en tiempo real. **Necesitará dos terminales abiertas.**

### En la Terminal 1 (para el Backend):

1.  **Navegue al directorio `api`:**
    ```bash
    cd api
    ```
2.  **Ejecute el servidor de desarrollo:**
    ```bash
    npm run dev
    ```
    Debería ver mensajes indicando que el servidor está corriendo en `http://localhost:3001`.

### En la Terminal 2 (para el Frontend):

1.  **Navegue al directorio `client`:**
    ```bash
    cd client
    ```
2.  **Ejecute la aplicación de desarrollo:**
    ```bash
    npm start
    ```
    Esto debería abrir automáticamente su navegador en `http://localhost:3000`. Si no lo hace, puede abrirlo manualmente.

Ahora puede interactuar con la aplicación y cualquier cambio que haga en el código del frontend o backend se recargará automáticamente.

---

## Opción 2: Modo de Producción (Para probar la versión final construida)

Este modo prueba la aplicación tal como se desplegaría en un servidor real, utilizando una única terminal.

1.  **Construya el Frontend:**
    *   Navegue al directorio `client`: `cd client`
    *   Ejecute el comando de construcción: `npm run build`

2.  **Construya el Backend:**
    *   Navegue al directorio `api`: `cd ../api`
    *   Ejecute el comando de construcción: `npm run build`

3.  **Ejecute el Servidor de Producción:**
    *   Asegúrese de estar en el directorio `api`.
    *   Ejecute el servidor con la variable de entorno de producción:
        ```bash
        NODE_ENV=production npm start
        ```

Ahora, abra su navegador y vaya a `http://localhost:3001`. Debería ver la aplicación completa, servida directamente por el backend.

---

Por favor, siga los pasos de la opción que prefiera para probar la aplicación. Si encuentra algún problema o tiene alguna pregunta, no dude en consultar a este Maestro de BMad.
