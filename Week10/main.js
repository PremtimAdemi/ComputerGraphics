import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js'

THREE.ColorManagement.enabled = true

const scene = new THREE.Scene()

const camera = new THREE.PerspectiveCamera(
    55,
    (innerWidth / 2) / innerHeight,
    0.1,
    100
)
camera.position.set(7, 6, 10)

// Left view: sRGB
const srgbRenderer = new THREE.WebGLRenderer({ antialias: true })
srgbRenderer.setSize(innerWidth / 2, innerHeight)
srgbRenderer.outputColorSpace = THREE.SRGBColorSpace
document.body.appendChild(srgbRenderer.domElement)

// Right view: linear sRGB
const linearRenderer = new THREE.WebGLRenderer({ antialias: true })
linearRenderer.setSize(innerWidth / 2, innerHeight)
linearRenderer.outputColorSpace = THREE.LinearSRGBColorSpace
document.body.appendChild(linearRenderer.domElement)

const renderers = [srgbRenderer, linearRenderer]
const controls = new OrbitControls(camera, srgbRenderer.domElement)

// Ground
const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0x453e3e,
    side: THREE.DoubleSide
})

const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    groundMaterial
)
ground.rotation.x = -Math.PI / 2
scene.add(ground)

// Objects
const sphereMaterial = new THREE.MeshStandardMaterial({
    color: 0xbb4d4d,
    roughness: 0.35
})

const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 48, 32),
    sphereMaterial
)
sphere.position.set(-3, 1.3, 0)

const cubeMaterial = new THREE.MeshStandardMaterial({
    color: 0x60382f,
    roughness: 0.5
})

const cube = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2, 2),
    cubeMaterial
)
cube.position.set(0, 1.3, 1)

const torusMaterial = new THREE.MeshStandardMaterial({
    color: 0xe9e14b,
    roughness: 0.4
})

const torus = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.8, 0.3, 120, 16),
    torusMaterial
)
torus.position.set(3, 1.5, 0)

scene.add(sphere, cube, torus)

// TODO 1: two identical lights with overlapping illumination
const light1 = new THREE.PointLight(0xffffff, 10)
light1.position.set(-2, 4, 2)

const light2 = new THREE.PointLight(0xffffff, 10)
light2.position.set(2, 4, 2)

scene.add(light1, light2)

const settings = {
    colorManagement: true,
    secondLight: true,
    toneMapping: 'None',
    exposure: 1,
    h: 0,
    s: (187 - 77) / 187,
    v: 187 / 255
}

// TODO 3: convert HSV to RGB
// Hue uses degrees. Saturation and value range from 0 to 1.
function hsvToRGB(h, s, v) {
    const hue = ((h % 360) + 360) % 360
    const c = v * s
    const hp = hue / 60
    const x = c * (1 - Math.abs((hp % 2) - 1))

    let r = 0
    let g = 0
    let b = 0

    if (hp < 1) {
        r = c
        g = x
    } else if (hp < 2) {
        r = x
        g = c
    } else if (hp < 3) {
        g = c
        b = x
    } else if (hp < 4) {
        g = x
        b = c
    } else if (hp < 5) {
        r = x
        b = c
    } else {
        r = c
        b = x
    }

    const m = v - c

    return {
        r: r + m,
        g: g + m,
        b: b + m
    }
}

function updateSphereColor() {
    const rgb = hsvToRGB(settings.h, settings.s, settings.v)

    sphereMaterial.color.setRGB(
        rgb.r,
        rgb.g,
        rgb.b,
        THREE.SRGBColorSpace
    )
}

// Reassign colors after changing color management
function updateColors() {
    groundMaterial.color.setHex(0x453e3e)
    cubeMaterial.color.setHex(0x60382f)
    torusMaterial.color.setHex(0xe9e14b)
    updateSphereColor()
}

// TODO 2: tone mapping and exposure
const toneMappingMethods = {
    None: THREE.NoToneMapping,
    Reinhard: THREE.ReinhardToneMapping,
    'ACES Filmic': THREE.ACESFilmicToneMapping
}

function updateToneMapping() {
    for (const renderer of renderers) {
        renderer.toneMapping = toneMappingMethods[settings.toneMapping]
        renderer.toneMappingExposure = settings.exposure
    }
}

// GUI
const gui = new GUI()

const lightFolder = gui.addFolder('Lighting and color')

lightFolder.add(settings, 'colorManagement')
    .name('Color management')
    .onChange(value => {
        THREE.ColorManagement.enabled = value
        updateColors()
    })

lightFolder.add(settings, 'secondLight')
    .name('Second light')
    .onChange(value => {
        light2.visible = value
    })

lightFolder.add(light1, 'intensity', 0, 500, 1)
    .name('Light 1 intensity')

lightFolder.add(light2, 'intensity', 0, 500, 1)
    .name('Light 2 intensity')

const toneFolder = gui.addFolder('HDR and tone mapping')

toneFolder.add(settings, 'toneMapping', Object.keys(toneMappingMethods))
    .name('Tone mapping')
    .onChange(updateToneMapping)

toneFolder.add(settings, 'exposure', 0.1, 5, 0.1)
    .name('Exposure')
    .onChange(updateToneMapping)

const hsvFolder = gui.addFolder('Sphere HSV color')

hsvFolder.add(settings, 'h', 0, 360, 1)
    .name('H - Hue')
    .onChange(updateSphereColor)

hsvFolder.add(settings, 's', 0, 1, 0.01)
    .name('S - Saturation')
    .onChange(updateSphereColor)

hsvFolder.add(settings, 'v', 0, 1, 0.01)
    .name('V - Value')
    .onChange(updateSphereColor)

updateColors()
updateToneMapping()

function animate() {
    requestAnimationFrame(animate)
    controls.update()

    srgbRenderer.render(scene, camera)
    linearRenderer.render(scene, camera)
}

animate()

window.addEventListener('resize', () => {
    const width = innerWidth / 2

    camera.aspect = width / innerHeight
    camera.updateProjectionMatrix()

    for (const renderer of renderers) {
        renderer.setSize(width, innerHeight)
    }
})