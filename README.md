# FinanzIA · Sistema Operativo Financiero Personal

Una app financiera personal impulsada por IA, pensada como **producto**, no como un simple
gestor de gastos. Minimalista, oscura por defecto, rápida y con foco absoluto en la
experiencia — inspirada en Apple, Notion, Stripe y Linear.

> Filosofía #1: la app **nunca genera culpa**. Sin "te faltan X meses", sin "no llegás".
> Solo progreso, tono positivo y una acción concreta.

## ✨ Qué hace este MVP

- **Dashboard**: patrimonio total, disponible, dólares ahorrados, objetivo actual, ahorro
  del mes, evolución del patrimonio, gastos por categoría, resúmenes semanal y mensual.
- **Carga por captura / texto**: compartís una captura (o pegás el texto) y la IA **lee cada
  movimiento**, detecta nombre, importe, fecha y tipo, y lo clasifica.
- **Aprendizaje automático**: la primera vez pregunta *"¿Quién es?"* y *"¿Qué representa esta
  transferencia?"*. Después construye memoria propia y **no vuelve a preguntar**
  (`Martín Romero → Familia → Obra social`).
- **Niveles de confianza**: 🟢 muy seguro (no pregunta) · 🟡 medio (confirma) · 🔴 bajo (pide
  categoría).
- **Objetivos**: progreso, dinero acumulado y objetivo — **nunca** tiempo restante.
- **Personas**: relación, categoría y concepto habitual, frecuencia y notas.
- **Asistente financiero**: análisis semanal + **semáforo financiero** (difícil de reducir /
  revisar / gran oportunidad) + siempre una **acción concreta**.
- **Calidad del gasto**: *"¿Valió la pena?"* 😀 😐 🙁 → un indicador que ninguna otra app tiene.
- **Informes**: semana / mes / año, comparaciones, evolución, categorías, compras impulsivas.

## 🧠 Arquitectura de la IA (pluggable)

El "cerebro" está desacoplado de la UI detrás de una interfaz `AIProvider`
(`src/lib/ai/provider.ts`):

- Hoy corre `LocalAIProvider`: parser real (`parser.ts`), clasificador con niveles de
  confianza (`classifier.ts`), memoria de aprendizaje (`reinforceMemory`), base de comercios
  conocidos (`knownMerchants.ts`) e insights positivos (`insights.ts` + `messaging.ts`).
  Todo en el dispositivo, sin claves ni red.
- Mañana: se implementa la misma interfaz contra una API de **visión + LLM** y se enchufa con
  `setProvider()` — **sin tocar la UI**.

## 🏗️ Stack

Vite · React · TypeScript · Tailwind CSS · Framer Motion · Recharts · Zustand
(persistencia local). Modelo de datos preparado para módulos futuros: inversiones, dólar,
cripto, tarjetas, préstamos, IA conversacional, sincronización y múltiples usuarios.

## 🚀 Desarrollo

```bash
npm install
npm run dev       # entorno de desarrollo
npm run build     # type-check + build de producción
npm run preview   # sirve el build
```

Los datos se guardan localmente (localStorage). Podés reiniciar la demo desde **Ajustes →
Reiniciar demo**.

## 📁 Estructura

```
src/
  lib/
    ai/         # provider, parser, classifier, insights, messaging
    domain/     # types, categorías, comercios conocidos
    store/      # estado (zustand), datos de ejemplo, selectores derivados
    utils/      # formato y cálculos financieros
  components/   # layout, ui reutilizable, charts
  pages/        # Dashboard, Movimientos, Objetivos, Personas, Asistente, Informes, Ajustes
```
