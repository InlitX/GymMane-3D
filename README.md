# GymMane 3D

**English** · [Español](README.es.md)

The 3D exercise library of [GymMane](https://github.com/InlitX/GymMane). One body you can turn and see up close, with the working muscle highlighted in color.

> [!IMPORTANT]
> **GymMane 3D is in beta.** The body is here, and the three movements in it are just tests. The exercises come next.

<p align="center">
  <img src="images/chest.webp" width="32%" alt="The chest highlighted in color" />
  <img src="images/squat.webp" width="32%" alt="The body at the bottom of a squat" />
  <img src="images/back.webp" width="32%" alt="The back highlighted in color" />
</p>

## How it's organized

- `body`: the body and the shorts. The `.glb` file opens in Blender and other 3D programs.
- `equipment`: the gear, like the dumbbell.
- `exercises`: one folder per exercise, with its details, its movement and a picture. Each one has its own number: `GM-0001`, `GM-0002`...
- `viewer`: the viewer that puts it all together and shows it.

## How you can use it

The library is free, and it's meant for free and open projects. If yours is one, you can use it in your app, your website or your repository without asking me.

I only ask for two things:

- **Say where it comes from:** "3D models from GymMane, by InlitX", with a link to this repository and to the [license](LICENSE). If you changed something, say that too.
- **Keep the same license:** if you improve or change something in the library and publish it, share it under this same license.

What you can't do is sell it, on its own or inside a paid pack.

## Is your project paid?

Projects that are paid, have a subscription or show ads aren't included, but we can talk about it. Write to me at InlitX@proton.me, tell me what you're working on, and I may give you permission.

## About AI

I don't want the models, movements or pictures in this library to be used to train an AI that generates similar ones, or to make a copy of the library with it.

---

<sub>Models, movements and textures: [CC BY-NC-SA 4.0](LICENSE). Viewer: [GPL-3.0](viewer/LICENSE). Made with [Blender](https://www.blender.org). Body based on [Human Base Meshes](https://www.blender.org/download/demo-files/) by Blender Studio (CC0). Shorts based on [SHORT BEIGE](https://sketchfab.com/3d-models/short-beige-0c8df5efed3d4bcf93ab2ca341cd34cb) by NairoDraw ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Movement based on [MHR](https://github.com/facebookresearch/MHR) by Meta ([Apache 2.0](body/LICENSE-MHR)). Viewer made with [three.js](https://threejs.org) ([MIT](viewer/three/LICENSE)). All modified, except three.js. Each original keeps its own license.</sub>
