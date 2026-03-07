export interface CpuMetrics {
  model: string;
  cores: number;
  usage: number[];
}

export interface MemoryMetrics {
  total: number;
  used: number;
  free: number;
}

export interface DiskMetrics {
  filesystem: string;
  mount: string;
  total: number;
  used: number;
  free: number;
  percent: number;
}

export interface SystemMetrics {
  hostname: string;
  uptime: number;
  cpu: CpuMetrics;
  memory: MemoryMetrics;
  disks: DiskMetrics[];
}
