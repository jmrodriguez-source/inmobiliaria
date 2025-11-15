# Product Requirements Document (PRD) - Inmobiliaria Application

## 1. Introducción

### 1.1 Propósito
Este documento detalla los requisitos funcionales y no funcionales para el sistema de gestión de ventas y pagos de la aplicación "Inmobiliaria". El objetivo principal es proporcionar una plataforma robusta y fácil de usar para la administración de clientes, propiedades, ventas y pagos mensuales asociados, mejorando la eficiencia operativa y la experiencia del usuario.

### 1.2 Alcance
La aplicación "Inmobiliaria" se centra en la gestión de las operaciones clave de una agencia inmobiliaria, incluyendo:
*   Gestión de clientes (CRUD).
*   Gestión de propiedades (CRUD).
*   Gestión de ventas asociadas a clientes y propiedades.
*   Gestión de pagos mensuales para cada venta.
*   Funcionalidades de búsqueda y filtrado para facilitar la navegación y el análisis de datos.
*   Mejoras en la interfaz de usuario (UI) y la experiencia del usuario (UX) para una interacción más intuitiva.

## 2. Características Clave

### 2.1 Gestión de Clientes
*   **Listado de Clientes**: Visualización de todos los clientes registrados con opciones de búsqueda y filtrado.
*   **Registro de Clientes**: Formulario para añadir nuevos clientes con validación de datos (teléfono, email).
*   **Edición de Clientes**: Funcionalidad para modificar la información de clientes existentes.
*   **Eliminación de Clientes**: Opción para eliminar clientes (con modal de confirmación).
*   **Detalle de Ventas por Cliente**: Acceso a una página dedicada que muestra todas las ventas y pagos de un cliente específico.

### 2.2 Gestión de Propiedades
*   **Listado de Propiedades**: Visualización de todas las propiedades registradas con opciones de búsqueda y filtrado.
*   **Registro de Propiedades**: Formulario para añadir nuevas propiedades.
*   **Edición de Propiedades**: Funcionalidad para modificar la información de propiedades existentes.
*   **Eliminación de Propiedades**: Opción para eliminar propiedades (con modal de confirmación).

### 2.3 Gestión de Ventas y Pagos Mensuales

#### 2.3.1 Registro de Ventas
*   **Formulario de Venta**: Permite registrar una nueva venta asociando un cliente y una propiedad.
    *   Selección de cliente y propiedad existentes.
    *   Entrada de "Enganche" (down payment).
    *   Selección de "Plan de Financiamiento" (número de meses).
*   **Visualización de Ventas por Cliente**: En la página de detalles del cliente, se listan todas sus ventas.
    *   Cada venta se muestra en una "card" individual.
    *   Detalles de la propiedad (Lote, Manzana), fecha de venta, precio, enganche, plan de financiamiento.
    *   Cálculo y visualización del "Total Restante" para cada venta.

#### 2.3.2 Registro y Visualización de Pagos Mensuales
*   **Formulario de Pago Mensual**: Permite registrar un pago para una venta específica.
    *   Entrada del "Monto del Pago".
    *   Selección de la "Fecha del Pago".
*   **Tabla de Pagos Mensuales**: Dentro de cada "card" de venta, se muestra una tabla con los pagos registrados.
    *   Columnas: ID Pago, Mes, Día, Monto.
    *   Corrección de problemas de zona horaria para asegurar la visualización correcta de Mes y Día.

### 2.4 Funcionalidades de Búsqueda y Filtrado

#### 2.4.1 Filtro de Ventas (por Lote o Manzana)
*   **Ubicación**: Un campo de búsqueda global en la página de detalles del cliente, ubicado entre los botones de navegación y acción.
*   **Criterios**: Permite buscar ventas por número de lote o número de manzana.
*   **Lógica de Búsqueda Inteligente**:
    *   Si el usuario escribe "lote X" (donde X es un número), el filtro buscará ventas con el número de lote que coincida *exactamente* con X.
    *   Si el usuario escribe "manzana Y" (donde Y es un número), el filtro buscará ventas con el número de manzana que coincida *exactamente* con Y.
    *   Si el usuario escribe solo "lote" o "manzana" (sin número), se mostrarán todas las ventas que tengan un número de lote o manzana, respectivamente.
    *   Si el término de búsqueda no tiene los prefijos "lote" o "manzana", se realizará una búsqueda parcial (`includes()`) en los números de lote y manzana.

#### 2.4.2 Búsqueda de Pagos Mensuales (por Monto, Mes o Año)
*   **Ubicación**: Un campo de búsqueda dentro de cada "card" de venta, encima de la tabla de pagos mensuales.
*   **Criterios**: Permite buscar pagos por monto, mes (número o nombre) o año.
*   **Lógica de Búsqueda**:
    *   Si el término de búsqueda es un número (ej. "1000"), el filtro buscará pagos con un monto que coincida *exactamente* con ese número. Esto evita que "1000" coincida con "10000".
    *   Para búsquedas por mes (número o nombre), año o términos no numéricos, se realizará una búsqueda parcial (`includes()`).

## 3. UI/UX y Estética

*   **Componentes Modales**: Implementación de modales reutilizables para confirmaciones de eliminación y edición, mejorando la experiencia del usuario.
*   **Estética de Formularios**: Mejoras visuales en los formularios de clientes y propiedades para una apariencia más moderna y limpia.
*   **Campos de Búsqueda**: Rediseño de los campos de búsqueda con iconos y estilos consistentes en toda la aplicación.
*   **Botones de Acción**: Estética mejorada para los botones de navegación y acción, utilizando clases de Bootstrap para un diseño atractivo.
*   **Navegación**: Corrección de la funcionalidad del "navbar toggler" en vistas móviles mediante la inclusión del JavaScript de Bootstrap.

## 4. Consideraciones Técnicas y Limitaciones

*   **Backend (API)**:
    *   La API actual **NO soporta operaciones de actualización o eliminación para ventas o pagos mensuales**. La implementación del frontend respeta esta limitación.
    *   Se ha corregido el almacenamiento de `paymentDate` en la base de datos para asegurar que la fecha seleccionada por el usuario se guarde correctamente, en lugar de la fecha actual por defecto.
*   **Frontend (React)**:
    *   Uso de React, TypeScript, Axios, React Router y Bootstrap para el desarrollo de la interfaz de usuario.
    *   Manejo de estados locales para formularios, visibilidad de modales y términos de búsqueda.
    *   Uso de `useCallback` para optimizar funciones y evitar advertencias de dependencia en `useEffect`.
    *   Manejo de fechas: Se ha implementado la creación de fechas en UTC (`Date.UTC()`) para evitar problemas de desplazamiento por zona horaria al mostrar meses y días.

## 5. Futuras Mejoras Potenciales

*   Implementar funcionalidades de edición y eliminación para ventas y pagos mensuales en el backend y frontend.
*   Añadir paginación a las tablas de listado de clientes, propiedades, ventas y pagos.
*   Mejorar la validación de formularios con librerías dedicadas (ej. Formik, Yup).
*   Implementar un sistema de autenticación y autorización de usuarios.
*   Generación de reportes de ventas y pagos.
*   Integración con mapas para la visualización de propiedades.