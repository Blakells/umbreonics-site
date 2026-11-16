import { z } from 'astro/zod';
import raw from '../data/site.yaml?raw';
import { parseYamlData } from './yaml-data';

const Site = z.object({
  name: z.string(),
  legalName: z.string(),
  url: z.url(),
  email: z.email(),
  location: z.string(),
  founder: z.string(),
  launch: z.string(),
  status: z.string(),
  hardware: z.object({ gpus: z.string(), memory: z.string() }),
  problem: z.object({ figure: z.string(), claim: z.string(), source: z.string() }),
});

export type Site = z.infer<typeof Site>;
export const site: Site = parseYamlData(raw, Site, 'src/data/site.yaml');
