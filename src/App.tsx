import { useEffect, useRef, useState } from 'react'
import './App.css'

type Point = { x: number; y: number }
type MarkKind = 'defender' | 'attacker' | 'ball'
type ManualMark = { id: number; kind: MarkKind; point: Point }
type Axis = { id: 'vertical' | 'sideline' | 'goalLine'; label: string; color: string; end: Point; oppositeEnd?: Point }
type DragTarget = { kind: 'origin' } | { kind: 'axis'; axisId: Axis['id']; endpoint: 'end' | 'oppositeEnd' }

const initialOrigin: Point = { x: 500, y: 520 }
const initialAxes: Axis[] = [
  { id: 'vertical', label: 'Eixo vertical', color: '#38d99a', end: { x: 500, y: 150 } },
  { id: 'sideline', label: 'Eixo da linha lateral', color: '#55a8ff', end: { x: 820, y: 790 }, oppositeEnd: { x: 205, y: 245 } },
  { id: 'goalLine', label: 'Eixo da linha de fundo', color: '#f4bd55', end: { x: 130, y: 450 } },
]

const VIEWBOX_SIZE = 1000

function getPointPercentage(point: Point) {
  return {
    x: (point.x / VIEWBOX_SIZE) * 100,
    y: (point.y / VIEWBOX_SIZE) * 100,
  }
}

function getVectorMetrics(from: Point, to: Point) {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = Math.hypot(dx, dy)
  const angle = (Math.atan2(-dy, dx) * 180) / Math.PI

  return { dx, dy, length, angle }
}

function formatCoordinate(value: number) {
  return `${value.toFixed(1)}%`
}

function formatAngle(value: number) {
  return `${value.toFixed(1)}°`
}

// Retorna os dois pontos em que uma reta infinita cruza os limites da imagem.
function getLineAcrossImage(point: Point, direction: Point) {
  const candidates: Point[] = []
  const epsilon = 1e-6

  if (Math.abs(direction.x) > epsilon) {
    for (const x of [0, VIEWBOX_SIZE]) {
      const t = (x - point.x) / direction.x
      const y = point.y + t * direction.y
      if (y >= 0 && y <= VIEWBOX_SIZE) candidates.push({ x, y })
    }
  }

  if (Math.abs(direction.y) > epsilon) {
    for (const y of [0, VIEWBOX_SIZE]) {
      const t = (y - point.y) / direction.y
      const x = point.x + t * direction.x
      if (x >= 0 && x <= VIEWBOX_SIZE) candidates.push({ x, y })
    }
  }

  const unique = candidates.filter((candidate, index) =>
    candidates.findIndex(other =>
      Math.hypot(other.x - candidate.x, other.y - candidate.y) < 0.01
    ) === index
  )

  if (unique.length < 2) return null
  let bestPair: [Point, Point] = [unique[0], unique[1]]
  let bestDistance = 0
  for (let i = 0; i < unique.length; i += 1) {
    for (let j = i + 1; j < unique.length; j += 1) {
      const distance = Math.hypot(unique[i].x - unique[j].x, unique[i].y - unique[j].y)
      if (distance > bestDistance) {
        bestDistance = distance
        bestPair = [unique[i], unique[j]]
      }
    }
  }
  return { start: bestPair[0], end: bestPair[1] }
}


