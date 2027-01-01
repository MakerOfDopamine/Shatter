import * as THREE from "three";
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.001, 999)
const renderer = new THREE.WebGLRenderer()

renderer.setSize(window.innerWidth, window.innerHeight)
//document.getElementById("scene-container").appendChild(renderer.domElement)

const box_shape = new THREE.BoxGeometry(1, window.innerHeight / window.innerWidth, 0.01)
const ground_shape = new THREE.BoxGeometry(100, 10, 100)
const material1 = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transmission: 1.0,
    metalness: 0.0,
    ior: 1.5,
    thickness: 0.01,
    roughness: 0.1
}) // javascript objects=/=python dicts

const material2 = new THREE.MeshStandardMaterial({
    color: 0x8f8f8f
})

const cube = new THREE.Mesh(box_shape, material1)
const ground = new THREE.Mesh(ground_shape, material2) 
const controls = new OrbitControls(camera, renderer.domElement)

cube.position.set(0, 0, 0.495)

scene.add(cube)
scene.add(ground)

camera.position.set(0, 0, 1)
ground.position.y = -5.5

const light_sun = new THREE.DirectionalLight(0xffffff, 1.0)
const light_ambient = new THREE.AmbientLight(0xffffff, 1.0)
light_sun.position.set(5, 5, 5)
scene.add(light_sun)
scene.add(light_ambient)

function render(t) {
    //cube.rotation.x = t / 1000
    renderer.render(scene, camera)
}
renderer.setAnimationLoop(render)
