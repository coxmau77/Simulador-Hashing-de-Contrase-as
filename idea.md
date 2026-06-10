Aquí tienes una instrucción detallada y estructurada que puedes utilizar directamente como especificación técnica para generar el código, o bien entregarla como la consigna del proyecto final del módulo.

### Instrucción Arquitectónica: Simulador Educativo de Hashing de Contraseñas

**Objetivo del Proyecto:** Desarrollar una aplicación frontend interactiva (Single Page Application) que simule el proceso de validación, salting y hashing de una contraseña. El sistema debe evidenciar visualmente por qué una contraseña es segura y cómo se transforma un dato sensible antes de ser almacenado.

---

### 1. Estructura de la Interfaz (HTML Semántico)

Construir una interfaz limpia utilizando etiquetas HTML5 semánticas (`<main>`, `<section>`, `<form>`, `<fieldset>`). La interfaz debe contener:

* **Panel de Configuración de Reglas:** Un grupo de checkboxes donde el usuario define la política de contraseñas (ej. Mínimo 8 caracteres, Incluir mayúsculas, Incluir números, Incluir símbolos especiales).
* **Zona de Ingreso:** Un campo `<input type="password">` y un botón para alternar la visibilidad de la contraseña.
* **Indicador de Fortaleza:** Un elemento visual (texto y color) que evalúe la contraseña ingresada en tiempo real, basándose **únicamente** en los checkboxes seleccionados previamente.
* **Panel de Procesamiento:** Un botón "Simular Almacenamiento Seguro" que detone el proceso.
* **Simulador Visual:** Una etiqueta `<progress>` (oculta por defecto) y un contenedor de texto para mostrar las fases del proceso.
* **Panel de Resultados:** Un área para mostrar el resultado final (Contraseña Original vs. Hash Generado).

---

### 2. Diseño y Maquetación (CSS Moderno)

Aplicar estilos enfocados en la experiencia de usuario (UX) educativa, utilizando CSS Grid o Flexbox para la distribución.

* **Feedback de Validación:** Las reglas (checkboxes) deben cambiar de color (ej. texto gris a verde) a medida que se van cumpliendo al escribir en el input.
* **Medidor de Fortaleza:** Utilizar un código de colores semántico: Rojo (Débil - no cumple las reglas seleccionadas), Amarillo (Aceptable - cumple lo mínimo), Verde (Fuerte - cumple reglas estrictas).
* **Transiciones:** Agregar animaciones suaves al mostrar el progreso y revelar el panel de resultados para dar la sensación de un sistema trabajando en tiempo real.

---

### 3. Lógica del Sistema (JavaScript Vanilla)

El núcleo de la simulación debe desarrollarse en JavaScript puro, estructurado de forma modular y comentada para su análisis en clase.

* **Validación Dinámica:** Crear un evento `input` en el campo de contraseña que lea el estado de los checkboxes y actualice el medidor de fortaleza y el color de las reglas en tiempo real.
* **Control de Flujo:** Deshabilitar el botón de "Simular Almacenamiento Seguro" hasta que el indicador de fortaleza sea al menos "Aceptable" según las reglas elegidas.
* **Motor de Simulación (El Hashing):** Al hacer clic en el botón de simular, bloquear la interfaz, mostrar la etiqueta `<progress>` y ejecutar una secuencia temporal estricta de 7 segundos en total.

| Tiempo (Segundos) | Porcentaje | Mensaje en Pantalla para el Estudiante |
| --- | --- | --- |
| 0.0 - 2.0 | 0% - 30% | Validando entropía de la clave... |
| 2.0 - 4.5 | 30% - 60% | Inyectando 'Salt' criptográfico aleatorio... |
| 4.5 - 6.5 | 60% - 95% | Aplicando algoritmo de Hashing... |
| 6.5 - 7.0 | 95% - 100% | Finalizando y preparando almacenamiento... |

* **Generación del Hash Simulado:** Para evitar APIs externas, utilizar la Web Crypto API nativa del navegador (`crypto.subtle.digest('SHA-256', ...)`). Mostrar en el resultado final la cadena original y el string hexadecimal resultante, explicando visualmente la irreversibilidad del proceso.