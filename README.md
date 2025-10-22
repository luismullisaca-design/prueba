# Baggage Time Tracker

Aplicación móvil para Android que permite registrar los tiempos de llegada de la primera y última maleta de vuelos en aeropuertos.

## Características

- Registro del número de vuelo y origen
- Captura de tiempo exacto de la primera maleta
- Captura de tiempo exacto de la última maleta
- Cálculo automático de la duración total
- Historial de todos los registros guardados
- Almacenamiento local de datos
- Interfaz intuitiva y fácil de usar

## Tecnologías Utilizadas

- React Native
- Expo
- React Navigation
- AsyncStorage
- EAS Build (para generar APK)

## Requisitos Previos

- Node.js (v14 o superior)
- npm o yarn
- Cuenta de Expo (para build de APK)

## Instalación

1. Clona el repositorio:
```bash
git clone <url-del-repositorio>
cd prueba
```

2. Instala las dependencias:
```bash
npm install
```

## Desarrollo

### Ejecutar en modo desarrollo

1. Inicia el servidor de desarrollo:
```bash
npm start
```

2. Opciones de ejecución:
   - Presiona `a` para abrir en Android emulator
   - Escanea el código QR con la app Expo Go en tu dispositivo Android

### Ejecutar directamente en Android:
```bash
npm run android
```

## Generar APK

Para generar el archivo APK instalable:

### Opción 1: Usando EAS Build (Recomendado)

1. Instala EAS CLI globalmente:
```bash
npm install -g eas-cli
```

2. Inicia sesión en tu cuenta de Expo:
```bash
eas login
```

3. Configura el proyecto (primera vez):
```bash
eas build:configure
```

4. Genera el APK:
```bash
eas build --platform android --profile preview
```

5. Una vez completado el build, descarga el APK desde el link proporcionado.

### Opción 2: Build local (sin cuenta Expo)

Si prefieres hacer el build localmente sin cuenta de Expo:

1. Instala Android Studio y configura el SDK de Android

2. Genera el APK en modo release:
```bash
cd android
./gradlew assembleRelease
```

El APK se generará en: `android/app/build/outputs/apk/release/app-release.apk`

## Estructura del Proyecto

```
baggage-time-tracker/
├── App.js                      # Punto de entrada principal
├── app.json                    # Configuración de Expo
├── eas.json                    # Configuración de EAS Build
├── package.json                # Dependencias
├── babel.config.js             # Configuración de Babel
├── src/
│   ├── screens/
│   │   ├── HomeScreen.js       # Pantalla principal de registro
│   │   └── HistoryScreen.js    # Pantalla de historial
│   └── utils/
│       └── storage.js          # Utilidades de almacenamiento
└── assets/                     # Recursos (iconos, imágenes)
```

## Uso de la Aplicación

### Pantalla Principal (Registro)

1. **Ingresa el número de vuelo** (obligatorio)
2. **Ingresa el origen** (opcional)
3. **Presiona "Registrar Primera"** cuando llegue la primera maleta
   - El sistema capturará automáticamente la hora exacta
4. **Presiona "Registrar Última"** cuando llegue la última maleta
   - El sistema capturará automáticamente la hora exacta
5. **Presiona "Guardar Registro"** para almacenar los datos
6. Usa **"Limpiar"** para resetear el formulario
7. Usa **"Ver Historial"** para ver registros anteriores

### Pantalla de Historial

- Visualiza todos los registros guardados
- Ver tiempos de primera y última maleta
- Ver duración total calculada
- Eliminar registros individuales
- Eliminar todos los registros
- Desliza hacia abajo para refrescar

## Características Técnicas

### Almacenamiento

Los datos se guardan localmente en el dispositivo usando AsyncStorage. La información persiste incluso si se cierra la aplicación.

### Formato de Datos

Cada registro contiene:
- ID único
- Número de vuelo
- Origen
- Tiempo de primera maleta (ISO 8601)
- Tiempo de última maleta (ISO 8601)
- Fecha de creación del registro

### Cálculo de Duración

La aplicación calcula automáticamente la diferencia entre el tiempo de la primera y última maleta, mostrándola en formato de minutos y segundos.

## Personalización

### Cambiar colores

Edita los estilos en `src/screens/HomeScreen.js` y `src/screens/HistoryScreen.js`:

```javascript
const styles = StyleSheet.create({
  primaryButton: {
    backgroundColor: '#2196F3', // Cambia este color
  },
  // ...
});
```

### Cambiar el nombre de la app

Edita `app.json`:

```json
{
  "expo": {
    "name": "Tu Nombre de App",
    "slug": "tu-slug-app"
  }
}
```

### Cambiar el package name (para Android)

Edita `app.json`:

```json
{
  "expo": {
    "android": {
      "package": "com.tuempresa.tuapp"
    }
  }
}
```

## Solución de Problemas

### Error al instalar dependencias

```bash
# Limpia caché y reinstala
rm -rf node_modules
npm cache clean --force
npm install
```

### Error en el build

```bash
# Asegúrate de tener la última versión de EAS CLI
npm install -g eas-cli@latest

# Limpia el build
eas build:cancel
```

### La app no se conecta al servidor de desarrollo

- Asegúrate de que tu dispositivo y computadora estén en la misma red WiFi
- Verifica que el firewall no esté bloqueando la conexión

## Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## Soporte

Para reportar problemas o sugerir mejoras, por favor abre un issue en el repositorio del proyecto.

## Roadmap / Mejoras Futuras

- [ ] Exportar datos a CSV/Excel
- [ ] Sincronización en la nube
- [ ] Estadísticas y gráficos
- [ ] Notificaciones
- [ ] Modo offline mejorado
- [ ] Soporte multiidioma
- [ ] Modo oscuro
- [ ] Búsqueda y filtros avanzados