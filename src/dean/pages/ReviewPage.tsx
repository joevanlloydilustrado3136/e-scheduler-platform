import { deanPaths } from '../paths'
import { Link, useParams } from 'react-router-dom';
import { useDean } from '../useDean';
import { Card, PageHeader } from '../ui';
import ReviewPanel from '../ReviewPanel';

export default function ReviewPage() {
  const { ref } = useParams();
  const { ftls } = useDean();
  const ftl = ftls.find(f => f.ref === ref);
  if (!ftl) return <Card className="p-10 text-center"><p className="mb-3 text-sm text-slate-600">FTL “{ref}” was not found.</p><Link to={deanPaths.pending} className="font-bold text-blue-900">← Back to Pending FTL approvals</Link></Card>;
  const back = ftl.status === 'Pending' ? deanPaths.pending : deanPaths.completed;
  return (
    <>
      <Link to={back} className="mb-3 inline-block text-xs font-bold text-blue-900">← Back to {ftl.status === 'Pending' ? 'Pending' : 'Completed'} FTL approvals</Link>
      <PageHeader eyebrow={`Full review · ${ftl.dept}`} title={`${ftl.ref} · ${ftl.faculty}`} subtitle={`Submitted by Chairperson ${ftl.chair}`} />
      <Card className="mx-auto max-w-3xl p-6"><ReviewPanel ftl={ftl} /></Card>
    </>
  );
}
