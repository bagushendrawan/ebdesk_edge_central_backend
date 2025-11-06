import { Injectable } from '@nestjs/common';
import { EdgeConfigSnapshot } from '../common/types';
import { EdgeRegistryService } from '../edges/edge-registry.service';

export interface UpdateConfigInput {
  payload: unknown;
  version?: number;
}

@Injectable()
export class ConfigService {
  constructor(private readonly edges: EdgeRegistryService) {}

  update(edgeId: string, input: UpdateConfigInput): EdgeConfigSnapshot {
    if (typeof input.version === 'number') {
      return this.edges.setConfigWithVersion(
        edgeId,
        input.version,
        input.payload,
      );
    }
    return this.edges.setConfig(edgeId, input.payload);
  }

  get(edgeId: string): EdgeConfigSnapshot | undefined {
    return this.edges.getConfig(edgeId);
  }

  getIfChanged(
    edgeId: string,
    currentVersion?: number,
  ): EdgeConfigSnapshot | null {
    const config = this.edges.getConfig(edgeId);

    if (!config) {
      return null;
    }
    if (Number(currentVersion) === config.version) {
      return null;
    }
    return config;
  }
}
