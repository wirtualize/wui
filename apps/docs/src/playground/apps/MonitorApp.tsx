import * as React from "react"
import {
  AppHeader,
  AppLayout,
  Badge,
  Button,
  DataTable,
  Icon,
  Progress,
  StatusBar,
  type DataColumn,
} from "@wirtualize/wui"
import type { DesktopAppProps } from "@wirtualize/wui-desktop"
import { demoProcesses, initialTelemetry, type DemoProcess, type TelemetryFixture } from "./data"

interface ProcessRow extends DemoProcess {
  cpu: number
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

const nextSample = (series: number[], min: number, max: number): number[] => {
  const last = series[series.length - 1] ?? (min + max) / 2
  const drift = (Math.random() - 0.5) * 9
  return [...series.slice(-29), clamp(last + drift, min, max)]
}

const processColumns: DataColumn<ProcessRow>[] = [
  {
    id: "name",
    header: "Process",
    sortValue: (process) => process.name,
    cell: (process) => (
      <span className="flex items-center gap-2">
        <Icon name="memory" size={16} className="text-on-surface-variant" />
        <span className="truncate font-mono text-mono-sm text-on-surface">{process.name}</span>
      </span>
    ),
  },
  {
    id: "user",
    header: "User",
    sortValue: (process) => process.user,
    cell: (process) => <span className="text-on-surface-variant">{process.user}</span>,
  },
  {
    id: "cpu",
    header: "CPU",
    align: "end",
    sortValue: (process) => process.cpu,
    cell: (process) => <span className="tabular text-on-surface">{process.cpu.toFixed(1)}%</span>,
  },
  {
    id: "memory",
    header: "Memory",
    align: "end",
    sortValue: (process) => process.memoryMb,
    cell: (process) => (
      <span className="tabular text-on-surface-variant">{process.memoryMb} MB</span>
    ),
  },
  {
    id: "status",
    header: "Status",
    align: "end",
    sortValue: (process) => process.status,
    cell: (process) => (
      <Badge
        size="sm"
        variant={
          process.status === "Running"
            ? "success"
            : process.status === "Waiting"
              ? "warning"
              : "neutral"
        }
      >
        {process.status}
      </Badge>
    ),
  },
]

export function MonitorApp({ windowId }: DesktopAppProps) {
  const [telemetry, setTelemetry] = React.useState<TelemetryFixture>(initialTelemetry)
  const [running, setRunning] = React.useState(true)
  const [sampleCount, setSampleCount] = React.useState(0)
  const [selectedIds, setSelectedIds] = React.useState<string[]>([])

  React.useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => {
      setTelemetry((current) => ({
        cpu: nextSample(current.cpu, 8, 92),
        gpu: nextSample(current.gpu, 10, 95),
        memory: nextSample(current.memory, 38, 78),
      }))
      setSampleCount((count) => count + 1)
    }, 1200)
    return () => window.clearInterval(timer)
  }, [running])

  const cpu = Math.round(telemetry.cpu[telemetry.cpu.length - 1] ?? 0)
  const gpu = Math.round(telemetry.gpu[telemetry.gpu.length - 1] ?? 0)
  const memory = Math.round(telemetry.memory[telemetry.memory.length - 1] ?? 0)
  const memoryGb = ((memory / 100) * 16).toFixed(1)

  const processes = React.useMemo<ProcessRow[]>(
    () =>
      demoProcesses.map((process, index) => {
        const wave = Math.sin((sampleCount + index) * 0.85) * process.baseCpu * 0.22
        return {
          ...process,
          cpu: Math.max(0.1, Number((process.baseCpu + wave).toFixed(1))),
        }
      }),
    [sampleCount],
  )

  return (
    <AppLayout
      header={
        <AppHeader
          icon="monitoring"
          title="System monitor"
          subtitle="Simulated telemetry · demo"
          actions={
            <>
              <Badge variant="warning" dot>
                Fixture data
              </Badge>
              <Button
                size="sm"
                variant="outline"
                icon={running ? "pause" : "play_arrow"}
                onClick={() => setRunning((current) => !current)}
              >
                {running ? "Pause updates" : "Resume updates"}
              </Button>
            </>
          }
        />
      }
      statusBar={
        <StatusBar
          leading={
            <span className="flex items-center gap-1.5">
              <Icon name="science" size={14} />
              Simulated
            </span>
          }
          trailing={
            <span className="tabular">
              {running ? "Sampling every 1.2 s" : "Paused"} · {sampleCount}{" "}
              {sampleCount === 1 ? "sample" : "samples"}
            </span>
          }
        >
          {selectedIds.length > 0 ? (
            <span className="tabular">{selectedIds.length} processes selected</span>
          ) : (
            <span>All readings are simulated in memory.</span>
          )}
        </StatusBar>
      }
      data-window-id={windowId}
    >
      <div className="wui-scroll min-h-0 flex-1 overflow-y-auto bg-surface-container-lowest p-3">
        <div className="flex flex-col gap-3">
          <div className="flex items-start gap-2 rounded-[var(--wui-radius-md)] border border-warning/30 bg-warning-container/25 px-3 py-2 text-body-sm text-on-surface-variant">
            <Icon name="info" size={16} className="mt-0.5 text-on-surface-variant" />
            <p>
              This is a fixture monitor. CPU, GPU, memory and process values are simulated for the
              documentation demo and never describe the real device.
            </p>
          </div>

          <div className="grid gap-2 @[680px]:grid-cols-3">
            <Gauge
              label="CPU"
              value={cpu}
              detail="8 simulated cores"
              description="Composite across fixture cores"
            />
            <Gauge
              label="GPU"
              value={gpu}
              detail="Shared graphics"
              description="Simulated compositor load"
            />
            <Gauge
              label="Memory"
              value={memory}
              detail={`${memoryGb} of 16 GB`}
              description="Fixture resident memory"
            />
          </div>

          <section className="rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-container-lowest">
            <div className="flex flex-wrap items-center gap-2 border-b border-outline-variant/60 px-3 py-2">
              <h2 className="text-title font-medium text-on-surface">Activity</h2>
              <span className="text-body-sm text-on-surface-variant">Last 30 samples</span>
              <div className="ml-auto flex items-center gap-3 text-body-sm text-on-surface-variant">
                <span className="flex items-center gap-1.5">
                  <span aria-hidden className="h-0.5 w-4 rounded-full bg-primary" />
                  CPU
                </span>
                <span className="flex items-center gap-1.5">
                  <span aria-hidden className="h-0.5 w-4 rounded-full bg-tertiary" />
                  GPU
                </span>
              </div>
            </div>
            <div className="px-3 py-2">
              <ActivityChart cpu={telemetry.cpu} gpu={telemetry.gpu} />
              <div className="mt-1 flex justify-between text-body-sm text-on-surface-variant">
                <span>30 samples ago</span>
                <span className="tabular">{running ? "Live demo" : "Paused"}</span>
                <span>Now</span>
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-container-lowest">
            <div className="flex flex-wrap items-center gap-2 border-b border-outline-variant/60 px-3 py-2">
              <h2 className="text-title font-medium text-on-surface">Processes</h2>
              <Badge size="sm" variant="neutral">
                {processes.length} fixture processes
              </Badge>
              <span className="ml-auto text-body-sm text-on-surface-variant">
                Select rows to inspect the table interaction
              </span>
            </div>
            <DataTable
              ariaLabel="Simulated processes"
              columns={processColumns}
              rows={processes}
              getRowId={(process) => process.id}
              selectedIds={selectedIds}
              onSelectedIdsChange={setSelectedIds}
              dense
              className="max-h-72"
              rowClassName={() => "select-none"}
            />
          </section>
        </div>
      </div>
    </AppLayout>
  )
}

