ASSETS NECESARIOS PARA LA APLICACIÓN
=====================================

Esta carpeta debe contener los siguientes archivos de imágenes para que la aplicación funcione correctamente:

1. icon.png
   - Tamaño: 1024x1024 px
   - Formato: PNG con transparencia
   - Uso: Icono principal de la aplicación

2. splash.png
   - Tamaño: 1242x2436 px (o similar)
   - Formato: PNG
   - Uso: Pantalla de inicio/splash screen

3. adaptive-icon.png
   - Tamaño: 1024x1024 px
   - Formato: PNG con transparencia
   - Uso: Icono adaptativo de Android

4. favicon.png
   - Tamaño: 16x16 px o 32x32 px
   - Formato: PNG
   - Uso: Favicon para versión web

CÓMO GENERAR ESTOS ASSETS:
--------------------------

Opción 1: Usar herramientas en línea
- https://www.appicon.co/ - Genera todos los tamaños de iconos
- https://makeappicon.com/ - Otra alternativa

Opción 2: Usar assets predeterminados de Expo
Ejecuta: npx expo-template-bare-minimum
Los assets de ejemplo estarán en la carpeta assets/

Opción 3: Diseñar en Figma/Photoshop
- Crea un diseño simple con el logo o nombre de la app
- Exporta en los tamaños requeridos

NOTA TEMPORAL:
Para desarrollo y testing, la app funcionará incluso sin estos assets,
pero se mostrará el icono predeterminado de Expo.
