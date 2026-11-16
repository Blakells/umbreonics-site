import { z } from 'astro/zod';
import raw from '../data/content.yaml?raw';
import { parseYamlData } from './yaml-data';

const Service = z.object({
  name: z.string(),
  kind: z.string(),
  summary: z.string(),
  includes: z.array(z.string()).min(1),
  suits: z.string(),
});

const Content = z.object({
  services: z.array(Service).length(3),
  flow: z.array(z.object({ label: z.string(), title: z.string(), items: z.array(z.string()).min(1) })).length(3),
  firms: z.array(z.object({ name: z.string(), line: z.string() })).min(1),
  comparison: z
    .object({
      criteria: z.array(z.string()).min(1),
      options: z.array(z.object({ name: z.string(), ours: z.boolean().default(false), values: z.array(z.string()) })).min(2),
    })
    .refine((c) => c.options.every((o) => o.values.length === c.criteria.length), {
      message: 'every option needs one value per criterion',
    }),
  timeline: z.array(z.object({ when: z.string(), what: z.string(), detail: z.string() })).min(1),
});

export type Service = z.infer<typeof Service>;
export type Content = z.infer<typeof Content>;
export const content: Content = parseYamlData(raw, Content, 'src/data/content.yaml');
