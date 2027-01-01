let GLASS_hold_start = Date.now()
let GLASS_hit_size = 0.0001 // m^2, circular, centered on the hit point
const SCREEN_SCALE = window.innerHeight / window.innerWidth

const TEST_CANVAS = document.getElementById("example-canvas")
TEST_CANVAS.width = window.innerWidth
TEST_CANVAS.height = window.innerHeight
const ctx = TEST_CANVAS.getContext("2d")
// The glass is 1 meter horizontally and SCREEN_SCALE meters vertically

function _draw(x, y) {
    //ctx.fillStyle = "black";
    ctx.fillRect(Math.round(x * window.innerWidth), Math.round(y * window.innerWidth), 2, 2)
}

function impulse(t) {
    // Calculate impulse for hit time t seconds (tune this) in Newton-seconds
    return Math.sqrt(t + 0.0001)
}

function GLASS_hit_at(x, y, imp) {
    alert("i'm running")
    // Returns a set of cracks
    const TOOL_RADIUS = Math.sqrt(GLASS_hit_size / Math.PI)
    const PRESSURE = imp / GLASS_hit_size

    function _pressure_curve(dist) {
        return PRESSURE / (1 + (dist / TOOL_RADIUS) ** 2)
    }

    // Dots
    let _amt_dots_current = 0
    const VERTICES = []
    const RING_SCALING_CONST = 1.92
    const RINGS = Math.max(1, Math.floor(Math.log(PRESSURE + 1) / Math.log(RING_SCALING_CONST ** 2)))
    const DOTS_PER_RING = 50
    const SCALE = TOOL_RADIUS // could change this later but apparently this is correct
    const JITTER = 0.4

    for (let r = 0; r < RINGS; r++) {
        let DOTS_THIS_RING = Math.round(DOTS_PER_RING * (0.8 + Math.random() * 0.4))
        for (let pt = 0; pt < DOTS_THIS_RING; pt++) {
            VERTICES.push([
                SCALE * ((RING_SCALING_CONST ** (r + Math.random() * JITTER - (JITTER / 2))) * Math.cos(2 * Math.PI * pt / DOTS_THIS_RING + Math.random() * JITTER - (JITTER / 2)) + Math.random() * JITTER - (JITTER / 2)) + (x / window.innerWidth),
                SCALE * ((RING_SCALING_CONST ** (r + Math.random() * JITTER - (JITTER / 2))) * Math.sin(2 * Math.PI * pt / DOTS_THIS_RING + Math.random() * JITTER - (JITTER / 2)) + Math.random() * JITTER - (JITTER / 2)) + (y / window.innerWidth)
            ])

            _draw(VERTICES[VERTICES.length - 1][0], VERTICES[VERTICES.length - 1][1])
        }
    }

    alert("Finished drawing")
}

document.addEventListener("pointerdown", (e) => {
    GLASS_hold_start = Date.now()
})

document.addEventListener("pointerup", (e) => {
    GLASS_hit_at(e.x, e.y, impulse((Date.now() - GLASS_hold_start) / 1000))
})

const scaleCheck = setInterval(() => {
    if (window.innerHeight / window.innerWidth != SCREEN_SCALE) {
        document.getElementById("no-scale-change").style.display = "inline-block"
        document.body.style.overflow = "hidden"
    }
}, 100)
