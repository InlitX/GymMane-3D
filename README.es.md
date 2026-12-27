# GymMane 3D

[English](README.md) · **Español**

La biblioteca de ejercicios en 3D de [GymMane](https://github.com/InlitX/GymMane). Un solo cuerpo que puedes girar y ver de cerca, con el músculo que trabaja marcado en color.

> [!IMPORTANT]
> **GymMane 3D está en beta.** El cuerpo ya está, y los tres movimientos que hay son de prueba. Los ejercicios vienen después.

<p align="center">
  <img src="images/chest.webp" width="32%" alt="El pecho marcado en color" />
  <img src="images/squat.webp" width="32%" alt="El cuerpo abajo en una sentadilla" />
  <img src="images/back.webp" width="32%" alt="La espalda marcada en color" />
</p>

## Cómo está organizada

- `body`: el cuerpo y el pantalón. El archivo `.glb` se abre en Blender y otros programas 3D.
- `equipment`: el material, como la mancuerna.
- `exercises`: una carpeta por ejercicio, con su ficha, su movimiento y una imagen. Cada uno tiene su propio número: `GM-0001`, `GM-0002`...
- `viewer`: el visor que lo junta todo y lo muestra.

## Cómo puedes usarla

La biblioteca es gratis y está pensada para proyectos libres y gratuitos. Si el tuyo lo es, puedes usarla en tu app, tu web o tu repositorio sin pedirme permiso.

Solo te pido dos cosas:

- **Di de dónde viene:** «Modelos 3D de GymMane, por InlitX», con un enlace a este repositorio y a la [licencia](LICENSE). Si has cambiado algo, dilo también.
- **Mantén la misma licencia:** si mejoras o cambias algo de la biblioteca y lo publicas, compártelo con esta misma licencia.

Lo que no puedes hacer es venderla, ni sola ni dentro de un pack de pago.

## ¿Tu proyecto es de pago?

Los proyectos de pago, con suscripción o con anuncios no están incluidos, pero podemos hablarlo. Escríbeme a InlitX@proton.me, cuéntame qué estás haciendo y quizá te dé permiso.

## Sobre la IA

No quiero que los modelos, movimientos o imágenes de esta biblioteca se usen para entrenar una IA que genere otros parecidos, ni para crear con ella una copia de la biblioteca.

---

<sub>Modelos, movimientos y texturas: [CC BY-NC-SA 4.0](LICENSE). Visor: [GPL-3.0](viewer/LICENSE). Hecho con [Blender](https://www.blender.org). Cuerpo a partir de [Human Base Meshes](https://www.blender.org/download/demo-files/), de Blender Studio (CC0). Pantalón a partir de [SHORT BEIGE](https://sketchfab.com/3d-models/short-beige-0c8df5efed3d4bcf93ab2ca341cd34cb), de NairoDraw ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Movimiento a partir de [MHR](https://github.com/facebookresearch/MHR), de Meta ([Apache 2.0](body/LICENSE-MHR)). Visor hecho con [three.js](https://threejs.org) ([MIT](viewer/three/LICENSE)). Todo modificado, menos three.js. Cada original conserva su licencia.</sub>
