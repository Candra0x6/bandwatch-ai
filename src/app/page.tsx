import { BandWatchWorkspace } from '@/components/BandWatchWorkspace';
import { SAMPLE_CASE_LIST } from '@/lib/domain';

export default function HomePage() {
  return <BandWatchWorkspace samples={SAMPLE_CASE_LIST} />;
}