function Gauge({
  label,
  value,
  detail,
  description,
}: {
  label: string
  value: number
  detail: string
  description: string
}) {
  return (
    <div className="rounded-[var(--wui-radius-lg)] border border-outline-variant/60 bg-surface-container-lowest p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-label font-medium text-on-surface-variant">{label}</span>
        <Badge size="sm" variant="neutral">
          {detail}
        </Badge>
      </div>
      <div className="mt-1 flex items-baseline gap-1">
        <span className="font-mono text-headline-lg tabular text-on-surface">{value}</span>
        <span className="text-body text-on-surface-variant">%</span>
      </div>
      <Progress
        value={value}
        tone={label === "CPU" ? "primary" : label === "GPU" ? "success" : "warning"}
        aria-label={`${label} usage`}
        className="mt-2"
      />
      <p className="mt-2 text-body-sm text-on-surface-variant">{description}</p>
    </div>
  )
}

function ActivityChart({ cpu, gpu }: { cpu: number[]; gpu: number[] }) {
  const width = 240
  const height = 64
  const points = (values: number[]) =>
    values
      .map((value, index) => {
        const x = (index / Math.max(values.length - 1, 1)) * width
        const y = height - (clamp(value, 0, 100) / 100) * height
        return `${x.toFixed(1)},${y.toFixed(1)}`
      })
      .join(" ")

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      role="img"
      aria-label="Simulated CPU and GPU activity over the last 30 samples"
      className="h-20 w-full"
    >
      {[16, 32, 48].map((y) => (
        <line
          key={y}
          x1={0}
          x2={width}
          y1={y}
          y2={y}
          stroke="currentColor"
          strokeOpacity={0.35}
          strokeDasharray="2 4"
          className="text-outline-variant"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      <polyline
        points={points(cpu)}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        className="text-primary"
      />
      <polyline
        points={points(gpu)}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        className="text-tertiary"
      />
    </svg>
  )
}
