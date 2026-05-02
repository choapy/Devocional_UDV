¡Entendido! Vamos a fusionar lo mejor de ambos mundos. Tomaremos la elegancia estructural, el minimalismo y el formato "Bento Grid" del proyecto Antigravity[cite: 11], pero le inyectaremos la paleta de colores verde esmeralda y la esencia reflexiva del manual devocional.

Aquí tienes el Sistema de Diseño fusionado, listo para implementarse en React/Next.js:

### 1. Estilo General y Layout (Filosofía Antigravity)

*   **Arquitectura:** Aplicación de una sola página (SPA) centrada en la fluidez[cite: 11].
*   **Grid:** 12 columnas adaptables (responsive) con un ancho máximo de contenedor de 1200px, siempre centrado[cite: 11].
*   **Espaciado Base:** Escala estricta basada en múltiplos de 8px (8, 16, 24, 32) para mantener la consistencia matemática[cite: 11].
*   **Separación de Secciones:** Espacios generosos de 24 a 32px para dejar que el texto de las lecciones respire y evitar bloques apretados[cite: 11].

---

### 2. Tarjetas y Contenedores (Efecto Bento Grid)

El contenido de los devocionales (días, preguntas, lecturas) se dividirá en módulos limpios siguiendo estas reglas[cite: 11]:

*   **Fondo Principal (Canvas):** Un gris muy tenue (como `#F3F4F6` o el `#DCDCDC` lavado) para que las tarjetas resalten[cite: 11].
*   **Superficie de Tarjetas:** Fondo blanco puro (`#FFFFFF`)[cite: 11].
*   **Esquinas (Border-Radius):** Muy redondeadas, entre 14px y 16px[cite: 11].
*   **Bordes y Sombras:** Cero líneas sólidas; la separación se logra con una sombra (*drop-shadow*) extremadamente suave y difuminada que da una sensación sutil de flote[cite: 11].
*   **Padding Interno:** De 16px a 24px para mantener el aire visual dentro de la lección[cite: 11].
*   **Estructura Interna:** Títulos siempre arriba a la izquierda y acciones (como el checkbox de lectura) arriba a la derecha[cite: 11].

---

### 3. Paleta de Colores (Adaptación al Devocional)

Aplicamos la regla 60-30-10[cite: 11], pero reemplazando los azules de Antigravity por los tonos de crecimiento y espiritualidad del manual:

| Elemento | Color (Hex) | Descripción |
| :--- | :--- | :--- |
| **Fondo Principal** | `#F3F4F6` | Gris lavado para el canvas exterior. |
| **Tarjetas** | `#FFFFFF` | Blanco puro para las áreas de lectura. |
| **Texto y Títulos** | `#222222` | Gris oscuro carbón para máxima legibilidad[cite: 11]. |
| **Acento Principal** | `#10B981` | Verde esmeralda (Reemplaza al azul vibrante). |
| **Acento Secundario** | `#0F766E` | Verde oscuro para estados *hover* de los botones. |
| **Estado Éxito** | `#B5DA1F` | Tono lima para los checks de lectura bíblica completada[cite: 11]. |

---

### 4. Botones e Inputs Interactivos

Para la sección "Vive la Lección" (el diario personal) y los modales bíblicos:

*   **Botón Primario:** Relleno sólido verde (`#10B981`), texto blanco, altura de 40 a 44px y esquinas redondeadas de 12px[cite: 11].
*   **Campos de Texto (Inputs/Textareas):** Fondo blanco con un borde gris ultra sutil. Al hacer *focus* para escribir la reflexión, el borde se ilumina con el color verde principal[cite: 11].
*   **Accesibilidad:** Todo debe poder navegarse con el teclado (Tabulador lógico, 'Enter' para guardar respuestas, 'Esc' para cerrar el Pop-up de la Biblia)[cite: 11].

---

### 5. Tipografía

*   **Familia Principal:** `Inter` para todo el sistema, asegurando una lectura moderna y limpia[cite: 11].
*   **Títulos de Días/Semanas:** Tamaño de 20 a 24px con peso Semibold (`#222222`)[cite: 11].
*   **Subtítulos y Etiquetas:** Tamaño de 12 a 14px con peso Medium en gris medio[cite: 11].
*   **Texto de las Lecciones:** Tamaño de 14 a 16px con peso Regular (`#222222`)[cite: 11].