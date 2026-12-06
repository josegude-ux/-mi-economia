# MI ECONOMÍA · Integración Apple Pay / Wallet
## Checkpoint de descubrimiento LAB · 06/12/2026

Repositorio: josegude-ux/-mi-economia
Base: mi-economia-4.9
Base HEAD: 70a56cce02550038b6111f9b18c2dcb303b8fdac
Rama LAB: lab/apple-pay-wallet-20261206

## Objetivo
Capturar automáticamente los pagos iniciados con las tarjetas seleccionadas de Apple Wallet y registrarlos en MI ECONOMÍA, manteniendo el almacenamiento local y sin subir movimientos reales a servicios externos.

## Hallazgos verificados
- La rama 4.9 está disponible y el repositorio correcto es `josegude-ux/-mi-economia` (con guion inicial en el nombre).
- La PWA usa IndexedDB: base `mieconomia-local-v1`, almacén `movements`, versión 1.
- La PWA actual no tiene sincronización; los movimientos permanecen en el navegador.
- La versión 4.9 ya importa extractos Revolut CSV/XLSX y tiene reglas de clasificación por comercio.
- Apple Shortcuts ofrece el disparador Wallet/Transaction “When I tap” para una tarjeta seleccionada.
- La automatización de Wallet es un disparador por uso/tap, no una confirmación bancaria definitiva de liquidación. Deben contemplarse operaciones denegadas, canceladas o duplicadas.
- La documentación pública de Apple describe el disparador, pero no garantiza en esa página todos los campos de la carga. Los campos Amount, Merchant y Card/Pass se deben comprobar en el iPhone del usuario.

## Requisitos funcionales
1. Cubrir todas las tarjetas que el usuario seleccione en Wallet.
2. Capturar Amount, Merchant, Card/Pass y fecha/hora disponible.
3. No asumir que un disparo equivale siempre a un cargo completado.
4. Evitar duplicados mediante un identificador determinista derivado de los datos disponibles y una ventana de coincidencia prudente.
5. Si faltan importe o comercio, no crear un gasto definitivo; conservar el evento como pendiente de revisión.
6. Categorizar con las reglas existentes de comercio, sin inventar categoría si hay ambigüedad.
7. Mantener compatibilidad con el esquema IndexedDB existente y exportación JSON.
8. No modificar main, no publicar y no cargar datos reales en servicios externos.

## Riesgo técnico que debe resolverse antes de programar la escritura automática
Una PWA estática en GitHub Pages no dispone de un endpoint privado que reciba una petición POST y escriba directamente en el IndexedDB del iPhone. Abrir una URL desde Shortcuts puede abrir Safari/PWA y no garantiza que se utilice el mismo contexto de almacenamiento ni que funcione con el teléfono bloqueado. No se debe declarar integración automática hasta probar ese recorrido real.

## Plan de homologación
A. En el iPhone, crear una automatización de diagnóstico Wallet para una tarjeta y mostrar/guardar temporalmente los campos recibidos sin registrar gastos.
B. Confirmar versión iOS, campos disponibles y comportamiento con pago aprobado/denegado si se puede probar sin realizar cargos innecesarios.
C. Comparar opciones de transporte local: archivo JSON/JSONL en Archivos como bandeja de entrada privada, o apertura de URL hacia la PWA con validación de origen y pruebas de almacenamiento. No introducir backend remoto sin autorización explícita.
D. Elegir el mecanismo que conserve privacidad y sea fiable; documentar cualquier paso manual que no pueda eliminarse.
E. Implementar en esta rama LAB, con importación idempotente y estado “pendiente de confirmar” cuando el disparador no demuestre que el cargo se completó.
F. Ejecutar pruebas de regresión de IndexedDB, importación Revolut, exportación/restauración JSON y funcionamiento offline.

## Estado
- Rama LAB creada desde la base 4.9.
- No se ha modificado el código de la aplicación.
- No se ha creado ni activado ninguna automatización en el iPhone.
- No se ha publicado ningún cambio.
