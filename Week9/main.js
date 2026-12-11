import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js'

const scene = new THREE.Scene()

const camera = new THREE.PerspectiveCamera(
    55,
    innerWidth / innerHeight,
    0.1,
    100
)
camera.position.set(7, 6, 11)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(innerWidth, innerHeight)
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
document.body.appendChild(renderer.domElement)

const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true

// Floor
const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshStandardMaterial({
        color: 0x453e3e,
        side: THREE.DoubleSide
    })
)
floor.rotation.x = -Math.PI / 2
floor.receiveShadow = true
scene.add(floor)

// Lights
const ambient = new THREE.AmbientLight(0xffffff, 0.5)
scene.add(ambient)

const directional = new THREE.DirectionalLight(0xffffff, 2)
directional.position.set(6, 9, 5)
directional.castShadow = true
directional.shadow.mapSize.set(1024, 1024)
directional.shadow.camera.left = -10
directional.shadow.camera.right = 10
directional.shadow.camera.top = 10
directional.shadow.camera.bottom = -10
directional.shadow.camera.near = 0.5
directional.shadow.camera.far = 40
directional.shadow.normalBias = 0.02
scene.add(directional)

const point = new THREE.PointLight(0xff0000, 30)
point.position.set(-4, 4, 4)
scene.add(point)

const pointMarker = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 16, 8),
    new THREE.MeshBasicMaterial({ color: point.color })
)
pointMarker.position.copy(point.position)
scene.add(pointMarker)

const spot = new THREE.SpotLight(0x0000ff, 100)
spot.position.set(-6, 8, -4)
spot.castShadow = true
spot.shadow.mapSize.set(1024, 1024)
spot.shadow.camera.near = 0.5
spot.shadow.camera.far = 40
spot.shadow.normalBias = 0.02
scene.add(spot, spot.target)

const spotHelper = new THREE.CameraHelper(spot.shadow.camera)
scene.add(spotHelper)

// Three different shapes
const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 48, 32),
    new THREE.MeshStandardMaterial({
        color: 0x1bd377,
        roughness: 0.4
    })
)
sphere.position.set(-3, 1.3, 0)
sphere.castShadow = true

const cube = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2, 2),
    new THREE.MeshStandardMaterial({
        color: 0xde61c9,
        roughness: 0.6
    })
)
cube.position.set(0, 1.3, 1)
cube.castShadow = true

const torus = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.8, 0.3, 120, 16),
    new THREE.MeshStandardMaterial({
        color: 0xd8db1e,
        roughness: 0.7
    })
)
torus.position.set(3, 1.5, 0)
torus.castShadow = true

scene.add(sphere, cube, torus)

// Compare flat shading, Lambert, and Phong materials
const geometry = new THREE.SphereGeometry(1, 24, 16)

const flatSphere = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({
        color: 0xd33333,
        flatShading: true
    })
)
flatSphere.position.set(-3, 1, 4)
flatSphere.castShadow = true

const lambertSphere = new THREE.Mesh(
    geometry,
    new THREE.MeshLambertMaterial({ color: 0xd33333 })
)
lambertSphere.position.set(0, 1, 4)
lambertSphere.castShadow = true

const phongSphere = new THREE.Mesh(
    geometry,
    new THREE.MeshPhongMaterial({
        color: 0xd33333,
        specular: 0xffffff,
        shininess: 60
    })
)
phongSphere.position.set(3, 1, 4)
phongSphere.castShadow = true

scene.add(flatSphere, lambertSphere, phongSphere)

// GUI controls for lights
const gui = new GUI()

const colors = {
    ambient: '#ffffff',
    directional: '#ffffff',
    point: '#ff0000',
    spot: '#0000ff'
}

const ambientFolder = gui.addFolder('Ambient light')
ambientFolder.add(ambient, 'visible').name('Enabled')
ambientFolder.add(ambient, 'intensity', 0, 3, 0.1)
ambientFolder.addColor(colors, 'ambient').name('Color').onChange(value => {
    ambient.color.set(value)
})

const directionalFolder = gui.addFolder('Directional light')
directionalFolder.add(directional, 'visible').name('Enabled')
directionalFolder.add(directional, 'intensity', 0, 5, 0.1)
directionalFolder.addColor(colors, 'directional').name('Color').onChange(value => {
    directional.color.set(value)
})
directionalFolder.add(directional.position, 'x', -10, 10, 0.1)
directionalFolder.add(directional.position, 'y', 1, 15, 0.1)
directionalFolder.add(directional.position, 'z', -10, 10, 0.1)

const pointFolder = gui.addFolder('Point light')
pointFolder.add(point, 'visible').name('Enabled').onChange(value => {
    pointMarker.visible = value
})
pointFolder.add(point, 'intensity', 0, 150, 1)
pointFolder.addColor(colors, 'point').name('Color').onChange(value => {
    point.color.set(value)
    pointMarker.material.color.set(value)
})
pointFolder.add(point.position, 'x', -10, 10, 0.1)
pointFolder.add(point.position, 'y', 1, 15, 0.1)
pointFolder.add(point.position, 'z', -10, 10, 0.1)

const spotFolder = gui.addFolder('Spotlight')
spotFolder.add(spot, 'visible').name('Enabled')
spotFolder.add(spot, 'intensity', 0, 300, 1)
spotFolder.addColor(colors, 'spot').name('Color').onChange(value => {
    spot.color.set(value)
})
spotFolder.add(spot.position, 'x', -10, 10, 0.1)
spotFolder.add(spot.position, 'y', 1, 15, 0.1)
spotFolder.add(spot.position, 'z', -10, 10, 0.1)
spotFolder.add(spot, 'angle', 0.1, Math.PI / 2, 0.01)
spotFolder.add(spot, 'penumbra', 0, 1, 0.01)
spotFolder.add(spotHelper, 'visible').name('Show shadow camera')

directionalFolder.close()
pointFolder.close()
spotFolder.close()

function animate() {
    requestAnimationFrame(animate)

    controls.update()
    pointMarker.position.copy(point.position)

    spot.shadow.updateMatrices(spot)
    spotHelper.update()

    renderer.render(scene, camera)
}

animate()

window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(innerWidth, innerHeight)
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
})