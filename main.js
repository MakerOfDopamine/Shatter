import * as THREE from "three";
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.001, 999)
const renderer = new THREE.WebGLRenderer()

renderer.setSize(window.innerWidth, window.innerHeight)
document.getElementById("scene-container").appendChild(renderer.domElement)

const box_shape = new THREE.BoxGeometry(1, 1, 1)
const ground_shape = new THREE.BoxGeometry(100, 0.1, 100)
const material1 = new THREE.MeshStandardMaterial({
    color: 0x00ff00
}) // javascript objects=/=python dicts

const material2 = new THREE.MeshStandardMaterial({
    color: 0x8f8f8f
})

const cube = new THREE.Mesh(box_shape, material1)
const ground = new THREE.Mesh(ground_shape, material2) 
const controls = new OrbitControls(camera, renderer.domElement)

scene.add(cube)
scene.add(ground)

camera.position.x = 0
camera.position.y = 0
camera.position.z = 9
ground.position.y = -0.55

const lights = new THREE.PointLight(0xffffff, 100.0)
lights.position.set(5, 5, 5)
scene.add(lights)

function render(t) {
    //cube.rotation.x = t / 1000
    renderer.render(scene, camera)
}
renderer.setAnimationLoop(render)

