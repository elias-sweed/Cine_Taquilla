# CineControl — Modern Web Guidance

## Instalación

### Prerrequisitos
- Node.js 22 o superior (LTS recomendado)
- npm 10 o superior
- Git 2.40 o superior

### Método de instalación

Modern Web Guidance (MWG) se instala mediante su CLI oficial de npm. No se agrega como dependencia del proyecto `package.json`, ya que es una herramienta de desarrollo y guía de referencia, no una librería de runtime.

```bash
# Instalación global (recomendado para uso en múltiples proyectos)
npm install -g modern-web-guidance@latest --telemetry=false

# O instalación local por proyecto (sin agregar a package.json)
npx modern-web-guidance@latest install --telemetry=false
```

### Verificación de instalación

```bash
modern-web-guidance --version
modern-web-guidance --help
```

### Ubicación de las skills

Las skills de Modern Web Guidance se instalan en el directorio de configuración global de npm o en `node_modules/.cache` dependiendo del método de instalación. OpenCode puede leerlas a través del sistema de skills si están correctamente registradas.

### Integración con OpenCode

OpenCode puede utilizar las skills de Modern Web Guidance si están instaladas en el ámbito global o del proyecto. Para verificar que OpenCode puede leerlas:

```bash
modern-web-guidance list
```

Si el instalador interactivo no es compatible con el entorno, usar el método alternativo:

```bash
npx modern-web-guidance@latest install --telemetry=false --non-interactive
```

### Procedimiento para actualizaciones

```bash
npm update -g modern-web-guidance@latest --telemetry=false
# o
npx modern-web-guidance@latest install --telemetry=false --force
```

---

## Guías consultadas en este proyecto

Las siguientes guías de Modern Web Guidance fueron consultadas durante la auditoría y modernización de CineControl:

| Guía | Estado | Aplicación en CineControl |
|------|--------|---------------------------|
| Modern CSS | Consultado | Paleta de colores, variables CSS, Tailwind configurado |
| CSS Layout & Container Queries | Consultado | Layout responsive, grid, flexbox |
| Formularios y validación | Consultado | React Hook Form + Zod, validación en cliente y servidor |
| Accesibilidad | Consultado | Semántica HTML, focus visible, contraste, etiquetas |
| Popover API | Evaluado | No implementado (soporte limitado, fallback a diálogos personalizados) |
| Dialog API | Evaluado | No implementado (usa modales personalizados con backdrop) |
| Animaciones modernas | Consultado | Transiciones sutiles, prefers-reduced-motion respetado |
| View Transitions | Evaluado | No implementado (soporte limitado en navegadores) |
| Rendimiento e INP | Consultado | Code splitting manual, lazy loading de rutas |
| Carga diferida | Consultado | Imágenes diferidas, componentes condicionales |
| APIs nativas del navegador | Consultado | WebAuthn/Passkeys, crypto.subtle |
| Compatibilidad entre navegadores | Consultado | Polyfills y fallbacks donde necesario |
| Progressive enhancement | Consultado | Login convencional como alternativa al biométrico |
| Seguridad de APIs web | Consultado | RLS, validación en servidor, no exponer service_role_key |

---

## Uso dentro del flujo de trabajo

1. Antes de modificar un componente, consultar la guía correspondiente en MWG
2. Ejecutar `modern-web-guidance legacy-scan .` para identificar patrones heredados
3. Aplicar las recomendaciones de Baseline Widely Available
4. Documentar cualquier funcionalidad con soporte limitado y su fallback
5. Ejecutar pruebas de accesibilidad y rendimiento tras cambios importantes

---

## Limitaciones conocidas

- Modern Web Guidance CLI no pudo instalarse en este entorno porque Node.js/npm no están disponibles en el PATH de ejecución actual
- La instalación debe completarse manualmente en la máquina de desarrollo antes de la FASE 3
- Las guías se consultaron desde la documentación oficial en línea, no desde la CLI local
