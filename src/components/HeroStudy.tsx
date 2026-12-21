/** Native disclosure: hover for a preview; focus or tap for accessible details. */
export default function HeroStudy() {
  return (
    <details
      className="hero__study"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') event.currentTarget.open = true
      }}
      onPointerLeave={(event) => {
        if (!event.currentTarget.contains(document.activeElement)) event.currentTarget.open = false
      }}
      onFocusCapture={(event) => {
        if ((event.target as Element).matches(':focus-visible')) event.currentTarget.open = true
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null) && !event.currentTarget.matches(':hover')) {
          event.currentTarget.open = false
        }
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        event.preventDefault()
        event.currentTarget.querySelector('summary')?.focus()
        event.currentTarget.open = false
      }}
    >
      <summary className="mono">
        ICP point cloud registration · schematic <span aria-hidden="true">ⓘ</span>
      </summary>
      <div className="hero__study-panel">
        <strong>Aligning two 3D point clouds</strong>
        <p>
          Two copies of an icosahedron point cloud start from a random rigid
          offset and converge into a shared frame, each step roughly halving
          the error, like a real ICP run. The gradient shows each point’s
          remaining alignment error; bright violet marks aligned points.
        </p>
        <p>
          This is a schematic of the ICP workflow in my Mesh Alignment Engine.
          Drag to rotate.
        </p>
        <a href="https://github.com/mpraneel/mesh-alignment-engine" target="_blank" rel="noreferrer">
          View Mesh Alignment Engine <span aria-hidden="true">↗</span>
        </a>
      </div>
    </details>
  )
}
