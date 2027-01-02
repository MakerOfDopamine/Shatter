let GLASS_hold_start = Date.now()
let GLASS_hit_size = 0.0001 // m^2, circular, centered on the hit point
let GLASS_held_down = false
const SCREEN_SCALE = window.innerHeight / window.innerWidth

const TEST_CANVAS = document.getElementById("example-canvas")
TEST_CANVAS.width = window.innerWidth
TEST_CANVAS.height = window.innerHeight
const ctx = TEST_CANVAS.getContext("2d")
// The glass is 1 meter horizontally and SCREEN_SCALE meters vertically

function _draw(x, y) {
    ctx.fillRect(Math.round(x * window.innerWidth), Math.round(y * window.innerWidth), 2, 2)
}

function _line(x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(Math.round(x1 * window.innerWidth), Math.round(y1 * window.innerWidth))
    ctx.lineTo(Math.round(x2 * window.innerWidth), Math.round(y2 * window.innerWidth))
    ctx.stroke()
}

function impulse(t) {
    // Calculate impulse for hit time t seconds (tune this) in Newton-seconds
    return Math.min(0.1 * t * t, 1)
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
    const VERTICES = []
    const RING_SCALING_CONST = 1.92
    const RINGS = Math.max(1, Math.floor(Math.log(PRESSURE + 1) / Math.log(RING_SCALING_CONST ** 2)))
    const DOTS_PER_RING = 40
    const SCALE = TOOL_RADIUS // could change this later but apparently this is correct
    const JITTER = 0.4

    const SPOKE_SPACING = []
    for (let pt = 0; pt < DOTS_PER_RING; pt++) {
        SPOKE_SPACING.push(2 * Math.PI * pt / DOTS_PER_RING + Math.random() * (JITTER / 20) - (JITTER / 40))
    }

    for (let r = 0; r < RINGS; r++) {
        for (let pt = 0; pt < DOTS_PER_RING; pt++) {
            VERTICES.push([
                SCALE * ((RING_SCALING_CONST ** (r + Math.random() * JITTER - (JITTER / 2))) * Math.cos(SPOKE_SPACING[pt]) + Math.random() * JITTER - (JITTER / 2)) + (x / window.innerWidth),
                SCALE * ((RING_SCALING_CONST ** (r + Math.random() * JITTER - (JITTER / 2))) * Math.sin(SPOKE_SPACING[pt]) + Math.random() * JITTER - (JITTER / 2)) + (y / window.innerWidth)
            ])

            //_draw(VERTICES[VERTICES.length - 1][0], VERTICES[VERTICES.length - 1][1])
        }
    }

    const REACH = 2 * SCALE * RING_SCALING_CONST ** RINGS
    // Arcane bullshittery to make the cracks not too big
    ctx.save()
    ctx.beginPath()
    ctx.arc(x, y, Math.round(REACH * window.innerWidth), 0, 2 * Math.PI)
    ctx.clip()

    // make the cracks realistic (sort of)
    const grad = ctx.createRadialGradient(x, y, 0, x, y, Math.round(REACH * window.innerWidth))
    grad.addColorStop(0, "#000000ff")
    grad.addColorStop(0.25, "#000000bf")
    grad.addColorStop(1, "#00000000")
    ctx.strokeStyle = grad

    // Draw voronoi cells
    let POLYGONS = []
    for (let p = 0; p < VERTICES.length; p++) {
        let polygon_this_point = [
            [0, 0],
            [1, 0],
            [1, SCREEN_SCALE],
            [0, SCREEN_SCALE]
        ]

        let P = VERTICES[p]
        console.log(p, polygon_this_point.length, JSON.stringify(polygon_this_point))
        for (let q = 0; q < VERTICES.length; q++) {
            if (q != p) {
                let Q = VERTICES[q]
                let M = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2]
                
                let ds = []
                let new_poly = []
                for (let V of polygon_this_point) {
                    let diff0 = [V[0] - M[0], V[1] - M[1]]
                    let diff1 = [Q[0] - P[0], Q[1] - P[1]]

                    ds.push(diff0[0] * diff1[0] + diff0[1] * diff1[1])
                }

                for (let d = 0; d < (polygon_this_point.length); d++) {
                    let da = ds[d]
                    let db = ds[(d+1)%(polygon_this_point.length)]
                    let AP = da <= 0
                    let BP = db <= 0

                    // wtf is a crossing point
                    let CROSS = [
                        polygon_this_point[d][0] + (polygon_this_point[(d+1)%(polygon_this_point.length)][0] - polygon_this_point[d][0]) * da / (da - db),
                        polygon_this_point[d][1] + (polygon_this_point[(d+1)%(polygon_this_point.length)][1] - polygon_this_point[d][1]) * da / (da - db),
                    ]
                    if (AP) {
                        new_poly.push(polygon_this_point[d])
                        if (!BP) {
                            new_poly.push(CROSS)
                        }
                    } else {
                        if (BP) {
                            new_poly.push(CROSS)
                        }
                    }
                }

                polygon_this_point = new_poly
            }
        }

        POLYGONS.push([...polygon_this_point])
    }

    // delete this later
    for (let poly of POLYGONS) {
        console.log("poly", poly)
        for (let d = 0; d < poly.length; d++) {
            _line(poly[d][0], poly[d][1], poly[(d+1)%(poly.length)][0], poly[(d+1)%(poly.length)][1])
        }
    }

    ctx.restore()
    alert("Finished drawing")
}

document.addEventListener("pointerdown", (e) => {
    GLASS_hold_start = Date.now()
    GLASS_held_down = true
})

document.addEventListener("pointerup", (e) => {
    GLASS_held_down = false
    GLASS_hit_at(e.x, e.y, impulse((Date.now() - GLASS_hold_start) / 1000))
})

const scaleCheck = setInterval(() => {
    if (window.innerHeight / window.innerWidth != SCREEN_SCALE) {
        document.getElementById("no-scale-change").style.display = "inline-block"
        document.body.style.overflow = "hidden"
    }
}, 100)

const impulse_spinner = setInterval(() => {
    if (GLASS_held_down) {
        document.getElementById("impulse-bar").style.display = "inline"
        document.getElementById("impulse-bar-inner").style.width = `${Math.round(impulse((Date.now() - GLASS_hold_start) / 1000) * 100)}%`
    } else {
        document.getElementById("impulse-bar").style.display = "none"
    }
}, 50)