function App() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null)
  const [imageReady, setImageReady] = useState(false)
  const [calibrationMode, setCalibrationMode] = useState(false)
  const [origin, setOrigin] = useState<Point>(initialOrigin)
  const [axes, setAxes] = useState<Axis[]>(initialAxes)
  const [activeDrag, setActiveDrag] = useState<DragTarget | null>(null)
  const [markingMode, setMarkingMode] = useState(false)
  const [activeMarkKind, setActiveMarkKind] = useState<MarkKind>('defender')
  const [manualMarks, setManualMarks] = useState<ManualMark[]>([])
  const [analysisReady, setAnalysisReady] = useState(false)
  const [analysisMessage, setAnalysisMessage] = useState('Marque os jogadores e a bola para iniciar a análise.')
  const imageRef = useRef<HTMLImageElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  const verticalAxis = axes.find(axis => axis.id === 'vertical')
  const sidelineAxis = axes.find(axis => axis.id === 'sideline')
  const goalLineAxis = axes.find(axis => axis.id === 'goalLine')
  const originPercentage = getPointPercentage(origin)
  const verticalMetrics = verticalAxis ? getVectorMetrics(origin, verticalAxis.end) : null
  const goalLineMetrics = goalLineAxis ? getVectorMetrics(origin, goalLineAxis.end) : null
  const sidelineMetrics = sidelineAxis?.oppositeEnd
    ? getVectorMetrics(sidelineAxis.oppositeEnd, sidelineAxis.end)
    : null

  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  useEffect(() => {
    if (!activeDrag) return

    function finishDrag() {
      setActiveDrag(null)
    }

    window.addEventListener('pointerup', finishDrag)
    window.addEventListener('pointercancel', finishDrag)
    return () => {
      window.removeEventListener('pointerup', finishDrag)
      window.removeEventListener('pointercancel', finishDrag)
    }
  }, [activeDrag])

  function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0]
    if (!selected) return

    if (!selected.type.startsWith('image/') && !selected.type.startsWith('video/')) {
      alert('Selecione uma imagem ou um vídeo válido.')
      event.target.value = ''
      return
    }

    setFile(selected)
    setMediaType(selected.type.startsWith('image/') ? 'image' : 'video')
    setImageReady(false)
    setCalibrationMode(false)
    setMarkingMode(false)
    setManualMarks([]); setAnalysisReady(false)
    setOrigin(initialOrigin); setAxes(initialAxes)
  }

  function clearFile() {
    setFile(null)
    setPreview('')
    setMediaType(null)
    setImageReady(false)
    setCalibrationMode(false)
    setMarkingMode(false)
    setManualMarks([]); setAnalysisReady(false)
    setOrigin(initialOrigin); setAxes(initialAxes)
    if (inputRef.current) inputRef.current.value = ''
  }

  function updatePoint(event: React.PointerEvent<SVGSVGElement>) {
    if (!activeDrag || !svgRef.current) return
    const rect = svgRef.current.getBoundingClientRect()
    const x = Math.max(0, Math.min(VIEWBOX_SIZE, ((event.clientX - rect.left) / rect.width) * VIEWBOX_SIZE))
    const y = Math.max(0, Math.min(VIEWBOX_SIZE, ((event.clientY - rect.top) / rect.height) * VIEWBOX_SIZE))

    if (activeDrag.kind === 'origin') {
      const deltaX = x - origin.x
      const deltaY = y - origin.y
      setOrigin({ x, y })
      setAxes(current => current.map(axis => ({
        ...axis,
        end: {
          x: Math.max(0, Math.min(VIEWBOX_SIZE, axis.end.x + deltaX)),
          y: Math.max(0, Math.min(VIEWBOX_SIZE, axis.end.y + deltaY)),
        },
        ...(axis.oppositeEnd ? {
          oppositeEnd: {
            x: Math.max(0, Math.min(VIEWBOX_SIZE, axis.oppositeEnd.x + deltaX)),
            y: Math.max(0, Math.min(VIEWBOX_SIZE, axis.oppositeEnd.y + deltaY)),
          },
        } : {}),
      })))
      return
    }

    setAxes(current => current.map(axis =>
      axis.id === activeDrag.axisId
        ? { ...axis, [activeDrag.endpoint]: { x, y } }
        : axis
    ))
  }

  function addManualMark(event: React.MouseEvent<SVGSVGElement>) {
    if (!markingMode || !svgRef.current || (event.target as Element).tagName.toLowerCase() === 'circle') return
    const rect = svgRef.current.getBoundingClientRect()
    const point = {
      x: Math.max(0, Math.min(VIEWBOX_SIZE, ((event.clientX - rect.left) / rect.width) * VIEWBOX_SIZE)),
      y: Math.max(0, Math.min(VIEWBOX_SIZE, ((event.clientY - rect.top) / rect.height) * VIEWBOX_SIZE)),
    }
    setManualMarks(current => [...current, { id: Date.now() + current.length, kind: activeMarkKind, point }])
    setAnalysisReady(false)
    setAnalysisMessage('Marcação adicionada. Continue identificando os jogadores e a bola.')
  }

  function undoLastMark() {
    setManualMarks(current => current.slice(0, -1))
    setAnalysisReady(false)
  }

  // A linha de impedimento é paralela à direção lateral (eixo azul).
  // A profundidade é medida pela normal a esse eixo, orientada para a linha de fundo.
  const lateralStart = sidelineAxis?.oppositeEnd
  const lateralEnd = sidelineAxis?.end
  const lateralVector = lateralStart && lateralEnd
    ? { x: lateralEnd.x - lateralStart.x, y: lateralEnd.y - lateralStart.y }
    : { x: 0, y: 0 }
  const lateralLength = Math.hypot(lateralVector.x, lateralVector.y)
  const goalVector = goalLineAxis
    ? { x: goalLineAxis.end.x - origin.x, y: goalLineAxis.end.y - origin.y }
    : { x: -1, y: 0 }

  let depthNormal = lateralLength > 0
    ? { x: -lateralVector.y / lateralLength, y: lateralVector.x / lateralLength }
    : { x: 1, y: 0 }

  // Garante que o sentido positivo represente avanço em direção à linha de fundo.
  if (depthNormal.x * goalVector.x + depthNormal.y * goalVector.y < 0) {
    depthNormal = { x: -depthNormal.x, y: -depthNormal.y }
  }

  const getDepth = (point: Point) => point.x * depthNormal.x + point.y * depthNormal.y
  const defenderMarks = manualMarks
    .filter(mark => mark.kind === 'defender')
    .map(mark => ({ ...mark, depth: getDepth(mark.point) }))
    .sort((a, b) => b.depth - a.depth)
  const attackerMarks = manualMarks.filter(mark => mark.kind === 'attacker')
  const ballMark = manualMarks.find(mark => mark.kind === 'ball')

  // O segundo defensor mais próximo da linha de fundo é a referência.
  const secondLastDefender = defenderMarks.length >= 2 ? defenderMarks[1] : null
  const ballIsCloserToGoal = !!(ballMark && secondLastDefender &&
    getDepth(ballMark.point) > secondLastDefender.depth)
  const referenceMark = ballIsCloserToGoal ? ballMark : secondLastDefender

  // Prolonga a linha paralela ao eixo lateral por toda a imagem.
  const offsideLine = referenceMark && lateralLength > 0
    ? getLineAcrossImage(referenceMark.point, lateralVector)
    : null

  const referenceDepth = referenceMark ? getDepth(referenceMark.point) : null
  // Pequena tolerância para evitar classificar diferenças mínimas de clique como vantagem.
  const POSITION_TOLERANCE = 1.5
  const attackerComparisons = referenceDepth === null ? [] : attackerMarks.map((mark, index) => {
    const signedDistance = getDepth(mark.point) - referenceDepth
    const offsidePosition = signedDistance > POSITION_TOLERANCE
    return {
      ...mark,
      number: index + 1,
      offsidePosition,
      signedDistance,
    }
  })
  const hasOffsidePosition = attackerComparisons.some(item => item.offsidePosition)
  const overallPositionLabel = attackerComparisons.length === 0
    ? 'Sem atacantes para avaliar'
    : hasOffsidePosition
      ? 'Há atacante em posição de impedimento'
      : 'Nenhum atacante em posição de impedimento'

  function runManualAnalysis() {
    if (defenderMarks.length < 2) {
      setAnalysisMessage('Marque pelo menos dois adversários. Inclua o goleiro se ele for um dos dois adversários mais próximos da própria linha de fundo.')
      return
    }
    if (!ballMark) {
      setAnalysisMessage('Marque a bola no instante do passe.')
      return
    }
    if (attackerMarks.length === 0) {
      setAnalysisMessage('Marque pelo menos um atacante para comparar sua posição.')
      return
    }
    setAnalysisReady(true)
    setMarkingMode(false)
    setAnalysisMessage('Cálculo concluído. Revise as marcações e a projeção antes de interpretar o lance.')
  }

  function resetCalibration() {
    setOrigin(initialOrigin)
    setAxes(initialAxes)
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">OC</div>
          <div><strong>OffsideCheck</strong><span>FOOTBALL ANALYSIS</span></div>
        </div>

        <div className="menu-label">WORKSPACE</div>
        <nav className="navigation">
          <button className="nav-item active"><span>▦</span> Nova análise</button>
          <button className="nav-item" disabled><span>◷</span> Histórico</button>
          <button className="nav-item" disabled><span>⚙</span> Configurações</button>
        </nav>

        <div className="sidebar-bottom">
          <div className="status-dot" />
          <span>Ambiente de demonstração</span>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div><span className="breadcrumb">Workspace /</span><strong> Nova análise</strong></div>
          <div className="version">VERSÃO 0.7.4</div>
        </header>

        <section className="content">
          <div className="page-heading">
            <div>
              <span className="eyebrow">ANÁLISE DE ARBITRAGEM</span>
              <h1>Análise de impedimento</h1>
              <p>Carregue uma imagem do lance para iniciar a análise.</p>
            </div>
            <div className="law-tag">IFAB · REGRA 11</div>
          </div>

          <div className="workspace">
            <section className="analysis-panel">
              <div className="panel-header">
                <div>
                  <h2>{calibrationMode ? 'Calibração da perspectiva' : markingMode ? 'Marcação dos jogadores e da bola' : 'Visualização da jogada'}</h2>
                  <span>{calibrationMode ? 'Ajuste os eixos de referência visual' : markingMode ? 'Clique nos pontos relevantes dos jogadores e na bola' : 'Imagem ou vídeo da partida'}</span>
                </div>
                {file && <button className="clear-button" onClick={clearFile}>Remover arquivo</button>}
              </div>

              <div className={`media-area ${file ? 'has-file' : ''} ${(calibrationMode || markingMode || analysisReady) ? 'calibration-active' : ''}`}>
                {preview && mediaType === 'image' && (
                  <div className="calibration-stage">
                    <img
                      ref={imageRef}
                      src={preview}
                      alt="Imagem da jogada selecionada"
                      onLoad={() => { setImageReady(true); setManualMarks([]); setAnalysisReady(false); setAnalysisMessage('Imagem pronta. Marque os jogadores e a bola.'); }}
                    />
                    {(calibrationMode || markingMode || analysisReady) && imageReady && (
                      <svg
                        ref={svgRef}
                        className="calibration-overlay"
                        viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
                        preserveAspectRatio="none"
                        onPointerMove={updatePoint}
                        onClick={addManualMark}
                        style={{ cursor: markingMode ? 'crosshair' : 'default' }}
                      >
{axes.map(axis => {
                          const endpoints = [
                            { key: 'end' as const, point: axis.end },
                            ...(axis.oppositeEnd ? [{ key: 'oppositeEnd' as const, point: axis.oppositeEnd }] : []),
                          ]
                          return (
                            <g key={axis.id}>
                              {endpoints.map(({ key, point }) => (
                                <g key={key}>
                                  <line
                                    x1={origin.x} y1={origin.y}
                                    x2={point.x} y2={point.y}
                                    stroke={axis.color}
                                    strokeWidth="5"
                                    vectorEffect="non-scaling-stroke"
                                    strokeLinecap="round"
                                  />
                                  <circle
                                    cx={point.x} cy={point.y} r="11"
                                    fill={axis.color} stroke="#fff" strokeWidth="3"
                                    vectorEffect="non-scaling-stroke"
                                    className="calibration-handle axis-handle"
                                    onPointerDown={event => {
                                      event.preventDefault()
                                      event.stopPropagation()
                                      setActiveDrag({ kind: 'axis', axisId: axis.id, endpoint: key })
                                    }}
                                  />
                                </g>
                              ))}
                            </g>
                          )
                        })}
                        <circle
                          cx={origin.x} cy={origin.y} r="5"
                          fill="#ffd43b" stroke="#fff" strokeWidth="4"
                          vectorEffect="non-scaling-stroke"
                          className="calibration-handle origin-handle"
                          onPointerDown={event => {
                            event.preventDefault()
                            event.stopPropagation()
                            setActiveDrag({ kind: 'origin' })
                          }}
                        />
                        <circle cx={origin.x} cy={origin.y} r="3" fill="#342700" pointerEvents="none" />
                        {offsideLine && analysisReady && (
                          <g pointerEvents="none">
                            <line x1={offsideLine.start.x} y1={offsideLine.start.y}
                              x2={offsideLine.end.x} y2={offsideLine.end.y}
                              stroke="#07111f" strokeWidth="9" opacity=".8"
                              vectorEffect="non-scaling-stroke" />
                            <line x1={offsideLine.start.x} y1={offsideLine.start.y}
                              x2={offsideLine.end.x} y2={offsideLine.end.y}
                              stroke="#ff496c" strokeWidth="4" strokeDasharray="12 5"
                              vectorEffect="non-scaling-stroke" />
                          </g>
                        )}
                        {manualMarks.map((mark, index) => (
                          <g key={mark.id} pointerEvents="none">
                            <circle cx={mark.point.x} cy={mark.point.y} r={mark.kind === 'ball' ? 8 : 10}
                              fill={mark.kind === 'defender' ? '#55a8ff' : mark.kind === 'attacker' ? '#ff8a4c' : '#f4bd55'}
                              stroke="#fff" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
                            <text x={mark.point.x + 12} y={mark.point.y - 10} fill="#fff" fontSize="18"
                              stroke="#0b1120" strokeWidth="3" paintOrder="stroke">{mark.kind === 'ball' ? 'B' : `${mark.kind === 'defender' ? 'D' : 'A'}${index + 1}`}</text>
                          </g>
                        ))}
                      </svg>
                    )}
                  </div>
                )}

                {preview && mediaType === 'video' && <video src={preview} controls playsInline />}
                {!file && (
                  <div className="upload-content">
                    <div className="upload-icon">↑</div>
                    <h3>Carregue uma jogada</h3>
                    <p>Selecione uma imagem ou vídeo para começar sua análise.</p>
                    <button className="primary-button" onClick={() => inputRef.current?.click()}>
                      Selecionar arquivo
                    </button>
                    <span className="file-info">PNG, JPG, JPEG, MP4 ou WEBM</span>
                  </div>
                )}
              </div>

              <input
                ref={inputRef}
                type="file"
                accept="image/*,video/mp4,video/webm"
                onChange={handleFile}
                hidden
              />

              <div className="media-footer">
                <span>{file ? file.name : 'Nenhum arquivo selecionado'}</span>
                <span>{file ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : 'Aguardando arquivo'}</span>
              </div>

              {(calibrationMode || markingMode || manualMarks.length > 0) && mediaType === 'image' && (
                <div className="calibration-footer">
                  <div className="calibration-legend">
                    <span><i style={{ backgroundColor: '#ffd43b' }} />Penúltimo defensor</span>
                    {axes.map(axis => (
                      <span key={axis.id}><i style={{ backgroundColor: axis.color }} />{axis.label}</span>
                    ))}
                  </div>
                  <button className="secondary-button" onClick={resetCalibration}>Redefinir linhas</button>
                </div>
              )}

              <section className="below-image-guidance">
                <div className="below-image-heading">
                  <div>
                    <span className="section-label">GUIA RÁPIDO</span>
                    <h3>Como utilizar o OffsideCheck</h3>
                  </div>
                  <span className="guide-status">{file ? 'ARQUIVO CARREGADO' : 'AGUARDANDO IMAGEM'}</span>
                </div>
                <ol className="usage-steps">
                  <li><span>01</span><div><strong>Carregue a imagem</strong><p>Selecione uma imagem do instante do passe.</p></div></li>
                  <li><span>02</span><div><strong>Ajuste as referências</strong><p>Abra a calibração e alinhe os eixos com as direções do campo.</p></div></li>
                  <li><span>03</span><div><strong>Marque os jogadores e a bola</strong><p>Adicione pelo menos dois adversários, um ou mais atacantes e a bola no instante do passe.</p></div></li>
                  <li><span>04</span><div><strong>Calcule a linha</strong><p>Clique em “Calcular linha de impedimento” no painel Ferramentas e confira o resultado abaixo.</p></div></li>
                </ol>
              </section>

              <section className="below-image-result">
                <div className="below-image-heading">
                  <div>
                    <span className="section-label">RESULTADO DA ANÁLISE</span>
                    <h3>Veredito de posição</h3>
                  </div>
                  <span className={`result-status ${analysisReady && referenceMark ? (hasOffsidePosition ? 'result-status-offside' : 'result-status-onside') : 'result-status-pending'}`}>
                    {analysisReady && referenceMark ? 'ANÁLISE CONCLUÍDA' : 'AGUARDANDO ANÁLISE'}
                  </span>
                </div>
                {analysisReady && referenceMark ? (
                  <div className="manual-result below-image-manual-result">
                    <p>Referência utilizada: {referenceMark.kind === 'ball' ? 'bola' : 'penúltimo adversário'}.</p>
                    <div className={`position-summary ${hasOffsidePosition ? 'position-summary-offside' : 'position-summary-onside'}`}>
                      <span>RESULTADO GERAL</span>
                      <strong>{hasOffsidePosition ? 'IMPEDIDO' : 'NÃO IMPEDIDO'}</strong>
                    </div>
                    {attackerComparisons.map(item => (
                      <div className={`attacker-verdict ${item.offsidePosition ? 'attacker-verdict-offside' : 'attacker-verdict-onside'}`} key={item.id}>
                        <div>
                          <span>ATACANTE {item.number}</span>
                          <strong>{item.offsidePosition ? 'IMPEDIDO' : 'NÃO IMPEDIDO'}</strong>
                        </div>
                        <small>
                          {item.offsidePosition
                            ? 'Mais próximo da linha de fundo do que a referência.'
                            : 'Na linha ou atrás da referência.'}
                          {' '}Diferença: {Math.abs(item.signedDistance).toFixed(1)} unidades da imagem.
                        </small>
                      </div>
                    ))}
                    <small className="law-caveat">
                      Este resultado indica apenas a posição no momento do passe. Estar em posição de impedimento não é, por si só, uma infração: ainda é necessário avaliar se o jogador participou ativamente da jogada. A análise também depende da precisão das marcações e da perspectiva.
                    </small>
                  </div>
                ) : (
                  <div className="result-empty-state">
                    <span className="result-empty-icon">◎</span>
                    <div><strong>A análise ainda não foi realizada</strong><p>Após marcar os jogadores e a bola, execute o cálculo para visualizar “IMPEDIDO” ou “NÃO IMPEDIDO”.</p></div>
                  </div>
                )}
              </section>
            </section>

            <aside className="tools-panel">
              <div className="panel-header">
                <div><h2>Ferramentas</h2><span>Configuração da análise</span></div>
              </div>

              <div className="tool-section">
                <span className="section-label">ETAPAS DA ANÁLISE</span>
                <div className="step">
                  <span className="step-number">01</span>
                  <div><strong>Carregar jogada</strong><p>Selecionar imagem ou vídeo</p></div>
                  <span className="step-status">{file ? '●' : '○'}</span>
                </div>
                <div className={`step ${calibrationMode ? 'selected-step' : ''}`}>
                  <span className="step-number">02</span>
                  <div><strong>Referência visual</strong><p>Orientar a projeção da linha</p></div>
                  <span className="step-status">{calibrationMode ? '●' : '○'}</span>
                </div>
                <div className="step">
                  <span className="step-number">03</span>
                  <div><strong>Marcar jogadores</strong><p>Identificar jogadores e bola</p></div>
                  <span className="step-status pending">○</span>
                </div>
                <div className="step">
                  <span className="step-number">04</span>
                  <div><strong>Analisar impedimento</strong><p>Projetar linha de referência</p></div>
                  <span className="step-status pending">○</span>
                </div>
              </div>

              <div className="calibration-controls">
                <span className="section-label">REFERÊNCIA DA ANÁLISE</span>
                <p>O ponto central identifica a posição de referência do penúltimo defensor. Os eixos ajudam a orientar visualmente a perspectiva e a projeção da linha. Nesta versão, o ajuste ainda é manual; a análise desta versão utilizará marcações manuais dos jogadores e da bola.</p>
                <button
                  className="primary-button full-button"
                  disabled={mediaType !== 'image' || !imageReady}
                  onClick={() => setCalibrationMode(value => !value)}
                >
                  {calibrationMode ? 'Concluir edição' : 'Abrir calibração'}
                </button>
                {mediaType === 'video' && <span className="calibration-note">A calibração de vídeo será adicionada em uma próxima versão. Selecione uma imagem para testar agora.</span>}
                {!file && <span className="calibration-note">Carregue uma imagem para habilitar a calibração.</span>}
              </div>

              <div className="info-card">
                <span className="info-icon">ⓘ</span>
                <div>
                  <strong>Importante</strong>
                  <p>A referência do penúltimo defensor e os eixos auxiliam a análise visual. A linha de impedimento deverá ser projetada considerando a perspectiva do campo; os eixos, isoladamente, ainda não determinam o resultado.</p>
                </div>
              </div>

              <div className="geometry-card">
                <div className="geometry-card-header">
                  <div>
                    <span className="section-label">BASE GEOMÉTRICA · v0.5.0</span>
                    <strong>Referências geométricas da imagem</strong>
                  </div>
                  <span className="geometry-live"><i /> AO VIVO</span>
                </div>

                <div className="geometry-origin">
                  <span className="geometry-dot" />
                  <div>
                    <span>Referência na imagem (normalizada)</span>
                    <strong>X {formatCoordinate(originPercentage.x)} <em>·</em> Y {formatCoordinate(originPercentage.y)}</strong>
                  </div>
                </div>

                <div className="geometry-metrics">
                  {verticalMetrics && (
                    <div className="geometry-metric">
                      <span><i style={{ backgroundColor: '#38d99a' }} />Eixo longitudinal (imagem)</span>
                      <strong>{verticalMetrics.length.toFixed(1)} u</strong>
                      <small>Ângulo {formatAngle(verticalMetrics.angle)}</small>
                    </div>
                  )}
                  {sidelineMetrics && (
                    <div className="geometry-metric">
                      <span><i style={{ backgroundColor: '#55a8ff' }} />Eixo lateral (imagem)</span>
                      <strong>{sidelineMetrics.length.toFixed(1)} u</strong>
                      <small>Ângulo {formatAngle(sidelineMetrics.angle)}</small>
                    </div>
                  )}
                  {goalLineMetrics && (
                    <div className="geometry-metric">
                      <span><i style={{ backgroundColor: '#f4bd55' }} />Direção da linha de fundo</span>
                      <strong>{goalLineMetrics.length.toFixed(1)} u</strong>
                      <small>Ângulo {formatAngle(goalLineMetrics.angle)}</small>
                    </div>
                  )}
                </div>

                <div className="geometry-field-status">
                  <strong>ANÁLISE MANUAL · v0.7.0</strong>
                  <span>A etapa atual utiliza pontos marcados manualmente. A projeção é uma aproximação 2D orientada pelo eixo da linha de fundo.</span>
                </div>

                <p className="geometry-disclaimer">
                  As medidas acima descrevem somente posições e direções no espaço 2D da imagem.
                  Elas ainda não representam distâncias reais no gramado nem realizam a correção automática
                  da perspectiva.
                </p>
              </div>


              <div className="manual-analysis-card">
                <div className="detection-card-heading">
                  <span className="section-label">MARCAÇÃO MANUAL · v0.7.4</span>
                  <span className="opencv-status ready"><i /> MODO MANUAL</span>
                </div>
                <strong>Identifique jogadores e bola</strong>
                <p>Selecione o tipo de marcação e clique no ponto relevante de cada jogador. Marque a parte do corpo mais próxima da linha de gol que pode jogar a bola; não use automaticamente os pés.</p>
                <div className="mark-tools">
                  <button className={`secondary-button ${activeMarkKind === 'defender' ? 'mark-selected' : ''}`} disabled={!imageReady}
                    onClick={() => { setActiveMarkKind('defender'); setMarkingMode(true); setCalibrationMode(false); }}>+ Adversário</button>
                  <button className={`secondary-button ${activeMarkKind === 'attacker' ? 'mark-selected' : ''}`} disabled={!imageReady}
                    onClick={() => { setActiveMarkKind('attacker'); setMarkingMode(true); setCalibrationMode(false); }}>+ Atacante</button>
                  <button className={`secondary-button ${activeMarkKind === 'ball' ? 'mark-selected' : ''}`} disabled={!imageReady}
                    onClick={() => { setActiveMarkKind('ball'); setMarkingMode(true); setCalibrationMode(false); }}>+ Bola</button>
                </div>
                <div className="detection-feedback">
                  Adversários: {defenderMarks.length} · Atacantes: {attackerMarks.length} · Bola: {ballMark ? 'marcada' : 'não marcada'}
                  {markingMode ? ` · Clique na imagem para marcar ${activeMarkKind === 'defender' ? 'adversário' : activeMarkKind === 'attacker' ? 'atacante' : 'bola'}.` : ''}
                </div>
                <div className="mark-actions">
                  <button className="secondary-button" disabled={manualMarks.length === 0} onClick={undoLastMark}>Desfazer última</button>
                  <button className="secondary-button" disabled={manualMarks.length === 0} onClick={() => { setManualMarks([]); setAnalysisReady(false); setAnalysisMessage('Marcações removidas.'); }}>Limpar marcações</button>
                </div>
                <button className="primary-button full-button" disabled={!imageReady} onClick={runManualAnalysis}>Calcular linha de impedimento</button>
                <div className="detection-feedback">{analysisMessage}</div>
                <p className="detection-footnote">A linha é prolongada pela imagem paralelamente ao eixo lateral azul. A comparação usa a direção perpendicular a esse eixo, orientada pelo eixo laranja. As distâncias são unidades da imagem, não metros; a perspectiva ainda exige validação.</p>
              </div>

              <div className="coming-soon">
                <span>PRÓXIMAS ETAPAS</span>
                <strong>Detecção automática das linhas e dos jogadores</strong>
                <p>Fase futura: estimar a perspectiva pelas linhas visíveis do campo e localizar automaticamente jogadores e bola, sem exigir quatro pontos manuais.</p>
              </div>
            </aside>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
