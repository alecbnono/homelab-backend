import os from "node:os";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type {
  SystemMetrics,
  CpuMetrics,
  MemoryMetrics,
  DiskMetrics,
} from "../../types/system.types.js";

const execFileAsync = promisify(execFile);

const CPU_SAMPLE_MS = 100;

export async function getSystemMetrics(): Promise<SystemMetrics> {
  const [cpu, memory, disks] = await Promise.all([
    getCpuMetrics(),
    getMemoryMetrics(),
    getDiskMetrics(),
  ]);

  return {
    hostname: os.hostname(),
    uptime: os.uptime(),
    cpu,
    memory,
    disks,
  };
}

async function getCpuMetrics(): Promise<CpuMetrics> {
  const cpus = os.cpus();

  // Take two snapshots to calculate usage percentage
  const startTimes = cpus.map((cpu) => ({ ...cpu.times }));

  await new Promise((resolve) => setTimeout(resolve, CPU_SAMPLE_MS));

  const endCpus = os.cpus();

  const usage = endCpus.map((cpu, i) => {
    const start = startTimes[i]!;
    const end = cpu.times;

    const idleDelta = end.idle - start.idle;
    const totalDelta =
      end.user - start.user +
      end.nice - start.nice +
      end.sys - start.sys +
      end.idle - start.idle +
      end.irq - start.irq;

    if (totalDelta === 0) return 0;

    return Math.round(((totalDelta - idleDelta) / totalDelta) * 1000) / 10;
  });

  return {
    model: cpus[0]?.model ?? "Unknown",
    cores: cpus.length,
    usage,
  };
}

function getMemoryMetrics(): MemoryMetrics {
  const total = os.totalmem();
  const free = os.freemem();

  return {
    total,
    used: total - free,
    free,
  };
}

async function getDiskMetrics(): Promise<DiskMetrics[]> {
  const { stdout } = await execFileAsync("df", [
    "--block-size=1",
    "--output=source,target,size,used,avail,pcent",
    "--exclude-type=tmpfs",
    "--exclude-type=devtmpfs",
    "--exclude-type=squashfs",
    "--exclude-type=overlay",
  ]);

  const lines = stdout.trim().split("\n");
  // Skip the header line
  const dataLines = lines.slice(1);

  return dataLines.map((line) => {
    const parts = line.trim().split(/\s+/);
    const filesystem = parts[0] ?? "";
    const mount = parts[1] ?? "";
    const total = parseInt(parts[2] ?? "0", 10);
    const used = parseInt(parts[3] ?? "0", 10);
    const free = parseInt(parts[4] ?? "0", 10);
    const percent = parseFloat((parts[5] ?? "0").replace("%", ""));

    return { filesystem, mount, total, used, free, percent };
  });
}
