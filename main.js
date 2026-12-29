import * as THREE from "three";

const scene = new THREE.Scene()
const camera = new THREE.Camera()
const renderer = new THREE.WebGLRenderer()

renderer.setSize(window.innerWidth, window.innerHeight)
document.getElementById("scene-container").appendChild(renderer.domElement)