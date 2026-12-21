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
        Stanford bunny · ICP registration <span aria-hidden="true">ⓘ</span>
      </summary>
      <div className="hero__study-panel">
        <strong>Aligning two 3D surface meshes</strong>
        <p>
          Two copies of the Stanford bunny converge into a shared frame.
          The gradient shows each point’s remaining alignment error;
          bright violet marks aligned points.
        </p>
        <p>
          This illustrates the ICP workflow in my Mesh Alignment Engine,
          which is tested on the Stanford bunny.
        </p>
        <a href="https://github.com/mpraneel/mesh-alignment-engine" target="_blank" rel="noreferrer">
          View Mesh Alignment Engine <span aria-hidden="true">↗</span>
        </a>
        <p className="hero__study-credit">
          Mesh: <a href="https://graphics.stanford.edu/data/3Dscanrep/" target="_blank" rel="noreferrer">Stanford Computer Graphics Laboratory</a>
        </p>
      </div>
    </details>
  )
}
