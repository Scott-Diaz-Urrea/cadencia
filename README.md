# Cadencia

App de entrenamiento en español: ejercicios en 3D con su velocidad, rutinas según tu equipo, calorías y pulso en vivo por Bluetooth.

Los datos de cada persona quedan solo en su navegador. Pruebas: `node pruebas.js`.

## Persona en 3D

`persona.js` sale de la malla base de MakeHuman (dominio público, CC0), con proporciones, ropa y zonas musculares calculadas para esta app. `persona_tex.js` trae las texturas de piel, pelo, ojos y zapatillas, también de MakeHuman (CC0). Las máquinas se inspiran en la sala de Smart Fit; los números de etiqueta salen de https://smartfit.com.mx/news/comunidad-smart-fit/area-de-peso-integrado-de-los-gimnasios-smart-fit/ (México, 2023) y pueden cambiar según la sede. La app no tiene relación con Smart Fit. `cuerpo3d.js` la mueve y `equipo3d.js` arma cada máquina.
