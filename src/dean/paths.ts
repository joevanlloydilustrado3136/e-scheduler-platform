import { navByRole } from '../config/navigation'

// Resolve Dean URLs from your nav config by label, so this works with whatever paths you already defined.
const find = (re: RegExp, fallback: string) => navByRole.dean.find((i) => re.test(i.label))?.path ?? fallback

export const deanPaths = {
  dashboard: find(/dashboard/i, '/dean/dashboard'),
  pending: find(/pending/i, '/dean/pending'),
  completed: find(/completed/i, '/dean/completed'),
  override: find(/override/i, '/dean/override'),
}
