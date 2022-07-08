import { MetadataClass } from '../../metadata-generator/metadata-class';
import { SpringBootService } from './spring.boot.service';

export interface BrainServiceType {
  newInstance: (metadataClass: MetadataClass) => any;
  obterService: (metadataClass: MetadataClass) => SpringBootService<any>;
  interpretarTextoComElExpression(elExpression: string, objeto?: any): Promise<string>;
}

export function getNameProvideBrainService(): string {
  return 'BrainServiceMagicCrud';
}
