# Instrucciones para Preparar InmoGest para Producción

Este documento detalla los pasos necesarios para construir y ejecutar la aplicación InmoGest en un entorno de producción. Esto implica crear versiones optimizadas del frontend y el backend.

## 1. Construir el Backend (API)

El backend debe ser compilado de TypeScript a JavaScript para su ejecución en producción.

*   **Navegue al directorio `api`:**
    ```bash
    cd api
    ```
*   **Ejecute el comando de construcción:**
    ```bash
    npm run build
    ```
    Este comando utilizará `tsc` (TypeScript Compiler) para compilar todos los archivos `.ts` del directorio `src` a archivos `.js` en el directorio `dist`.

## 2. Construir el Frontend (React)

El frontend de React debe ser construido para generar una versión optimizada y estática de la aplicación.

*   **Navegue al directorio `client`:**
    ```bash
    cd ../client
    ```
*   **Ejecute el comando de construcción:**
    ```bash
    npm run build
    ```
    Este comando creará una carpeta `build` dentro del directorio `client`. Esta carpeta contendrá todos los archivos estáticos (HTML, CSS, JavaScript, imágenes) optimizados y listos para ser servidos.

## 3. Cómo Ejecutar la Aplicación en Producción (Después de la Construcción)

Una vez que tanto el backend como el frontend han sido construidos, puede ejecutarlos de la siguiente manera:

### 3.1. Ejecutar el Backend en Producción

*   **Navegue al directorio `api`:**
    ```bash
    cd api
    ```
*   **Ejecute el servidor de producción:**
    ```bash
    npm start
    ```
    Este comando iniciará el servidor Node.js utilizando los archivos JavaScript compilados que se encuentran en el directorio `dist`. El servidor escuchará en el puerto configurado (por defecto 3001).

### 3.2. Servir el Frontend en Producción

El frontend construido (la carpeta `client/build`) es un conjunto de archivos estáticos. Hay dos opciones principales para servirlos:

*   **Opción A: Usando un Servidor Web Separado (Recomendado para Producción)**
    Puede configurar un servidor web dedicado como Nginx o Apache para servir los archivos de la carpeta `client/build`. Este es el enfoque más común y robusto para entornos de producción, ya que estos servidores están optimizados para servir contenido estático de manera eficiente.

*   **Opción B: Sirviendo desde el Mismo Servidor Express del Backend (Para Simplificar)**
    Para simplificar el despliegue, especialmente en entornos más pequeños o para pruebas, puede configurar el servidor Express del backend para que también sirva los archivos estáticos del frontend.

    **Si desea implementar la Opción B, por favor, indique a este Maestro de BMad que realice los cambios necesarios en el archivo `api/src/index.ts`.** Esto implicaría añadir middleware para servir archivos estáticos y una ruta de "catch-all" para el enrutamiento del lado del cliente.

## Próximos Pasos

Por favor, revise estas instrucciones. Si desea que este Maestro de BMad configure el backend para servir el frontend (Opción B), o si tiene alguna otra pregunta o necesita ayuda con el despliegue, no dude en indicarlo.
